# SafeSignal MVP Scope & API Contract

This document aligns backend and frontend developers so everyone can build in parallel without merge conflicts.

## MVP Decisions
- **Database:** PostgreSQL (standard `django.db.backends.postgresql`, UUID primary keys, `TIMESTAMPTZ` timestamps).
- **Map / Location Scope:** Area/sub-city tags (`area_name`, `location_description`) plus optional plain `latitude` / `longitude` decimals — no PostGIS required.
- **Auth:** JWT via `djangorestframework-simplejwt` (`/api/auth/token/` and `/api/auth/token/refresh/`).

## Base Endpoints (Already Wired)
- `GET /api/health/` — Public health check (`{"status": "ok", "service": "safesignal-backend"}`)
- `POST /api/auth/token/` — Obtain JWT access & refresh tokens (`username`, `password`)
- `POST /api/auth/token/refresh/` — Refresh access token (`refresh`)

## Anonymous use (implemented)
Most endpoints work without an account. Requests without a JWT must send a random device ID in the
`X-SafeSignal-Device` header (8–100 characters). The frontend does this automatically. The server stores only a
salted hash. Endpoints that read or write personal data (incidents, emergency, posting) return `400` without
either a JWT or this header.

## Module API Contracts (Implemented)

### 1. `users` (`/api/auth/`)
- `POST /api/auth/register/` — Create user (`username`, `email`, `password`, `preferred_language`)
- `GET/PATCH /api/auth/me/` — Current user profile
- `GET/PATCH /api/auth/preferences/` — `default_analysis_storage`, `community_visibility`, `emergency_enabled`, `ai_enabled`
- `GET/POST /api/auth/consents/` — Grant or withdraw consent (`consent_type`, `is_granted`, `policy_version`)
- **New:** `DELETE /api/auth/me/` — Permanently delete the account and all of the user's data (incidents, contacts, PINs, check-ins, posts' link to the user). Used by "Delete all my data" on `/auth`. Return `204`.

The frontend stores tokens as `access_token` / `refresh_token` in localStorage (see `frontend/src/services/api.js`). Privacy settings (quick exit page, auto-delete period, share-by-default, blur sensitive posts) are currently kept on the device in `safesignal_settings`; sync them to `/api/auth/preferences/` later if needed.

### 2. `account_watch` (`/api/account-watch/`)
- `POST /api/account-watch/analyze/` — Analyze message text (`message`, `language`) → `{score, level, categories, matches, phone_numbers}`. Never saved. (The website checks messages on the device; this is for other clients like the browser extension.)
- `GET /api/account-watch/accounts/?platform=TELEGRAM&q=...` — Search monitored accounts & approved report counts
- `POST /api/account-watch/reports/` — Report a suspicious account (+ optional consented `submitted_messages`)

#### What the frontend expects (`/analyzer` page)
Until these exist, the page uses demo data automatically (see `frontend/src/features/accountWatch/accountWatchApi.js`).

**Platforms:** `TELEGRAM`, `PHONE`, `FACEBOOK`, `INSTAGRAM`, `TIKTOK`, `WHATSAPP`, `OTHER`
**Categories:** `THREAT`, `BLACKMAIL`, `STALKING`, `HARASSMENT`, `SCAM`, `PHISHING`, `OTHER`

**Normalization (backend must apply the same rules before saving or searching):**
- Usernames: trim, remove `t.me/`, `facebook.com/`, `instagram.com/`, `tiktok.com/@` prefixes, remove leading `@`, lowercase. `@Abebe_1` → `abebe_1`
- Phone numbers (`PHONE`, `WHATSAPP`): keep digits, drop leading `251` or `0`, must be 9 digits starting with 9 or 7, save as `+2519XXXXXXXX`

`GET /api/account-watch/accounts/?platform=TELEGRAM&q=abebe_1` → `200`
```json
{
  "account": {
    "platform": "TELEGRAM",
    "identifier": "abebe_1",
    "report_count": 14,
    "last_reported_at": "2026-12-02T10:00:00Z",
    "categories": { "SCAM": 10, "PHISHING": 4 }
  }
}
```
Return `{"account": null}` when there are no approved reports. Never return reporter identities or a "scammer" verdict.

`POST /api/account-watch/reports/` (anonymous allowed)
```json
{
  "platform": "TELEGRAM",
  "identifier": "abebe_1",
  "category": "SCAM",
  "evidence_text": "You won 50,000 birr! Send 500 birr fee now...",
  "share_message": false
}
```
→ `201` `{"report_count": 15}`

Backend rules: `evidence_text` required (min 10 characters); one report per user (or per device/IP for anonymous users) per account; max 5 reports per user per day (`429` if exceeded); only store `evidence_text` for display when `share_message` is `true`.

