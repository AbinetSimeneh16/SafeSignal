import uuid

from django.conf import settings
from django.db import models

from apps.common.normalize import PLATFORMS


class MonitoredAccount(models.Model):
    """An account or phone number that someone reported. Identifier is always normalized."""

    Platform = models.TextChoices("Platform", " ".join(PLATFORMS))

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    platform = models.CharField(max_length=20, choices=Platform.choices)
    identifier = models.CharField(max_length=150)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "monitored_accounts"
        constraints = [models.UniqueConstraint(fields=["platform", "identifier"], name="unique_platform_identifier")]

    def __str__(self):
        return f"{self.platform}:{self.identifier}"


class AccountReport(models.Model):
    class Category(models.TextChoices):
        THREAT = "THREAT", "Threat of violence"
        BLACKMAIL = "BLACKMAIL", "Blackmail"
        STALKING = "STALKING", "Stalking or monitoring"
        HARASSMENT = "HARASSMENT", "Harassment or insults"
        SCAM = "SCAM", "Money scam"
        PHISHING = "PHISHING", "Phishing"
        OTHER = "OTHER", "Other"

    class Status(models.TextChoices):
        APPROVED = "APPROVED", "Approved (counted)"
        PENDING = "PENDING", "Pending review"
        REJECTED = "REJECTED", "Rejected (not counted)"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    account = models.ForeignKey(MonitoredAccount, on_delete=models.CASCADE, related_name="reports")
    category = models.CharField(max_length=20, choices=Category.choices)
    # The pasted message: required as evidence. Only moderators see it; it's never returned by the API.
    evidence_text = models.TextField()
    # The reporter agreed that the text may be shown to others in the future.
    share_message = models.BooleanField(default=False)
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.APPROVED)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL)
    # One key per person/device (hashed). Used for "one report per person per account".
    reporter_key = models.CharField(max_length=80)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "account_reports"
        ordering = ["-created_at"]
        constraints = [models.UniqueConstraint(fields=["account", "reporter_key"], name="one_report_per_reporter")]

    def __str__(self):
        return f"{self.account} – {self.category}"
