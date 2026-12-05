"""Moderation used by other apps (e.g. Community)."""
import logging

from django.conf import settings

from . import llm
from .analyzer import analyze_message, approved_extra_terms

logger = logging.getLogger("safesignal")


def should_hold(text: str) -> tuple[bool, str]:
    """
    Decide whether a community post/reply waits for a moderator before appearing.
    With AI configured, the AI decides (it understands that survivors quote abusers).
    Without AI, posts containing slurs/insults are held; posts that only *describe* threats are allowed.
    """
    if settings.AI_MODERATE_COMMUNITY and llm.is_available():
        try:
            result = llm.moderate_post(text)
            return result["hold"], f"AI: {result['reason']}"
        except llm.AIUnavailable:
            logger.info("AI moderation unavailable; falling back to the word list")
    analysis = analyze_message(text, approved_extra_terms())
    if "HARASSMENT" in analysis["categories"]:
        return True, "Word list: " + ", ".join(analysis["matches"][:3])
    return False, ""
