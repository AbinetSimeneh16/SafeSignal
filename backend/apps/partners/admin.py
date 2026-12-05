from django.contrib import admin

from .models import Organization, Referral


@admin.register(Organization)
class OrganizationAdmin(admin.ModelAdmin):
    """Add real organizations here. Only tick 'is verified' after checking every contact detail."""

    list_display = ("name", "kind", "phone", "is_verified", "is_demo", "accepts_referrals")
    list_filter = ("kind", "is_verified", "is_demo", "accepts_referrals")
    search_fields = ("name", "services")
    filter_horizontal = ("members",)


@admin.register(Referral)
class ReferralAdmin(admin.ModelAdmin):
    list_display = ("organization", "status", "is_encrypted", "contact_method", "created_at", "updated_at")
    list_filter = ("status", "organization")
    readonly_fields = ("evidence_fingerprint", "encrypted_payload", "is_encrypted", "consent_given_at", "created_at", "updated_at")
    exclude = ("device_key", "evidence_html")
