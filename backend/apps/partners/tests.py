from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase

from .models import Organization, Referral

DEVICE = {"HTTP_X_SAFESIGNAL_DEVICE": "device-test-0001"}


class ReferralTests(APITestCase):
    def setUp(self):
        self.org = Organization.objects.create(
            name="Test Support Centre", kind="NGO", is_verified=True, accepts_referrals=True
        )
        self.hidden = Organization.objects.create(name="Unverified", kind="NGO", accepts_referrals=True)
        self.staff = get_user_model().objects.create_user(username="staff1", password="Sunrise-Addis-2026")
        self.org.members.add(self.staff)

    def send(self, consent=True, organization=None):
        return self.client.post(
            "/api/partners/referrals/",
            {
                "organization_id": str((organization or self.org).id),
                "message": "I need legal advice about blackmail.",
                "contact_method": "PHONE",
                "contact_detail": "0911000000",
                "evidence_html": "<html>report</html>",
                "evidence_fingerprint": "abc",
                "consent": consent,
            },
            format="json",
            **DEVICE,
        )

    def test_only_verified_organizations_listed(self):
        names = [item["name"] for item in self.client.get("/api/partners/organizations/").json()]
        self.assertEqual(names, ["Test Support Centre"])

    def test_consent_required(self):
        self.assertEqual(self.send(consent=False).status_code, 400)
        self.assertEqual(self.send(organization=self.hidden).status_code, 400)

    def test_referral_flow(self):
        self.assertEqual(self.send().status_code, 201)
        self.assertEqual(self.client.get("/api/partners/inbox/").status_code, 401)

        self.client.force_authenticate(self.staff)
        inbox = self.client.get("/api/partners/inbox/").json()
        self.assertEqual(len(inbox), 1)
        detail = self.client.get(f"/api/partners/inbox/{inbox[0]['id']}/").json()
        self.assertIn("report", detail["evidence_html"])
        self.client.patch(
            f"/api/partners/inbox/{inbox[0]['id']}/", {"status": "IN_PROGRESS", "organization_reply": "We will call you."}, format="json"
        )
        self.client.force_authenticate(None)

        mine = self.client.get("/api/partners/referrals/", **DEVICE).json()
        self.assertEqual(mine[0]["status"], "IN_PROGRESS")
        self.assertEqual(mine[0]["organization_reply"], "We will call you.")
        self.assertEqual(self.client.delete(f"/api/partners/referrals/{mine[0]['id']}/", **DEVICE).status_code, 204)
        self.assertEqual(Referral.objects.count(), 0)

    def test_stats_hide_small_numbers(self):
        self.client.force_authenticate(self.staff)
        stats = self.client.get("/api/partners/stats/").json()
        self.assertIsNone(stats["incidents"]["total"])
        self.assertEqual(stats["incidents"]["by_category"], {})
        self.client.force_authenticate(None)
        self.assertEqual(self.client.get("/api/partners/stats/").status_code, 401)


class EncryptionTests(APITestCase):
    PUBLIC_KEY = '{"kty": "RSA", "n": "abc", "e": "AQAB", "alg": "RSA-OAEP-256"}'
    PAYLOAD = '{"v": 1, "key": "wrapped", "iv": "iv", "data": "ciphertext"}'

    def setUp(self):
        self.org = Organization.objects.create(name="Secure Centre", kind="LEGAL", is_verified=True, accepts_referrals=True)
        self.staff = get_user_model().objects.create_user(username="staff2", password="Sunrise-Addis-2026")
        self.org.members.add(self.staff)

    def test_staff_upload_public_key_only(self):
        self.client.force_authenticate(self.staff)
        url = "/api/partners/me/key/"
        private = '{"kty": "RSA", "n": "abc", "e": "AQAB", "d": "secret"}'
        self.assertEqual(self.client.put(url, {"organization_id": str(self.org.id), "public_key": private}, format="json").status_code, 400)
        self.assertEqual(self.client.put(url, {"organization_id": str(self.org.id), "public_key": self.PUBLIC_KEY}, format="json").status_code, 200)
        self.assertEqual(self.client.put(url, {"organization_id": str(self.org.id), "public_key": self.PUBLIC_KEY}, format="json").status_code, 409)
        self.client.force_authenticate(None)
        listed = self.client.get("/api/partners/organizations/").json()[0]
        self.assertIn("RSA", listed["public_key"])

    def test_server_never_stores_readable_copy(self):
        self.org.public_key = self.PUBLIC_KEY
        self.org.save()
        plain = {"organization_id": str(self.org.id), "evidence_html": "<html>report</html>", "consent": True}
        self.assertEqual(self.client.post("/api/partners/referrals/", plain, format="json", **DEVICE).status_code, 400)
        encrypted = {
            "organization_id": str(self.org.id), "encrypted_payload": self.PAYLOAD, "evidence_fingerprint": "abc",
            "message": "should be dropped", "contact_detail": "0911000000", "consent": True,
        }
        self.assertEqual(self.client.post("/api/partners/referrals/", encrypted, format="json", **DEVICE).status_code, 201)
        referral = Referral.objects.get()
        self.assertTrue(referral.is_encrypted)
        self.assertEqual((referral.message, referral.contact_detail, referral.evidence_html), ("", "", ""))
        self.client.force_authenticate(self.staff)
        detail = self.client.get(f"/api/partners/inbox/{referral.id}/").json()
        self.assertEqual(detail["encrypted_payload"], self.PAYLOAD)
