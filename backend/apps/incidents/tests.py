from datetime import timedelta

from django.utils import timezone
from rest_framework.test import APITestCase

from .models import Incident

DEVICE = {"HTTP_X_SAFESIGNAL_DEVICE": "device-test-0001"}
OTHER = {"HTTP_X_SAFESIGNAL_DEVICE": "device-test-0002"}


def incident(area="BOLE", visibility="COMMUNITY", hours_ago=2):
    return {
        "category": "VERBAL_HARASSMENT",
        "area_name": area,
        "location_description": "near the bus stop",
        "description": "Men shouting at me near the station.",
        "incident_date": (timezone.now() - timedelta(hours=hours_ago)).isoformat(),
        "visibility": visibility,
    }


class IncidentTests(APITestCase):
    def test_needs_identity(self):
        self.assertEqual(self.client.post("/api/incidents/", incident(), format="json").status_code, 400)

    def test_create_list_delete_own(self):
        created = self.client.post("/api/incidents/", incident(), format="json", **DEVICE)
        self.assertEqual(created.status_code, 201, created.content)
        self.assertEqual(len(self.client.get("/api/incidents/?mine=true", **DEVICE).json()), 1)
        self.assertEqual(len(self.client.get("/api/incidents/?mine=true", **OTHER).json()), 0)
        incident_id = created.json()["id"]
        self.assertEqual(self.client.delete(f"/api/incidents/{incident_id}/", **OTHER).status_code, 404)
        self.assertEqual(self.client.delete(f"/api/incidents/{incident_id}/", **DEVICE).status_code, 204)

    def test_future_date_rejected(self):
        data = incident()
        data["incident_date"] = (timezone.now() + timedelta(days=1)).isoformat()
        self.assertEqual(self.client.post("/api/incidents/", data, format="json", **DEVICE).status_code, 400)

    def test_summary_needs_three_reports(self):
        for _ in range(2):
            self.client.post("/api/incidents/", incident(), format="json", **DEVICE)
        self.client.post("/api/incidents/", incident(visibility="PRIVATE"), format="json", **DEVICE)
        summary = self.client.get("/api/incidents/summary/", {"area": "BOLE", "days": 30}).json()
        self.assertFalse(summary["threshold_met"])
        self.assertEqual(summary["categories"], {})

        self.client.post("/api/incidents/", incident(), format="json", **OTHER)
        summary = self.client.get("/api/incidents/summary/", {"area": "BOLE", "days": 30}).json()
        self.assertTrue(summary["threshold_met"])
        self.assertEqual(summary["total"], 3)
        self.assertEqual(summary["categories"], {"VERBAL_HARASSMENT": 3})
        self.assertNotIn("Men shouting", str(summary))

    def test_rejected_reports_do_not_count(self):
        for _ in range(3):
            self.client.post("/api/incidents/", incident(), format="json", **DEVICE)
        Incident.objects.update(status=Incident.Status.REJECTED)
        summary = self.client.get("/api/incidents/summary/", {"area": "BOLE"}).json()
        self.assertFalse(summary["threshold_met"])
