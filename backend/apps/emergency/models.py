import uuid

from django.contrib.auth.hashers import check_password, make_password
from django.db import models

from apps.common.models import OwnedModel


class SafetyPin(OwnedModel):
    """Safe PIN and emergency (duress) PIN, stored only as hashes."""

    safe_pin_hash = models.CharField(max_length=200)
    duress_pin_hash = models.CharField(max_length=200)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "safety_pins"

    def set_pins(self, safe_pin, duress_pin):
        self.safe_pin_hash = make_password(safe_pin)
        self.duress_pin_hash = make_password(duress_pin)

    def verify(self, pin):
        """Returns "safe", "duress" or None. (Not named check(): Django uses that name on models.)"""
        if check_password(pin, self.safe_pin_hash):
            return "safe"
        if check_password(pin, self.duress_pin_hash):
            return "duress"
        return None


class EmergencyContact(OwnedModel):
    class Channel(models.TextChoices):
        SMS = "SMS", "SMS"
        TELEGRAM = "TELEGRAM", "Telegram"
        EMAIL = "EMAIL", "Email"

    class Status(models.TextChoices):
        PENDING = "PENDING", "Waiting for them to accept"
        ACCEPTED = "ACCEPTED", "Accepted"
        DECLINED = "DECLINED", "Declined"

    name = models.CharField(max_length=80)
    relationship = models.CharField(max_length=60, blank=True)
    channel = models.CharField(max_length=10, choices=Channel.choices)
    destination = models.CharField(max_length=150)
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.PENDING)
    # Secret part of the link the contact opens to accept.
    invite_token = models.UUIDField(default=uuid.uuid4, unique=True, editable=False)
    accepted_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = "emergency_contacts"
        ordering = ["created_at"]

    def __str__(self):
        return f"{self.name} ({self.channel})"


class SafetyCheckin(OwnedModel):
    class Status(models.TextChoices):
        ACTIVE = "ACTIVE", "Active"
        CONFIRMED = "CONFIRMED", "Confirmed safe"
        CANCELLED = "CANCELLED", "Cancelled"
        ALERTED = "ALERTED", "Contact alerted"

    contact = models.ForeignKey(EmergencyContact, on_delete=models.CASCADE, related_name="checkins")
    scheduled_at = models.DateTimeField()
    grace_period_minutes = models.PositiveSmallIntegerField(default=10)
    message = models.CharField(max_length=300, blank=True)
    share_location = models.BooleanField(default=False)
    latitude = models.DecimalField(max_digits=8, decimal_places=5, null=True, blank=True)
    longitude = models.DecimalField(max_digits=8, decimal_places=5, null=True, blank=True)
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.ACTIVE)
    failed_pin_attempts = models.PositiveSmallIntegerField(default=0)
    # The user has seen the "we alerted your contact" screen and closed it.
    dismissed = models.BooleanField(default=False)
    finished_at = models.DateTimeField(null=True, blank=True)
    alerted_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = "safety_checkins"
        ordering = ["-created_at"]
        indexes = [models.Index(fields=["status", "scheduled_at"])]

    def __str__(self):
        return f"Check-in until {self.scheduled_at:%Y-%m-%d %H:%M} ({self.status})"


class Notification(models.Model):
    """Every message SafeSignal sends to a trusted contact (useful for the demo and for audits)."""

    class Kind(models.TextChoices):
        INVITE = "INVITE", "Invitation"
        ALERT = "ALERT", "Missed check-in alert"
        EMERGENCY = "EMERGENCY", "Emergency PIN alert"

    class Status(models.TextChoices):
        SENT = "SENT", "Sent"
        FAILED = "FAILED", "Failed"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    contact = models.ForeignKey(EmergencyContact, null=True, on_delete=models.SET_NULL, related_name="notifications")
    checkin = models.ForeignKey(SafetyCheckin, null=True, blank=True, on_delete=models.SET_NULL, related_name="notifications")
    kind = models.CharField(max_length=10, choices=Kind.choices)
    channel = models.CharField(max_length=10)
    destination = models.CharField(max_length=150)
    body = models.TextField()
    status = models.CharField(max_length=10, choices=Status.choices)
    error = models.CharField(max_length=300, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "notifications"
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.kind} → {self.channel} {self.destination} ({self.status})"
