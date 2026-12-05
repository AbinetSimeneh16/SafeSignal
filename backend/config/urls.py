"""Root URL configuration for SafeSignal."""
from django.contrib import admin
from django.urls import include, path
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from apps.moderation.views import AssistantView


@api_view(["GET"])
@permission_classes([AllowAny])
def health_check(request):
    """Lightweight health check endpoint for smoke testing."""
    return Response({"status": "ok", "service": "safesignal-backend"})


urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/health/", health_check, name="health-check"),
    path("api/auth/", include("apps.users.urls")),
    path("api/account-watch/", include("apps.account_watch.urls")),
    path("api/incidents/", include("apps.incidents.urls")),
    path("api/emergency/", include("apps.emergency.urls")),
    path("api/community/", include("apps.community.urls")),
    path("api/moderation/", include("apps.moderation.urls")),
    path("api/assistant/chat/", AssistantView.as_view(), name="assistant-chat"),
    path("api/partners/", include("apps.partners.urls")),
    path("api/ussd/", include("apps.ussd.urls")),
]
