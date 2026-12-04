# Mirror — Build Progress

## M1: Navigation + Theme + Storage Layer — DONE
- Expanded `theme/theme.js` with shared calm white-and-green palette, amber safety-note colors, and `CARD_STYLE`.
- Created `components/PixelTabBar.js` for the 5-tab bottom navigation (`Home`, `Log`, `Insights`, `Rewards`, `Settings`).
- Expanded `storage/userStorage.js` with routine, character customization, and privacy/debug settings defaults.
- Added `storage/achievementStorage.js` (gain-only earned achievements & unlocked items) and `storage/appDataStorage.js` (view/delete all local data).
- Next: **M2** (Onboarding refinements + routine step + neutral optional BMI).

## M2: Onboarding Refinements + Routine Step — DONE
- Added `getBmiSummary` in `utils/profileHelpers.js` with neutral adult BMI phrasing and gentle under-18 handling (no weight-loss framing).
- Updated `screens/OnboardingScreen.js` into a 2-step flow: basic info (with hideable BMI note) + "Tell us about your routine" (work type, typical sleep, activity level, diet style, and optional free-text note).
- Next: **M3** (Layered character system, full state indicators, animations, and customization).

## M3: Layered Character System + Animations + Customization — DONE
- Expanded `characters/characterState.js` with `energy`, `fitness`, `nutrition`, `hydration`, `sleep`, `mood`, `lungs`, `liver`, plus `ANIMATION_SPEEDS` and `getCharacterVisualState`.
- Created `characters/characterCustomization.js` with starter & unlockable hair styles, hair colors, skin tones, outfits, and accessories.
- Upgraded `characters/mirrorCharacterSprites.js` to layered 16×24 pixel grids supporting body builds, dark eye circles, dry/glowing skin, and `idle`, `tired`, `energetic`, `drink`, `eat`, and `workout` animations.
- Created `components/CharacterCustomizer.js` and updated `components/PixelCharacter.js`.
- Next: **M4** (Daily log with steps, mood, and calendar/history view).

## M4: Daily Log + History — DONE
- Created `components/HabitHistoryCalendar.js` (14-day calm history strip where unlogged days are silent and neutral, tapping any day opens it for viewing/editing).
- Updated `screens/LogTodayScreen.js` with steps (quick-tap presets + manual input), mood picker, and date selection.
- Next: **M5** (Health rules engine wired to the character).

## M5: Health Rules Engine Wired to Character — DONE
- Expanded `characters/healthRules.js` to 14-day weighted wellness rules driving all 8 character indicators (`energy`, `fitness`, `nutrition`, `hydration`, `sleep`, `mood`, `lungs`, `liver`) with gradual recovery for smoking/drinking and neutral handling of unlogged days.
- Next: **M6** (Bad habit tracking, quit/reduce benefits, and heavy-alcohol safety note).

## M6: Bad Habit Tracking + Quit Benefits + Safety Notes — DONE
- Created `characters/quitBenefits.js` with general smoking/alcohol reduction timelines, week-over-week reduction detection, and a calm non-judgmental safety note for heavy daily alcohol patterns.
- Updated `screens/LogTodayScreen.js` with quick-tap steppers for cigarettes, alcoholic drinks, and extra junk food items, plus an inline calm safety note when heavy drinking is logged.
- Next: **M7** (Gain-only achievements and unlockable character rewards).

## M7: Achievements + Unlockable Rewards — DONE
- Created `characters/achievementsRules.js` with gain-only milestones that unlock character outfits, hair, and accessories (no progress bars, never lost).
- Created `screens/AchievementsScreen.js` showing earned milestones and unlocked items with a calm empty state.
- Next: **M8** (Insights, trend predictions, and one practical tip at a time).

