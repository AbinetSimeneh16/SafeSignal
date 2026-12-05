# SafeSignal demo script (about 6 minutes)

Each part is mapped to a judging criterion. Practise it at least three times on the **online** version
(https), on a phone, with the backend awake (open the site 5 minutes before you go on stage).

**Before you start:** seed demo data, sign in once as partner staff in another browser and turn on
encryption (For organizations → "Turn on encryption"), and keep the USSD page open on a laptop.

---

## 1. The problem (Impact & Relevance, 25%) — 45 seconds

Open **Why SafeSignal** (`/impact`).

> "One in four Ethiopian women has faced physical or sexual violence, and only 22 percent of them ever
> asks for help. Online, a 2024 study found no platform is safe for women, and abuse pushes them out of public life.
> SafeSignal is built for that gap: help that is private, in her language, and works on any phone."

Point at the source links under each number: judges like checkable figures.

## 2. Safety first (Safety, Privacy & Do No Harm, 30%) — 2 minutes

1. **Disguise mode:** show the phone home screen with the "Weather" app. Open it: a weather page.
   Type the PIN in the city search: SafeSignal opens.
2. **Quick exit:** press the red button. It jumps to an ordinary page and the back button doesn't return.
3. **Wipe PIN:** explain: "If someone forces her to open it, she types her wipe PIN instead.
   Everything on the phone is erased and a normal page opens."
4. **Stealth history:** open the browser history: only the home address, never "blackmail guide".
5. **Evidence vault:** add a screenshot. "Encrypted on the phone with AES-256, locked by her PIN, never uploaded."
6. **End-to-end encrypted referral:** build the evidence report, send it to the demo legal-aid organization.
   Show the green "End-to-end encrypted" notice. Switch to the staff browser: the report opens there.
   > "Our own server can't read it. Only the organization's browser has the key."
7. **Duress PIN** (Check-Ins): "Under pressure she enters the emergency PIN: the screen says 'safe',
   but her trusted contact is silently alerted."

## 3. Built for Ethiopia (Feasibility & Inclusion, 25%) — 1.5 minutes

1. Switch the language to **Afaan Oromoo**, then Amharic: the whole site changes.
2. **Account Watch:** paste `Yoo maallaqa hin ergine suuraa kee nan maxxansa` → High risk, Blackmail, Afaan Oromoo.
   Paste `anchi sh4rmuta` → caught despite the disguised spelling, labelled "Amharic in Latin letters".
3. **Offline:** turn on airplane mode. Guides, help numbers and the checker still work. Report an incident:
   "Saved on this phone, will be sent when you're back online." Turn the network back on: it sends.
4. **USSD:** on the laptop, dial `*920#` on the simulated phone, choose Afaan Oromoo → Report an incident.
   > "Most women don't have a smartphone. This works on any phone, with no internet and no data,
   > and nothing stays in her SMS inbox."

## 4. Technical quality (Innovation & Technical Execution, 20%) — 1 minute

- Hybrid AI: an on-device checker first (private, instant, offline), then an optional deeper check with
  Claude or OpenAI only after she agrees to share that one message.
- Community code words: users report new disguised slurs; a moderator approves; every checker learns it.
- Cryptography: AES-GCM vault, RSA-OAEP + AES-GCM end-to-end referrals, SHA-256 report fingerprints.
- Partner dashboard: anonymous trends only, numbers under 3 hidden.
- Browser extension: right-click any message on Facebook or Telegram Web → "Check with SafeSignal".

## Closing line (15 seconds)

> "SafeSignal helps a woman notice the threat, keep the proof, reach help, and stay safe while she does it,
> on any phone, in her language, without leaving a trace."

---

## Likely judge questions

- **"Who sees the data?"** Only her. Organizations see her report only if she sends it, encrypted for them.
  Dashboards show counts only, and any number under 3 is hidden.
- **"What if the phone is checked?"** Disguise, wipe PIN, stealth history, quick exit, installed as "Weather".
- **"How will this scale?"** USSD short code through ethio telecom or Safaricom, offline-first app, free hosting to start,
  partner organizations (EWLA, One-Stop Centres) as the human response.
- **"Is the AI safe?"** It's optional and needs her consent per message; the on-device checker works without it.
- **"How do you know it works?"** Measured outcomes on the Why SafeSignal page: referrals answered,
  check-ins completed, high-risk messages found, reach by language and by USSD.
