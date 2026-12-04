# Salus

**Salus** is an on-device-only, calm personal wellness mirror built with **React Native + Expo (JavaScript)** and **`expo-sqlite`**. No accounts, no cloud sync, no ads, no analytics, no streaks, no penalties, and no calorie or weight-loss goals.

## Screenshots (Placeholders)
- `[Domi Tab — Pixel Hero, Quote, Quick Log Bar, Week Strip]`
- `[Progress Tab — Smoothed BODY & MIND Bars, What Changed]`
- `[Goal Tab — Fit-to-Your-Life & Tiny Steps]`
- `[You Tab — Profile, Teen/Safe Mode, Sources, Your Moments]`

## Setup & Run Steps
```bash
npm install
npx expo start
```
Scan the QR code with **Expo Go** on Android (or run `npm run android` with a development build).

## Architecture
- **`data/`**: `rules.json`, `messages.json`, `design.json`, `foods.json`, `goals.json`, `quotes.json`, `redflags.json`, `achievements.json`, `unlocks.json`.
- **`engine/`**: Pure deterministic logic — `redFlagCheck.js`, `parser.js`, `evaluator.js`, `progressEngine.js`, `goalPlanner.js`, `appearance.js`, `profileModes.js`, `achievements.js`, `quotesEngine.js`.
- **`storage/sqliteDb.js`**: Local-only `expo-sqlite` database (`salus.db`) with `schema_version` migrations (`v0 -> v3`) and WAL journaling.
- **`characters/`**: 32x48 layered pixel art (`pixelLayers.js`, `characterCustomization.js`, `archetypes.json`).
- **`screens/` & `components/`**: Calm white-and-green UI (`theme/`).

## Running Tests & Audits
```bash
npm run check-rules   # Verifies rules, messages, goals, quotes, archetypes, achievements
npm test              # Runs 50 persona & safety unit tests
npm run audit-text    # Scans UI & JSON for forbidden streak/shame/calorie terms
npm run audit-deps    # Lists licenses, checks privacy, runs npm audit
node tests/testParser.js   # 105-phrase parser accuracy benchmark
node tests/perfCheck.js    # 2-year (730-day) engine performance benchmark
```

## Project Structure
`App.js`, `app.json`, `eas.json`, `assets/`, `characters/`, `components/`, `data/`, `engine/`, `screens/`, `scripts/`, `storage/`, `tests/`, `theme/`, `utils/`.

## Known Limitations
See [KNOWN_ISSUES.md](KNOWN_ISSUES.md) and [SAFETY.md](SAFETY.md). All 20 rules and 30 quotes are marked unverified pending owner/clinician review; Teen Mode uses a prototype parental-consent placeholder.

## Roadmap
1. Owner & clinician verification of `data/rules.json` and `data/quotes.json`.
2. Preview APK testing on physical mid-range Android hardware (cold start, 10-min memory, TalkBack, local notifications).
3. Legal review for India DPDP Act (ages 13–17) before any public Play Store release.
