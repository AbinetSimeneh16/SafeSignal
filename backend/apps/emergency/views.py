import re
from datetime import timedelta
from html import escape

from django.db import transaction
from django.http import HttpResponse
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import permissions, serializers, status
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView

from apps.common.normalize import normalize_phone, normalize_username
from apps.common.views import require_identity

from .models import EmergencyContact, Notification, SafetyCheckin, SafetyPin
from .services import invite_text, notify, process_due_checkins, send_alert

PIN_RE = re.compile(r"^\d{4,6}$")
MAX_FAILED_PIN_ATTEMPTS = 5
GRACE_OPTIONS = {5, 10, 15}


# ---------------------------------------------------------------- PINs


class PinsView(APIView):
    """GET /api/emergency/pins/ → {"has_pins": bool}; POST {"safe_pin", "duress_pin"} sets them."""

    permission_classes = [permissions.AllowAny]

    def get(self, request):
        identity = require_identity(request)
        return Response({"has_pins": SafetyPin.objects.filter(identity.owner_filter()).exists()})

    def post(self, request):
        identity = require_identity(request)
        safe_pin = str(request.data.get("safe_pin", ""))
        duress_pin = str(request.data.get("duress_pin", ""))
        if not PIN_RE.match(safe_pin) or not PIN_RE.match(duress_pin):
            return Response({"detail": "PINs must be 4 to 6 digits."}, status=status.HTTP_400_BAD_REQUEST)
        if safe_pin == duress_pin:
            return Response({"detail": "The two PINs must be different."}, status=status.HTTP_400_BAD_REQUEST)
        pins = SafetyPin.objects.filter(identity.owner_filter()).first() or SafetyPin(**identity.owner_fields())
        pins.set_pins(safe_pin, duress_pin)
        pins.save()
        return Response({"has_pins": True}, status=status.HTTP_201_CREATED)


# ---------------------------------------------------------------- contacts


class ContactSerializer(serializers.ModelSerializer):
    class Meta:
        model = EmergencyContact
        fields = ["id", "name", "relationship", "channel", "destination", "status", "created_at"]
        read_only_fields = ["id", "status", "created_at"]

    def validate_name(self, value):
        if not value.strip():
            raise serializers.ValidationError("Enter a name.")
        return value.strip()

    def validate(self, attrs):
        channel = attrs.get("channel")
        destination = (attrs.get("destination") or "").strip()
        if channel == EmergencyContact.Channel.SMS:
            destination = normalize_phone(destination)
            if not destination:
                raise serializers.ValidationError({"destination": "Enter a valid Ethiopian phone number."})
        elif channel == EmergencyContact.Channel.TELEGRAM:
            username = normalize_username(destination)
            if not username:
                raise serializers.ValidationError({"destination": "Enter a Telegram username."})
            destination = f"@{username}"
        else:
            destination = destination.lower()
            serializers.EmailField().run_validation(destination)
        attrs["destination"] = destination
        return attrs


class ContactListView(APIView):
    """GET/POST /api/emergency/contacts/ → adding a contact sends them an invitation."""

    permission_classes = [permissions.AllowAny]

    def get(self, request):
        identity = require_identity(request)
        contacts = EmergencyContact.objects.filter(identity.owner_filter())
        return Response(ContactSerializer(contacts, many=True).data)

    def post(self, request):
        identity = require_identity(request)
        if EmergencyContact.objects.filter(identity.owner_filter()).count() >= 10:
            return Response({"detail": "You can have up to 10 trusted contacts."}, status=status.HTTP_400_BAD_REQUEST)
        serializer = ContactSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        contact = serializer.save(**identity.owner_fields())
        notify(contact, Notification.Kind.INVITE, invite_text(contact), subject="You were added as a trusted contact")
        return Response(ContactSerializer(contact).data, status=status.HTTP_201_CREATED)


class ContactDetailView(APIView):
    """DELETE /api/emergency/contacts/<id>/"""

    permission_classes = [permissions.AllowAny]

    def delete(self, request, pk):
        identity = require_identity(request)
        contact = get_object_or_404(EmergencyContact.objects.filter(identity.owner_filter()), pk=pk)
        contact.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


ACCEPT_PAGE = """<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>SafeSignal</title>
<style>body{{font-family:system-ui,"Noto Sans Ethiopic",sans-serif;background:#faf8fc;color:#2d1b45;
display:flex;min-height:100vh;align-items:center;justify-content:center;margin:0;padding:24px}}
main{{background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:32px;max-width:480px;line-height:1.6}}
h1{{color:#6b46a3;margin-top:0}}button{{background:#6b46a3;color:#fff;border:0;border-radius:8px;
padding:12px 20px;font-size:16px;font-weight:600;cursor:pointer}}</style></head>
<body><main>{content}</main></body></html>"""


