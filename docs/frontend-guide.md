# SafeSignal Frontend Guide

The shared frontend foundation is ready. Build your module page on top of it so the whole app looks and behaves like one product.

## What is already done

| Piece | Where | What it does |
| :--- | :--- | :--- |
| Design system | `src/index.css` | Colors, buttons, inputs, cards, badges, alerts, layout classes |
| Languages | `src/i18n/` | English, Amharic, Tigrinya; switcher in the navbar; choice is remembered |
| Quick exit | `src/hooks/useQuickExit.js`, `src/components/QuickExit.jsx` | Button on every page + press **Esc twice** → leaves instantly |
| Layout | `src/components/Navbar.jsx`, `Footer.jsx` | Responsive navbar with mobile menu, footer |
| Shared UI | `src/components/ui/index.jsx` | `PageHeader`, `Alert`, `Spinner`, `EmptyState` |
| Pages | `src/pages/` | Home, Safety Guide, Account Watch, Incidents, Check-Ins, Community, Assistant, Partners, My Account, 404 |
| Incidents | `src/pages/IncidentsPage.jsx`, `src/features/incidents/` | Report form, area alerts (only areas with 3+ reports), evidence report download/print with SHA-256 fingerprint |
| Community | `src/pages/CommunityPage.jsx`, `src/features/community/` | Anonymous nicknames, posts, replies, "I support you", content warnings, report to moderators, blocks phone numbers and @handles |
| My Account | `src/pages/AccountPage.jsx`, `src/features/account/` | Sign in / sign up, language, quick exit page, privacy choices, delete all my data |
| Settings | `src/services/settings.js` | Privacy and app settings shared by all pages (`useSettings()`) |
| Demo fallback | `src/services/demoFallback.js` | Every page uses demo data automatically when its backend endpoint isn't ready |
| API client | `src/services/api.js` | `apiRequest()` adds the login token automatically |
| Message checker | `src/features/ai/` | `analyzerCore.js` + `lexicon.json` + `textNormalize.js`: Latin, mixed and disguised words; "Deeper AI check" (optional, asks first); suggest a code word |
| Safety Guide | `src/pages/GuidesPage.jsx`, `src/features/guides/` | 12 guides (blackmail, reporting, tracking, lockdown, passwords, documenting, legal, emotional, help directory, responders), StopNCII / Take It Down buttons, takedown and school letter generators |
| Evidence vault | `src/features/vault/` | PIN-locked, encrypted on the device (AES-GCM), notes and screenshots go into the evidence report |
| Send to organization | `src/features/partners/`, `src/pages/PartnersPage.jsx` | Consent-based referral; partner dashboard and inbox for members |
| Assistant | `src/pages/AssistantPage.jsx` | AI chat that points to the right tools; tool links when AI is off |
| Disguise mode | `src/features/disguise/` | App opens as a "Weather" page until the PIN is typed in the search box (My Account → Disguise) |
| Browser extension | `../extension/` | Right-click → Check with SafeSignal; see `extension/README.md` |
| Afaan Oromoo | `src/i18n/om.js`, `src/i18n/extra/om.js` | Full Oromo interface, Oromo words in the checker, Oromo letters |
| Offline | `public/sw.js`, `public/manifest.webmanifest`, `src/services/outbox.js` | Installable "Weather" app, works offline after the first visit (built site only), reports made offline are sent later |
| USSD simulator | `src/pages/UssdPage.jsx` | On-screen basic phone that talks to `/api/ussd/` |
| Leave no trace | `src/services/stealth.js`, `src/components/LeaveNoTrace.jsx` | Stealth history (address bar stays at `/`), wipe PIN in disguise mode |
| End-to-end encryption | `src/services/e2e.js` | Encrypts referrals for the organization's public key; staff key setup and restore on the For organizations page |
| Why SafeSignal | `src/pages/ImpactPage.jsx` | Sourced Ethiopian statistics, feature-to-problem map, impact measures |

**New text** for these features is in `src/i18n/more/{en,am,om,ti}.js`.

**Offline mode only works on the built site** (`npm run build` then `npm run preview`, or online). `npm run dev` doesn't use the service worker.

**Translations:** new text lives in `src/i18n/extra/en.js`, `am.js`, `ti.js` and is merged into the main file. Use `t("key")` for text and `tr("key")` for lists. A native speaker should read the Amharic and Tigrinya before the demo.

**Checker changes:** edit `src/features/ai/lexicon.json`, copy it to `backend/apps/moderation/lexicon.json`, and run `node extension/sync-from-frontend.mjs`.

## How to add a new page

1. Create your page in `src/pages/`, for example `src/pages/AnalyzerPage.jsx`.
2. Add a route for it in `src/App.jsx`:
   ```jsx
   <Route path="/my-page" element={<MyPage />} />
   ```
