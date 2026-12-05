import uuid


def delete_all_data(identity):
    """
    Permanently delete everything owned by this user or device.

    Account reports are kept as anonymous counts (so a scam warning doesn't
    disappear), but every link to the person is removed.
    Imports are inside the function so each app stays independent.
    """
    from apps.account_watch.models import AccountReport
    from apps.community.models import CommunityComment, CommunityPost, ModerationReport, PostSupport
    from apps.emergency.models import EmergencyContact, SafetyCheckin, SafetyPin
    from apps.incidents.models import Incident
    from apps.partners.models import Referral

    owner = identity.owner_filter()

    Incident.objects.filter(owner).delete()
    Referral.objects.filter(owner).delete()
    SafetyCheckin.objects.filter(owner).delete()
    EmergencyContact.objects.filter(owner).delete()
    SafetyPin.objects.filter(owner).delete()
    CommunityComment.objects.filter(owner).delete()
    CommunityPost.objects.filter(owner).delete()

    key = identity.key
    if key:
        PostSupport.objects.filter(supporter_key=key).delete()
        ModerationReport.objects.filter(reporter_key=key).delete()
        for report in AccountReport.objects.filter(reporter_key=key):
            report.reporter_key = f"deleted:{uuid.uuid4()}"
            report.user = None
            report.save(update_fields=["reporter_key", "user"])
