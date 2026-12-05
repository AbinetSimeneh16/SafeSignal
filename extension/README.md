# SafeSignal browser extension

Right-click any message on a web page (Facebook, Telegram Web, Instagram, X, email…) and choose
**Check with SafeSignal**. It uses the same on-device checker as the website: English, Amharic,
Afaan Oromoo, Tigrinya, Amharic/Tigrinya written in Latin letters, and mixed messages, including disguised words
like `sh4rmuta` or `s h a r m u t a`. **Nothing is sent anywhere.**

## Install (Chrome or Edge)

1. Open `chrome://extensions` (or `edge://extensions`).
2. Turn on **Developer mode** (top right).
3. Click **Load unpacked** and choose this `extension` folder.
4. Pin SafeSignal to the toolbar if you like.

## Use

- Select text on any page → right-click → **Check with SafeSignal**.
- Or click the toolbar icon and paste a message.
- Under **Settings**, set the address of the SafeSignal website (default `http://localhost:5173`)
  so the "Open help guide" buttons go to the right place.

## Keeping it in sync with the website

The checker files in `lib/` are copies from `frontend/src/features/ai/`. After changing the checker
or the word list, run from the project root:

```
node extension/sync-from-frontend.mjs
```
Then click the reload icon on the extension card in `chrome://extensions`.
