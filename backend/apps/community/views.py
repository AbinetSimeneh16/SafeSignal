from django.db import IntegrityError, transaction
from django.db.models import Count, Q
from django.shortcuts import get_object_or_404
from rest_framework import permissions, serializers, status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.common.identity import get_identity, reporter_key
from apps.common.normalize import contains_personal_info
from apps.common.views import require_identity
from apps.moderation.services import should_hold

from .models import CommunityComment, CommunityPost, ModerationReport, PostSupport

# A post or comment flagged by this many different people is hidden until a moderator reviews it.
AUTO_HIDE_AFTER_REPORTS = 3
PERSONAL_INFO_ERROR = "Please remove phone numbers and @usernames. To warn others about an account, use Account Watch."


def _check_text(value, minimum):
    value = value.strip()
    if len(value) < minimum:
        raise serializers.ValidationError(f"Please write at least {minimum} characters.")
    if contains_personal_info(value):
        raise serializers.ValidationError(PERSONAL_INFO_ERROR)
    return value


def _check_nickname(value):
    value = value.strip()
    if not value or contains_personal_info(value):
        raise serializers.ValidationError("Choose a different nickname.")
    return value


class PostSerializer(serializers.ModelSerializer):
    support_count = serializers.SerializerMethodField()
    comment_count = serializers.SerializerMethodField()
    supported_by_me = serializers.SerializerMethodField()

    class Meta:
        model = CommunityPost
        fields = [
            "id",
            "topic",
            "body",
            "content_warning",
            "nickname",
            "created_at",
            "support_count",
            "comment_count",
            "supported_by_me",
        ]
        read_only_fields = ["id", "created_at"]

    def get_support_count(self, obj):
        return getattr(obj, "support_count", 0)  # annotated in visible_posts()

    def get_comment_count(self, obj):
        return getattr(obj, "comment_count", 0)

    def get_supported_by_me(self, obj):
        return obj.id in self.context.get("supported_ids", set())

    def validate_body(self, value):
        return _check_text(value, 10)

    def validate_nickname(self, value):
        return _check_nickname(value)


class CommentSerializer(serializers.ModelSerializer):
    class Meta:
        model = CommunityComment
        fields = ["id", "nickname", "body", "created_at"]
        read_only_fields = ["id", "created_at"]

    def validate_body(self, value):
        return _check_text(value, 1)

    def validate_nickname(self, value):
        return _check_nickname(value)


def visible_posts():
    return CommunityPost.objects.filter(status=CommunityPost.Status.VISIBLE).annotate(
        support_count=Count("supports", distinct=True),
        comment_count=Count("comments", filter=Q(comments__status=CommunityPost.Status.VISIBLE), distinct=True),
    )


def hidden_for_me(key):
    """Posts this person reported are hidden for them straight away."""
    if not key:
        return []
    return ModerationReport.objects.filter(reporter_key=key, target_type=ModerationReport.TargetType.POST).values_list(
        "target_id", flat=True
    )


class PostListView(APIView):
    """GET /api/community/posts/?topic=SUPPORT ; POST a new post (anonymous nickname)."""

    permission_classes = [permissions.AllowAny]

    def get(self, request):
        key = get_identity(request).key
        posts = visible_posts().exclude(id__in=list(hidden_for_me(key)))
        topic = (request.query_params.get("topic") or "").upper()
        if topic in CommunityPost.Topic.values:
            posts = posts.filter(topic=topic)
        posts = list(posts.order_by("-created_at")[:100])
        supported = set()
        if key:
            supported = set(
                PostSupport.objects.filter(supporter_key=key, post__in=posts).values_list("post_id", flat=True)
            )
        return Response(PostSerializer(posts, many=True, context={"supported_ids": supported}).data)

    def post(self, request):
        identity = require_identity(request)
        serializer = PostSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        held, note = should_hold(serializer.validated_data["body"])
        post = serializer.save(
            **identity.owner_fields(),
            status=CommunityPost.Status.REVIEW if held else CommunityPost.Status.VISIBLE,
            moderation_note=note,
        )
        return Response({**PostSerializer(post).data, "held": held}, status=status.HTTP_201_CREATED)


class CommentListView(APIView):
    """GET/POST /api/community/posts/<id>/comments/"""

    permission_classes = [permissions.AllowAny]

    def _post(self, pk):
        return get_object_or_404(CommunityPost, pk=pk, status=CommunityPost.Status.VISIBLE)

    def get(self, request, pk):
        post = self._post(pk)
        comments = post.comments.filter(status=CommunityPost.Status.VISIBLE)[:200]
        return Response(CommentSerializer(comments, many=True).data)

    def post(self, request, pk):
        identity = require_identity(request)
        post = self._post(pk)
        serializer = CommentSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        held, note = should_hold(serializer.validated_data["body"])
        comment = serializer.save(
            post=post,
            **identity.owner_fields(),
            status=CommunityPost.Status.REVIEW if held else CommunityPost.Status.VISIBLE,
            moderation_note=note,
        )
        return Response({**CommentSerializer(comment).data, "held": held}, status=status.HTTP_201_CREATED)


class SupportView(APIView):
    """POST /api/community/posts/<id>/support/ → toggles "I support you"."""

    permission_classes = [permissions.AllowAny]

    def post(self, request, pk):
        identity = require_identity(request)
        post = get_object_or_404(CommunityPost, pk=pk, status=CommunityPost.Status.VISIBLE)
        existing = PostSupport.objects.filter(post=post, supporter_key=identity.key)
        if existing.exists():
            existing.delete()
            supported = False
        else:
            try:
                with transaction.atomic():
                    PostSupport.objects.create(post=post, supporter_key=identity.key)
            except IntegrityError:
                pass  # a double click; already supported
            supported = True
        return Response({"support_count": post.supports.count(), "supported_by_me": supported})


class ModerationReportSerializer(serializers.ModelSerializer):
    class Meta:
        model = ModerationReport
        fields = ["target_type", "target_id", "reason", "description"]


class ModerationReportView(APIView):
    """POST /api/community/moderation-reports/ → flag a post or comment for moderators."""

    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = ModerationReportSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        model = CommunityPost if data["target_type"] == ModerationReport.TargetType.POST else CommunityComment
        target = get_object_or_404(model, pk=data["target_id"])

        try:
            with transaction.atomic():
                serializer.save(reporter_key=reporter_key(request))
        except IntegrityError:
            pass  # already flagged by this person

        flags = ModerationReport.objects.filter(
            target_type=data["target_type"], target_id=data["target_id"], resolved=False
        ).count()
        if flags >= AUTO_HIDE_AFTER_REPORTS and target.status == CommunityPost.Status.VISIBLE:
            target.status = CommunityPost.Status.HIDDEN
            target.save(update_fields=["status"])
        return Response({"received": True}, status=status.HTTP_201_CREATED)
