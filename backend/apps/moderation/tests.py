from django.test import override_settings
from rest_framework.test import APITestCase

from .analyzer import analyze_message
from .models import CodedTerm


class AnalyzerTests(APITestCase):
    def test_disguised_and_mixed_language(self):
        for text in ["anchi SH4RMUTA", "s.h.a.r.m.u.t.a", "ሸ ር ሙ ጣ ነሽ", "stuuuupid"]:
            self.assertIn("HARASSMENT", analyze_message(text)["categories"], text)
        mixed = analyze_message("ፎቶሽን I will post it tonight")
        self.assertEqual(mixed["level"], "high")
        self.assertIn("MIXED", mixed["scripts"])
        self.assertIn("LATIN_AMHARIC", analyze_message("Zare mata I will find you, tayalesh")["scripts"])

    def test_innocent_messages(self):
        for text in ["I'll kill it at the exam tomorrow", "Selam ebakish notes lakilign", "My dog is cute",
                     "send me your photos from the trip", "I will share the notes later", "the pipe has a leak",
                     "post office yet new", "selam kemey aleki"]:
            self.assertEqual(analyze_message(text)["level"], "low", text)

    def test_tigrinya_latin_and_english_amharic_mix(self):
        cases = {
            "kqetleki eye": "THREAT",                       # Tigrinya in Latin letters
            "sielki kzergho eye": "BLACKMAIL",
            "gezaki efelt": "STALKING",
            "fotoshin facebook lay eletfalehu": "BLACKMAIL",  # Amharic in Latin letters
            "yet endalesh awkalehu": "STALKING",
            "videoshin post adergalehu": "BLACKMAIL",         # English mixed with Amharic
            "I have your photos. Pay or I will post them": "BLACKMAIL",
        }
        for text, category in cases.items():
            result = analyze_message(text)
            self.assertIn(category, result["categories"], text)
            self.assertNotEqual(result["level"], "low", text)

    def test_afaan_oromoo(self):
        blackmail = analyze_message("Yoo maallaqa hin ergine suuraa kee nan maxxansa")
        self.assertEqual(blackmail["level"], "high")
        self.assertIn("LATIN_OROMO", blackmail["scripts"])
        self.assertIn("THREAT", analyze_message("Nan si ajjeesa")["categories"])
        self.assertIn("SCAM", analyze_message("Badhaasa moo’atte! Amma ergi")["categories"])  # curly apostrophe
        for text in ["Akkam jirta? Har'a mana barumsaa dhufta?", "Galatoomi, boru wal argina"]:
            self.assertEqual(analyze_message(text)["level"], "low", text)


@override_settings(AI_PROVIDER="")
class CodedTermTests(APITestCase):
    def test_suggest_approve_and_detect(self):
        self.client.post(
            "/api/moderation/terms/suggest/",
            {"term": "zzcodeword", "category": "HARASSMENT", "language": "am-Latn", "meaning": "test slur"},
            format="json",
        )
        self.assertEqual(self.client.get("/api/moderation/terms/").json(), {"terms": []})
        response = self.client.post("/api/moderation/check/", {"message": "you zzcodeword"}, format="json")
        self.assertEqual(response.json()["categories"], [])

        CodedTerm.objects.update(status=CodedTerm.Status.APPROVED)
        self.assertEqual(len(self.client.get("/api/moderation/terms/").json()["terms"]), 1)
        response = self.client.post("/api/moderation/check/", {"message": "you zzcodeword"}, format="json")
        self.assertEqual(response.json()["categories"], ["HARASSMENT"])

    def test_ai_not_configured(self):
        self.assertEqual(self.client.get("/api/moderation/status/").json()["ai_available"], False)
        response = self.client.post("/api/moderation/ai-check/", {"message": "hello"}, format="json")
        self.assertEqual(response.status_code, 503)
