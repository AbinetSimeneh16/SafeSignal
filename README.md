# SafeSignal

Hackathon monorepo for **SafeSignal** (React + Vite frontend, Django REST Framework + PostgreSQL backend).

## Project Structure

```text
safesignal/
├── backend/
│   ├── requirements.txt        # Shared Python dependencies
│   ├── manage.py
│   ├── config/                 # Django settings, root URLs, WSGI/ASGI
│   └── apps/
│       ├── users/              # Custom User (UUID), JWT auth, preferences, consent
│       ├── account_watch/      # Suspicious account watch & message risk detection
│       ├── incidents/          # Incident reporting, evidence, safety alerts
│       ├── emergency/          # Emergency contacts & safety check-ins
│       └── community/          # Community posts, comments, moderation reports
├── frontend/
│   ├── package.json
│   └── src/
│       ├── assets/             # Static images, icons, fonts
│       ├── components/         # Shared UI components
│       ├── pages/              # Feature pages
│       └── services/           # Shared API client (api.js)
└── docs/
    └── api-contract.md         # Agreed MVP scope & endpoint contracts
```

## 4-Person Module Split

| Member | Backend App | Frontend Route |
| :--- | :--- | :--- |
| Member 1 | `backend/apps/users/` + `backend/config/` | `/auth` (Sign In, Preferences & Consent) |
| Member 2 | `backend/apps/account_watch/` | `/analyzer` (Account Watch & Message Analyzer) |
| Member 3 | `backend/apps/incidents/` | `/incidents` (Incident Reporting & Safety Alerts) |
| Member 4 | `backend/apps/emergency/` + `backend/apps/community/` | `/emergency` & `/community` |

## Local Setup (All Teammates)

### 1. Backend (Django + PostgreSQL)
1. Ensure PostgreSQL is running (local or cloud e.g. Neon/Supabase) and create a `safesignal` database.
2. In `backend/`, create and activate a virtual environment:
   ```powershell
   cd backend
   python -m venv .venv
   .\.venv\Scripts\Activate.ps1
   pip install -r requirements.txt
   ```
3. Copy `.env.example` to `.env` and set your PostgreSQL `DATABASE_URL`:
   ```env
   DATABASE_URL=postgresql://<user>:<password>@localhost:5432/safesignal
   ```
4. Apply migrations and start the API server:
   ```powershell
   python manage.py migrate
   python manage.py runserver
   ```
   Verify at `http://localhost:8000/api/health/`.

### 2. Frontend (React + Vite)
```powershell
cd frontend
npm install
copy .env.example .env
npm run dev
```
Open `http://localhost:5173`.

## Git Workflow

1. Pull latest `main` before starting new work:
   ```bash
   git checkout main
   git pull origin main
   ```
2. Create a feature branch for your module:
   ```bash
   git checkout -b feat/<your-module>
   ```
3. Commit inside your assigned app/pages, push your branch, and open a Pull Request to `main`.
4. **Migration rule:** Coordinate before running `makemigrations` across apps, and never delete or edit `apps/users/migrations/0001_initial.py`.
