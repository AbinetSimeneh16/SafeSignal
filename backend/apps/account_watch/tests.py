from rest_framework.test import APITestCase

from .analyzer import analyze_message

DEVICE = {"HTTP_X_SAFESIGNAL_DEVICE": "device-test-0001"}


def report(client, identifier="@Abebe_1", platform="TELEGRAM", device=DEVICE):
    return client.post(
        "/api/account-watch/reports/",
        {
            "platform": platform,
            "identifier": identifier,
            "category": "SCAM",
            "evidence_text": "You won 50,000 birr, send the fee now",
            "share_message": False,
        },
        format="json",
        **device,
    )


class AnalyzerTests(APITestCase):
    def test_threat_is_high(self):
        self.assertEqual(analyze_message("I will kill you")["level"], "high")
        self.assertEqual(analyze_message("እገድልሻለሁ")["level"], "high")

    def test_normal_message_is_low(self):
        self.assertEqual(analyze_message("Are we still meeting for coffee?")["level"], "low")

    def test_endpoint(self):
        response = self.client.post("/api/account-watch/analyze/", {"message": "Send the verification code now"})
        self.assertIn("PHISHING", response.json()["categories"])


class AccountWatchTests(APITestCase):
    def test_unknown_account(self):
        response = self.client.get("/api/account-watch/accounts/", {"platform": "TELEGRAM", "q": "nobody"})
        self.assertEqual(response.json(), {"account": None})

    def test_report_then_lookup_with_normalization(self):
        self.assertEqual(report(self.client).status_code, 201)
        response = self.client.get("/api/account-watch/accounts/", {"platform": "TELEGRAM", "q": "https://t.me/abebe_1"})
        account = response.json()["account"]
        self.assertEqual(account["identifier"], "abebe_1")
        self.assertEqual(account["report_count"], 1)
        self.assertEqual(account["categories"], {"SCAM": 1})
        self.assertNotIn("evidence_text", str(response.content))

    def test_phone_numbers_count_together(self):
        report(self.client, "0911 22 33 44", "PHONE")
        report(self.client, "+251-911-223344", "PHONE", {"HTTP_X_SAFESIGNAL_DEVICE": "device-test-0002"})
        response = self.client.get("/api/account-watch/accounts/", {"platform": "PHONE", "q": "911223344"})
        self.assertEqual(response.json()["account"]["report_count"], 2)

    def test_one_report_per_person(self):
        report(self.client)
        self.assertEqual(report(self.client).status_code, 409)

    def test_daily_limit(self):
        for index in range(5):
            self.assertEqual(report(self.client, f"account_{index}").status_code, 201)
        self.assertEqual(report(self.client, "account_6").status_code, 429)

    def test_evidence_required(self):
        response = self.client.post(
            "/api/account-watch/reports/",
            {"platform": "TELEGRAM", "identifier": "x_user", "category": "SCAM", "evidence_text": "short"},
            format="json",
            **DEVICE,
        )
        self.assertEqual(response.status_code, 400)
