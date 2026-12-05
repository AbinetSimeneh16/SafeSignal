from django.db import models

from apps.common.models import OwnedModel

AREAS = [
    ("ADDIS_KETEMA", "Addis Ketema"),
    ("AKAKY_KALITI", "Akaky Kaliti"),
    ("ARADA", "Arada"),
    ("BOLE", "Bole"),
    ("GULELE", "Gulele"),
    ("KIRKOS", "Kirkos"),
    ("KOLFE_KERANIO", "Kolfe Keranio"),
    ("LEMI_KURA", "Lemi Kura"),
    ("LIDETA", "Lideta"),
    ("NIFAS_SILK_LAFTO", "Nifas Silk-Lafto"),
    ("YEKA", "Yeka"),
]


class Incident(OwnedModel):
    """
    One incident a person reported. The description and landmark are private
    to the owner. Others only ever see aggregated counts per area (see the summary view).
    """

    class Category(models.TextChoices):
        VERBAL_HARASSMENT = "VERBAL_HARASSMENT", "Verbal harassment or catcalling"
        PHYSICAL_HARASSMENT = "PHYSICAL_HARASSMENT", "Unwanted touching"
        FOLLOWED = "FOLLOWED", "Being followed"
        THEFT = "THEFT", "Theft or robbery"
        UNSAFE_TRANSPORT = "UNSAFE_TRANSPORT", "Unsafe taxi or ride"
        UNSAFE_PLACE = "UNSAFE_PLACE", "Unsafe place"
        ONLINE_MEETUP = "ONLINE_MEETUP", "Unsafe meeting with someone from online"
        OTHER = "OTHER", "Something else"

    class Visibility(models.TextChoices):
        COMMUNITY = "COMMUNITY", "Counted in anonymous area alerts"
        PRIVATE = "PRIVATE", "Private"

    class Status(models.TextChoices):
        APPROVED = "APPROVED", "Approved (counted)"
        REJECTED = "REJECTED", "Rejected (not counted)"

    category = models.CharField(max_length=30, choices=Category.choices)
    area_name = models.CharField(max_length=30, choices=AREAS)
    location_description = models.CharField(max_length=120, blank=True)
    description = models.TextField()
    incident_date = models.DateTimeField()
    visibility = models.CharField(max_length=10, choices=Visibility.choices, default=Visibility.COMMUNITY)
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.APPROVED)

    class Meta:
        db_table = "incidents"
        ordering = ["-incident_date"]
        indexes = [models.Index(fields=["area_name", "incident_date"])]

    def __str__(self):
        return f"{self.get_category_display()} in {self.get_area_name_display()}"