## M8: Insights, Predictions & Tips — DONE
- Created `characters/insightsEngine.js` (positive-first Home line, trend-style predictions, and single practical suggestion).
- Created `screens/InsightsScreen.js` with "Where this is heading", non-medical-advice note, one small tip, quit/reduction timelines, and heavy-alcohol safety note.
- Next: **M9** (Settings, privacy, edit profile/routine/character, view/delete all data, and hidden debug toggle).

## M9: Settings, Privacy, Data View/Delete — DONE
- Created `screens/SettingsScreen.js` (edit profile/routine/character, toggle weight/BMI, under-18 care note, view all stored JSON data, delete all data with confirmation, wellness disclaimer, and 5-tap hidden debug panel toggle).
- Updated `screens/HomeScreen.js` and `App.js` to wire all 5 tabs (`Home`, `Log`, `Insights`, `Rewards`, `Settings`), action animations on log save, and quiet milestone alerts.
- Next: **M10** (Cleanup, `README.md`, known gaps, and final Android bundle verification).

## M10: Cleanup, README & Verification — DONE
- Created `README.md` with run instructions, folder overview, and known gaps.
- Verified Android JavaScript bundle via `npx expo export --platform android`.

## N1: 3-Tab Bar + Theme + Starter Screens — DONE
- Updated `components/PixelTabBar.js` to 3 tabs (`Domi`, `Progress`, `You`) with icon above label and green/gray active/inactive states.
- Added `notificationsEnabled: false` default to `storage/userStorage.js`.
- Created starter `DomiScreen.js`, `ProgressScreen.js`, and `YouScreen.js`.
- Next: **N2** (Domi tab with pixel-scene hero card, configurable weekly stats, suggestion card, and floating `+` button).

## N2: Domi Tab (Hero Scene, Weekly Stats, Suggestion, + Button) — DONE
- Created `utils/progressMetrics.js` with `DOMI_STAT_CONFIG` (configurable 2-stat summary in one place) and Progress trend helpers.
- Created `components/PixelSceneCard.js` (calm green sky, pixel clouds, pixel ground, centered animated character with tap reaction).
- Built `screens/DomiScreen.js` with `"Hi, <name>"`, gear button, hero card, `"Statistics this week"` + info modal, `"See all statistics"` row, `"Today's gentle suggestion"` card, and floating `"+"` button.
- Next: **N3** (You tab styled like Accounts Center + all 8 sub-screens).

## N3: You Tab & Sub-Screens — DONE
- Created `components/PixelCharacterHead.js` for the circular character-head avatar.
- Created `screens/YouSubScreens.js` with all 8 sub-screens (`Personal details`, `Routine and lifestyle`, `Character and customization`, `Achievements and rewards`, `Habit goals`, `Privacy and your data`, `Notifications` OFF by default, `About and wellness disclaimer` with 5-tap hidden debug toggle).
- Built `screens/YouScreen.js` styled like an Accounts Center with profile stats and side-by-side edit buttons.
- Next: **N4** (Progress tab with charts, area changes, weekly character snapshots, and predictions).

## N4: Progress Tab With Charts & Snapshots — DONE
- Created `components/PixelLineChart.js` (crisp `View`-based line & dot chart for overall trend and compact area mini-lines).
- Built `screens/ProgressScreen.js` with `Week / Month / 3 Months` toggle, overall 0–100 trend, `"What changed"` area cards, `"Your character over time"` weekly snapshots, `"Biggest improvement"` / `"Biggest dip"`, `"Where this is heading"` predictions, and a friendly empty state.
- Next: **N5** (Wire all 3 tabs, sub-screens, and `LogTodayScreen` in `App.js`, update `README.md`, and verify Android bundle).

## N5: Wire All Tabs, README & Final Verification — DONE
- Updated `screens/LogTodayScreen.js` with a clean `‹ Back` header when opened from Domi.
- Wired all 3 tabs (`Domi`, `Progress`, `You`), `You` sub-screens, and `LogTodayScreen` in `App.js`.
- Updated `README.md` with the 3-tab structure and run instructions.

