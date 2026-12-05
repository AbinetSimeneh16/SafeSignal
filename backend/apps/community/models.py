import uuid

from django.db import models

from apps.common.models import OwnedModel


class CommunityPost(OwnedModel):
    class Topic(models.TextChoices):
        SUPPORT = "SUPPORT", "Support"
        SAFETY_TIPS = "SAFETY_TIPS", "Safety tips"
        SCAM_ALERTS = "SCAM_ALERTS", "Scam alerts"
        QUESTIONS = "QUESTIONS", "Questions"

    class Status(models.TextChoices):
        VISIBLE = "VISIBLE", "Visible"
        REVIEW = "REVIEW", "Held for review (AI or word list)"
        HIDDEN = "HIDDEN", "Hidden (reported or removed)"

    topic = models.CharField(max_length=20, choices=Topic.choices)
    body = models.TextField(max_length=1000)
    content_warning = models.BooleanField(default=False)
    # Anonymous nickname chosen on the device, e.g. "Brave Lily 39".
    nickname = models.CharField(max_length=40)
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.VISIBLE)
    moderation_note = models.CharField(max_length=250, blank=True)

    class Meta:
        db_table = "community_posts"
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.nickname}: {self.body[:40]}"


class CommunityComment(OwnedModel):
    post = models.ForeignKey(CommunityPost, on_delete=models.CASCADE, related_name="comments")
    nickname = models.CharField(max_length=40)
    body = models.TextField(max_length=500)
    status = models.CharField(
        max_length=10, choices=CommunityPost.Status.choices, default=CommunityPost.Status.VISIBLE
    )
    moderation_note = models.CharField(max_length=250, blank=True)

    class Meta:
        db_table = "community_comments"
        ordering = ["created_at"]

    def __str__(self):
        return f"{self.nickname}: {self.body[:40]}"


class PostSupport(models.Model):
    """An "I support you" on a post. One per person/device."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    post = models.ForeignKey(CommunityPost, on_delete=models.CASCADE, related_name="supports")
    supporter_key = models.CharField(max_length=80)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "community_post_supports"
        constraints = [models.UniqueConstraint(fields=["post", "supporter_key"], name="one_support_per_person")]


class ModerationReport(models.Model):
    class TargetType(models.TextChoices):
        POST = "POST", "Post"
        COMMENT = "COMMENT", "Comment"

    class Reason(models.TextChoices):
        HARASSMENT = "HARASSMENT", "Harassment or bullying"
        PERSONAL_INFO = "PERSONAL_INFO", "Shares personal information"
        SPAM = "SPAM", "Spam or scam"
        HARMFUL = "HARMFUL", "Harmful or dangerous"
        OTHER = "OTHER", "Other"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    target_type = models.CharField(max_length=10, choices=TargetType.choices)
    target_id = models.UUIDField()
    reason = models.CharField(max_length=20, choices=Reason.choices)
    description = models.CharField(max_length=500, blank=True)
    reporter_key = models.CharField(max_length=80)
    resolved = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "moderation_reports"
        ordering = ["resolved", "-created_at"]
        constraints = [
            models.UniqueConstraint(fields=["target_type", "target_id", "reporter_key"], name="one_flag_per_person")
        ]

    def __str__(self):
        return f"{self.target_type} {self.target_id} – {self.reason}"
