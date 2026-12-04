# Salus — QA & Release Readiness Report (`QA_REPORT.md`)

**Date:** 2026-12-04  
**App Version:** `1.0.0` (`expo ~58.1.0`, `react-native 0.88.1`, `expo-sqlite ~58.0.18`)  
**Scope:** Quality assurance, rule compliance, bug fixes, release configuration, and documentation (**no new features**).

---

## 1. QA Summary Table

| Check | Result | What Was Fixed | What Is Still Open |
|---|---|---|---|
| **Automated Rules (`npm run check-rules`)** | **PASS** | All 20 rules, 38 health messages, 5 goal ladders, 30 quotes, 8 archetypes, 20 achievements validated. | Owner must verify the 20 rules (`verified: false`) and 30 quotes (`attribution_verified: false`). |
| **Persona & Safety Tests (`npm test`)** | **PASS** | Added tests `48–50` covering all 5 red-flag groups, Tele-MANAS, all 5 Safe Mode conditions, and under-13 blocking (`50/50` passing). | None in unit suite. |
| **Forbidden Text Audit (`npm run audit-text`)** | **PASS** | Added `tests/auditText.js` (including multi-line JSX scanning) and fixed 10 violations across `YouAccountScreens.js`, `YouPrivacyAppScreens.js`, `YouSubScreens.js`, `AchievementsScreen.js`, `OnboardingScreen.js`, `messages.json`. | None. |
| **Dependencies & Privacy (`npm run audit-deps`)** | **PASS** | Added `tests/auditDeps.js`. Verified 17 runtime deps (MIT / OFL-1.1), 0 analytics/ads/tracking/network libs, 0 high/critical CVEs. | 3 moderate transitive `minimatch` advisories in `@expo/fingerprint` (CLI tooling). |
| **Android Permissions** | **PASS** | Removed `SYSTEM_ALERT_WINDOW`, `READ_EXTERNAL_STORAGE`, `WRITE_EXTERNAL_STORAGE` from `AndroidManifest.xml` & added `blockedPermissions` in `app.json`. | Confirm final merged manifest via `eas build` preview APK. |
| **Safety Walkthrough (Adult / Teen / Safe / ED)** | **PASS** | Fixed `LogTodayScreen.js` (+ `App.js` prop) so Teen Mode hides Cigarettes/Alcohol and Safe Mode hides `Intense` activity. Verified emergency `112` (heart, stroke, fainting, alcohol withdrawal, pregnancy), Tele-MANAS (`14416`), mode switching, `deleteAllDatabaseData()`, and `<13` blocking. | Simulated parental consent is a prototype placeholder; real DPDP consent needed before public release. |
| **Data Integrity & Migrations** | **PASS** | Added `schema_version` table, `PRAGMA journal_mode = WAL`, `PRAGMA busy_timeout = 3000`, and forward `runMigrations()` (`v0 -> v3`). Verified edge dates (`Feb 29`, today, future, `>120y`) and 730-day load. | Physical kill-mid-save & low-storage device tests should be spot-checked on preview APK. |
| **Logging Parser (`tests/testParser.js`)** | **PARTIAL (93.3%)** | Fixed `drank water` false alcohol match, Hinglish aliases, word numbers, emoji, and typos (`66/105 -> 98/105`). Confirmation card always shown before saving; unknown inputs fall back to quick-tap chips. | 7/105 phrasing variants miss a field and fall back to chips (listed below). |
| **Performance** | **PARTIAL** | Benchmarked 2-year (730-day) engine compute: **2.46 ms** total (`Progress 0.37 ms`, `Achievements 1.92 ms`, `Appearance 0.16 ms`). Verified `FlatList` in `PixelDatePicker` and `useEffect` cleanup in `PixelCharacter`. | Cold start time and 10-minute idle memory growth on a physical mid-range Android phone must be measured on the `preview` APK. |
| **Accessibility** | **PARTIAL** | Raised `MIN_TAP_SIZE` to `48` dp, darkened `textTertiary` to `#5E6D63` for WCAG AA (`>= 4.5:1`), added `accessibilityLabel`/`accessibilityState` on `Button`, and confirmed `isReduceMotionEnabled()` support. | Full TalkBack focus-order & 200% font-scale visual sweep on physical Android device remains open. |
| **Content Audit** | **PARTIAL** | Verified `0` health messages missing `ruleId`. Updated `SourcesScreen.js` to list and flag all 30 `attribution_verified: false` quotes. | Owner must verify all 20 rules (`verified: false`) and 30 quotes (`attribution_verified: false`). |
| **Release Config & Docs** | **PASS** | Configured `app.json` (`Salus`, `1.0.0`, portrait, adaptive icon, splash), `eas.json` (`preview` APK, `production` AAB), generated pixel-character assets, updated `.gitignore` (0 secrets), and wrote `SAFETY.md`, `PRIVACY.md`, `LICENSES.md`, `CREDITS.md`, `CHANGELOG.md`, `KNOWN_ISSUES.md`, `README.md`. | Replace `com.salusapp.salus` with owner's package ID if desired; run EAS builds when ready. |

