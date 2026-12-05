import json
from collections import Counter
from datetime import timedelta

from django.db.models import Count
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import permissions, serializers, status
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView

from apps.common.views import require_identity

from .models import Organization, Referral

# Any statistic smaller than this is hidden, so no single person can be identified.
MIN_COUNT = 3


class OrganizationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Organization
        fields = [
            "id", "name", "kind", "description", "services", "languages",
            "phone", "email", "website", "address", "is_demo", "accepts_referrals", "public_key",
        ]


class OrganizationListView(APIView):
    """GET /api/partners/organizations/[?referrals=true] → verified organizations (and labelled demo ones)."""

    permission_classes = [permissions.AllowAny]

    def get(self, request):
        organizations = Organization.objects.filter(is_verified=True) | Organization.objects.filter(is_demo=True)
        if request.query_params.get("referrals") == "true":
            organizations = organizations.filter(accepts_referrals=True)
        return Response(OrganizationSerializer(organizations.distinct().order_by("is_demo", "name"), many=True).data)


# ---------------------------------------------------------------- the woman's side


class ReferralCreateSerializer(serializers.ModelSerializer):
    organization_id = serializers.UUIDField()
    consent = serializers.BooleanField(write_only=True)

    class Meta:
        model = Referral
        fields = [
            "organization_id", "message", "contact_method", "contact_detail", "safe_times",
            "evidence_html", "evidence_fingerprint", "encrypted_payload", "consent",
        ]
        extra_kwargs = {"evidence_html": {"required": False}, "encrypted_payload": {"required": False}}

    def validate_consent(self, value):
        if value is not True:
            raise serializers.ValidationError("Your consent is needed to share the report.")
        return value

    def validate_evidence_html(self, value):
        if len(value) > 15_000_000:
            raise serializers.ValidationError("The report is too large. Remove some images and try again.")
        return value

    def validate_encrypted_payload(self, value):
        if len(value) > 20_000_000:
            raise serializers.ValidationError("The report is too large. Remove some images and try again.")
        if value:
            try:
                data = json.loads(value)
            except ValueError:
                raise serializers.ValidationError("Invalid encrypted report.")
            if not isinstance(data, dict) or not all(key in data for key in ("key", "iv", "data")):
                raise serializers.ValidationError("Invalid encrypted report.")
        return value

    def validate(self, attrs):
        if attrs.get("encrypted_payload"):
            # Encrypted: the server must not receive any readable copy.
            for field in ("message", "contact_detail", "safe_times", "evidence_html"):
                attrs[field] = ""
            attrs["contact_method"] = Referral.ContactMethod.NONE
            return attrs
        if not attrs.get("evidence_html", "").strip():
            raise serializers.ValidationError({"evidence_html": "The evidence report is missing."})
        if attrs.get("contact_method", "NONE") != "NONE" and not attrs.get("contact_detail", "").strip():
            raise serializers.ValidationError({"contact_detail": "Tell them how to reach you, or choose 'Don't contact me'."})
        return attrs


class MyReferralSerializer(serializers.ModelSerializer):
    organization = OrganizationSerializer(read_only=True)

    class Meta:
        model = Referral
        fields = ["id", "organization", "message", "contact_method", "is_encrypted", "status", "organization_reply", "created_at", "updated_at"]


class ReferralListView(APIView):
    """GET → my referrals and their status/replies; POST → send my evidence report to an organization (with consent)."""

    permission_classes = [permissions.AllowAny]
    throttle_scope = "referral"

    def get_throttles(self):
        return [ScopedRateThrottle()] if self.request.method == "POST" else super().get_throttles()

    def get(self, request):
        identity = require_identity(request)
        referrals = Referral.objects.filter(identity.owner_filter()).select_related("organization")
        return Response(MyReferralSerializer(referrals, many=True).data)

    def post(self, request):
        identity = require_identity(request)
        serializer = ReferralCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        organization = Organization.objects.filter(pk=data.pop("organization_id"), accepts_referrals=True).first()
        if not organization or not (organization.is_verified or organization.is_demo):
            return Response({"detail": "This organization can't receive reports."}, status=status.HTTP_400_BAD_REQUEST)
        data.pop("consent")
        encrypted = bool(data.get("encrypted_payload"))
        if organization.public_key and not encrypted:
            return Response(
                {"detail": "This organization only accepts end-to-end encrypted reports."}, status=status.HTTP_400_BAD_REQUEST
            )
        data["is_encrypted"] = encrypted
        referral = Referral.objects.create(
            **identity.owner_fields(), organization=organization, consent_given_at=timezone.now(), **data
        )
        return Response(MyReferralSerializer(referral).data, status=status.HTTP_201_CREATED)


