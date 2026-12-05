from django.urls import path

from . import views

urlpatterns = [
    path("organizations/", views.OrganizationListView.as_view(), name="partner-organizations"),
    path("referrals/", views.ReferralListView.as_view(), name="partner-referrals"),
    path("referrals/<uuid:pk>/", views.ReferralDetailView.as_view(), name="partner-referral-detail"),
    path("me/", views.PartnerMeView.as_view(), name="partner-me"),
    path("me/key/", views.PartnerKeyView.as_view(), name="partner-key"),
    path("inbox/", views.InboxView.as_view(), name="partner-inbox"),
    path("inbox/<uuid:pk>/", views.InboxDetailView.as_view(), name="partner-inbox-detail"),
    path("stats/", views.StatsView.as_view(), name="partner-stats"),
]
