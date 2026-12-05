from django.urls import path

from . import views

urlpatterns = [
    path("pins/", views.PinsView.as_view(), name="emergency-pins"),
    path("contacts/", views.ContactListView.as_view(), name="emergency-contacts"),
    path("contacts/<uuid:pk>/", views.ContactDetailView.as_view(), name="emergency-contact-detail"),
    path("contacts/accept/<uuid:token>/", views.AcceptInviteView.as_view(), name="emergency-contact-accept"),
    path("checkins/", views.CheckinListView.as_view(), name="emergency-checkins"),
    path("checkins/<uuid:pk>/extend/", views.CheckinExtendView.as_view(), name="emergency-checkin-extend"),
    path("checkins/<uuid:pk>/confirm/", views.CheckinFinishView.as_view(action="confirm"), name="emergency-checkin-confirm"),
    path("checkins/<uuid:pk>/cancel/", views.CheckinFinishView.as_view(action="cancel"), name="emergency-checkin-cancel"),
    path("checkins/<uuid:pk>/dismiss/", views.CheckinDismissView.as_view(), name="emergency-checkin-dismiss"),
]
