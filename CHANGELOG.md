# Changelog

## [1.0.0] - 2026-12-04 (Pre-Release QA)
### Added
- **Domi Tab:** Pixel character hero scene (`32x48` layered SVG, nearest-neighbor crisp rendering), quick chat/log bar with confirmation card, red-flag emergency (`112`) & Tele-MANAS (`14416`) routing, week strip & monthly calendar with achievement `★` markers.
- **Progress Tab:** Smoothed `BODY` and `MIND` pixel bars (7/14-day weighted, soft green/amber, never red), "What changed" cards, gentle tips, and "I want to change something" goal drafts.
- **Goal Tab:** Fit-it-to-your-life onboarding, 5 goal ladders (`data/goals.json`), 1 main + up to 2 extra active goals, step pacing, and zero-penalty Pause.
- **Character System:** 32x48 layered pixel character builder (`hairStyle`, `hairColor`, `skinTone`, `outfit`, `accessory`, `scene`, `effect`), Gentle Visuals for Teen/Safe/disordered-eating modes, and Piskel replacement guide.
- **You Tab:** Profile & routine editors, Teen Mode (13–17) & Safe Mode switching, optional Indian-cutoff BMI (adults only, OFF by default), Habit settings, Sources & attribution status, JSON export, Delete-all-data, and optional local-only notifications (OFF by default).
- **Achievements & Milestone Cards:** 20 gain-only achievements, 15 character/scene unlocks, quiet toast, "Your moments" + mystery cards, and Strava-style PNG Milestone Card sharing with Teen Mode guardrails.
- **QA & Release Prep:** `npm run audit-text`, `npm run audit-deps`, `tests/parser_phrases.json` (105 phrases, 93.3% accuracy), `tests/perfCheck.js`, SQLite `schema_version` + WAL migrations, trimmed Android permissions, `eas.json` (`preview` APK / `production` AAB), and full safety/privacy/license documentation.
