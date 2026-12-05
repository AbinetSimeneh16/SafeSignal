# SafeSignal Backend Guide

Django REST Framework API for every page of the frontend. Endpoint details are in `docs/api-contract.md`.

## First-time setup

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1          # Command Prompt: .venv\Scripts\activate.bat
pip install -r requirements.txt
copy .env.example .env               # then set DATABASE_URL
python manage.py makemigrations      # ONE teammate runs this once, then commits the migration files
                                     # (run again after updates: new app `ussd`, new fields in `partners` and `moderation`)
python manage.py migrate
python manage.py createsuperuser     # admin login for moderation
python manage.py seed_demo           # demo data for the pitch
python manage.py runserver
```

**SECRET_KEY:** use a long random value. Make one with `python -c "import secrets; print(secrets.token_urlsafe(50))"` and paste it after `SECRET_KEY=` in `.env`. (A short key causes the "InsecureKeyLengthWarning" in the tests.)

**Putting it online:** see `docs/deploy-guide.md`.

No PostgreSQL yet? Put `DATABASE_URL=sqlite:///db.sqlite3` in `.env` to use a local file database.

**Migrations:** only one person should run `makemigrations` and commit the new files in each app's `migrations/` folder. If everyone generates their own, the files will conflict when you merge.

## Run the tests

```powershell
python manage.py test
```

The tests cover sign-up and deleting all data, Account Watch (normalization, one report per person, daily limit), incidents (the 3-report privacy rule), check-ins (accept link, safe vs. emergency PIN, missed check-in alert, 5 wrong PINs), community (personal info blocked, auto-hide after 3 reports, hurtful posts held), moderation (Latin/mixed/disguised words, code-word approval, AI turned off), and partners (consent, inbox access, small numbers hidden).

## Keep the check-in timer running

Missed check-ins are alerted by the server, not the browser. During development and the demo, run this in a second terminal:

```powershell
python manage.py process_checkins --loop
```

(The check-ins page also triggers the same check whenever it refreshes, so alerts still go out while someone has the page open.) In production, run `python manage.py process_checkins` every minute with cron or Windows Task Scheduler.

## How people are identified

- **Signed in:** JWT (`Authorization: Bearer …`).
- **Not signed in:** the frontend sends a random, anonymous device ID in the `X-SafeSignal-Device` header (`frontend/src/services/api.js`). The server only stores a salted hash of it. This is how anonymous users see their own incidents, contacts and check-ins.
- `DELETE /api/auth/me/` (signed in) or `DELETE /api/auth/device-data/` (anonymous) permanently deletes the person's data. Account reports stay as anonymous counts, but every link to the person is removed.

## AI checks (optional)

The message checker always runs on the device with the word list in `apps/moderation/lexicon.json` (English, Amharic, Tigrinya, Amharic/Tigrinya in Latin letters, mixed messages, disguised spellings). An outside AI is **optional** and adds three things:

- **Deeper AI check** on the Account Watch page (only after the user agrees to send that one message).
- The **Assistant** page chat.
- Holding hurtful **community posts** for review (`AI_MODERATE_COMMUNITY=true`).

Set one provider in `.env`:

```
AI_PROVIDER=anthropic          # or: openai   (leave empty to turn AI off)
ANTHROPIC_API_KEY=sk-ant-...
ANTHROPIC_MODEL=claude-haiku-5-5
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4o-mini
AI_MODERATE_COMMUNITY=true
```

Never commit `.env`. With no key, everything still works: the AI buttons are hidden, the Assistant shows tool links, and community posts are held only when they contain words from the harassment list.

**Code words:** people can suggest new disguised slurs from the checker. They arrive as **Coded terms → Pending** in the admin. Select them and use **Approve**; approved words are used by every checker (website and API) right away.

## Partner organizations

1. In the admin, open **Organizations** and add one (or use the two demo ones from `seed_demo`).
2. Tick **Is verified** (or **Is demo**) and **Accepts referrals**.
3. Add a staff user to **Members**.
4. That user signs in on the website and opens **/partners**: they see the referral inbox and the dashboard.

