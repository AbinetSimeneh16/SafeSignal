from django.contrib import admin

from .models import AccountReport, MonitoredAccount


class AccountReportInline(admin.TabularInline):
    model = AccountReport
    extra = 0
    fields = ("category", "status", "evidence_text", "share_message", "created_at")
    readonly_fields = ("created_at",)


@admin.register(MonitoredAccount)
class MonitoredAccountAdmin(admin.ModelAdmin):
    list_display = ("platform", "identifier", "created_at")
    list_filter = ("platform",)
    search_fields = ("identifier",)
    inlines = [AccountReportInline]


@admin.register(AccountReport)
class AccountReportAdmin(admin.ModelAdmin):
    """Moderators can reject false reports here so they stop counting."""

    list_display = ("account", "category", "status", "created_at")
    list_filter = ("status", "category", "account__platform")
    search_fields = ("account__identifier", "evidence_text")
    list_editable = ("status",)
    exclude = ("reporter_key", "user")
