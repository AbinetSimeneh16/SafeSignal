from datetime import timedelta

from django.db import IntegrityError, transaction
from django.db.models import Count, Max
from django.utils import timezone
from rest_framework import permissions, serializers, status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.common.identity import get_identity, reporter_key
from apps.common.normalize import PLATFORMS, normalize_account

from apps.moderation.analyzer import analyze_message, approved_extra_terms
from .models import AccountReport, MonitoredAccount

DAILY_REPORT_LIMIT = 5


class AnalyzeSerializer(serializers.Serializer):
    message = serializers.CharField(max_length=5000)
    language = serializers.CharField(required=False, allow_blank=True)


class AnalyzeView(APIView):
    """POST /api/account-watch/analyze/ → risk check. Nothing is saved."""

    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = AnalyzeSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        return Response(analyze_message(serializer.validated_data["message"], approved_extra_terms()))


def account_summary(account):
    """Neutral facts only: counts, categories, last report date. Never reporters or message text."""
    approved = account.reports.filter(status=AccountReport.Status.APPROVED)
    totals = approved.aggregate(count=Count("id"), last=Max("created_at"))
    if not totals["count"]:
        return None
    categories = dict(approved.order_by().values("category").annotate(total=Count("id")).values_list("category", "total"))
    return {
        "platform": account.platform,
        "identifier": account.identifier,
        "report_count": totals["count"],
        "last_reported_at": totals["last"],
        "categories": categories,
    }


class AccountLookupView(APIView):
    """GET /api/account-watch/accounts/?platform=TELEGRAM&q=abebe_1"""

    permission_classes = [permissions.AllowAny]

    def get(self, request):
        platform = (request.query_params.get("platform") or "").upper()
        if platform not in PLATFORMS:
            return Response({"detail": "Unknown platform."}, status=status.HTTP_400_BAD_REQUEST)
        identifier = normalize_account(platform, request.query_params.get("q", ""))
        if not identifier:
            return Response({"detail": "Enter a valid account or phone number."}, status=status.HTTP_400_BAD_REQUEST)
        account = MonitoredAccount.objects.filter(platform=platform, identifier=identifier).first()
        return Response({"account": account_summary(account) if account else None})


class ReportSerializer(serializers.Serializer):
    platform = serializers.ChoiceField(choices=PLATFORMS)
    identifier = serializers.CharField(max_length=200)
    category = serializers.ChoiceField(choices=AccountReport.Category.values)
    evidence_text = serializers.CharField(min_length=10, max_length=5000)
    share_message = serializers.BooleanField(default=False)

    def validate(self, attrs):
        identifier = normalize_account(attrs["platform"], attrs["identifier"])
        if not identifier:
            raise serializers.ValidationError({"identifier": "Enter a valid account or phone number."})
        attrs["identifier"] = identifier
        return attrs


class ReportView(APIView):
    """POST /api/account-watch/reports/ → report an account (anonymous allowed)."""

    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = ReportSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        key = reporter_key(request)

        since = timezone.now() - timedelta(days=1)
        if AccountReport.objects.filter(reporter_key=key, created_at__gte=since).count() >= DAILY_REPORT_LIMIT:
            return Response(
                {"detail": "You've reached today's report limit. Please try again tomorrow."},
                status=status.HTTP_429_TOO_MANY_REQUESTS,
            )

        identity = get_identity(request)
        try:
            with transaction.atomic():
                account, _ = MonitoredAccount.objects.get_or_create(platform=data["platform"], identifier=data["identifier"])
                AccountReport.objects.create(
                    account=account,
                    category=data["category"],
                    evidence_text=data["evidence_text"],
                    share_message=data["share_message"],
                    user=identity.user,
                    reporter_key=key,
                )
        except IntegrityError:
            return Response({"detail": "You already reported this account."}, status=status.HTTP_409_CONFLICT)

        summary = account_summary(account)
        return Response({"report_count": summary["report_count"] if summary else 0}, status=status.HTTP_201_CREATED)
