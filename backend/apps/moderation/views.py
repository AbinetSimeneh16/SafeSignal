import re

from django.db import IntegrityError
from rest_framework import permissions, serializers, status
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView

from apps.common.identity import reporter_key

from . import llm
from .analyzer import analyze_message, approved_extra_terms
from .models import CodedTerm


class StatusView(APIView):
    """GET /api/moderation/status/ → is the deeper AI check available?"""

    permission_classes = [permissions.AllowAny]

    def get(self, request):
        return Response({"ai_available": llm.is_available(), "provider": llm.provider()})


class TermsView(APIView):
    """GET /api/moderation/terms/ → approved community code words (merged into the on-device checker)."""

    permission_classes = [permissions.AllowAny]

    def get(self, request):
        return Response({"terms": approved_extra_terms()})


class SuggestTermSerializer(serializers.Serializer):
    term = serializers.CharField(max_length=80)
    category = serializers.ChoiceField(choices=CodedTerm.Category.values)
    language = serializers.ChoiceField(choices=CodedTerm.Language.values, default=CodedTerm.Language.AM)
    meaning = serializers.CharField(max_length=300, required=False, allow_blank=True)

    def validate_term(self, value):
        value = re.sub(r"\s+", " ", value).strip()
        if len(value) < 2:
            raise serializers.ValidationError("Enter the word or phrase.")
        return value


class SuggestTermView(APIView):
    """POST /api/moderation/terms/suggest/ → suggest a new code word; a moderator reviews it."""

    permission_classes = [permissions.AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "suggest"

    def post(self, request):
        serializer = SuggestTermSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        try:
            CodedTerm.objects.create(
                term=data["term"],
                category=data["category"],
                language=data["language"],
                meaning=data.get("meaning", ""),
                suggested_by_key=reporter_key(request),
            )
        except IntegrityError:
            pass  # already suggested; one copy is enough
        return Response({"received": True}, status=status.HTTP_201_CREATED)


class CheckSerializer(serializers.Serializer):
    message = serializers.CharField(max_length=5000)
    language = serializers.ChoiceField(choices=["en", "am", "om", "ti"], default="en")


class CheckView(APIView):
    """
    POST /api/moderation/check/ → quick rule-based check (free, instant).
    This is SafeSignal's moderation API for other apps (browser extension, group admins).
    """

    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = CheckSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        return Response(analyze_message(serializer.validated_data["message"], approved_extra_terms()))


class AICheckView(APIView):
    """
    POST /api/moderation/ai-check/ → deeper check by Claude or ChatGPT.
    Only called after the user agrees. The message is not stored by SafeSignal.
    """

    permission_classes = [permissions.AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "ai"

    def post(self, request):
        serializer = CheckSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        if not llm.is_available():
            return Response({"detail": "The deeper AI check isn't set up on this server."}, status=status.HTTP_503_SERVICE_UNAVAILABLE)
        try:
            result = llm.check_message(serializer.validated_data["message"], serializer.validated_data["language"])
        except llm.AIUnavailable:
            return Response({"detail": "The AI service didn't answer. Please try again."}, status=status.HTTP_503_SERVICE_UNAVAILABLE)
        return Response(result)


class ChatMessageSerializer(serializers.Serializer):
    role = serializers.ChoiceField(choices=["user", "assistant"])
    content = serializers.CharField(max_length=2000)


class AssistantSerializer(serializers.Serializer):
    messages = ChatMessageSerializer(many=True)
    language = serializers.ChoiceField(choices=["en", "am", "om", "ti"], default="en")

    def validate_messages(self, value):
        value = value[-12:]  # keep the conversation short
        if not value or value[-1]["role"] != "user":
            raise serializers.ValidationError("The last message must be from the user.")
        while value and value[0]["role"] != "user":
            value = value[1:]
        return value


class AssistantView(APIView):
    """POST /api/assistant/chat/ → the safety assistant (Claude or ChatGPT). Conversations aren't stored."""

    permission_classes = [permissions.AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "ai"

    def post(self, request):
        serializer = AssistantSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        if not llm.is_available():
            return Response({"detail": "The assistant isn't set up on this server."}, status=status.HTTP_503_SERVICE_UNAVAILABLE)
        history = [{"role": item["role"], "content": item["content"]} for item in serializer.validated_data["messages"]]
        try:
            return Response(llm.assistant_reply(history, serializer.validated_data["language"]))
        except llm.AIUnavailable:
            return Response({"detail": "The assistant didn't answer. Please try again."}, status=status.HTTP_503_SERVICE_UNAVAILABLE)
