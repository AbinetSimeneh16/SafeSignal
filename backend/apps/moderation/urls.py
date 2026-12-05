from django.urls import path

from . import views

urlpatterns = [
    path("status/", views.StatusView.as_view(), name="moderation-status"),
    path("check/", views.CheckView.as_view(), name="moderation-check"),
    path("ai-check/", views.AICheckView.as_view(), name="moderation-ai-check"),
    path("terms/", views.TermsView.as_view(), name="moderation-terms"),
    path("terms/suggest/", views.SuggestTermView.as_view(), name="moderation-suggest-term"),
]