class ReferralDetailView(APIView):
    """DELETE /api/partners/referrals/<id>/ → withdraw (deletes the shared report)."""

    permission_classes = [permissions.AllowAny]

    def delete(self, request, pk):
        identity = require_identity(request)
        get_object_or_404(Referral.objects.filter(identity.owner_filter()), pk=pk).delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


# ---------------------------------------------------------------- the organization's side


class IsPartnerMember(permissions.BasePermission):
    message = "Only staff of a partner organization can see this."

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.partner_organizations.exists())


class PartnerMeView(APIView):
    """GET /api/partners/me/ → organizations the signed-in user works for (empty for everyone else)."""

    permission_classes = [permissions.AllowAny]

    def get(self, request):
        if not request.user.is_authenticated:
            return Response({"organizations": []})
        return Response({"organizations": OrganizationSerializer(request.user.partner_organizations.all(), many=True).data})


class InboxReferralSerializer(serializers.ModelSerializer):
    organization_name = serializers.CharField(source="organization.name", read_only=True)
    organization_id = serializers.UUIDField(source="organization.id", read_only=True)

    class Meta:
        model = Referral
        fields = [
            "id", "organization_id", "organization_name", "message", "contact_method", "contact_detail", "safe_times",
            "evidence_fingerprint", "is_encrypted", "status", "organization_reply", "created_at", "updated_at",
        ]
        read_only_fields = [
            "id", "organization_id", "organization_name", "message", "contact_method", "contact_detail", "safe_times",
            "evidence_fingerprint", "is_encrypted", "created_at", "updated_at",
        ]


class InboxView(APIView):
    """GET /api/partners/inbox/ → referrals sent to my organization(s)."""

    permission_classes = [IsPartnerMember]

    def get(self, request):
        referrals = Referral.objects.filter(organization__in=request.user.partner_organizations.all()).select_related("organization")
        return Response(InboxReferralSerializer(referrals[:200], many=True).data)


