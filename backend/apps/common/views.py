"""Small helpers shared by the module views."""
from rest_framework.exceptions import ValidationError

from .identity import get_identity


def require_identity(request):
    """
    Returns the caller's Identity, or raises 400 if we can't tell who they are
    (not signed in and no X-SafeSignal-Device header).
    """
    identity = get_identity(request)
    if not identity.is_known:
        raise ValidationError({"detail": "Sign in or send the X-SafeSignal-Device header."})
    return identity
