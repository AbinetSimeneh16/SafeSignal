# Putting SafeSignal online

This puts the database, the API and the website on [Render](https://render.com) for free, using the
`render.yaml` file in the project root. Judges then get a link they can open on their phones, and the
evidence vault works there because the site uses https.

## Before you start

- The code must be on GitHub (push your branch, or merge it into `main`).
- Sign up at render.com with your GitHub account.

## Steps

1. In Render, click **New → Blueprint** and choose the SafeSignal repository and branch.
2. Render reads `render.yaml` and shows three things: `safesignal-db`, `safesignal-api` and `safesignal-web`.
   It asks for the values marked "sync: false". For now type a placeholder such as `x` for the addresses
   (you'll fix them in step 4), and leave the AI ones empty if you have no key.
3. Click **Apply** and wait until all three say **Live** (the first build takes several minutes).
4. Copy the real addresses Render gave you (top of each service page), then set:
   - `safesignal-api` → **Environment**:
     - `CORS_ALLOWED_ORIGINS` = the website address, e.g. `https://safesignal-web.onrender.com`
     - `BACKEND_PUBLIC_URL` = the API address, e.g. `https://safesignal-api.onrender.com`
   - `safesignal-web` → **Environment**:
     - `VITE_API_BASE_URL` = the API address + `/api`, e.g. `https://safesignal-api.onrender.com/api`
   Save. Each service redeploys by itself.
5. Create your admin account and the demo data. Render's free plan has no command window, so run these
   from your own computer against the online database:
   - In Render, open `safesignal-db` → **Connect** and copy the **External Database URL**.
   - In your local `backend\.env`, put `#` in front of your current `DATABASE_URL` line and add
     `DATABASE_URL=<the URL you copied>` below it.
   - In the backend terminal (with `.venv` active):
     ```powershell
     python manage.py createsuperuser
     python manage.py seed_demo
     ```
   - Remove the new line and the `#` again, so your computer uses your local database.
6. Open the website address. Check: the menu loads, Account Watch checks a message, and the
   Incidents → Evidence vault can be created.

## Good to know

- **Choose neutral service names.** The website address appears in the browser history. Name the website service
  something ordinary (for example `weather-today-et`) rather than `safesignal-web`, then use that address in step 4.
- **https matters.** The evidence vault, end-to-end encryption, offline mode and "Install as app" only work on https
  (or localhost). Render gives you https automatically.

- **Free services sleep** after about 15 minutes without visitors. The first visit then takes
  30–60 seconds. Open the site a few minutes before your demo.
- **The free database is temporary** (Render deletes free databases after a limited time). Fine for the
  hackathon; upgrade or move to Neon/Supabase if SafeSignal continues.
- **Check-in alerts** are checked every 30 seconds by a background process, but only while the API
  is awake. SMS and email are still printed to the log (Render → `safesignal-api` → **Logs**)
  until you set up a real SMS provider.
- **AI:** add `AI_PROVIDER` and a key under `safesignal-api` → Environment at any time.
- **Never** put keys or passwords in `render.yaml` or any file in git. Use the Environment page.