class InboxDetailView(APIView):
    """GET (includes the evidence report) / PATCH status and reply."""

    permission_classes = [IsPartnerMember]

    def _get(self, request, pk):
        return get_object_or_404(Referral.objects.filter(organization__in=request.user.partner_organizations.all()), pk=pk)

    def get(self, request, pk):
        referral = self._get(request, pk)
        return Response({
            **InboxReferralSerializer(referral).data,
            "evidence_html": referral.evidence_html,
            "encrypted_payload": referral.encrypted_payload,
        })

    def patch(self, request, pk):
        serializer = InboxReferralSerializer(self._get(request, pk), data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


class PartnerKeyView(APIView):
    """
    PUT /api/partners/me/key/ {"organization_id", "public_key", "replace": false}
    A staff member's browser creates a key pair and uploads only the public key.
    Replacing a key means reports encrypted for the old key can only be read with the old key's backup.
    """

    permission_classes = [IsPartnerMember]

    def put(self, request):
        organization = get_object_or_404(request.user.partner_organizations.all(), pk=request.data.get("organization_id"))
        public_key = request.data.get("public_key", "")
        try:
            jwk = json.loads(public_key)
        except (TypeError, ValueError):
            return Response({"detail": "Invalid public key."}, status=status.HTTP_400_BAD_REQUEST)
        if not isinstance(jwk, dict) or jwk.get("kty") != "RSA" or not jwk.get("n") or not jwk.get("e") or "d" in jwk:
            return Response({"detail": "Invalid public key."}, status=status.HTTP_400_BAD_REQUEST)
        if organization.public_key and not request.data.get("replace"):
            return Response({"detail": "This organization already has a key."}, status=status.HTTP_409_CONFLICT)
        organization.public_key = json.dumps(jwk)
        organization.save(update_fields=["public_key"])
        return Response(OrganizationSerializer(organization).data)


def _suppress(counts: dict) -> tuple[dict, int]:
    """Hide small numbers. Returns (shown, how many cells were hidden)."""
    shown = {key: value for key, value in counts.items() if value >= MIN_COUNT}
    return shown, len(counts) - len(shown)


class StatsView(APIView):
    """
    GET /api/partners/stats/?days=90 → anonymized trends for partner organizations.
    Only counts, never content, and any number below 3 is hidden.
    """

    permission_classes = [IsPartnerMember]

    def get(self, request):
        from apps.account_watch.models import AccountReport
        from apps.community.models import CommunityPost
        from apps.emergency.models import Notification
        from apps.incidents.models import Incident
        from apps.moderation.models import CodedTerm

        try:
            days = int(request.query_params.get("days", 90))
        except ValueError:
            days = 90
        days = days if days in (30, 90, 365) else 90
        since = timezone.now() - timedelta(days=days)

        incidents = Incident.objects.filter(
            visibility=Incident.Visibility.COMMUNITY, status=Incident.Status.APPROVED, incident_date__gte=since
        )
        by_category, hidden_category = _suppress(
            dict(incidents.order_by().values("category").annotate(n=Count("id")).values_list("category", "n"))
        )
        by_area, hidden_area = _suppress(
            dict(incidents.order_by().values("area_name").annotate(n=Count("id")).values_list("area_name", "n"))
        )

        weeks = Counter()
        for incident_date in incidents.values_list("incident_date", flat=True):
            weeks[(timezone.now() - incident_date).days // 7] += 1
        trend = [weeks.get(index, 0) for index in range(min(days // 7, 12) - 1, -1, -1)]

        reports = AccountReport.objects.filter(status=AccountReport.Status.APPROVED, created_at__gte=since)
        report_categories, _ = _suppress(
            dict(reports.order_by().values("category").annotate(n=Count("id")).values_list("category", "n"))
        )
        report_platforms, _ = _suppress(
            dict(reports.order_by().values("account__platform").annotate(n=Count("id")).values_list("account__platform", "n"))
        )

        alerts = Notification.objects.filter(created_at__gte=since).exclude(kind=Notification.Kind.INVITE)
        posts = CommunityPost.objects.filter(created_at__gte=since)

        def at_least(value):
            return value if value >= MIN_COUNT else None  # None = "fewer than 3"

        my_referrals = Referral.objects.filter(organization__in=request.user.partner_organizations.all(), created_at__gte=since)
        return Response(
            {
                "days": days,
                "min_count": MIN_COUNT,
                "incidents": {
                    "total": at_least(incidents.count()),
                    "by_category": by_category,
                    "by_area": by_area,
                    "hidden_cells": hidden_category + hidden_area,
                    "weekly_trend": trend if sum(trend) >= MIN_COUNT else [],
                },
                "account_reports": {
                    "total": at_least(reports.count()),
                    "by_category": report_categories,
                    "by_platform": report_platforms,
                },
                "safety_alerts_sent": at_least(alerts.count()),
                "community": {
                    "posts": at_least(posts.count()),
                    "held_or_hidden": at_least(posts.exclude(status=CommunityPost.Status.VISIBLE).count()),
                },
                "coded_terms": {
                    "approved": CodedTerm.objects.filter(status=CodedTerm.Status.APPROVED).count(),
                    "waiting_for_review": CodedTerm.objects.filter(status=CodedTerm.Status.PENDING).count(),
                },
                "my_referrals": dict(my_referrals.order_by().values("status").annotate(n=Count("id")).values_list("status", "n")),
            }
        )
