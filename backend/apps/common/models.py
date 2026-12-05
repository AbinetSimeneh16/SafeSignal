import uuid

from django.conf import settings
from django.db import models


class OwnedModel(models.Model):
    """
    Base for data that belongs to one person: either a signed-in user or an
    anonymous device (see apps/common/identity.py). Deleting the user deletes the data.
    """

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.CASCADE,
        related_name="%(app_label)s_%(class)s_set",
    )
    device_key = models.CharField(max_length=64, null=True, blank=True, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        abstract = True