class AcceptInviteView(APIView):
    """
    GET  /api/emergency/contacts/accept/<token>/ → page asking the contact to accept
    POST same URL → accepts. (GET doesn't accept, so link previews can't accept by accident.)
    """

    permission_classes = [permissions.AllowAny]
    authentication_classes = []

    def get(self, request, token):
        contact = get_object_or_404(EmergencyContact, invite_token=token)
        if contact.status == EmergencyContact.Status.ACCEPTED:
            content = "<h1>You're a trusted contact</h1><p>Thank you. You'll only be messaged if they don't confirm they're safe in time.</p>"
        else:
            content = (
                f"<h1>Be a trusted contact?</h1><p>Hello {escape(contact.name)}. Someone you know chose you as their "
                "trusted contact on SafeSignal. If they set a safety check-in and don't confirm they're safe in time, "
                "we'll send you a message so you can check on them.</p>"
                '<form method="post"><button type="submit">Yes, I accept</button></form>'
            )
        return HttpResponse(ACCEPT_PAGE.format(content=content))

    def post(self, request, token):
        contact = get_object_or_404(EmergencyContact, invite_token=token)
        if contact.status != EmergencyContact.Status.ACCEPTED:
            contact.status = EmergencyContact.Status.ACCEPTED
            contact.accepted_at = timezone.now()
            contact.save(update_fields=["status", "accepted_at"])
        content = "<h1>Thank you 💜</h1><p>You're now a trusted contact. You'll only be messaged if they don't confirm they're safe in time.</p>"
        return HttpResponse(ACCEPT_PAGE.format(content=content))


# ---------------------------------------------------------------- check-ins


class CheckinSerializer(serializers.ModelSerializer):
    contact_id = serializers.UUIDField()
    location = serializers.DictField(required=False, allow_null=True, write_only=True)

    class Meta:
        model = SafetyCheckin
        fields = [
            "id",
            "contact_id",
            "scheduled_at",
            "grace_period_minutes",
            "message",
            "share_location",
            "location",
            "status",
            "created_at",
            "alerted_at",
        ]
        read_only_fields = ["id", "status", "created_at", "alerted_at"]

    def validate_scheduled_at(self, value):
        now = timezone.now()
        if value <= now:
            raise serializers.ValidationError("Choose a time in the future.")
        if value > now + timedelta(hours=24):
            raise serializers.ValidationError("A check-in can be at most 24 hours long.")
        return value

    def validate_grace_period_minutes(self, value):
        if value not in GRACE_OPTIONS:
            raise serializers.ValidationError("Choose 5, 10 or 15 minutes.")
        return value

    def validate_location(self, value):
        if not value:
            return None
        try:
            latitude, longitude = float(value["latitude"]), float(value["longitude"])
        except (KeyError, TypeError, ValueError):
            raise serializers.ValidationError("Invalid location.")
        if not (-90 <= latitude <= 90 and -180 <= longitude <= 180):
            raise serializers.ValidationError("Invalid location.")
        return {"latitude": round(latitude, 5), "longitude": round(longitude, 5)}

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data["contact_id"] = str(instance.contact_id)
        return data


class CheckinListView(APIView):
    """
    GET  /api/emergency/checkins/?status=active → the running check-in, or an alerted one not yet dismissed
    POST /api/emergency/checkins/               → start a check-in
    """

    permission_classes = [permissions.AllowAny]

    def get(self, request):
        identity = require_identity(request)
        process_due_checkins()  # also runs here, so the demo works even without the background command
        checkins = SafetyCheckin.objects.filter(identity.owner_filter())
        if (request.query_params.get("status") or "").lower() == "active":
            checkins = checkins.filter(status=SafetyCheckin.Status.ACTIVE) | checkins.filter(
                status=SafetyCheckin.Status.ALERTED, dismissed=False
            )
        return Response(CheckinSerializer(checkins.order_by("-created_at")[:20], many=True).data)

    def post(self, request):
        identity = require_identity(request)
        serializer = CheckinSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        if not SafetyPin.objects.filter(identity.owner_filter()).exists():
            return Response({"detail": "Set your PINs first."}, status=status.HTTP_400_BAD_REQUEST)
        contact = EmergencyContact.objects.filter(identity.owner_filter(), pk=data["contact_id"]).first()
        if not contact:
            return Response({"detail": "Contact not found."}, status=status.HTTP_400_BAD_REQUEST)
        if contact.status != EmergencyContact.Status.ACCEPTED:
            return Response({"detail": "This contact hasn't accepted yet."}, status=status.HTTP_400_BAD_REQUEST)
        if SafetyCheckin.objects.filter(identity.owner_filter(), status=SafetyCheckin.Status.ACTIVE).exists():
            return Response({"detail": "You already have a check-in running."}, status=status.HTTP_409_CONFLICT)

        location = data.get("location")
        checkin = SafetyCheckin.objects.create(
            **identity.owner_fields(),
            contact=contact,
            scheduled_at=data["scheduled_at"],
            grace_period_minutes=data.get("grace_period_minutes", 10),
            message=data.get("message", ""),
            share_location=bool(location) and data.get("share_location", False),
            latitude=location["latitude"] if location else None,
            longitude=location["longitude"] if location else None,
        )
        return Response(CheckinSerializer(checkin).data, status=status.HTTP_201_CREATED)


