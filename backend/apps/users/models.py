import uuid

from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    """Custom SafeSignal user model using UUID primary keys."""

    class Language(models.TextChoices):
        ENGLISH = "en", "English"
        AMHARIC = "am", "Amharic"
        OROMO = "om", "Afaan Oromoo"
        TIGRINYA = "ti", "Tigrinya"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    # Optional: people can sign up without an email. Unique when given.
    email = models.EmailField(unique=True, null=True, blank=True)
    preferred_language = models.CharField(
        max_length=10,
        choices=Language.choices,
        default=Language.ENGLISH,
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "users"

    def __str__(self):
        return self.username


class Preference(models.Model):
    """Privacy and app settings (mirrors frontend/src/services/settings.js)."""

    class QuickExit(models.TextChoices):
        WEATHER = "weather", "Weather search"
        NEWS = "news", "BBC News Amharic"
        RECIPES = "recipes", "Ethiopian recipes"

    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="preference")
    quick_exit = models.CharField(max_length=20, choices=QuickExit.choices, default=QuickExit.WEATHER)
    share_incidents_by_default = models.BooleanField(default=True)
    blur_sensitive = models.BooleanField(default=True)
    # 0 = keep until the user deletes them
    auto_delete_days = models.PositiveIntegerField(default=30)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "user_preferences"

    def __str__(self):
        return f"Preferences of {self.user}"


class Consent(models.Model):
    """A record each time the user grants or withdraws consent (kept for accountability)."""

    class ConsentType(models.TextChoices):
        PRIVACY_POLICY = "PRIVACY_POLICY", "Privacy policy"
        SHARE_INCIDENTS = "SHARE_INCIDENTS", "Share incidents in anonymous alerts"
        STORE_MESSAGES = "STORE_MESSAGES", "Store message text"
        LOCATION = "LOCATION", "Share location in alerts"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="consents")
    consent_type = models.CharField(max_length=40, choices=ConsentType.choices)
    is_granted = models.BooleanField()
    policy_version = models.CharField(max_length=20, default="1.0")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "user_consents"
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.user} {self.consent_type}={self.is_granted}"
