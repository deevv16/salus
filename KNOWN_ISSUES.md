# Known Issues & Open Items (`KNOWN_ISSUES.md`)

1. **Unverified Rules & Quotes:** All 20 rules in `data/rules.json` have `verified: false` and all 30 quotes in `data/quotes.json` have `attribution_verified: false`. Flagged in `SourcesScreen.js`; must be verified before public release.
2. **Prototype Parental Consent:** Teen Mode (13–17) currently uses a simulated parental-consent checkbox and self-reported birthdate. Real public release in India requires DPDP-compliant verifiable parental consent.
3. **Device-Only Checks Not Run in CLI:** Cold-start time, 10-minute on-device Android memory profile, TalkBack screen-reader sweep, and Expo Go vs standalone APK local notification timing (`expo-notifications` SDK 58 behavior) must be verified on a physical mid-range Android device using the `preview` APK build.
4. **Parser Edge Cases (7/105 phrases):** A few phrasing variants (`"8 glass paani piya"`, `"joging 20 min"`, `"did some stretching"`, `"swam for 30 minutes"`, `"played badminton 50 mins"`, `"40 min brisk walk"`, `"roti sabzi and fruit bowl"`) miss a field and fall back cleanly to quick-tap chips in the confirmation card.
5. **Legacy Unused File:** `screens/YouSubScreens.js` remains in the repository from an earlier milestone (superseded by `YouAccountScreens.js`, `YouSafetyHabitScreens.js`, and `YouPrivacyAppScreens.js`); it is not imported at runtime.
6. **Transitive `npm audit` Notice:** 3 moderate-severity `minimatch` advisories exist inside `@expo/fingerprint` (dev/CLI tooling via `expo`), with `0` high/critical vulnerabilities and `0` runtime tracking/network SDKs.
7. **Package ID Placeholder:** `app.json` uses `com.salusapp.salus` — update to your own reverse-domain package ID before building for Play Store.
