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

## Module API Contracts (To Implement per Branch)

### 1. `users` (`/api/auth/`)
- `POST /api/auth/register/` — Create user (`username`, `email`, `password`, `preferred_language`)
- `GET/PATCH /api/auth/me/` — Current user profile
- `GET/PATCH /api/auth/preferences/` — `default_analysis_storage`, `community_visibility`, `emergency_enabled`, `ai_enabled`
- `GET/POST /api/auth/consents/` — Grant or withdraw consent (`consent_type`, `is_granted`, `policy_version`)

### 2. `account_watch` (`/api/account-watch/`)
- `POST /api/account-watch/analyze/` — Analyze message text (`message`, `language`), returns risk score/category without saving unless user consents
- `GET /api/account-watch/accounts/?platform=TELEGRAM&q=...` — Search monitored accounts & approved report counts
- `POST /api/account-watch/reports/` — Report a suspicious account (+ optional consented `submitted_messages`)

### 3. `incidents` (`/api/incidents/`)
- `GET /api/incidents/categories/` — List active incident categories
- `GET/POST /api/incidents/` — List approved community incidents (or user's own) / create incident (`category_id`, `title`, `description`, `area_name`, `location_description`, `latitude`, `longitude`, `visibility`, `incident_date`)
- `GET/PATCH/DELETE /api/incidents/<uuid:id>/` — Owner access to incident details

### 4. `emergency` (`/api/emergency/`)
- `GET/POST/DELETE /api/emergency/contacts/` — Manage trusted emergency contacts
- `GET/POST /api/emergency/checkins/` — List or schedule a safety check-in (`contact_id`, `scheduled_at`, `grace_period_minutes`)
- `POST /api/emergency/checkins/<uuid:id>/confirm/` — Confirm user is safe
- `POST /api/emergency/checkins/<uuid:id>/cancel/` — Cancel active check-in

### 5. `community` (`/api/community/`)
- `GET/POST /api/community/posts/` — List approved posts or submit a new post
- `GET/POST /api/community/posts/<uuid:id>/comments/` — View or add comments on a post
- `POST /api/community/moderation-reports/` — Flag inappropriate content (`target_type`, `target_id`, `reason`, `description`)
