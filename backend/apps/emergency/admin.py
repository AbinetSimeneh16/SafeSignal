from django.contrib import admin

from .models import EmergencyContact, Notification, SafetyCheckin, SafetyPin


@admin.register(EmergencyContact)
class EmergencyContactAdmin(admin.ModelAdmin):
    list_display = ("name", "channel", "destination", "status", "created_at")
    list_filter = ("status", "channel")
    readonly_fields = ("invite_token", "accepted_at", "created_at")
    exclude = ("device_key",)


@admin.register(SafetyCheckin)
class SafetyCheckinAdmin(admin.ModelAdmin):
    list_display = ("contact", "scheduled_at", "grace_period_minutes", "status", "alerted_at", "created_at")
    list_filter = ("status",)
    exclude = ("device_key",)


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    """Every message sent to trusted contacts. Handy to show judges what was sent."""

    list_display = ("kind", "channel", "destination", "status", "created_at")
    list_filter = ("kind", "status", "channel")
    readonly_fields = [field.name for field in Notification._meta.fields]


@admin.register(SafetyPin)
class SafetyPinAdmin(admin.ModelAdmin):
    list_display = ("user", "created_at", "updated_at")
    exclude = ("safe_pin_hash", "duress_pin_hash", "device_key")
