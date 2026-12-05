"""
Server copy of the on-device message checker
(frontend/src/features/accountWatch/analyzer.js). Same dictionary, same disguise
handling, same scoring. Used by the public moderation API, Community moderation
and the browser extension.
"""
import json
import re
import unicodedata
from functools import lru_cache
from pathlib import Path

from .textnorm import squeeze

CATEGORY_WEIGHTS = {
    "THREAT": 45,
    "BLACKMAIL": 45,
    "STALKING": 35,
    "HARASSMENT": 30,
    "SCAM": 25,
    "PHISHING": 25,
    "URGENCY": 10,
}
CATEGORIES = list(CATEGORY_WEIGHTS)

_ETHIOPIC = re.compile("[ሀ-፿]")
_LATIN = re.compile("[a-z]", re.I)
_LINK = re.compile(r"\b(?:https?://|www\.)\S+|\b(?:bit\.ly|tinyurl\.com|t\.me|cutt\.ly|shorturl\.at)/\S+", re.I)
_PHONE = re.compile(r"(?:\+?251|\b0)[\s-]?[79]\d{2}[\s-]?\d{2}[\s-]?\d{2}[\s-]?\d{2}\b")

LEXICON_PATH = Path(__file__).with_name("lexicon.json")


@lru_cache(maxsize=1)
def base_terms():
    return json.loads(LEXICON_PATH.read_text(encoding="utf-8"))["terms"]


def _compile(terms):
    latin: dict[str, dict[str, str]] = {}
    ethiopic = []
    for item in terms:
        category = item["category"]
        if category not in CATEGORY_WEIGHTS:
            continue
        key = squeeze(item["term"])
        if not key:
            continue
        if _ETHIOPIC.search(key):
            ethiopic.append((key, item["term"], category))
        else:
            latin.setdefault(category, {})[key] = item["term"]
    regexes = {}
    for category, by_key in latin.items():
        keys = sorted(by_key, key=len, reverse=True)
        pattern = r"(?<![^\W_])(" + "|".join(re.escape(key) for key in keys) + r")(?![^\W_])"
        regexes[category] = (re.compile(pattern), by_key)
    return regexes, ethiopic


@lru_cache(maxsize=8)
def _matchers(extra_key: str):
    extra = json.loads(extra_key) if extra_key else []
    return _compile(base_terms() + extra)


def approved_extra_terms():
    """Community-suggested code words approved by moderators."""
    from .models import CodedTerm  # local import: keeps this module usable without Django setup

    return list(
        CodedTerm.objects.filter(status=CodedTerm.Status.APPROVED).order_by("created_at").values("term", "category")
    )


def level_for_score(score: int) -> str:
    if score >= 60:
        return "high"
    if score >= 30:
        return "medium"
    return "low"


# Common Amharic words when typed in Latin letters (same list as the frontend's analyzerCore.js).
_COMMON_LATIN_AMHARIC = (
    "selam ebakish ebakih anchi ante nesh neh new alew zare nege betam min man yet lij set bet ahun hulle "
    "amesegnalehu enkuan des alesh endet tinant mata buna laki laku awkalew"
).split()


# Common Afaan Oromoo words (same list as analyzerCore.js).
_COMMON_OROMO = (
    "akkam nagaa galatoomi maaloo ani ati isheen inni nuti isin maal maaliif eessa yoom eenyu kee koo keessan jira jirta jirtu hin dhufi deemi bilbili ergi suuraa nama dubartii intala obboleettii mana har'a boru amma garuu akka sitti natti naaf siif waan kana sana"
).split()


@lru_cache(maxsize=1)
def _oromo_hints() -> frozenset:
    words: set[str] = set(_COMMON_OROMO)
    for item in base_terms():
        if item["lang"] == "om":
            words.update(squeeze(item["term"]).split(" "))
    return frozenset(words)


@lru_cache(maxsize=1)
def _latin_amharic_hints() -> frozenset:
    words: set[str] = set(_COMMON_LATIN_AMHARIC)
    for item in base_terms():
        if item["lang"].endswith("-Latn"):
            words.update(squeeze(item["term"]).split(" "))
    return frozenset(words)


def detect_scripts(text: str) -> list[str]:
    scripts = []
    has_ethiopic = bool(_ETHIOPIC.search(text))
    has_latin = bool(_LATIN.search(text))
    if has_ethiopic:
        scripts.append("ETHIOPIC")
    if has_latin:
        words = re.split(r"[^a-z']+", squeeze(text))
        oromo_words = sum(1 for word in words if word in _oromo_hints())
        amharic_words = sum(1 for word in words if word.replace("'", "") in _latin_amharic_hints())
        if oromo_words > 0 and oromo_words >= amharic_words:
            scripts.append("LATIN_OROMO")
        else:
            scripts.append("LATIN_AMHARIC" if amharic_words > 0 else "LATIN")
    if has_ethiopic and has_latin:
        scripts.append("MIXED")
    return scripts


def analyze_message(text: str, extra_terms=None) -> dict:
    text = unicodedata.normalize("NFC", text or "")
    squeezed = squeeze(text)
    extra_key = json.dumps(extra_terms or [], sort_keys=True, ensure_ascii=False)
    regexes, ethiopic = _matchers(extra_key)

    found: dict[str, list[str]] = {}
    for category, (regex, by_key) in regexes.items():
        for match in regex.finditer(squeezed):
            term = by_key.get(match.group(1), match.group(1))
            found.setdefault(category, [])
            if term not in found[category]:
                found[category].append(term)
    for key, term, category in ethiopic:
        if key in squeezed:
            found.setdefault(category, [])
            if term not in found[category]:
                found[category].append(term)
    for link in _LINK.findall(text):
        found.setdefault("PHISHING", []).append(link[:40])

    score = 0
    for category, hits in found.items():
        score += CATEGORY_WEIGHTS[category] + min(len(hits) - 1, 3) * 5
    if "SCAM" in found and "URGENCY" in found:
        score += 10
    if "THREAT" in found or "BLACKMAIL" in found:
        score = max(score, 65)
    score = min(100, score)

    matches = list(dict.fromkeys(term for hits in found.values() for term in hits))[:12]
    return {
        "score": score,
        "level": level_for_score(score),
        "categories": sorted(found, key=lambda category: -CATEGORY_WEIGHTS[category]),
        "matches": matches,
        "phone_numbers": list(dict.fromkeys(_PHONE.findall(text))),
        "scripts": detect_scripts(text),
    }