## P1: Theme Files & Inter/SF Typography — DONE
- Removed `@expo-google-fonts/pixelify-sans` and installed `@expo-google-fonts/inter`, `expo-haptics`, `@expo/vector-icons`, `expo-linear-gradient`, and `react-native-svg`.
- Created `theme/colors.js` (light & dark variants with `useThemeColors()`), `theme/spacing.js` (8-point scale, 20px side padding, radii 20/14/999, soft shadows), and `theme/typography.js` (SF on iOS, Inter on Android, full type scale).
- Next: **P2** (Shared components: `Card`, `Button`, `ListRow`, `StatTile`, `SectionHeader`, and updated `PixelTabBar`).

## P2: Shared UI Components & Ionicons Tab Bar — DONE
- Created `utils/haptics.js` (`expo-haptics` light tap wrapper).
- Built `components/Card.js`, `components/Button.js` (and updated `PixelButton.js`), `components/ListRow.js`, `components/StatTile.js`, and `components/SectionHeader.js` using the 8-point spacing scale, `typography.js`, `colors.js`, and 44pt+ tap targets.
- Updated `components/PixelTabBar.js` to use `Ionicons` (`home`, `stats-chart`, `person-circle`).
- Next: **P3** (Polish Domi, Progress, and You tabs).

## P3: Domi, Progress & You Tabs Visual Polish — DONE
- Polished `PixelSceneCard.js` & `DomiScreen.js`: soft sky gradient, subtle floating clouds (respecting reduce-motion), `largeTitle` + date subtitle, `StatTile`s, tinted suggestion `Card`, circular `+` FAB.
- Polished `PixelLineChart.js` & `ProgressScreen.js`: `react-native-svg` line chart with gradient fill, gridlines, segmented control, `Ionicons` area cards with soft green/amber chips and sparklines.
- Polished `PixelCharacterHead.js` & `YouScreen.js`: circular avatar with soft ring, 3-stat card, pill buttons, and grouped `ListRow` cards.
- Next: **P4** (Remaining screens, `App.js` Inter font loading, consistency pass, and Android bundle verification).

## P4: Remaining Screens, Consistency Pass & Verification — DONE
- Refactored `OnboardingScreen.js`, `LogTodayScreen.js`, `AchievementsScreen.js`, `YouSubScreens.js`, and all form/picker/calendar/customizer components to use `TYPOGRAPHY`, `useThemeColors()`, `SPACING`, `RADII`, `Ionicons`, and 44pt+ tap targets.
- Updated `App.js` to load `@expo-google-fonts/inter`, fade in smoothly (respecting reduce-motion), and follow system light/dark `StatusBar`.

## D1: Data Files + Engine Skeleton + check-rules — DONE
- Installed `expo-sqlite`.
- Created `data/rules.json`, `data/design.json`, `data/foods.json`, `data/redflags.json`, and `data/messages.json`.
- Created pure offline `engine/redFlagCheck.js`, `engine/parser.js`, and `engine/evaluator.js`.
- Added `tests/checkRules.js` and `npm run check-rules` script in `package.json`.
- Next: **D2** (`expo-sqlite` storage layer, age gate `<13`, Teen Mode `13–17`, and Safe Mode).

## D2: expo-sqlite Storage Layer + Age Gate + Teen/Safe Modes — DONE
- Created `storage/sqliteDb.js` (`expo-sqlite` local database for `profile` and `daily_entries`, plus 14-day `seedDemoEntries`).
- Updated `screens/OnboardingScreen.js` with under-13 polite block, Teen Mode (13–17 + simulated parental consent placeholder), and optional Safe Mode conditions.
- Next: **D3** (Parser + `ConfirmationCard` flow).

## D3: Offline Parser + ConfirmationCard Flow — DONE
- Created `components/ConfirmationCard.js` showing `"I understood: ... Right?"` with Yes / Edit and FSSAI standard-drink serving presets (`10 g pure alcohol`).
- Next: **D4** (Domi UI: header, hero card, chat bar with quick-tap chips + free text).