def _owned_checkin(request, pk):
    identity = require_identity(request)
    return get_object_or_404(SafetyCheckin.objects.filter(identity.owner_filter()), pk=pk), identity


class CheckinExtendView(APIView):
    """POST /api/emergency/checkins/<id>/extend/ {"minutes": 15}"""

    permission_classes = [permissions.AllowAny]

    def post(self, request, pk):
        checkin, _ = _owned_checkin(request, pk)
        try:
            minutes = int(request.data.get("minutes", 15))
        except (TypeError, ValueError):
            minutes = 15
        minutes = max(5, min(minutes, 120))
        if checkin.status != SafetyCheckin.Status.ACTIVE:
            return Response({"detail": "This check-in is no longer running."}, status=status.HTTP_409_CONFLICT)
        base = max(timezone.now(), checkin.scheduled_at)
        checkin.scheduled_at = base + timedelta(minutes=minutes)
        checkin.save(update_fields=["scheduled_at"])
        return Response(CheckinSerializer(checkin).data)


class CheckinFinishView(APIView):
    """
    POST /api/emergency/checkins/<id>/confirm/ or /cancel/ with {"pin": "1234"}

    The safe PIN and the emergency PIN give exactly the same response. With the
    emergency PIN the contact is alerted at once, but nothing on the screen shows it.
    Too many wrong PINs also alerts the contact.
    """

    permission_classes = [permissions.AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "pin"
    action = "confirm"

    def post(self, request, pk):
        identity = require_identity(request)
        pin = str(request.data.get("pin", ""))
        with transaction.atomic():
            checkin = get_object_or_404(
                SafetyCheckin.objects.select_for_update().select_related("contact").filter(identity.owner_filter()), pk=pk
            )
            if checkin.status != SafetyCheckin.Status.ACTIVE:
                return Response({"detail": "This check-in is no longer running."}, status=status.HTTP_409_CONFLICT)
            pins = SafetyPin.objects.filter(identity.owner_filter()).first()
            result = pins.verify(pin) if pins and PIN_RE.match(pin) else None

            if result is None:
                checkin.failed_pin_attempts += 1
                if checkin.failed_pin_attempts >= MAX_FAILED_PIN_ATTEMPTS:
                    checkin.status = SafetyCheckin.Status.ALERTED
                    checkin.alerted_at = timezone.now()
                    checkin.save(update_fields=["failed_pin_attempts", "status", "alerted_at"])
                    send_alert(checkin, Notification.Kind.EMERGENCY)
                else:
                    checkin.save(update_fields=["failed_pin_attempts"])
                return Response({"detail": "That PIN isn't right."}, status=status.HTTP_403_FORBIDDEN)

            final_status = SafetyCheckin.Status.CANCELLED if self.action == "cancel" else SafetyCheckin.Status.CONFIRMED
            checkin.status = final_status
            checkin.finished_at = timezone.now()
            checkin.save(update_fields=["status", "finished_at"])
            if result == "duress":
                send_alert(checkin, Notification.Kind.EMERGENCY)

        # Identical for both PINs.
        return Response({"status": final_status})


class CheckinDismissView(APIView):
    """POST /api/emergency/checkins/<id>/dismiss/ → hide an alerted check-in from the screen."""

    permission_classes = [permissions.AllowAny]

    def post(self, request, pk):
        checkin, _ = _owned_checkin(request, pk)
        if checkin.status == SafetyCheckin.Status.ALERTED:
            checkin.dismissed = True
            checkin.save(update_fields=["dismissed"])
        return Response({"status": checkin.status})