### 3. `incidents` (`/api/incidents/`)
- `GET /api/incidents/categories/` — List incident categories and areas
- `GET/POST /api/incidents/` — List approved community incidents (or user's own) / create incident (`category_id`, `title`, `description`, `area_name`, `location_description`, `latitude`, `longitude`, `visibility`, `incident_date`)
- `GET/PATCH/DELETE /api/incidents/<uuid:id>/` — Owner access to incident details

#### What the frontend expects (`/incidents` page)
Until these exist, the page uses demo data (see `frontend/src/features/incidents/incidentsApi.js`).

**Categories:** `VERBAL_HARASSMENT`, `PHYSICAL_HARASSMENT`, `FOLLOWED`, `THEFT`, `UNSAFE_TRANSPORT`, `UNSAFE_PLACE`, `ONLINE_MEETUP`, `OTHER`
**Areas (`area_name`):** Addis Ababa sub-cities `ADDIS_KETEMA`, `AKAKY_KALITI`, `ARADA`, `BOLE`, `GULELE`, `KIRKOS`, `KOLFE_KERANIO`, `LEMI_KURA`, `LIDETA`, `NIFAS_SILK_LAFTO`, `YEKA`

`POST /api/incidents/` (anonymous allowed):
```json
{
  "category": "FOLLOWED",
  "area_name": "YEKA",
  "location_description": "near Megenagna",
  "description": "A man followed me from the taxi stop...",
  "incident_date": "2026-12-04T17:30:00Z",
  "visibility": "COMMUNITY"
}
```
`visibility` is `COMMUNITY` (counted in anonymous area alerts) or `PRIVATE`. `description` and `location_description` are **never** shown to other users.

`GET /api/incidents/?mine=true` → the user's own incidents (for the evidence report). `DELETE /api/incidents/<id>/` → `204`.

**New:** `GET /api/incidents/summary/?area=BOLE&days=30` → aggregated counts only:
```json
{
  "area_name": "BOLE", "days": 30, "total": 13, "threshold_met": true,
  "categories": { "VERBAL_HARASSMENT": 6, "UNSAFE_TRANSPORT": 4 },
  "time_of_day": { "morning": 0, "afternoon": 1, "evening": 4, "night": 8 }
}
```
If an area has fewer than **3** `COMMUNITY` reports in the period, return `threshold_met: false` with empty `categories` and `time_of_day`, so a single report can never identify someone. Time slots: morning 05–12, afternoon 12–17, evening 17–21, night 21–05.

### 4. `emergency` (`/api/emergency/`)
- `GET/POST/DELETE /api/emergency/contacts/` — Manage trusted emergency contacts
- `GET/POST /api/emergency/checkins/` — List or schedule a safety check-in (`contact_id`, `scheduled_at`, `grace_period_minutes`)
- `POST /api/emergency/checkins/<uuid:id>/confirm/` — Confirm user is safe
- `POST /api/emergency/checkins/<uuid:id>/cancel/` — Cancel active check-in

#### What the frontend expects (`/emergency` page)
Until these exist, the page runs a demo simulation in the browser (see `frontend/src/features/emergency/emergencyApi.js`).

**The server must own the timer.** A scheduled job (e.g. every minute, via Celery beat or a management command run by cron) finds check-ins where `now > scheduled_at + grace_period_minutes` and `status = ACTIVE`, sends the alert, and sets `status = ALERTED`. The user's phone may be off or taken, so the browser must never be responsible for sending the alert.

`GET/POST /api/emergency/pins/`
- `GET` → `{"has_pins": true}`
- `POST` `{"safe_pin": "1234", "duress_pin": "9876"}` → `201`. Store **hashes only** (Django `make_password`). PINs are 4–6 digits and must differ.

`GET /api/emergency/contacts/` → list of contacts. `POST` body:
```json
{ "name": "Selam", "relationship": "sister", "channel": "SMS", "destination": "+251912345678" }
```
→ `201` contact with `"id"` and `"status": "PENDING"`. Channels: `SMS` (destination `+2519XXXXXXXX`), `TELEGRAM` (`@username`), `EMAIL`. The server sends an invitation; the contact becomes `ACCEPTED` only after replying/clicking. Only accepted contacts can be used for check-ins. `DELETE /api/emergency/contacts/<id>/` → `204`.

`GET /api/emergency/checkins/?status=active` → list (0 or 1 item). `POST /api/emergency/checkins/`:
```json
{
  "contact_id": "uuid",
  "scheduled_at": "2026-12-04T18:30:00Z",
  "grace_period_minutes": 10,
  "message": "Meeting someone near Bole",
  "share_location": true,
  "location": { "latitude": 9.0108, "longitude": 38.7613 }
}
```
→ `201` the check-in with `"id"` and `"status": "ACTIVE"`. Only send `message` and `location` to the contact if the alert goes out.

`POST /api/emergency/checkins/<id>/extend/` `{"minutes": 15}` → updated check-in.

`POST /api/emergency/checkins/<id>/confirm/` and `.../cancel/` with `{"pin": "1234"}`:
- Wrong PIN → `403`.
- Safe PIN → `200` `{"status": "CONFIRMED"}` (or `"CANCELLED"`).
- **Emergency (duress) PIN → exactly the same `200` response**, but immediately send the emergency alert to the contact. The response must not reveal which PIN was used.
- Rate-limit PIN attempts (e.g. 5 wrong tries → send the alert).

### 5. `community` (`/api/community/`)
- `GET/POST /api/community/posts/` — List approved posts or submit a new post
- `GET/POST /api/community/posts/<uuid:id>/comments/` — View or add comments on a post
- `POST /api/community/moderation-reports/` — Flag inappropriate content (`target_type`, `target_id`, `reason`, `description`)

#### What the frontend expects (`/community` page)
Until these exist, the page uses demo posts (see `frontend/src/features/community/communityApi.js`).

**Topics:** `SUPPORT`, `SAFETY_TIPS`, `SCAM_ALERTS`, `QUESTIONS`. **Report reasons:** `HARASSMENT`, `PERSONAL_INFO`, `SPAM`, `HARMFUL`, `OTHER`.

`GET /api/community/posts/?topic=SUPPORT` → list of posts (newest first):
```json
{ "id": "uuid", "topic": "SUPPORT", "nickname": "Quiet Lily 73", "body": "...", "content_warning": true,
  "created_at": "...", "support_count": 41, "comment_count": 2, "supported_by_me": false }
```
`POST /api/community/posts/` `{"topic", "body", "content_warning", "nickname"}`. Comments: `{"id", "nickname", "body", "created_at"}`.

**New:** `POST /api/community/posts/<id>/support/` toggles "I support you" → `{"support_count": 42, "supported_by_me": true}`.

Server rules: never return user IDs; reject posts/comments containing phone numbers or `@handles` (same check as the frontend); hide a post automatically after several moderation reports until a moderator reviews it.

### 6. `moderation` (`/api/moderation/`)
- `GET status/` → `{"ai_available": true, "provider": "anthropic"}`
- `POST check/` `{"message"}` → on-device rules on the server: `{"score", "level", "categories", "matches", "phone_numbers", "scripts"}`. `scripts` can contain `ETHIOPIC`, `LATIN`, `LATIN_AMHARIC`, `MIXED`.
- `POST ai-check/` `{"message", "language"}` → `{"risk_level", "categories", "explanation", "advice", "languages", "coded_terms", "provider"}`. `503` when no AI is configured. Limited to 60/hour.
- `GET terms/` → approved code words `[{"term", "category", "language"}]`
- `POST terms/suggest/` `{"term", "category", "language", "meaning"}` → `201`, stored as **Pending** until a moderator approves it. Limited to 30/hour.

### 7. Assistant (`/api/assistant/chat/`)
`POST` `{"messages": [{"role": "user"|"assistant", "content"}], "language": "en"}` (last message must be from the user; only the last 12 are used) → `{"reply", "tools": ["blackmail_help", "evidence", ...]}`. `503` without AI.

### 8. `partners` (`/api/partners/`)
- `GET organizations/` (`?referrals=true`) → verified or demo organizations.
- `GET/POST referrals/` — my referrals / send one: `{"organization", "message", "contact_method", "contact_detail", "safe_times", "evidence_html", "evidence_fingerprint", "consent": true}`. Without `consent: true` → `400`. Limited to 10/hour.
- `DELETE referrals/<id>/` — withdraw.
- Organization members only: `GET me/`, `GET inbox/`, `GET/PATCH inbox/<id>/` (`{"status": "IN_PROGRESS"|"CLOSED", "organization_reply"}`), `GET stats/?days=30|90|365` (counts only; numbers under 3 hidden).

### Community changes
`POST` posts and comments now return `"held": true` when the post is waiting for a moderator (status `REVIEW`). The post is not shown until a moderator sets it to visible.

### 9. USSD for basic phones (`/api/ussd/`)
`POST` form fields from the USSD gateway (Africa's Talking format): `sessionId`, `serviceCode`, `phoneNumber`, `text`
(all answers so far joined by `*`). Answer is plain text: `CON …` (menu, wait for input) or `END …` (close).
Menus in English, Afaan Oromoo, Amharic and Tigrinya: help numbers, report an incident (stored with a hashed phone
number only), ask an organization to call back (shares the number only after consent), safety tips.
If `USSD_SHARED_SECRET` is set, the gateway must call `/api/ussd/?key=<secret>`.

### 10. End-to-end encrypted referrals
- `GET /api/partners/organizations/` now includes `public_key` (JWK, RSA-OAEP-256) when the organization turned on encryption.
- `PUT /api/partners/me/key/` `{"organization_id", "public_key", "replace": false}` (staff only). Private keys (`d`) are refused; `409` if a key exists and `replace` isn't true.
- `POST /api/partners/referrals/` with `{"organization_id", "encrypted_payload", "evidence_fingerprint", "consent": true}`.
  `encrypted_payload` is a JSON string `{"v":1, "alg":"RSA-OAEP-256+A256GCM", "key", "iv", "data"}` made in the browser.
  The server clears `message`, `contact_detail`, `safe_times` and `evidence_html` for encrypted referrals.
  An organization with a key only accepts encrypted referrals (`400` otherwise).
- Inbox items include `organization_id` and `is_encrypted`; the detail includes `encrypted_payload`, opened in the staff browser.