## D4: Domi UI Components (Hero Line + ChatLogBar) — DONE
- Created `components/ChatLogBar.js` with `"What did you eat, do or work on today?"`, quick-tap chips (`Sleep`, `Meal`, `Activity`, `Water`, `Mood`, `Full form`), and free-text send bar.
- Updated `components/PixelSceneCard.js` to display the character's greeting/reaction line from `data/messages.json`.
- Next: **D5** (Week strip under hero + Strava-style monthly calendar modal).

## D5: Week Strip & Strava-Style Monthly Calendar — DONE
- Created `components/WeekStrip.js` and `components/MonthlyCalendarModal.js` with soft colored dots (Activity, Sleep/Water, Meals) and zero red or missed-day markers.
- Next: **D6** (Safety layer: calm full-screen `112` red-flag screen, Tele-MANAS `14416` / `1-800-891-4416` support screen, doctor-first notes).

## D6: Safety Layer + Domi Screen Assembly — DONE
- Created `components/RedFlagScreen.js` (full-screen calm `112` emergency screen & Tele-MANAS `14416` / `1-800-891-4416` support screen).
- Built `screens/DomiScreen.js` combining the header, `PixelSceneCard`, `WeekStrip`, `MonthlyCalendarModal`, `ChatLogBar`, `ConfirmationCard`, `oneTip`, `safetyNotes`, and Teen/Safe Mode protections.
- Next: **D7** (`Sources and status` screen, `Demo Mode` toggle, and 4-tab layout with `Progress` & `Goal` placeholders).

## D7: Sources Screen + Demo Mode + 4-Tab Placeholders — DONE
- Updated `components/PixelTabBar.js` to 4 tabs (`Domi`, `Progress`, `Goal`, `You`).
- Simplified `ProgressScreen.js` and created `GoalScreen.js` as calm placeholders.
- Created `screens/SourcesScreen.js` listing every rule ID, description, `sourceUrl`, and `verified` flag.
- Updated `screens/YouScreen.js` with Demo Mode toggle (14-day SQLite sample data), Sources & status, Delete all data, and 5-tap hidden debug toggle.
- Wired `App.js` to `storage/sqliteDb.js` and `engine/evaluator.js`.
- Next: **D8** (12 persona tests in `tests/runTests.js`, `README.md` with `"How safety works"`, and final verification).

## D8: 12 Persona Tests + README + Final Verification — DONE
- Created `tests/runTests.js` with 12 persona fixtures covering sleep, activity, teen mode, safe mode, red flags (`112` & Tele-MANAS `14416`), heavy alcohol withdrawal, missing days, and parser/FSSAI math.
- Updated `README.md` with run instructions and a `"How safety works"` section.

## R1: Progress Engine + Rules/Design/Messages Tuning — DONE
- Added `ACT-07` and `SLP-07` to `data/rules.json`, bar weights/thresholds to `data/design.json`, and Progress/tip `ruleId` messages to `data/messages.json`.
- Created `engine/progressEngine.js` (`evaluateProgress`) computing 7–14 day smoothed `BODY` and `MIND` bars, Today & Week changes, skipped-gap chart series, trend predictions, and Safe/Teen-filtered tips.
- Next: **R2** (`HealthBarsCard.js` pixel segmented bars and `<3` days empty state).

## R2 & R3: HealthBarsCard + WhatChangedCard — DONE
- Created `components/HealthBarsCard.js` with pixel-style segmented BODY & MIND bars, mini character heads, info popup, soft green/amber colors (never red), and `<3` days empty state.
- Created `components/WhatChangedCard.js` for Today & This Week summaries, meal tag counts (no calories), and optional adult-only Habit recovery row.
- Next: **R4** (`DualTrendChart.js` + `"Where this is heading"`).

