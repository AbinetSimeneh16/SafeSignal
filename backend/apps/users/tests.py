from rest_framework.test import APITestCase

from apps.incidents.models import Incident

DEVICE = {"HTTP_X_SAFESIGNAL_DEVICE": "device-test-0001"}


class AuthTests(APITestCase):
    def test_health(self):
        self.assertEqual(self.client.get("/api/health/").json()["status"], "ok")

    def test_register_login_me_and_delete(self):
        response = self.client.post(
            "/api/auth/register/", {"username": "meron", "password": "Sunrise-Addis-2026", "preferred_language": "am"}
        )
        self.assertEqual(response.status_code, 201, response.content)

        tokens = self.client.post("/api/auth/token/", {"username": "meron", "password": "Sunrise-Addis-2026"}).json()
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {tokens['access']}")
        me = self.client.get("/api/auth/me/").json()
        self.assertEqual(me["username"], "meron")
        self.assertEqual(me["preferred_language"], "am")

        prefs = self.client.patch("/api/auth/preferences/", {"auto_delete_days": 7}, format="json")
        self.assertEqual(prefs.json()["auto_delete_days"], 7)

        self.client.post(
            "/api/incidents/",
            {
                "category": "THEFT",
                "area_name": "BOLE",
                "description": "My phone was stolen near the bus stop.",
                "incident_date": "2026-01-01T10:00:00Z",
            },
            format="json",
        )
        self.assertEqual(Incident.objects.count(), 1)

        self.assertEqual(self.client.delete("/api/auth/me/").status_code, 204)
        self.assertEqual(Incident.objects.count(), 0)

    def test_two_users_without_email(self):
        for name in ("user_one", "user_two"):
            response = self.client.post("/api/auth/register/", {"username": name, "password": "Sunrise-Addis-2026"})
            self.assertEqual(response.status_code, 201, response.content)

    def test_weak_password_is_a_400_not_a_crash(self):
        response = self.client.post("/api/auth/register/", {"username": "weak", "password": "12345678"})
        self.assertEqual(response.status_code, 400)
        self.assertIn("password", response.json())

    def test_delete_device_data(self):
        self.client.post(
            "/api/incidents/",
            {
                "category": "THEFT",
                "area_name": "BOLE",
                "description": "My bag was taken in the taxi.",
                "incident_date": "2026-01-01T10:00:00Z",
            },
            format="json",
            **DEVICE,
        )
        self.assertEqual(Incident.objects.count(), 1)
        self.assertEqual(self.client.delete("/api/auth/device-data/", **DEVICE).status_code, 204)
        self.assertEqual(Incident.objects.count(), 0)
