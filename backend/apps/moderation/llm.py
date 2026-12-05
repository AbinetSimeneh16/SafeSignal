"""
Connection to an existing AI (Claude by Anthropic, or ChatGPT by OpenAI).

Set in .env:
    AI_PROVIDER=anthropic   # or openai; leave empty to turn the AI features off
    ANTHROPIC_API_KEY=...   # when using anthropic
    OPENAI_API_KEY=...      # when using openai

The key stays on the server. The website never sees it.
Messages are sent to the provider only when the user chooses the "Deeper AI check"
(or for Community posts, which are public anyway). Nothing is stored by SafeSignal.
"""
import json
import logging
import re
import urllib.error
import urllib.request

from django.conf import settings

logger = logging.getLogger("safesignal")

LANGUAGE_NAMES = {"en": "English", "am": "Amharic", "om": "Afaan Oromoo (Oromo, Latin script)", "ti": "Tigrinya"}
CATEGORIES = ["THREAT", "BLACKMAIL", "STALKING", "HARASSMENT", "SCAM", "PHISHING", "URGENCY"]


class AIUnavailable(Exception):
    """AI isn't configured, or the provider didn't answer."""


def provider():
    name = (settings.AI_PROVIDER or "").lower()
    if name == "anthropic" and settings.ANTHROPIC_API_KEY:
        return "anthropic"
    if name == "openai" and settings.OPENAI_API_KEY:
        return "openai"
    return None


def is_available():
    return provider() is not None


def _post(url, headers, body):
    request = urllib.request.Request(url, data=json.dumps(body).encode("utf-8"), headers=headers, method="POST")
    try:
        with urllib.request.urlopen(request, timeout=settings.AI_TIMEOUT_SECONDS) as response:  # noqa: S310 (fixed https URLs)
            return json.loads(response.read().decode("utf-8"))
    except urllib.error.HTTPError as error:
        detail = error.read().decode("utf-8", "replace")[:300]
        logger.warning("AI provider error %s: %s", error.code, detail)
        raise AIUnavailable(f"AI provider returned {error.code}") from error
    except (urllib.error.URLError, TimeoutError, json.JSONDecodeError) as error:
        logger.warning("AI provider unreachable: %s", error)
        raise AIUnavailable("AI provider unreachable") from error


def complete(system: str, messages: list[dict], max_tokens: int = 700) -> str:
    """Send a conversation to the configured provider and return the reply text."""
    name = provider()
    if name == "anthropic":
        data = _post(
            "https://api.anthropic.com/v1/messages",
            {
                "x-api-key": settings.ANTHROPIC_API_KEY,
                "anthropic-version": "2023-06-01",
                "content-type": "application/json",
            },
            {"model": settings.ANTHROPIC_MODEL, "max_tokens": max_tokens, "system": system, "messages": messages},
        )
        return "".join(block.get("text", "") for block in data.get("content", []) if block.get("type") == "text")
    if name == "openai":
        data = _post(
            "https://api.openai.com/v1/chat/completions",
            {"Authorization": f"Bearer {settings.OPENAI_API_KEY}", "Content-Type": "application/json"},
            {
                "model": settings.OPENAI_MODEL,
                "max_completion_tokens": max_tokens,
                "messages": [{"role": "system", "content": system}, *messages],
            },
        )
        return data["choices"][0]["message"]["content"] or ""
    raise AIUnavailable("AI is not configured")


def _extract_json(text: str) -> dict:
    match = re.search(r"\{.*\}", text or "", re.S)
    if not match:
        raise AIUnavailable("AI reply was not JSON")
    try:
        return json.loads(match.group(0))
    except json.JSONDecodeError as error:
        raise AIUnavailable("AI reply was not valid JSON") from error


CHECK_SYSTEM = """You are SafeSignal's safety checker for women and girls in Ethiopia.
You analyse ONE message someone received. Messages may be in English, Amharic (Ge'ez script),
Amharic written in Latin letters (e.g. "egedlishalew", "sharmuta"), Afaan Oromoo, Tigrinya, or a mix, and may
use disguised spellings (sh4rmuta, s.h.a.r.m.u.t.a) or coded misogynistic slurs.

Decide how dangerous the message is for the person who received it. Consider context: "I'll kill
it at the exam" is not a threat; "send me your photos or else" is.

Categories you may use: THREAT (violence), BLACKMAIL (sextortion, threats to share private images
or information), STALKING (tracking, watching, knowing where she is), HARASSMENT (insults, slurs,
sexual harassment), SCAM (money fraud, fake jobs/prizes/loans), PHISHING (asking for codes,
passwords, suspicious links), URGENCY (pressure to act fast).

Reply with ONLY a JSON object, no other text:
{"risk_level": "low" | "medium" | "high",
 "categories": [list of categories, empty if none],
 "explanation": "1-2 short sentences explaining why, written for the person who received it",
 "advice": ["2-4 short, practical next steps"],
 "languages": ["languages/scripts detected, e.g. Amharic (Latin letters)"],
 "coded_terms": ["any disguised or coded words you noticed, with their meaning"]}

Write "explanation" and "advice" in {language}. Be calm, kind and never blame the receiver.
If someone is in immediate danger, advise contacting the police (991 in Ethiopia)."""


