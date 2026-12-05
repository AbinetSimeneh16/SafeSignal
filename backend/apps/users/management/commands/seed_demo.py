"""
python manage.py seed_demo

Fills the database with the same demo data the frontend shows in demo mode,
so the real backend is ready for the pitch. Safe to run again: it replaces
its own earlier demo data and leaves real data alone.
"""
from datetime import timedelta

from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone

from apps.account_watch.models import AccountReport, MonitoredAccount
from apps.community.models import CommunityComment, CommunityPost, PostSupport
from apps.incidents.models import Incident
from apps.moderation.models import CodedTerm
from apps.partners.models import Organization

SEED_DEVICE = "seed-demo"  # device_key that marks demo rows

ACCOUNTS = [
    ("TELEGRAM", "abebe_1", {"SCAM": 10, "PHISHING": 4}, 2),
    ("PHONE", "+251911223344", {"SCAM": 9}, 1),
    ("INSTAGRAM", "fake.model.agency", {"BLACKMAIL": 4, "HARASSMENT": 2}, 5),
    ("FACEBOOK", "selam.jobs.et", {"PHISHING": 3, "SCAM": 1}, 9),
]

INCIDENTS = [
    ("BOLE", "VERBAL_HARASSMENT", [20, 44, 70, 140, 300, 410]),
    ("BOLE", "UNSAFE_TRANSPORT", [30, 96, 200, 520]),
    ("BOLE", "ONLINE_MEETUP", [60, 260]),
    ("BOLE", "THEFT", [26, 1500]),
    ("ARADA", "THEFT", [10, 80, 170]),
    ("ARADA", "FOLLOWED", [50, 330]),
    ("KIRKOS", "UNSAFE_PLACE", [22, 150, 380]),
    ("KIRKOS", "VERBAL_HARASSMENT", [90]),
    ("YEKA", "PHYSICAL_HARASSMENT", [40, 600]),
    ("LIDETA", "THEFT", [12]),
]

POSTS = [
    (
        "SCAM_ALERTS", "Steady Acacia 41", False, 3, 24,
        'Warning: there\'s a fake job offer going around on Telegram for "hotel receptionist in Dubai". They ask for a '
        "2,000 birr registration fee. I checked the account on Account Watch and others had reported it too.",
        [("Kind River 18", "Thank you! My cousin almost paid this.")],
    ),
    (
        "SUPPORT", "Quiet Lily 73", True, 6, 41,
        "Someone from my old school keeps sending me messages threatening to share a photo. I blocked them but they "
        "made a new account. I feel scared to tell my family.",
        [
            ("Wise Dove 55", "You are not alone and it's not your fault. Save screenshots before blocking, and the "
             "evidence report on the Incidents page helped me when I went to the police."),
            ("Gentle Star 12", "Telling one person you trust made it easier for me. Sending you strength. 💜"),
        ],
    ),
    (
        "SAFETY_TIPS", "Bright Sunrise 29", False, 20, 33,
        "Tip: when meeting someone from online for the first time, I set a 1-hour check-in on SafeSignal and choose a "
        "café with lots of people around. It makes me feel much calmer.",
        [],
    ),
    (
        "QUESTIONS", "Hopeful Lake 64", False, 30, 9,
        "Has anyone reported online harassment to the police in Addis? What did you bring with you?",
        [("Strong Breeze 37", "I brought printed screenshots with dates and the account names. Having everything in "
          "one document helped a lot.")],
    ),
]


class Command(BaseCommand):
    help = "Load demo data (reported accounts, area incidents, community posts) for presenting SafeSignal."

    @transaction.atomic
    def handle(self, *args, **options):
        now = timezone.now()

        # Remove earlier demo data only.
        AccountReport.objects.filter(reporter_key__startswith="seed:").delete()
        MonitoredAccount.objects.filter(reports__isnull=True).delete()
        Incident.objects.filter(device_key=SEED_DEVICE).delete()
        CommunityPost.objects.filter(device_key=SEED_DEVICE).delete()

        report_count = 0
        for platform, identifier, categories, days_ago in ACCOUNTS:
            account, _ = MonitoredAccount.objects.get_or_create(platform=platform, identifier=identifier)
            for category, count in categories.items():
                for _ in range(count):
                    report = AccountReport.objects.create(
                        account=account,
                        category=category,
                        evidence_text="Demo report created by seed_demo.",
                        reporter_key=f"seed:{report_count}",
                    )
                    # Spread report dates; the newest is `days_ago` days old.
                    AccountReport.objects.filter(pk=report.pk).update(
                        created_at=now - timedelta(days=days_ago, hours=report_count % 72)
                    )
                    report_count += 1

        incident_count = 0
        for area, category, hours_list in INCIDENTS:
            for hours in hours_list:
                incident_date = (now - timedelta(hours=hours)).replace(minute=0, second=0, microsecond=0)
                Incident.objects.create(
                    device_key=SEED_DEVICE,
                    category=category,
                    area_name=area,
                    description="Demo incident created by seed_demo.",
                    incident_date=incident_date,
                    visibility=Incident.Visibility.COMMUNITY,
                )
                incident_count += 1

        for topic, nickname, warning, hours_ago, supports, body, comments in POSTS:
            post = CommunityPost.objects.create(
                device_key=SEED_DEVICE, topic=topic, nickname=nickname, content_warning=warning, body=body
            )
            CommunityPost.objects.filter(pk=post.pk).update(created_at=now - timedelta(hours=hours_ago))
            for index in range(supports):
                PostSupport.objects.create(post=post, supporter_key=f"seed:{post.pk}:{index}")
            for comment_nickname, comment_body in comments:
                CommunityComment.objects.create(
                    post=post, device_key=SEED_DEVICE, nickname=comment_nickname, body=comment_body
                )

        # Example organizations for showing referrals and the partner dashboard. Clearly marked as demo.
        Organization.objects.filter(is_demo=True).delete()
        Organization.objects.create(
            name="SafeSignal Demo Support Centre (example)",
            kind=Organization.Kind.NGO,
            description="Example organization for the demo. Replace with real, verified organizations in the admin.",
            services="Legal advice, counselling, help reporting to platforms",
            languages="Amharic, English, Tigrinya",
            is_demo=True,
            accepts_referrals=True,
        )
        Organization.objects.create(
            name="Demo University Gender Office (example)",
            kind=Organization.Kind.UNIVERSITY,
            description="Example university office for the demo.",
            services="Academic support, reporting harassment by students or staff",
            languages="Amharic, English",
            is_demo=True,
            accepts_referrals=True,
        )
        # A pending code-word suggestion, so moderators can see the review queue.
        CodedTerm.objects.get_or_create(
            term="sh@rm00ta",
            category=CodedTerm.Category.HARASSMENT,
            defaults={"language": CodedTerm.Language.AM_LATN, "meaning": "Disguised spelling of a misogynistic slur (demo suggestion)"},
        )

        self.stdout.write(
            "To see the partner dashboard: in /admin/ → Organizations → open a demo organization → add your user as a member."
        )
        self.stdout.write(
            self.style.SUCCESS(
                f"Demo data ready: {report_count} account reports, {incident_count} incidents, {len(POSTS)} community posts."
            )
        )
