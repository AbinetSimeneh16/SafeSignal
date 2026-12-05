from django.contrib import admin

from .models import CommunityComment, CommunityPost, ModerationReport


class CommentInline(admin.TabularInline):
    model = CommunityComment
    extra = 0
    fields = ("nickname", "body", "status", "moderation_note", "created_at")
    readonly_fields = ("created_at",)


@admin.register(CommunityPost)
class CommunityPostAdmin(admin.ModelAdmin):
    """Moderators: posts held by the AI/word list or hidden by reports wait here. Set VISIBLE to publish."""

    list_display = ("nickname", "topic", "short_body", "content_warning", "status", "moderation_note", "created_at")
    list_filter = ("status", "topic", "content_warning")
    list_editable = ("status",)
    search_fields = ("body", "nickname")
    exclude = ("device_key",)
    inlines = [CommentInline]

    @admin.display(description="Post")
    def short_body(self, obj):
        return obj.body[:80]


@admin.register(ModerationReport)
class ModerationReportAdmin(admin.ModelAdmin):
    list_display = ("target_type", "target_id", "reason", "resolved", "created_at")
    list_filter = ("resolved", "reason", "target_type")
    list_editable = ("resolved",)
    exclude = ("reporter_key",)
