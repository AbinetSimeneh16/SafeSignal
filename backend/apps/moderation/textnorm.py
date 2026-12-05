"""
Text normalization shared by the server and the website.

The JavaScript twin is frontend/src/features/ai/textNormalize.js. Both must behave
the same, so the same code words are caught on the device and on the server.

What it undoes:
- capital letters, invisible characters, Ethiopic punctuation
- "leetspeak" inside Latin words:  sh4rmuta → sharmuta,  b1tch → bitch,  wh0re → whore
- letters split by spaces/dots:    s h a r m u t a, s.h.a.r.m.u.t.a → sharmuta;  ሸ ር ሙ ጣ → ሸርሙጣ
- stretched letters:                stuuuupid → stuupid  (for the model)  /  stupid (for word lists)
"""
import re
import unicodedata

LEET = {"0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "@": "a", "$": "s"}

_INVISIBLE = re.compile("[​‌‍⁠﻿­]")
_ETHIOPIC_PUNCT = re.compile("[፡-፨]")  # ፡ ። ፣ ፤ ፥ ፦ ፧ ፨
# Curly and other apostrophes become ' (Afaan Oromoo uses it inside words: moo'atte, har'a)
_APOSTROPHES = re.compile("[\u2018\u2019\u02bc\u0060\u00b4]")
_LATIN_TOKEN = re.compile(r"[a-z0-9@$]+")
_SPACED_LATIN = re.compile(r"(?<![a-z])(?:[a-z][ .\-_*]){2,}[a-z](?![a-z])")
_SPACED_ETHIOPIC = re.compile(r"(?<![ሀ-፿])(?:[ሀ-፿][ .\-_*]){2,}[ሀ-፿](?![ሀ-፿])")
_SEPARATORS = re.compile(r"[ .\-_*]")
_REPEAT3 = re.compile(r"(.)\1{2,}")
_REPEAT2 = re.compile(r"(.)\1+")
_SPACES = re.compile(r"\s+")


def _unleet(match):
    token: str = match.group(0) or ""
    # Only change tokens that mix letters and symbols/digits, so numbers like 0911 stay numbers.
    if re.search(r"[a-z]", token) and re.search(r"[0-9@$]", token):
        return "".join(LEET.get(char, char) for char in token)
    return token


def normalize(text: str) -> str:
    """Normalized text used for the AI model."""
    text = unicodedata.normalize("NFC", text or "").lower()
    text = _INVISIBLE.sub("", text)
    text = _APOSTROPHES.sub("'", text)
    text = _ETHIOPIC_PUNCT.sub(" ", text)
    text = _LATIN_TOKEN.sub(_unleet, text)
    text = _SPACED_LATIN.sub(lambda m: _SEPARATORS.sub("", m.group(0)), text)
    text = _SPACED_ETHIOPIC.sub(lambda m: _SEPARATORS.sub("", m.group(0)), text)
    text = _REPEAT3.sub(r"\1\1", text)
    return _SPACES.sub(" ", text).strip()


def squeeze(text: str) -> str:
    """Stronger form for word-list matching: every repeated letter becomes one (stuupid → stupid)."""
    return _REPEAT2.sub(r"\1", normalize(text))

