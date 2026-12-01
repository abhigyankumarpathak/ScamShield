# ScamShield

A phone app that helps older adults **learn how scams work** and **check messages for warning signs**. Built for the Diamond Challenge 2026–27.

> "ScamShield" is a working name.

## What it does

| Feature | What it does |
|---|---|
| **Check a message** | Paste a text or email. Get **Low / Medium / High risk**, the warning signs in plain words, and one clear next step. Works offline. |
| **On a call right now?** | Big yes/no questions during a suspicious call. Any "yes" shows a full-screen **HANG UP** screen with what to say. |
| **Learn** | 9 short lessons (family emergency, government, tech support, bank and payment apps, delivery, prizes, romance, investment and crypto, voice copies), each with a 3-question quiz. |
| **Practice** | "Spot the scam" game, 10 messages a round, with score and best streak. |
| **Trusted person** | One tap to call or text someone you trust. |
| **Help** | Where to report a scam and what to do if you already paid. |

Big text (20pt and up), 56pt+ buttons, high-contrast mode, read-aloud on every lesson and result, and every screen has Back and Home buttons.

**Privacy:** messages you check stay on the phone. History is off by default. No accounts, no ads, no tracking.

## Run it locally

You need Node.js 22 or newer.

```bash
npm install
npx expo start        # then press w for web, i for iOS simulator, a for Android
```

To try it on a phone, install **Expo Go** and scan the QR code.

## Tests and checks

```bash
npm test              # all tests, including the analyzer accuracy table
npm run lint          # ESLint + TypeScript
cd server && npm test # server tests
```

`npm test` prints an accuracy table for the message checker. The test messages were written while building the rules, so real-world accuracy will be lower. Re-test with new messages before quoting numbers.

## How the message checker works

`src/analyzer/` holds the code that checks messages:

- `rules.ts`: each warning sign is a rule with patterns, a weight, and **guards** (phrases that stop false alarms on real messages, like "Don't share this code").
- `ruleEngine.ts`: scores the message, checks links for look-alike websites, and picks one next step.
- `remoteEngine.ts`: Phase 2. Asks the server and falls back to the local rules on any problem (offline, error, or 8 second timeout).
- `index.ts`: `analyzeMessage()` picks an engine using `EXPO_PUBLIC_ANALYZER=rules|ai` (default `rules`).

Every rule needs at least one scam example **and** one real example in `__tests__/fixtures/messages.json`. The tests enforce this.

Lesson, practice, checklist and help content lives in `src/content/*.json`.

## Deploy to Render

The `render.yaml` Blueprint creates two services:

- **scamshield-web**: static site (`npm run build:web` → `dist/`). It's an installable web app that works offline after the first visit.
- **scamshield-api**: the Phase 2 server (free plan, health check at `/health`). It returns `501` until the analyzer model is connected.

Steps:

1. Push this repo to GitHub.
2. In the Render dashboard: **New → Blueprint**, pick this repo, and click **Apply**.
3. When asked for `ANTHROPIC_API_KEY`, you can leave it empty for Phase 1. The web app doesn't use the server yet.
4. Open the web app URL. If Render gave it a different URL than `https://scamshield-web.onrender.com`, update `ALLOWED_ORIGIN` on the API service.

**Add to Home Screen:**
- iPhone (Safari): Share → Add to Home Screen.
- Android (Chrome): menu → Install app.

To check that offline mode works: open the site once, turn on airplane mode, and open it again.

## Build store apps (later)

`eas.json` has `preview` (Android APK / iOS internal) and `production` profiles.

```bash
npx eas-cli@latest login
npx eas-cli@latest build --profile preview --platform android
```

## Before release checklist

- [ ] Verify every phone number and link in `src/content/resources.json`, then set `"verified": true`.
- [ ] Search the App Store and Play Store for the final app name.
- [ ] Test with VoiceOver (iPhone) and TalkBack (Android).
- [ ] Test with real older adults, and collect the 👍/👎 counts and practice scores (Settings → "For the ScamShield team").
