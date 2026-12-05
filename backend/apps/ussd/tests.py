from django.test import override_settings
from rest_framework.test import APITestCase

from apps.incidents.models import Incident
from apps.partners.models import Organization, Referral


class UssdTests(APITestCase):
    def dial(self, text, phone="+251911000111"):
        response = self.client.post("/api/ussd/", {"sessionId": "s1", "serviceCode": "*920#", "phoneNumber": phone, "text": text})
        self.assertEqual(response.status_code, 200)
        return response.content.decode("utf-8")

    def test_menus_in_four_languages(self):
        self.assertTrue(self.dial("").startswith("CON 1 English"))
        self.assertIn("Help numbers", self.dial("1"))
        self.assertIn("Taatee gabaasi", self.dial("2"))
        self.assertIn("ፖሊስ 991", self.dial("3*1"))
        self.assertTrue(self.dial("1*1").startswith("END "))

    def test_report_incident_stores_no_phone_number(self):
        self.assertIn("What happened", self.dial("1*2"))
        self.assertIn("Bole", self.dial("1*2*2"))
        self.assertTrue(self.dial("1*2*2*4").startswith("END Saved"))
        incident = Incident.objects.get()
        self.assertEqual((incident.category, incident.area_name), ("FOLLOWED", "BOLE"))
        self.assertNotIn("911000111", incident.device_key)

    def test_call_back_needs_consent(self):
        org = Organization.objects.create(name="Legal Aid Demo", is_demo=True, accepts_referrals=True)
        self.assertIn("Legal Aid Demo", self.dial("1*3"))
        self.assertIn("Safe time", self.dial("1*3*1"))
        self.assertIn("share your phone number", self.dial("1*3*1*3"))
        self.assertIn("Nothing was shared", self.dial("1*3*1*3*2"))
        self.assertEqual(Referral.objects.count(), 0)
        self.assertIn("will call you", self.dial("1*3*1*3*1"))
        referral = Referral.objects.get()
        self.assertEqual((referral.organization, referral.contact_detail, referral.safe_times), (org, "+251911000111", "evening"))

    def test_invalid_choice(self):
        self.assertTrue(self.dial("9").startswith("END"))
        self.assertTrue(self.dial("1*2*9").startswith("END"))

    @override_settings(USSD_SHARED_SECRET="s3cret")
    def test_shared_secret(self):
        self.assertEqual(self.client.post("/api/ussd/", {"text": ""}).status_code, 403)
        self.assertEqual(self.client.post("/api/ussd/?key=s3cret", {"text": ""}).status_code, 200)
