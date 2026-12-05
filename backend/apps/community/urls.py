from django.urls import path

from . import views

urlpatterns = [
    path("posts/", views.PostListView.as_view(), name="community-posts"),
    path("posts/<uuid:pk>/comments/", views.CommentListView.as_view(), name="community-comments"),
    path("posts/<uuid:pk>/support/", views.SupportView.as_view(), name="community-support"),
    path("moderation-reports/", views.ModerationReportView.as_view(), name="community-moderation"),
]
