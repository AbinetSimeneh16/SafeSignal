from datetime import timedelta

from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import permissions, serializers, status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.common.views import require_identity

from .models import AREAS, Incident

MIN_REPORTS_TO_SHOW = 3
TIME_SLOTS = ["morning", "afternoon", "evening", "night"]
ALLOWED_PERIODS = {7, 30, 90}


class IncidentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Incident
        fields = [
            "id",
            "category",
            "area_name",
            "location_description",
            "description",
            "incident_date",
            "visibility",
            "created_at",
        ]
        read_only_fields = ["id", "created_at"]

    def validate_description(self, value):
        if len(value.strip()) < 10:
            raise serializers.ValidationError("Please describe what happened (at least 10 characters).")
        return value.strip()

    def validate_incident_date(self, value):
        if value > timezone.now() + timedelta(minutes=5):
            raise serializers.ValidationError("The date can't be in the future.")
        return value


class CategoriesView(APIView):
    """GET /api/incidents/categories/ → available categories and areas."""

    permission_classes = [permissions.AllowAny]

    def get(self, request):
        return Response(
            {
                "categories": [{"code": code, "label": label} for code, label in Incident.Category.choices],
                "areas": [{"code": code, "label": label} for code, label in AREAS],
            }
        )


class IncidentListView(APIView):
    """
    GET  /api/incidents/?mine=true → your own incidents (for the evidence report)
    POST /api/incidents/           → report an incident (anonymous allowed)
    """

    permission_classes = [permissions.AllowAny]

    def get(self, request):
        identity = require_identity(request)
        incidents = Incident.objects.filter(identity.owner_filter())[:200]
        return Response(IncidentSerializer(incidents, many=True).data)

    def post(self, request):
        identity = require_identity(request)
        serializer = IncidentSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(**identity.owner_fields())
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class IncidentDetailView(APIView):
    """GET/PATCH/DELETE /api/incidents/<id>/ → only the owner can see or change it."""

    permission_classes = [permissions.AllowAny]

    def _get(self, request, pk):
        identity = require_identity(request)
        return get_object_or_404(Incident.objects.filter(identity.owner_filter()), pk=pk)

    def get(self, request, pk):
        return Response(IncidentSerializer(self._get(request, pk)).data)

    def patch(self, request, pk):
        serializer = IncidentSerializer(self._get(request, pk), data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    def delete(self, request, pk):
        self._get(request, pk).delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


def time_slot(moment):
    hour = timezone.localtime(moment, timezone.get_fixed_timezone(180)).hour  # Addis Ababa, UTC+3
    if 5 <= hour < 12:
        return "morning"
    if 12 <= hour < 17:
        return "afternoon"
    if 17 <= hour < 21:
        return "evening"
    return "night"


class AreaSummaryView(APIView):
    """
    GET /api/incidents/summary/?area=BOLE&days=30 → aggregated counts only.
    Areas with fewer than 3 shared reports return threshold_met=false and no details,
    so a single report can never point to one person.
    """

    permission_classes = [permissions.AllowAny]

    def get(self, request):
        area = (request.query_params.get("area") or "").upper()
        if area not in dict(AREAS):
            return Response({"detail": "Unknown area."}, status=status.HTTP_400_BAD_REQUEST)
        try:
            days = int(request.query_params.get("days", 30))
        except ValueError:
            days = 30
        if days not in ALLOWED_PERIODS:
            days = 30

        since = timezone.now() - timedelta(days=days)
        reports = Incident.objects.filter(
            area_name=area,
            visibility=Incident.Visibility.COMMUNITY,
            status=Incident.Status.APPROVED,
            incident_date__gte=since,
        ).values_list("category", "incident_date")
        reports = list(reports)

        if len(reports) < MIN_REPORTS_TO_SHOW:
            return Response(
                {"area_name": area, "days": days, "total": len(reports), "threshold_met": False, "categories": {}, "time_of_day": {}}
            )

        categories: dict[str, int] = {}
        time_of_day = {slot: 0 for slot in TIME_SLOTS}
        for category, incident_date in reports:
            categories[category] = categories.get(category, 0) + 1
            time_of_day[time_slot(incident_date)] += 1

        return Response(
            {
                "area_name": area,
                "days": days,
                "total": len(reports),
                "threshold_met": True,
                "categories": categories,
                "time_of_day": time_of_day,
            }
        )
