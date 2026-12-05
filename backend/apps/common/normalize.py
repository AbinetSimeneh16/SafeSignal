"""
Normalization rules shared with the frontend
(frontend/src/features/accountWatch/normalize.js). Keep them in sync.
"""
import re

PLATFORMS = ["TELEGRAM", "PHONE", "FACEBOOK", "INSTAGRAM", "TIKTOK", "WHATSAPP", "OTHER"]
PHONE_PLATFORMS = {"PHONE", "WHATSAPP"}

_URL_PREFIXES = [
    re.compile(r"^(?:https?://)?(?:www\.)?(?:t\.me|telegram\.me)/", re.I),
    re.compile(r"^(?:https?://)?(?:www\.|m\.)?(?:facebook\.com|fb\.com)/", re.I),
    re.compile(r"^(?:https?://)?(?:www\.)?instagram\.com/", re.I),
    re.compile(r"^(?:https?://)?(?:www\.)?tiktok\.com/@?", re.I),
]

# Phone numbers or long digit runs, and @handles: used to keep personal details out of public posts.
_PHONE_IN_TEXT = re.compile(r"(?:\+?251|\b0)[\s-]?[79]\d{2}[\s-]?\d{2}[\s-]?\d{2}[\s-]?\d{2}\b|\b\d{9,}\b")
_HANDLE_IN_TEXT = re.compile(r"(^|\s)@[A-Za-z0-9_.]{3,}")


def normalize_phone(value: str) -> str | None:
    """Ethiopian numbers → '+2519XXXXXXXX' / '+2517XXXXXXXX'. None if invalid."""
    digits = re.sub(r"\D", "", value or "")
    if digits.startswith("251"):
        digits = digits[3:]
    elif digits.startswith("0"):
        digits = digits[1:]
    if re.fullmatch(r"[79]\d{8}", digits):
        return f"+251{digits}"
    return None


def normalize_username(value: str) -> str:
    name = (value or "").strip()
    for prefix in _URL_PREFIXES:
        name = prefix.sub("", name)
    name = re.split(r"[/?#]", name)[0]
    return name.lstrip("@").lower()


def normalize_account(platform: str, value: str) -> str | None:
    """Returns the normalized identifier, or None if it isn't valid for the platform."""
    if platform in PHONE_PLATFORMS:
        return normalize_phone(value)
    username = normalize_username(value)
    return username or None


def contains_personal_info(text: str) -> bool:
    return bool(_PHONE_IN_TEXT.search(text or "") or _HANDLE_IN_TEXT.search(text or ""))
