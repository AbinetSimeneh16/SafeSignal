"""
Sending messages to trusted contacts, and the check-in timer.

Providers (set in .env):
- Email: Django's email backend (prints to the terminal by default).
- SMS: SMS_PROVIDER=console (prints) or africastalking (real SMS, needs an API key).
- Telegram: bots can't message a person by username until that person starts the bot,
  so Telegram messages are printed to the console for now.
"""
import json
import logging
import urllib.parse
import urllib.request
from datetime import timedelta

from django.conf import settings
from django.core.mail import send_mail
from django.db import transaction
from django.utils import timezone

from .models import EmergencyContact, Notification, SafetyCheckin

logger = logging.getLogger("safesignal")


# ---------------------------------------------------------------- sending


def _send_sms_africastalking(to, body):
    data = {"username": settings.AFRICASTALKING_USERNAME, "to": to, "message": body}
    if settings.AFRICASTALKING_SENDER_ID:
        data["from"] = settings.AFRICASTALKING_SENDER_ID
    host = "api.sandbox.africastalking.com" if settings.AFRICASTALKING_USERNAME == "sandbox" else "api.africastalking.com"
    request = urllib.request.Request(
        f"https://{host}/version1/messaging",
        data=urllib.parse.urlencode(data).encode(),
        headers={
            "apiKey": settings.AFRICASTALKING_API_KEY,
            "Accept": "application/json",
            "Content-Type": "application/x-www-form-urlencoded",
        },
    )
    with urllib.request.urlopen(request, timeout=15) as response:  # noqa: S310 (fixed https URL)
        json.loads(response.read().decode() or "{}")


def deliver(channel, destination, subject, body):
    """Sends one message. Raises on failure."""
    if channel == EmergencyContact.Channel.EMAIL:
        send_mail(subject, body, settings.DEFAULT_FROM_EMAIL, [destination], fail_silently=False)
    elif channel == EmergencyContact.Channel.SMS and settings.SMS_PROVIDER == "africastalking":
        _send_sms_africastalking(destination, body)
    else:
        logger.info("[%s → %s] %s", channel, destination, body)


def notify(contact, kind, body, checkin=None, subject="SafeSignal"):
    """Send a message to a contact and record it."""
    notification = Notification(
        contact=contact,
        checkin=checkin,
        kind=kind,
        channel=contact.channel,
        destination=contact.destination,
        body=body,
    )
    try:
        deliver(contact.channel, contact.destination, subject, body)
        notification.status = Notification.Status.SENT
    except Exception as error:  # noqa: BLE001 (a failed message must never crash the request)
        logger.exception("Could not send %s to %s", kind, contact.destination)
        notification.status = Notification.Status.FAILED
        notification.error = str(error)[:300]
    notification.save()
    return notification


# ---------------------------------------------------------------- message texts


def invite_text(contact):
    link = f"{settings.BACKEND_PUBLIC_URL}/api/emergency/contacts/accept/{contact.invite_token}/"
    return (
        f"Hello {contact.name}. Someone added you as their trusted contact on SafeSignal. "
        f"You'll only be messaged if they don't confirm they're safe in time. "
        f"To accept, open: {link}"
    )


def _location_text(checkin):
    if checkin.share_location and checkin.latitude is not None and checkin.longitude is not None:
        return f" Last known location: https://maps.google.com/?q={checkin.latitude},{checkin.longitude}"
    return ""


def alert_text(checkin):
    deadline = timezone.localtime(checkin.scheduled_at, timezone.get_fixed_timezone(180)).strftime("%H:%M")
    note = f' Their note: "{checkin.message}"' if checkin.message else ""
    return (
        f"SafeSignal safety alert: someone who chose you as their trusted contact did not confirm "
        f"they were safe by {deadline} (Addis Ababa time). Please try to reach them now.{note}{_location_text(checkin)}"
    )


def emergency_text(checkin):
    return (
        "SafeSignal EMERGENCY: someone who trusts you may be in danger and may have been forced to "
        f"check in. Call them or the police (991) now.{_location_text(checkin)}"
    )


# ---------------------------------------------------------------- check-in timer


def send_alert(checkin, kind=Notification.Kind.ALERT):
    body = emergency_text(checkin) if kind == Notification.Kind.EMERGENCY else alert_text(checkin)
    subject = "SafeSignal emergency" if kind == Notification.Kind.EMERGENCY else "SafeSignal safety alert"
    return notify(checkin.contact, kind, body, checkin=checkin, subject=subject)


def process_due_checkins(now=None):
    """
    Alert contacts for every check-in past its deadline + extra time.
    Safe to run often (each check-in is alerted once). Returns the number of alerts sent.
    """
    now = now or timezone.now()
    sent = 0
    candidates = SafetyCheckin.objects.filter(status=SafetyCheckin.Status.ACTIVE, scheduled_at__lt=now)
    for checkin_id in candidates.values_list("id", flat=True):
        with transaction.atomic():
            checkin = (
                SafetyCheckin.objects.select_for_update()
                .select_related("contact")
                .filter(id=checkin_id, status=SafetyCheckin.Status.ACTIVE)
                .first()
            )
            if not checkin:
                continue
            if now < checkin.scheduled_at + timedelta(minutes=checkin.grace_period_minutes):
                continue
            checkin.status = SafetyCheckin.Status.ALERTED
            checkin.alerted_at = now
            checkin.save(update_fields=["status", "alerted_at"])
            send_alert(checkin)
            sent += 1
    return sent
