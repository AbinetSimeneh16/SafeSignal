# SafeSignal

**Help that's safe to ask for.**
SafeSignal helps women in Ethiopia facing online abuse notice threats, keep proof, reach help, and do it safely even if someone checks their phone. It works in Afaan Oromoo, Amharic, Tigrinya and English, on a smartphone, offline, or on a basic phone through USSD.

> Built for Hackathon Track 3: *Protecting Women Online*. This is a working prototype.

---

## Why it matters

- **1 in 4** women in Ethiopia aged 15–49 has experienced physical and/or sexual violence since age 15 (EDHS 2016, UN Women analysis).
- Only **22.5%** of women who experienced violence ever sought help (BMC Women's Health, 2021).
- Online abuse in Ethiopia has become normalised; a 2024 study found **no social media platform is safe for women** (Centre for Information Resilience).

The barriers are clear: abuse is written in local languages and disguised spellings, asking for help can be dangerous if someone watches her phone, and most tools assume a smartphone, data and English.

## What SafeSignal does

| Feature | What it does |
| :--- | :--- |
| **Account Watch** | Checks a message for threats, blackmail, stalking, harassment, scams and phishing, on the device. Look up how many people reported an account, and report it. |
| **Local-language detection** | Understands Afaan Oromoo, Amharic, Tigrinya, English, Amharic/Tigrinya written in Latin letters, and mixed messages. Sees through disguises like `sh4rmuta` or `s h a r m u t a`. |
| **Community code words** | Users suggest new disguised slurs; once a moderator approves them, every checker catches them. |
| **Incidents & area alerts** | Report what happened. Others see anonymous alerts per sub-city, only once an area has 3+ reports. |
| **Safety check-ins** | Set a timer with a trusted contact. A safe PIN confirms; an emergency (duress) PIN looks identical but raises an alert. |
| **Evidence vault & report** | Screenshots and notes encrypted on the phone (AES-256). Build a printable evidence report with a SHA-256 fingerprint. |
| **Safety Guide** | 12 Ethiopia-specific guides (blackmail, reporting, tracking, account lockdown, passwords, the law, emotional support…), takedown and school letter generators, and a help directory. |
| **Referrals to organizations** | With her consent, send the evidence report to a partner organization, end-to-end encrypted so only that organization can read it. |
| **Anonymous community** | Nicknames only; hurtful posts are held for review; posts can be reported to moderators. |
| **For organizations** | Encrypted referral inbox, anonymous trend dashboard (numbers under 3 hidden), responder toolkit. |
| **USSD for basic phones** | Menus in four languages: help numbers, anonymous report, legal-aid call-back, safety tips. Includes an on-screen simulator. |
| **Offline app** | Installs to the home screen as "Weather". Guides, help numbers, checker and vault work offline; reports made offline are sent later. |
| **Browser extension** | Right-click any message on a website → *Check with SafeSignal*. |

## Safety and privacy by design

- **Disguise mode:** opens as a weather page; the PIN typed in the city search unlocks it.
- **Emergency wipe PIN:** erases everything SafeSignal stored on the phone.
- **Stealth mode:** keeps pages out of the browser history. **Quick exit:** one tap or Esc twice.
- **No account needed.** Anonymous IDs are stored only as salted hashes.
- **Counts only:** public alerts and dashboards never show content, and hide any number below 3.
- **No third-party trackers or fonts. "Delete all my data"** removes everything.

## Tech stack

- **Frontend:** React + Vite, installable PWA with a service worker, Web Crypto (AES-GCM, RSA-OAEP, SHA-256)
- **Backend:** Django REST Framework + PostgreSQL, JWT auth, USSD endpoint
- **Extension:** Chrome / Edge (Manifest V3)
- **Tests:** 48 automated backend tests

## Quick start

**Backend**
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env        # then set DATABASE_URL and a long SECRET_KEY
python manage.py migrate
python manage.py seed_demo
python manage.py runserver
```

**Frontend**
```powershell
cd frontend
npm install
npm run dev
```
Open http://localhost:5173.

Full setup, deployment and API details are in [`docs/`](docs).

## Project structure

```text
backend/     Django API: users, account_watch, incidents, emergency, community,
             moderation (checker), partners (organizations), ussd
frontend/    React website (pages, features, translations in src/i18n)
extension/   Browser extension
docs/        API contract, backend/frontend guides, deploy guide, demo script
render.yaml  One-click deployment on Render
```

## Coming next

**Built in, ready to switch on**
- AI layer (Claude or OpenAI): deeper message check, safety assistant chat, AI community moderation. The code is in place and needs an API key.
- Real SMS alerts through Africa's Talking (the prototype shows the message instead of sending it).
- Live USSD short code with a mobile operator.

**To build next**
- User testing with women students, then a pilot with a legal-aid partner and a university gender office
- Telegram bot, more languages (Somali, Sidama) and native-speaker review
- Native mobile app

## Important

SafeSignal is not an emergency service. In Ethiopia, call the **police on 991** in an emergency. Free legal aid for women: **EWLA 7711**.