import uuid

from django.conf import settings
from django.db import models

from apps.common.models import OwnedModel


class Organization(models.Model):
    """A support organization: NGO, legal aid, counselling, police unit, university office…"""

    class Kind(models.TextChoices):
        NGO = "NGO", "Women's organization / NGO"
        LEGAL = "LEGAL", "Legal aid"
        COUNSELING = "COUNSELING", "Counselling / mental health"
        POLICE = "POLICE", "Police / gender unit"
        HEALTH = "HEALTH", "Health / one-stop centre"
        UNIVERSITY = "UNIVERSITY", "School / university office"
        HOTLINE = "HOTLINE", "Hotline"
        OTHER = "OTHER", "Other"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=150)
    kind = models.CharField(max_length=20, choices=Kind.choices)
    description = models.TextField(blank=True)
    services = models.CharField(max_length=250, blank=True, help_text="e.g. legal advice, shelter, counselling")
    languages = models.CharField(max_length=100, blank=True, help_text="e.g. Amharic, English, Tigrinya")
    phone = models.CharField(max_length=40, blank=True)
    email = models.EmailField(blank=True)
    website = models.URLField(blank=True)
    address = models.CharField(max_length=200, blank=True)
    # Only verified organizations are shown to users. Check every detail before ticking this.
    is_verified = models.BooleanField(default=False)
    # Example organizations created by seed_demo for presenting; clearly labelled in the app.
    is_demo = models.BooleanField(default=False)
    accepts_referrals = models.BooleanField(default=False)
    members = models.ManyToManyField(settings.AUTH_USER_MODEL, blank=True, related_name="partner_organizations")
    # End-to-end encryption: public key (JWK) created in a staff member's browser.
    # The matching private key never leaves their device, so the server can't read encrypted reports.
    public_key = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "organizations"
        ordering = ["name"]

    def __str__(self):
        return self.name


class Referral(OwnedModel):
    """
    A woman chose to send her evidence report to an organization.
    Nothing is shared without her explicit consent, and she can withdraw it.
    """

    class ContactMethod(models.TextChoices):
        PHONE = "PHONE", "Phone call"
        SMS = "SMS", "SMS"
        TELEGRAM = "TELEGRAM", "Telegram"
        EMAIL = "EMAIL", "Email"
        NONE = "NONE", "Don't contact me, just keep the report"

    class Status(models.TextChoices):
        NEW = "NEW", "New"
        IN_PROGRESS = "IN_PROGRESS", "In progress"
        CLOSED = "CLOSED", "Closed"

    organization = models.ForeignKey(Organization, on_delete=models.CASCADE, related_name="referrals")
    message = models.TextField(max_length=2000, blank=True)
    contact_method = models.CharField(max_length=10, choices=ContactMethod.choices, default=ContactMethod.NONE)
    contact_detail = models.CharField(max_length=150, blank=True)
    safe_times = models.CharField(max_length=150, blank=True, help_text="When it's safe to contact her")
    evidence_html = models.TextField(blank=True)
    # When the organization has a public key, everything she writes (message, contact details,
    # evidence) is encrypted in her browser and stored here; the fields above stay empty.
    encrypted_payload = models.TextField(blank=True)
    is_encrypted = models.BooleanField(default=False)
    evidence_fingerprint = models.CharField(max_length=64, blank=True)
    consent_given_at = models.DateTimeField()
    status = models.CharField(max_length=12, choices=Status.choices, default=Status.NEW)
    organization_reply = models.TextField(blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "referrals"
        ordering = ["-created_at"]

    def __str__(self):
        return f"Referral to {self.organization} ({self.status})"
