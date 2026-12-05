from django.contrib import admin

from .models import Incident


@admin.register(Incident)
class IncidentAdmin(admin.ModelAdmin):
    """Moderators can reject fake reports so they stop counting in area alerts."""

    list_display = ("category", "area_name", "incident_date", "visibility", "status", "created_at")
    list_filter = ("status", "visibility", "area_name", "category")
    list_editable = ("status",)
    date_hierarchy = "incident_date"
    exclude = ("device_key",)