## R4 & R5: Trend Chart, Where Heading, Tip Box & Goal Drafts — DONE
- Created `components/DualTrendChart.js` (`Week / Month` SVG dual-line chart skipping empty days).
- Created `components/TipBoxCard.js` (`"A little better"` single-tip cycler).
- Created `components/ChangeSomethingCard.js` + `goal_drafts` table in `storage/sqliteDb.js` (with red-flag check and Teen/Safe mode guardrails).
- Next: **R6** (Wire `ProgressScreen.js` & `App.js`, enrich 14-day demo data, add 5 Progress persona tests, run `check-rules` & `npm test`, update `README.md`, and verify Android bundle).

## R6: Demo Data + 5 New Progress Tests + README — DONE
- Enriched 14-day `seedDemoEntries()` in `storage/sqliteDb.js` so all Progress sections populate in Demo Mode.
- Wired `screens/ProgressScreen.js` and `App.js`.
- Added 5 Progress persona tests (`13–17`) to `tests/runTests.js` and updated `README.md`.

## G1: Goals, Quotes, Design Sizing & Planner Engine — DONE
- Created `data/goals.json` (5 goal ladders from `tiny` to `comfortable`) and `data/quotes.json` (30 public-domain Stoic quotes with `attribution_verified: false` and warning note).
- Updated `data/design.json` with tunable `goalSizing` parameters and `data/messages.json` with `goalSteps` & `goalReactions`.
- Created pure `engine/goalPlanner.js` handling schedule sizing, Safe/Teen/heavy-alcohol guardrails, and non-punitive ladder progression.
- Next: **G2** (SQLite tables `goals`, `goal_logs`, `user_schedule` and `FitToLifeModal.js`).

