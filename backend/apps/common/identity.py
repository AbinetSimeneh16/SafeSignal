"""
Who is making a request?

SafeSignal works without an account. Signed-in users are identified by their
user account; everyone else by an anonymous, random device ID that the
frontend sends in the `X-SafeSignal-Device` header. The raw device ID is never
stored: only a salted SHA-256 hash of it.
"""
import hashlib
from dataclasses import dataclass
from typing import Any

from django.conf import settings
from django.db.models import Q

DEVICE_HEADER = "X-SafeSignal-Device"


def _hash(value: str) -> str:
    return hashlib.sha256(f"{settings.SECRET_KEY}:{value}".encode("utf-8")).hexdigest()


def client_ip(request) -> str:
    forwarded = request.META.get("HTTP_X_FORWARDED_FOR", "")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.META.get("REMOTE_ADDR", "") or "unknown"


@dataclass
class Identity:
    user: Any = None
    device_key: str | None = None

    @property
    def is_known(self) -> bool:
        return self.user is not None or bool(self.device_key)

    @property
    def key(self) -> str | None:
        """One stable string per person/device, e.g. for "one report per person" rules."""
        if self.user is not None:
            return f"u:{self.user.pk}"
        if self.device_key:
            return f"d:{self.device_key}"
        return None

    def owner_fields(self) -> dict:
        """Fields to set on a new object owned by this identity."""
        if self.user is not None:
            return {"user": self.user, "device_key": None}
        return {"user": None, "device_key": self.device_key}

    def owner_filter(self, prefix: str = "") -> Q:
        """Q filter matching objects owned by this identity."""
        if self.user is not None:
            return Q(**{f"{prefix}user": self.user})
        if self.device_key:
            return Q(**{f"{prefix}device_key": self.device_key, f"{prefix}user__isnull": True})
        return Q(pk__in=[])  # matches nothing


def get_identity(request) -> Identity:
    user = getattr(request, "user", None)
    if user is not None and user.is_authenticated:
        return Identity(user=user)
    raw = (request.headers.get(DEVICE_HEADER) or "").strip()
    if 8 <= len(raw) <= 100:
        return Identity(device_key=_hash(f"device:{raw}"))
    return Identity()


def reporter_key(request) -> str:
    """Identity key, or a hashed IP address for anonymous requests without a device ID."""
    identity = get_identity(request)
    return identity.key or f"ip:{_hash('ip:' + client_ip(request))}"
