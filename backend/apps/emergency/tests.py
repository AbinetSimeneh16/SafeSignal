from datetime import timedelta

from django.utils import timezone
from rest_framework.test import APITestCase

from .models import EmergencyContact, Notification, SafetyCheckin
from .services import process_due_checkins

DEVICE = {"HTTP_X_SAFESIGNAL_DEVICE": "device-test-0001"}


class CheckinTests(APITestCase):
    def setUp(self):
        self.client.post("/api/emergency/pins/", {"safe_pin": "1234", "duress_pin": "9876"}, format="json", **DEVICE)
        response = self.client.post(
            "/api/emergency/contacts/",
            {"name": "Selam", "relationship": "sister", "channel": "SMS", "destination": "0912 34 56 78"},
            format="json",
            **DEVICE,
        )
        self.assertEqual(response.status_code, 201, response.content)
        self.contact = EmergencyContact.objects.get()

    def start(self, minutes=30):
        return self.client.post(
            "/api/emergency/checkins/",
            {
                "contact_id": str(self.contact.id),
                "scheduled_at": (timezone.now() + timedelta(minutes=minutes)).isoformat(),
                "grace_period_minutes": 10,
                "message": "Meeting someone near Bole",
            },
            format="json",
            **DEVICE,
        )

    def accept(self):
        page = f"/api/emergency/contacts/accept/{self.contact.invite_token}/"
        self.assertEqual(self.client.get(page).status_code, 200)
        self.assertEqual(self.client.post(page).status_code, 200)
        self.contact.refresh_from_db()

    def test_invite_sent_and_phone_normalized(self):
        self.assertEqual(self.contact.destination, "+251912345678")
        self.assertEqual(Notification.objects.filter(kind="INVITE").count(), 1)
        self.assertEqual(self.client.get("/api/emergency/pins/", **DEVICE).json(), {"has_pins": True})

    def test_contact_must_accept_first(self):
        self.assertEqual(self.start().status_code, 400)
        self.accept()
        self.assertEqual(self.contact.status, "ACCEPTED")
        self.assertEqual(self.start().status_code, 201)

    def test_safe_and_duress_pins_look_the_same(self):
        self.accept()
        checkin_id = self.start().json()["id"]
        wrong = self.client.post(f"/api/emergency/checkins/{checkin_id}/confirm/", {"pin": "0000"}, format="json", **DEVICE)
        self.assertEqual(wrong.status_code, 403)
        duress = self.client.post(f"/api/emergency/checkins/{checkin_id}/confirm/", {"pin": "9876"}, format="json", **DEVICE)
        self.assertEqual(duress.json(), {"status": "CONFIRMED"})
        self.assertEqual(Notification.objects.filter(kind="EMERGENCY").count(), 1)

        checkin_id = self.start().json()["id"]
        safe = self.client.post(f"/api/emergency/checkins/{checkin_id}/confirm/", {"pin": "1234"}, format="json", **DEVICE)
        self.assertEqual(safe.json(), duress.json())
        self.assertEqual(Notification.objects.filter(kind="EMERGENCY").count(), 1)

    def test_missed_checkin_alerts_once(self):
        self.accept()
        checkin_id = self.start().json()["id"]
        later = timezone.now() + timedelta(minutes=45)
        self.assertEqual(process_due_checkins(now=later), 1)
        self.assertEqual(process_due_checkins(now=later), 0)
        self.assertEqual(SafetyCheckin.objects.get(id=checkin_id).status, "ALERTED")
        alert = Notification.objects.get(kind="ALERT")
        self.assertIn("Meeting someone near Bole", alert.body)

        active = self.client.get("/api/emergency/checkins/?status=active", **DEVICE).json()
        self.assertEqual(active[0]["status"], "ALERTED")
        self.client.post(f"/api/emergency/checkins/{checkin_id}/dismiss/", **DEVICE)
        self.assertEqual(self.client.get("/api/emergency/checkins/?status=active", **DEVICE).json(), [])

    def test_extend_and_cancel(self):
        self.accept()
        checkin = self.start(minutes=15).json()
        extended = self.client.post(f"/api/emergency/checkins/{checkin['id']}/extend/", {"minutes": 15}, format="json", **DEVICE)
        self.assertGreater(extended.json()["scheduled_at"], checkin["scheduled_at"])
        cancel = self.client.post(f"/api/emergency/checkins/{checkin['id']}/cancel/", {"pin": "1234"}, format="json", **DEVICE)
        self.assertEqual(cancel.json(), {"status": "CANCELLED"})

    def test_five_wrong_pins_alert_contact(self):
        self.accept()
        checkin_id = self.start().json()["id"]
        for _ in range(5):
            self.client.post(f"/api/emergency/checkins/{checkin_id}/confirm/", {"pin": "0000"}, format="json", **DEVICE)
        self.assertEqual(SafetyCheckin.objects.get(id=checkin_id).status, "ALERTED")
        self.assertEqual(Notification.objects.filter(kind="EMERGENCY").count(), 1)

    def test_other_device_cannot_see_contacts(self):
        other = {"HTTP_X_SAFESIGNAL_DEVICE": "device-test-0002"}
        self.assertEqual(self.client.get("/api/emergency/contacts/", **other).json(), [])
