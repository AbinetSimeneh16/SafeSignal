from django.db import transaction
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView

from apps.common.identity import get_identity

from .models import Consent, Preference
from .serializers import ConsentSerializer, PreferenceSerializer, RegisterSerializer, UserSerializer
from .services import delete_all_data


class RegisterView(generics.CreateAPIView):
    """POST /api/auth/register/ → create an account (email optional)."""

    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "register"


class MeView(APIView):
    """GET/PATCH/DELETE /api/auth/me/ → your profile; DELETE permanently deletes the account and data."""

    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        return Response(UserSerializer(request.user).data)

    def patch(self, request):
        serializer = UserSerializer(request.user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    def delete(self, request):
        with transaction.atomic():
            delete_all_data(get_identity(request))
            request.user.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class DeviceDataView(APIView):
    """DELETE /api/auth/device-data/ → delete everything linked to this anonymous device."""

    permission_classes = [permissions.AllowAny]

    def delete(self, request):
        identity = get_identity(request)
        if identity.user is None and identity.device_key:
            with transaction.atomic():
                delete_all_data(identity)
        return Response(status=status.HTTP_204_NO_CONTENT)


class PreferenceView(APIView):
    """GET/PATCH /api/auth/preferences/"""

    permission_classes = [permissions.IsAuthenticated]

    def _preference(self, request):
        preference, _ = Preference.objects.get_or_create(user=request.user)
        return preference

    def get(self, request):
        return Response(PreferenceSerializer(self._preference(request)).data)

    def patch(self, request):
        serializer = PreferenceSerializer(self._preference(request), data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


class ConsentView(generics.ListCreateAPIView):
    """GET/POST /api/auth/consents/ → history of consent choices; POST records a new one."""

    serializer_class = ConsentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Consent.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
