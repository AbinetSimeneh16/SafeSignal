from django.test import override_settings
from rest_framework.test import APITestCase

from .models import CommunityPost

DEVICE = {"HTTP_X_SAFESIGNAL_DEVICE": "device-test-0001"}


def devices(count):
    """Other people's devices (different from DEVICE, which writes the post)."""
    return [{"HTTP_X_SAFESIGNAL_DEVICE": f"device-flagger-{index:04d}"} for index in range(count)]


@override_settings(AI_PROVIDER="")
class CommunityTests(APITestCase):
    def create_post(self, body="Always share your ride details with a friend.", device=DEVICE):
        return self.client.post(
            "/api/community/posts/",
            {"topic": "SAFETY_TIPS", "body": body, "content_warning": False, "nickname": "Brave Lily 39"},
            format="json",
            **device,
        )

    def test_post_list_comment_support(self):
        post_id = self.create_post().json()["id"]
        self.client.post(
            f"/api/community/posts/{post_id}/comments/", {"body": "Great tip!", "nickname": "Kind River 18"}, format="json", **DEVICE
        )
        support = self.client.post(f"/api/community/posts/{post_id}/support/", **DEVICE).json()
        self.assertEqual(support, {"support_count": 1, "supported_by_me": True})

        posts = self.client.get("/api/community/posts/?topic=SAFETY_TIPS", **DEVICE).json()
        self.assertEqual(posts[0]["comment_count"], 1)
        self.assertEqual(posts[0]["support_count"], 1)
        self.assertTrue(posts[0]["supported_by_me"])
        self.assertNotIn("user", posts[0])
        self.assertNotIn("device_key", posts[0])

        again = self.client.post(f"/api/community/posts/{post_id}/support/", **DEVICE).json()
        self.assertEqual(again, {"support_count": 0, "supported_by_me": False})

    def test_personal_info_blocked(self):
        self.assertEqual(self.create_post("Call this scammer at 0911 22 33 44 now").status_code, 400)
        self.assertEqual(self.create_post("Watch out for @fake_agency_et they lie").status_code, 400)

    def test_reported_post_hidden_for_reporter_then_for_everyone(self):
        post_id = self.create_post().json()["id"]
        reporters = devices(3)
        self.client.post(
            "/api/community/moderation-reports/",
            {"target_type": "POST", "target_id": post_id, "reason": "SPAM"},
            format="json",
            **reporters[0],
        )
        self.assertEqual(self.client.get("/api/community/posts/", **reporters[0]).json(), [])
        self.assertEqual(len(self.client.get("/api/community/posts/", **DEVICE).json()), 1)

        for reporter in reporters[1:]:
            self.client.post(
                "/api/community/moderation-reports/",
                {"target_type": "POST", "target_id": post_id, "reason": "SPAM"},
                format="json",
                **reporter,
            )
        self.assertEqual(CommunityPost.objects.get(id=post_id).status, "HIDDEN")
        self.assertEqual(self.client.get("/api/community/posts/", **DEVICE).json(), [])


@override_settings(AI_PROVIDER="")  # use the word list, never call a real AI from tests
class CommunityModerationTests(APITestCase):
    def post(self, body):
        return self.client.post(
            "/api/community/posts/",
            {"topic": "SUPPORT", "body": body, "content_warning": False, "nickname": "Calm Lake 12"},
            format="json",
            **DEVICE,
        )

    def test_slur_is_held_for_review_even_when_disguised(self):
        response = self.post("anchi s.h.a.r.m.u.t.a nobody wants you here")
        self.assertTrue(response.json()["held"])
        self.assertEqual(self.client.get("/api/community/posts/", **DEVICE).json(), [])

    def test_survivor_describing_a_threat_is_published(self):
        response = self.post("Someone keeps threatening to post my photos. What should I do?")
        self.assertFalse(response.json()["held"])
        self.assertEqual(len(self.client.get("/api/community/posts/", **DEVICE).json()), 1)