---

## 2. Final Android Permissions & Reasons

| Permission | Status | Reason |
|---|---|---|
| `android.permission.INTERNET` | Retained (React Native / Expo default) | Required by Metro dev client and React Native base; Salus makes **zero** background network calls and works 100% in airplane mode. |
| `android.permission.VIBRATE` | Retained | Used by `expo-haptics` and optional local `expo-notifications`. |
| `android.permission.SYSTEM_ALERT_WINDOW` | **Removed** | Dev overlay only; not needed in release. |
| `android.permission.READ_EXTERNAL_STORAGE` | **Removed** | Not needed (`expo-sqlite` & `expo-sharing` use app-private storage + FileProvider URIs). |
| `android.permission.WRITE_EXTERNAL_STORAGE` | **Removed** | Not needed on Android; avoids broad storage prompt. |

---

## 3. Screens Visited / Audited in Safety Walkthrough
`OnboardingScreen`, `DomiScreen`, `LogTodayScreen`, `ProgressScreen`, `GoalScreen`, `CharacterBuilderScreen`, `YouScreen`, `YouAccountScreens` (`PersonalDetails`, `Routine`), `YouSafetyHabitScreens` (`Safety`, `HabitSettings`), `YouPrivacyAppScreens` (`Privacy`, `TeenMode`, `Notifications`, `About`), `AchievementsScreen`, `SourcesScreen`.

---

## 4. Parser Benchmark (`tests/parser_phrases.json` — 105 Phrases)
- **Accuracy:** **98 / 105 (93.3%)** (up from 66/105 = 62.9% before fixes).
- **Remaining 7 Failures (all fall back safely to quick-tap chips in the confirmation card):**
  1. `#23` `"8 glass paani piya"` — `"glass"` before `"water"` after alias without `"of"` missed regex.
  2. `#45` `"joging 20 min"` — typo `"joging"` not in activity minute regex.
  3. `#51` `"did some stretching"` — `"stretching"` not matched by `\bstretch\b`.
  4. `#84` `"swam for 30 minutes"` — past tense `"swam"` not matched by `\bswim\b`.
  5. `#86` `"played badminton 50 mins"` — activity word `"badminton"` between `"played"` and `"50 mins"`.
  6. `#96` `"40 min brisk walk"` — `"brisk"` between `"min"` and `"walk"`.
  7. `#102` `"roti sabzi and fruit bowl"` — `"fruit bowl"` has vegetables + fruit + cereal without protein group, so tagged `average` rather than `healthy`.

---

## 5. Notifications: What to Re-Test on Preview APK vs Expo Go
`expo-notifications` behaves differently in Expo Go (especially on Android 13+ SDK 33+):
1. Verify runtime `POST_NOTIFICATIONS` permission prompt appears **only** when the user turns ON daily reminders in **You → Notifications**.
2. Verify scheduled daily reminder fires at the chosen local hour/minute when the app is backgrounded or closed.
3. Verify tapping the notification opens Salus cleanly without triggering any missed-day or streak messaging.

---

## 6. Top 10 Things the Owner Must Do Before Any Public Release
1. **Verify all 20 rules** in `data/rules.json` against WHO, ICMR-NIN, FSSAI, and CDC primary sources and update `verified: true` + `checkedDate`.
2. **Verify all 30 quotes** in `data/quotes.json` against primary texts and update `attribution_verified: true`.
3. **Obtain independent clinician review** of all health messages (`data/messages.json`), red-flag triggers (`data/redflags.json`), Safe Mode guardrails, and Indian BMI cutoffs.
4. **Obtain legal review on India's DPDP Act** for users aged 13–17 and replace the simulated parental-consent checkbox with real verifiable parental consent (or restrict to 18+ if advised).
5. **Finalize `PRIVACY.md` Google Play Data Safety answers** with legal counsel and host the privacy policy URL for Play Console.
6. **Choose final Android package ID** in `app.json` (replace `com.salusapp.salus` if desired).
7. **Build & test the `preview` APK** on a physical mid-range Android phone (airplane mode, cold start, 10-min Domi memory, 200% font scale, TalkBack sweep, local notifications).
8. **Review & replace placeholder pixel icon/splash** if custom branding is desired (see `ASSETS.md`).
9. **Remove unused legacy file** `screens/YouSubScreens.js` if no longer needed for reference.
10. **Complete Play Console listing**: age rating questionnaire, Data safety form, internal/closed testing track with the `production` AAB, and clinician/wellness disclaimer in store description.
