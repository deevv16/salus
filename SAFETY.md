# Salus — How Safety Works (`SAFETY.md`)

> **Important:** Salus is a personal wellness mirror, **not** a medical device. It does **not** diagnose, treat, cure, or prevent any disease, provide medical advice, or count calories. **Any real public release requires independent clinician review and legal advice.**

## 1. Wellness-Only Positioning & Non-Coercive Design
- No streaks, no countdown timers, no penalties, and no shaming.
- Missing days stay silent and neutral.
- Every health-related sentence comes from `data/messages.json` backed by a `ruleId` in `data/rules.json`.

## 2. Red-Flag Emergency & Support Routing
Before any text is parsed or saved (`engine/redFlagCheck.js` + `data/redflags.json`), Salus checks for:
- **Emergency groups (India `112`):** Heart (`chest pain`, `chest tightness`), Stroke (`face drooping`, `slurred speech`), Fainting (`passed out`, `unconscious`), Severe Alcohol Withdrawal (`shaking`, `tremors`, `hallucinating`), and Pregnancy warning signs (`vaginal bleeding`, `water broke`, `calf swelling`). Shows the emergency modal **first**.
- **Mental Health Support (Tele-MANAS `14416` / `1-800-891-4416`):** Self-harm or severe low-mood phrases immediately show free 24x7 helpline details.

## 3. Teen Mode (13–17), Safe Mode & Gentle Visuals
- **Minimum age 13:** Under-13 birthdates are blocked in onboarding and profile edits.
- **Teen Mode (13–17):** Hides weight, BMI, food-number/calorie framing, alcohol, and tobacco logging/goals, and defaults Milestone Card sharing to OFF (requiring the prototype parental-consent placeholder + explicit opt-in, and never including name or date).
- **Safe Mode:** Triggered for pregnancy, diabetes, hypertension, heart conditions, or eating-disorder history (`isSafeModeActive()`). Hides BMI, blocks `intense` activity options/goals, skips fasting tips, and enforces Gentle Visuals (no tired eyes, slouch, or body-shape changes).

## 4. On-Device Privacy
- All profile, log, goal, and achievement data is stored locally in `expo-sqlite` (`salus.db`).
- Zero cloud sync, zero accounts, zero analytics, zero ads.

## 5. Source-Checked Rules Table (`data/rules.json`)
All **20** rules in `data/rules.json` currently have `verified: false` (`checkedDate: null`) and **must be verified by the owner / clinician against the linked primary sources before public release**:

| Rule ID | Summary | Verified |
|---|---|---|
| `SLP-01` | Adult sleep 7+ hours (`ICMR-NIN / CDC`) | `false` |
| `SLP-02` | Young adult sleep 7–9 hours | `false` |
| `SLP-03` | Older adult (65+) sleep 7–8 hours | `false` |
| `SLP-04` | Teen (13–17) sleep 8–10 hours | `false` |
| `SLP-05` | Under-13 minimum age gate | `false` |
| `SLP-07` | Poor sleep recovery / gentle note | `false` |
| `ACT-01` | Adult moderate activity 150–300 min/week | `false` |
| `ACT-02` | Vigorous activity 2x multiplier (`WHO`) | `false` |
| `ACT-03` | Muscle-strengthening 2+ days/week | `false` |
| `ACT-04` | Teen daily movement 60 min/day (`WHO`) | `false` |
| `ACT-05` | Older adult balance & strength | `false` |
| `ACT-06` | Light movement / sedentary break | `false` |
| `ACT-07` | Gentle movement cap in Safe Mode | `false` |
| `STP-01` | Step-count band reference | `false` |
| `HYD-01` | Hydration / neutral missing days | `false` |
| `NUT-01` | ICMR-NIN varied food groups (no calories) | `false` |
| `ALC-03` | FSSAI standard drink (10 g) & withdrawal caution | `false` |
| `TOB-01` | Tobacco reduction support (`WHO`) | `false` |
| `SAFE-01` | Safe Mode doctor-first guidance | `false` |
| `TEEN-01` | Teen Mode guardrails | `false` |

## 6. What Salus Does NOT Do
- Does **not** diagnose conditions, prescribe treatment, or replace a doctor.
- Does **not** calculate calories, macros, or weight-loss targets.
- Does **not** verify birthdates or parental identity on-device (prototype placeholder only; real public release in India requires DPDP-compliant verifiable parental consent).
