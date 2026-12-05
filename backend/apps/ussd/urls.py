from django.urls import path

from .views import UssdView

urlpatterns = [path("", UssdView.as_view(), name="ussd")]
