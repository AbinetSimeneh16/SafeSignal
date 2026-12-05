from django.contrib import admin
from django.utils import timezone

from .models import CodedTerm


@admin.register(CodedTerm)
class CodedTermAdmin(admin.ModelAdmin):
    """Approve suggested code words so the checker starts catching them."""

    list_display = ("term", "category", "language", "meaning", "status", "created_at")
    list_filter = ("status", "category", "language")
    search_fields = ("term", "meaning")
    list_editable = ("status",)
    exclude = ("suggested_by_key",)
    actions = ["approve", "reject"]

    @admin.action(description="Approve selected code words")
    def approve(self, request, queryset):
        queryset.update(status=CodedTerm.Status.APPROVED, reviewed_at=timezone.now())

    @admin.action(description="Reject selected code words")
    def reject(self, request, queryset):
        queryset.update(status=CodedTerm.Status.REJECTED, reviewed_at=timezone.now())