A survivor can send her evidence report to an organization only after ticking consent. The dashboard shows counts only, and any number below 3 is hidden.

## USSD (basic phones)

The menu lives in `apps/ussd/views.py`. To go live you need a USSD short code from ethio telecom or Safaricom,
usually through a USSD gateway (for example Africa's Talking, where available). Set the gateway's callback URL to
`https://<your-api>/api/ussd/?key=<USSD_SHARED_SECRET>` and put the same secret in `.env`.
Try it without a phone on the website at `/ussd` (on-screen simulator).

## End-to-end encryption for referrals

Staff open **For organizations** and click **Turn on encryption**. Their browser makes the key pair, uploads only
the public key, and downloads a backup key file. Keep that file safe: it's the only way to open reports on another
computer. After that, reports sent to that organization are encrypted on the woman's phone and the server stores
only the locked package.

## Messages to trusted contacts

Every message is saved in **Admin → Notifications**, which is handy for showing judges what was sent.

| Channel | Default | Real sending |
| :--- | :--- | :--- |
| Email | Printed in the terminal | Set `EMAIL_BACKEND=django.core.mail.backends.smtp.EmailBackend` and the `EMAIL_*` settings in `.env` |
| SMS | Printed in the terminal | `SMS_PROVIDER=africastalking` with `AFRICASTALKING_USERNAME` / `AFRICASTALKING_API_KEY` (untested; try the sandbox first) |
| Telegram | Printed in the terminal | Needs a Telegram bot, and the contact must start the bot first. Not built yet. |

The invitation contains an accept link: `BACKEND_PUBLIC_URL/api/emergency/contacts/accept/<token>/`. For phones to open it, `BACKEND_PUBLIC_URL` must be reachable from them (e.g. your deployed URL, or a tunnel like ngrok during the demo). For a quick demo you can also open the link from the terminal output, or set the contact to **Accepted** in the admin.

## Moderation (Django admin, `/admin/`)

| What | Where | Action |
| :--- | :--- | :--- |
| False account reports | Account reports | Set status to **Rejected**, and they stop counting |
| Fake incidents | Incidents | Set status to **Rejected**, and they leave area alerts |
| Flagged posts | Moderation reports / Community posts | Posts flagged by 3 people are hidden automatically; set **Visible** to restore, mark the flag **Resolved** |
| Held posts | Community posts / comments with status **Review** | Read the moderation note, then set **Visible** or **Hidden** |
| Code-word suggestions | Coded terms | Select pending ones → **Approve** or **Reject** |
| Referrals | Referrals | Normally answered by the organization on /partners |

## Privacy rules built into the API

- Account lookup returns only counts, categories and dates. It never returns reporters or message text.
- Area alerts return only aggregated counts, and only for areas with **3+** shared reports. Descriptions and landmarks are never shown to others.
- PINs are stored as password hashes. The safe PIN and the emergency PIN give identical responses.
- Community posts with phone numbers or @usernames are rejected, and user IDs are never returned.

## Files

| App | Main files |
| :--- | :--- |
| Shared | `apps/common/identity.py` (who is calling), `normalize.py` (phone/username rules, same as the frontend), `models.py` (`OwnedModel`) |
| users | register, me, device-data, preferences, consents; `management/commands/seed_demo.py` |
| account_watch | `analyzer.py` (same rules as the frontend checker), lookup, reports |
| incidents | incidents CRUD, `summary/` |
| emergency | `services.py` (sending + timer), PINs, contacts + accept page, check-ins; `management/commands/process_checkins.py` |
| community | posts, comments, support, moderation reports; new posts go through `apps/moderation/services.should_hold` |
| moderation | `textnorm.py`, `lexicon.json`, `analyzer.py` (on-device rules), `llm.py` (Claude/OpenAI), coded terms, assistant chat |
| partners | organizations, referrals (consent-based), partner inbox, privacy-safe stats |