## G2: SQLite Goal Tables & FitToLifeModal — DONE
- Added `user_schedule`, `goals`, and `goal_logs` tables and CRUD helpers in `storage/sqliteDb.js`.
- Created `components/FitToLifeModal.js` for quick-tap schedule sizing (job type, work/study hours, free time, rest preference).
- Next: **G3 & G4** (`GoalScreen.js` UI, Today's Step with 3 equal buttons, character reaction, weekly dots, and Domi calendar dot integration).

## G3, G4 & G5: GoalScreen, Character Reactions, Domi Calendar Dots & Quote System — DONE
- Created `engine/quotesEngine.js` and `components/QuoteSplashOverlay.js` (non-blocking welcome quote on app open).
- Updated `components/WeekStrip.js` and `components/MonthlyCalendarModal.js` to display a soft dot for completed/half goal steps.
- Built `screens/GoalScreen.js` with `goal_drafts` conversion, direct goal creation, pause/resume, Today's Step with 3 equal buttons, character reactions, weekly dots, and single-event positive/gentle quotes.
- Next: **G6** (Wire `App.js` & `DomiScreen.js`, extend `check-rules` + 7 Goal persona tests, update `README.md`, and verify Android bundle).

## G6: Safety Rules, Extended check-rules, 7 Goal Persona Tests & README — DONE
- Wired `GoalScreen`, `DomiScreen` (goal calendar dots), `ProgressScreen` (draft refresh), and `QuoteSplashOverlay` in `App.js`.
- Extended `tests/checkRules.js` to validate all `goals.json` steps (`ruleId` or `"no-claim"`) and `quotes.json` (`author` and `source`).
- Added 7 Goal persona tests (`18–24`) to `tests/runTests.js` and updated `README.md`.

## C1: Sprite Format, ART_GUIDE.md & ASSETS.md — DONE
- Created `characters/ART_GUIDE.md` documenting the `32×48` 7-layer palette-indexed Piskel workflow.
- Created `ASSETS.md` listing all assets, origins, and licenses.
- Next: **C2** (32×48 layers + 8 archetypes in `characters/archetypes.json`).

## C2: 32×48 Layered Sprites & 8 Archetypes — DONE
- Updated `characters/characterCustomization.js` with 6 hair styles, 6 hair colors, 8 realistic skin tones, 6 outfits, 6 accessories, and 4 palettes (all `unlocked: true`).
- Created `characters/archetypes.json` with 8 original archetypes (`The Suit`, `The Athlete`, `The Student`, `The Night Owl`, `The Creator`, `The Traveler`, `The Gardener`, `The Hustler`).
- Created `characters/pixelLayers.js` composing 7 crisp `32×48` layers.
- Next: **C3** (`CharacterBuilderScreen.js`, SQLite saving, first-launch picker, and temporary `"Edit character"` button on Domi).

## C4: Pure Appearance Engine & Gentle Visuals — DONE
- Updated `data/design.json` with `appearanceThresholds` and `data/messages.json` with 16 `characterTapLines`.
- Created `engine/appearance.js` (`computeAppearanceTags`) outputting `{ eyes, posture, glow, expression, fitLook, recoveryShimmer }` with Gentle Visuals and missing-day hold.
- Next: **C5** (10 multi-frame animations, `react-native-svg` crisp renderer + frame cache, and Reduce Motion static pose).

## C5: 10 Multi-Frame Animations & Crisp SVG Frame Cache — DONE
- Updated `characters/characterState.js` with central `ANIMATION_SPEEDS` for all 10 animations and `APPEARANCE_DEBUG_PRESETS`.
- Updated `characters/mirrorCharacterSprites.js` with 4–6 frames per animation (`idle`, `greeting`, `tired`, `energetic`, `drink`, `eat`, `workout`, `sleep`, `celebrate`, `comfort`), horizontal run merging, and bounded frame cache (`MAX_CACHE_SIZE = 120`).
- Updated `components/PixelCharacter.js` and `components/PixelCharacterHead.js` to use `react-native-svg` (`shapeRendering="crispEdges"`) and Reduce Motion static-pose support.
- Next: **C3 & C6** (`CharacterBuilderScreen.js`, first-launch picker, Domi integration, and appearance-tag `DebugStatePanel`).

## C3 & C6: CharacterBuilderScreen, Domi Integration & Debug Tags — DONE
- Created `screens/CharacterBuilderScreen.js` (8 archetypes + Blank, 6+ hair styles, 8+ skin tones, 6+ outfits, 6+ accessories, palettes, live preview, SQLite persistence) and first-launch picker flow.
- Updated `components/PixelSceneCard.js`, `components/DebugStatePanel.js`, `screens/DomiScreen.js`, and `App.js` with `appearance` tags, 16 tap-character lines, temporary `"Edit character"` button, and direct appearance-tag debug toggles.
- Next: **C7** (7 appearance persona tests, `check-rules` update for archetypes & `ASSETS.md`, `README.md`, and Android bundle verification).

## C7: 7 Appearance Persona Tests, check-rules & README — DONE
- Extended `tests/checkRules.js` to verify all 8 archetypes have all 7 layers, `characterTapLines` >= 15, and all key assets appear in `ASSETS.md`.
- Added 7 appearance persona tests (`25–31`) to `tests/runTests.js` and updated `README.md`.

## U1–U5: You Tab & All Sub-Screens — DONE
- Built `engine/profileModes.js` (age/mode switching, `<13` revert, Indian BMI cutoffs, habit visibility, JSON export payload, notification config).
- Created `screens/YouAccountScreens.js`, `screens/YouSafetyHabitScreens.js`, `screens/YouPrivacyAppScreens.js`, updated `screens/SourcesScreen.js` (unverified banner + `checkedDate` + `design.json` section), and rebuilt `screens/YouScreen.js` (Accounts Center layout + 7-tap hidden Developer menu).
- Next: **U6** (9 You-tab persona tests, `check-rules`, `README.md`, and Android bundle verification).

## U6: 9 You-Tab Persona Tests, check-rules & README — DONE
- Added 9 You-tab persona tests (`32–40`) to `tests/runTests.js` covering `<13` revert, Teen↔Adult transitions, Safe Mode BMI hiding, Indian BMI cutoffs, JSON export, notification rules, and Sources verification flags.
- Updated `README.md`.

## A1: Achievements Data, Unlocks & Pure Engine — DONE
- Installed `react-native-view-shot`.
- Created `data/achievements.json` (20 gain-only achievements), `data/unlocks.json` (15 unlockable items), and `engine/achievements.js` (idempotent pure evaluator reading `data/rules.json`).
- Next: **A2** (SQLite `achievements` table, evaluation hooks, and Demo Mode retroactive awards).

## A2: SQLite Achievements Table & Event Persistence — DONE
- Added `achievements` and `app_events` tables to `storage/sqliteDb.js` (`INSERT OR IGNORE` so earned achievements are never removed except on `deleteAllDatabaseData()`).
- Added `recordAppEvent`, `loadAppEvents`, `loadSeenUnlocks`, and `markUnlocksSeen` helpers.
- Next: **A3** (`AchievementsScreen.js` `"Your moments"` and `AchievementToast.js`).

## A3 & A5: AchievementsScreen, Toast & MilestoneCardModal — DONE
- Created `components/AchievementToast.js` (quiet in-app toast).
- Created `components/MilestoneCardModal.js` (3 card styles, `react-native-view-shot` + `expo-sharing`, adult `"Include my first name"` toggle, strict Teen Mode guardrails).
- Rebuilt `screens/AchievementsScreen.js` (`"Your moments"` grid, detail modal, `"More to discover"` mystery cards).
- Next: **A4 & A6** (Unlocks + `"New"` dots in CharacterBuilder, Domi celebrate/stars, 9 persona tests, `check-rules`, `README.md`).

## A4 & A6: Unlocks, Domi Celebrate/Stars, 7 Achievement Tests & check-rules — DONE
- Added 15 unlockable items + `"New"` dots + Hero Scene & Idle Effect pickers to `characterCustomization.js`, `CharacterCustomizer.js`, and `PixelSceneCard.js`.
- Added tiny soft stars on `WeekStrip.js` and `MonthlyCalendarModal.js` for days an achievement was earned.
- Wired `AchievementsScreen`, `AchievementToast`, and all achievement evaluation hooks in `App.js` & `YouScreen.js`.
- Extended `tests/checkRules.js` (ruleIds, unlock items, forbidden words) and added 7 Achievement persona tests (`41–47`) in `tests/runTests.js`.


## QA & Release Prep — Q1: Audit Scripts, Test Run & Fixes
- Added `npm run audit-text` ([tests/auditText.js](tests/auditText.js)) scanning screens, components, messages, achievements, and quotes; fixed 4 violations (`screens/YouAccountScreens.js`, `screens/YouPrivacyAppScreens.js`, `screens/YouSubScreens.js`, `data/messages.json`).
- Added `npm run audit-deps` ([tests/auditDeps.js](tests/auditDeps.js)): verified all 17 dependencies are MIT / OFL-1.1, 0 analytics/ads/tracking/network libraries, 0 high/critical vulnerabilities (3 moderate transitive `minimatch` via `@expo/fingerprint`).
- Removed unused Android permissions (`SYSTEM_ALERT_WINDOW`, `READ_EXTERNAL_STORAGE`, `WRITE_EXTERNAL_STORAGE`) from `android/app/src/main/AndroidManifest.xml` and added `blockedPermissions` in `app.json`.
- Verified `npm run check-rules`, `npm test` (47/47), `npm run audit-text`, and `npm run audit-deps` all pass.

## QA & Release Prep — Q2: Safety Walkthrough & Fixes
- Fixed `screens/LogTodayScreen.js` (and `App.js` prop wiring) so Teen Mode hides `Cigarettes` & `Alcoholic drinks` steppers and Safe Mode hides the `Intense` activity option.
- Expanded `tests/auditText.js` to catch multi-line JSX text and fixed 6 remaining wording hits (`AchievementsScreen.js`, `OnboardingScreen.js`, `YouAccountScreens.js`, `YouPrivacyAppScreens.js`, `YouSubScreens.js`).
- Added persona tests `48–50` covering all 5 emergency red-flag groups (`heart`, `stroke`, `fainting`, `alcohol_withdrawal`, `pregnancy`), Tele-MANAS support, all 5 Safe Mode conditions (`pregnancy`, `diabetes`, `hypertension`, `heart`, `eating_disorder`), and under-13 birthdate blocking (`50/50` passing).

## QA & Release Prep — Q3: Data Integrity, Parser Test & Performance
- Added SQLite `schema_version` table, `PRAGMA journal_mode = WAL`, `PRAGMA busy_timeout = 3000`, and forward-only `runMigrations(db)` in `storage/sqliteDb.js` (`v0 -> v3`, preserving existing rows).
- Created 105-phrase parser benchmark (`tests/parser_phrases.json` + `tests/testParser.js`); fixed `drank water` false alcohol match, Hinglish aliases, word numbers, emoji, and common typos, raising accuracy from **62.9% (66/105)** to **93.3% (98/105)**.
- Verified edge dates (`Feb 29`, today, future, >120y, birthday rollover) in `utils/profileHelpers.js`.
- Benchmarked 2 years (730 days) of sample entries via `tests/perfCheck.js`: **2.46 ms** total (`0.37 ms` Progress, `1.92 ms` Achievements, `0.16 ms` Appearance); verified `PixelDatePicker` uses `FlatList` and `PixelCharacter` cleans up idle timers.

## QA & Release Prep — Q4: Accessibility & Content Audit
- Raised `MIN_TAP_SIZE` from `44` to `48` dp in `theme/spacing.js` and added `accessibilityLabel` + `accessibilityState` props to `components/Button.js`.
- Darkened `LIGHT_COLORS.textTertiary` from `#7D8C82` to `#5E6D63` in `theme/colors.js` for >= 4.5:1 WCAG AA contrast on white.
- Updated `screens/SourcesScreen.js` to list all `data/quotes.json` entries and flag `attribution_verified: false` quotes (`30/30` unverified).
- Verified `0` health messages missing a `ruleId` in `data/messages.json` and `20/20` rules in `data/rules.json` remain `verified: false` (numbers untouched, listed for owner verification).

## QA & Release Prep — Q5: Release Configuration (No Builds Run)
- Configured `app.json` (`name: "Salus"`, `package: "com.salusapp.salus"`, `version: "1.0.0"`, `orientation: "portrait"`, `adaptiveIcon` `#EAF4EE`, `expo-splash-screen` `#F7F9F7`, `blockedPermissions`).
- Added `scripts/generateReleaseAssets.js` and generated crisp nearest-neighbor PNG icon/splash assets in `assets/` from the Salus pixel character.
- Added calm quote splash view during initial font/SQLite load in `App.js`.
- Created `eas.json` with `preview` (`apk`, internal distribution) and `production` (`app-bundle`, Play Store); no builds or submissions were run.
- Updated `.gitignore` for `*.db`, `*.sqlite*`, `.env*`, `*.apk`, `*.aab`, and verified 0 secrets in the repository.

## QA & Release Prep — Q6 & Q7: Documentation & QA Report
- Created/updated documentation set: `README.md`, `SAFETY.md`, `PRIVACY.md` (with `DRAFT` Google Play Data safety answers), `LICENSES.md`, `CREDITS.md`, `CHANGELOG.md`, `KNOWN_ISSUES.md`, `ASSETS.md`.
- Compiled `QA_REPORT.md` with pass/fail/partial table, Android permissions audit, safety walkthrough, 105-phrase parser accuracy (93.3%), 2-year performance benchmark (2.46 ms), notification re-test checklist, and Top 10 pre-release owner items.