def check_message(message: str, language: str = "en") -> dict:
    language_name = LANGUAGE_NAMES.get(language, "English")
    reply = complete(
        CHECK_SYSTEM.replace("{language}", language_name),
        [{"role": "user", "content": f"Message to check:\n<<<\n{message[:4000]}\n>>>"}],
        max_tokens=600,
    )
    data = _extract_json(reply)
    level = data.get("risk_level") if data.get("risk_level") in ("low", "medium", "high") else "medium"
    return {
        "risk_level": level,
        "categories": [item for item in data.get("categories", []) if item in CATEGORIES],
        "explanation": str(data.get("explanation", ""))[:600],
        "advice": [str(item)[:300] for item in data.get("advice", [])][:4],
        "languages": [str(item)[:60] for item in data.get("languages", [])][:4],
        "coded_terms": [str(item)[:120] for item in data.get("coded_terms", [])][:6],
        "provider": provider(),
    }


ASSISTANT_SYSTEM = """You are the SafeSignal safety assistant, a calm, kind helper for women and girls
in Ethiopia facing online harassment, blackmail, stalking, scams or abuse. You are an AI, not a
person, lawyer or counsellor; say so if asked.

Rules:
- Reply in {language}. Keep replies short (under 120 words), warm, practical and never blaming.
- Never ask for or encourage sending intimate images. Never advise paying a blackmailer.
- Encourage saving evidence (screenshots with dates and usernames) before blocking or deleting.
- If she may be in immediate danger, tell her to contact the police (991) or someone she trusts now.
- If she mentions wanting to harm herself, respond with care, encourage her to talk to someone she
  trusts or a health professional right away, and to call 991 or go to the nearest hospital if she
  is in danger. Do not give any other instructions on that topic.
- Point to SafeSignal tools when useful by ending your reply with a line:
  TOOLS: comma-separated keys from this list only:
  checker, account_lookup, incident, evidence, vault, checkin, blackmail_help, report_platforms,
  takedown_letter, tracking_checkup, account_lockdown, passwords, document_abuse, emotional_support,
  school_letter, help_directory, community
"""

TOOL_KEYS = {
    "checker", "account_lookup", "incident", "evidence", "vault", "checkin", "blackmail_help", "report_platforms",
    "takedown_letter", "tracking_checkup", "account_lockdown", "passwords", "document_abuse", "emotional_support",
    "school_letter", "help_directory", "community",
}


def assistant_reply(history: list[dict], language: str = "en") -> dict:
    language_name = LANGUAGE_NAMES.get(language, "English")
    text = complete(ASSISTANT_SYSTEM.replace("{language}", language_name), history, max_tokens=500)
    tools = []
    match = re.search(r"^\s*TOOLS:\s*(.+)$", text, re.M)
    if match:
        tools = [key.strip() for key in match.group(1).split(",") if key.strip() in TOOL_KEYS][:4]
        text = text[: match.start()].rstrip()
    return {"reply": text.strip(), "tools": tools, "provider": provider()}


MODERATE_SYSTEM = """You moderate a support community for women and girls in Ethiopia (posts may be in English,
Amharic in Ge'ez or Latin letters, Afaan Oromoo, Tigrinya, or mixed, and may use disguised slurs like sh4rmuta).
Members often DESCRIBE abuse they suffered and may quote what an abuser said: that is allowed.
Hold a post only if the post ITSELF harasses, insults, threatens, sexualises or shames someone,
shares someone's personal details, promotes a scam, or encourages harm.
Reply with ONLY JSON: {"hold": true|false, "reason": "short reason in English"}"""


def moderate_post(text: str) -> dict:
    reply = complete(MODERATE_SYSTEM, [{"role": "user", "content": f"Post:\n<<<\n{text[:3000]}\n>>>"}], max_tokens=150)
    data = _extract_json(reply)
    return {"hold": bool(data.get("hold")), "reason": str(data.get("reason", ""))[:200]}
