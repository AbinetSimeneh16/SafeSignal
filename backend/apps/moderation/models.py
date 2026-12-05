import uuid

from django.db import models


class CodedTerm(models.Model):
    """
    A code word or disguised slur suggested by a user. Once a moderator approves it,
    the message checker (website, server, extension) starts catching it.
    """

    class Category(models.TextChoices):
        THREAT = "THREAT", "Threat of violence"
        BLACKMAIL = "BLACKMAIL", "Blackmail"
        STALKING = "STALKING", "Stalking or monitoring"
        HARASSMENT = "HARASSMENT", "Harassment, insult or slur"
        SCAM = "SCAM", "Money scam"
        PHISHING = "PHISHING", "Phishing"

    class Language(models.TextChoices):
        AM = "am", "Amharic (Ge'ez script)"
        AM_LATN = "am-Latn", "Amharic in Latin letters"
        OM = "om", "Afaan Oromoo"
        TI = "ti", "Tigrinya (Ge'ez script)"
        TI_LATN = "ti-Latn", "Tigrinya in Latin letters"
        EN = "en", "English"
        MIXED = "mixed", "Mixed languages"
        OTHER = "other", "Other"

    class Status(models.TextChoices):
        PENDING = "PENDING", "Waiting for review"
        APPROVED = "APPROVED", "Approved (being detected)"
        REJECTED = "REJECTED", "Rejected"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    term = models.CharField(max_length=80)
    category = models.CharField(max_length=20, choices=Category.choices)
    language = models.CharField(max_length=10, choices=Language.choices, default=Language.AM)
    meaning = models.CharField(max_length=300, blank=True, help_text="What it means or how it is used (helps moderators).")
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.PENDING)
    suggested_by_key = models.CharField(max_length=80, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    reviewed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = "coded_terms"
        ordering = ["status", "-created_at"]
        constraints = [models.UniqueConstraint(fields=["term", "category"], name="unique_coded_term")]

    def __str__(self):
        return f"{self.term} ({self.category}, {self.status})"
