from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin

from .models import Consent, Preference, User


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ("username", "email", "preferred_language", "is_staff", "is_active")
    fieldsets = BaseUserAdmin.fieldsets + (
        ("SafeSignal", {"fields": ("preferred_language",)}),
    )


@admin.register(Preference)
class PreferenceAdmin(admin.ModelAdmin):
    list_display = ("user", "quick_exit", "share_incidents_by_default", "auto_delete_days", "updated_at")


@admin.register(Consent)
class ConsentAdmin(admin.ModelAdmin):
    list_display = ("user", "consent_type", "is_granted", "policy_version", "created_at")
    list_filter = ("consent_type", "is_granted")