3. Start from this template:
   ```jsx
   import { ScanSearch } from "lucide-react";
   import { Alert, PageHeader } from "../components/ui";
   import { useT } from "../i18n/LanguageContext";

   export default function AnalyzerPage() {
     const t = useT();
     return (
       <section>
         <PageHeader
           icon={ScanSearch}
           title={t("modules.analyzer.title")}
           subtitle={t("modules.analyzer.subtitle")}
         />
         <div className="card">
           {/* your feature here */}
         </div>
       </section>
     );
   }
   ```

## Rules everyone follows

1. **No hard-coded text.** Put every visible word in `src/i18n/translations.js` under your module's key (e.g. `analyzer.form.submit`) and show it with `t("analyzer.form.submit")`. Add the English text first; if Amharic or Tigrinya is missing, English is shown automatically. Use `{name}` for values: `t("analyzer.result.reports", { count: 14 })`.
2. **Use the shared classes**, not new colors. If you need a new style, use the CSS variables (`var(--color-primary)`) in `index.css`.
3. **Sensitive drafts go in `sessionStorage`**, never `localStorage`. Quick exit clears `sessionStorage`.
4. **Neutral wording.** Show facts ("14 people reported similar messages"), never verdicts ("This is a scammer").
5. **Mobile first.** Check your page at phone width (390px) before you push.
6. Use icons from [lucide-react](https://lucide.dev/icons).

## CSS class cheat sheet

| Need | Classes |
| :--- | :--- |
| Buttons | `btn btn-primary`, `btn btn-secondary`, `btn btn-ghost`, `btn btn-danger`; sizes `btn-sm`, `btn-lg`; full width `btn-block` |
| Form field | wrapper `field`, label `field-label`, controls `input` / `select` / `textarea`, help `field-hint`, error `field-error`, checkbox `checkbox` |
| Containers | `card`; spacing `stack` / `stack-lg`; grids `grid grid-2` / `grid-3` / `grid-4`; horizontal `row` |
| Risk / status | `badge badge-low`, `badge-medium`, `badge-high`, `badge-info` |
| Text | `muted`, `text-link`, `visually-hidden` |

Form example:
```jsx
<div className="field">
  <label className="field-label" htmlFor="message">{t("analyzer.form.label")}</label>
  <textarea id="message" className="textarea" />
  <span className="field-hint">{t("analyzer.form.hint")}</span>
</div>
<button className="btn btn-primary">{t("analyzer.form.submit")}</button>
```

## Shared components

```jsx
<Alert variant="success" title={t("...")}>{t("...")}</Alert>   // info | success | warning | danger
<Spinner />                                                      // "Loading…" in the current language
<EmptyState icon={Inbox} title={t("...")} action={<button className="btn btn-primary">…</button>}>
  {t("...")}
</EmptyState>
```

## Calling the backend

```jsx
import { apiRequest } from "../services/api";

const result = await apiRequest("/account-watch/analyze/", {
  method: "POST",
  body: JSON.stringify({ message, language }),
});
```

Get the current language with `const { language } = useLanguage();` (from `src/i18n/LanguageContext`).

## Demo data

Account Watch falls back to demo data when its API isn't ready. Demo accounts for the pitch: Telegram `abebe_1` (14 reports), Phone `0911 22 33 44` (9), Instagram `fake.model.agency` (6), Facebook `selam.jobs.et` (4). Check-Ins demo: open **Demo controls** at the bottom of the page to simulate a contact accepting, skip to the deadline, and see the SMS messages that would be sent. Its data is kept in the browser; use **Reset demo** before presenting.

Set `VITE_USE_MOCKS=true` in `frontend/.env` to always use demo data, e.g. on stage with no internet.

## Quick exit settings

The neutral page can be changed in `frontend/.env`:
```env
VITE_QUICK_EXIT_URL=https://www.google.com/search?q=weather+addis+ababa
```

## Testing on your phone

1. Phone and computer on the **same Wi-Fi**. Start the backend (`python manage.py runserver`) and the website (`npm run dev`).
2. `npm run dev` prints a **Network** address, e.g. `http://192.168.1.20:5173`. Open that on the phone.
3. The phone's requests go through the dev server to Django, so nothing else needs changing.
4. If the phone can't open it, Windows Firewall may be blocking Node.js: allow it on **Private networks** when Windows asks.

The **evidence vault** needs https, so it only works on the computer (localhost) or once the site is online (`docs/deploy-guide.md`). Everything else works on the phone.

## Before the demo

- Have a native speaker review the Amharic and Tigrinya text in `translations.js`.
- Test quick exit (button and double Esc) on a phone and a laptop.
