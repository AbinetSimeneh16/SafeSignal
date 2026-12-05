from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from . import views

urlpatterns = [
    path("token/", TokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path("register/", views.RegisterView.as_view(), name="register"),
    path("me/", views.MeView.as_view(), name="me"),
    path("device-data/", views.DeviceDataView.as_view(), name="device-data"),
    path("preferences/", views.PreferenceView.as_view(), name="preferences"),
    path("consents/", views.ConsentView.as_view(), name="consents"),
]
