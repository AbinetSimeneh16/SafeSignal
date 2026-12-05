from django.urls import path

from . import views

urlpatterns = [
    path("", views.IncidentListView.as_view(), name="incidents"),
    path("categories/", views.CategoriesView.as_view(), name="incident-categories"),
    path("summary/", views.AreaSummaryView.as_view(), name="incident-summary"),
    path("<uuid:pk>/", views.IncidentDetailView.as_view(), name="incident-detail"),
]
