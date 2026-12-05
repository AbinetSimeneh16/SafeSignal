from django.urls import path

from . import views

urlpatterns = [
    path("analyze/", views.AnalyzeView.as_view(), name="account-watch-analyze"),
    path("accounts/", views.AccountLookupView.as_view(), name="account-watch-lookup"),
    path("reports/", views.ReportView.as_view(), name="account-watch-reports"),
]
