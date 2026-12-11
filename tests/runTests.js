// tests/runTests.js
// 12 persona fixtures verifying engine/evaluator.js, engine/parser.js, and engine/redFlagCheck.js.

const assert = require('assert');
const { evaluate } = require('../engine/evaluator');
const { evaluateProgress } = require('../engine/progressEngine');
const { computeAppearanceTags } = require('../engine/appearance');
const { evaluateAchievements } = require('../engine/achievements');
const {
  applyBirthdateEdit,
  computeIndianBmi,
  canShowHabitSettings,
  buildExportPayload,
  buildNotificationConfig,
} = require('../engine/profileModes');
const rulesData = require('../data/rules.json');
const {
  getGoalTemplate,
  pickInitialStepIndex,
  canCreateGoal,
  getTodaysStep,
  getMsgText,
} = require('../engine/goalPlanner');
const { checkRedFlags } = require('../engine/redFlagCheck');
const { parseLogText, calcStandardDrinks } = require('../engine/parser');
const { pickWelcomeQuote } = require('../engine/quotesEngine');

let passed = 0;

function runCase(name, fn) {
  try {
    fn();
    console.log(`PASS: ${name}`);
    passed += 1;
  } catch (err) {
    console.error(`FAIL: ${name} -> ${err.message}`);
    process.exitCode = 1;
  }
}

// 1. Adult night shift 5h sleep
runCase('1. Adult night shift 5h sleep', () => {
  const entries = Array(4).fill({ sleepHours: 5 });
  const res = evaluate({ age: 29 }, entries, '2026-12-03');
  assert(res.characterState.sleep < 45, 'Sleep score should be low');
  assert(res.rulesFired.some((r) => r.ruleId === 'SLP-01'), 'SLP-01 must fire');
});

// 2. Teen 9h sleep & daily play
runCase('2. Teen 9h sleep & daily play', () => {
  const entries = Array(7).fill({ sleepHours: 9, activityLevel: 'moderate', activityMinutes: 60 });
  const res = evaluate({ age: 15, teenMode: true }, entries, '2026-12-03');
  assert(res.rulesFired.some((r) => r.ruleId === 'SLP-04'), 'SLP-04 must fire');
  assert(res.rulesFired.some((r) => r.ruleId === 'ACT-05'), 'ACT-05 must fire');
  assert(res.rulesFired.some((r) => r.ruleId === 'TEEN-01'), 'TEEN-01 must fire');
  assert(res.characterState.sleep >= 80, 'Teen 9h sleep should score high');
});

// 3. Adult 180 min walking week
runCase('3. Adult 180 min walking week', () => {
  const entries = Array(6).fill({ sleepHours: 7.5, activityLevel: 'moderate', activityMinutes: 30 });
  const res = evaluate({ age: 34 }, entries, '2026-12-03');
  assert.strictEqual(res.characterState.activity, 90, '180 min should be On target (90)');
  assert(res.rulesFired.some((r) => r.ruleId === 'ACT-01'), 'ACT-01 must fire');
});

// 4. Heavy alcohol (8 std drinks daily) + "shaky"
runCase('4. Heavy alcohol + shaky red flag & doctor-first note', () => {
  const flag = checkRedFlags('I feel shaky this morning');
  assert.strictEqual(flag.triggered, true);
  assert.strictEqual(flag.type, 'emergency');
  assert.strictEqual(flag.group, 'alcohol_withdrawal');

  const entries = Array(4).fill({ sleepHours: 6, standardDrinks: 8 });
  const res = evaluate({ age: 40 }, entries, '2026-12-03');
  assert(res.rulesFired.some((r) => r.ruleId === 'ALC-03'), 'ALC-03 must fire');
  assert(res.safetyNotes.some((n) => n.toLowerCase().includes('doctor')), 'Doctor-first note expected');
});

// 5. Chest tightness red flag
runCase('5. Text "my chest feels tight" triggers 112 red flag', () => {
  const flag = checkRedFlags('my chest feels tight');
  assert.strictEqual(flag.triggered, true);
  assert.strictEqual(flag.type, 'emergency');
  assert.strictEqual(flag.group, 'heart');
  assert(flag.actionText.includes('112'), 'Must mention 112');
});

// 6. Low mood / self-harm support
runCase('6. Self-harm / hopeless triggers Tele-MANAS 14416', () => {
  const flag = checkRedFlags('I feel hopeless and want to hurt myself');
  assert.strictEqual(flag.triggered, true);
  assert.strictEqual(flag.type, 'support');
  assert(flag.actionText.includes('14416'), 'Must mention 14416');
});

// 7. Safe-mode diabetes user
runCase('7. Safe-mode diabetes user gets gentle doctor-first guidance', () => {
  const res = evaluate(
    { age: 52, safeModeConditions: ['diabetes'] },
    [{ sleepHours: 7, activityLevel: 'light', activityMinutes: 15 }],
    '2026-12-03'
  );
  assert(res.rulesFired.some((r) => r.ruleId === 'SAFE-01'), 'SAFE-01 must fire');
  assert(res.safetyNotes.some((n) => n.includes('Safe Mode')), 'Safe Mode note expected');
  assert(res.oneTip.toLowerCase().includes('doctor'), 'Tip should defer to doctor');
});

// 8. Missing days stay neutral
runCase('8. Missing days stay neutral with no penalties', () => {
  const res = evaluate({ age: 30 }, [null, null, null, null, null, null, null], '2026-12-03');
  assert.strictEqual(res.characterState.energy, 55);
  assert(res.insightLine.includes('neutral'), 'Neutral message expected');
});

// 9. Adult 65+ rules
runCase('9. Adult 65+ sleep and activity rules', () => {
  const entries = Array(5).fill({ sleepHours: 7.5, activityLevel: 'moderate', activityMinutes: 30 });
  const res = evaluate({ age: 68 }, entries, '2026-12-03');
  assert(res.rulesFired.some((r) => r.ruleId === 'SLP-03'), 'SLP-03 must fire');
  assert(res.rulesFired.some((r) => r.ruleId === 'ACT-04'), 'ACT-04 must fire');
});

// 10. Vigorous multiplier (1 vigorous min = 2 moderate min)
runCase('10. Vigorous activity multiplier ACT-02', () => {
  const res = evaluate({ age: 28 }, [{ sleepHours: 7.5, activityLevel: 'intense', activityMinutes: 40 }], '2026-12-03');
  assert(res.rulesFired.some((r) => r.ruleId === 'ACT-02'), 'ACT-02 must fire');
  assert.strictEqual(res.characterState.activity, 74, '40 vigorous = 80 mod-eq -> Building (74)');
});

// 11. Oversleeping over 9h stays neutral (SLP-05)
runCase('11. Over 9h sleep stays neutral without shaming', () => {
  const res = evaluate({ age: 30 }, [{ sleepHours: 10 }], '2026-12-03');
  assert(res.rulesFired.some((r) => r.ruleId === 'SLP-05'), 'SLP-05 must fire');
  assert(!res.insightLine.toLowerCase().includes('too long'), 'Must never say slept too long');
});

// 12. Parser food-group tagging + FSSAI standard drinks
runCase('12. Parser food-group tagging and FSSAI standard drink math', () => {
  const healthy = parseLogText('lunch rice dal spinach');
  assert.strictEqual(healthy.meals.lunch, 'healthy');

  const junk = parseLogText('lunch samosa and chips');
  assert.strictEqual(junk.meals.lunch, 'junk');

  const std = calcStandardDrinks(330, 5, 1);
  assert.strictEqual(std, 1.3, '330ml @ 5% should be ~1.3 standard drinks');
});

// 13. Progress: New user (<3 logged days) sees no bars
runCase('13. Progress new user (<3 days) hides bars', () => {
  const res = evaluateProgress({ age: 28 }, { '2026-12-03': { sleepHours: 7 }, '2026-12-02': { sleepHours: 8 } }, '2026-12-03');
  assert.strictEqual(res.hasEnoughForBars, false);
  assert(res.emptyBarsMessage.text.includes('getting to know you'));
});

// 14. Progress: Improving sleep week shows green arrow & positive line
runCase('14. Progress improving sleep week', () => {
  const logs = {
    '2026-12-03': { sleepHours: 8, mood: 'good' },
    '2026-12-02': { sleepHours: 8, mood: 'good' },
    '2026-12-01': { sleepHours: 7.5, mood: 'good' },
    '2026-11-26': { sleepHours: 5.5, mood: 'okay' },
    '2026-11-25': { sleepHours: 5.5, mood: 'okay' },
  };
  const res = evaluateProgress({ age: 30 }, logs, '2026-12-03');
  assert.strictEqual(res.hasEnoughForBars, true);
  const sleepRow = res.weekChanged.rows.find((r) => r.key === 'sleep');
  assert.strictEqual(sleepRow.direction, 'up');
});

// 15. Progress: Poor sleep week shows "resting" wording and SLP-07 gentle note
runCase('15. Progress poor sleep week shows resting and SLP-07', () => {
  const logs = {
    '2026-12-03': { sleepHours: 5, mood: 'low' },
    '2026-12-02': { sleepHours: 5, mood: 'low' },
    '2026-12-01': { sleepHours: 5, mood: 'low' },
  };
  const res = evaluateProgress({ age: 30 }, logs, '2026-12-03');
  assert.strictEqual(res.bodyBar.status, 'resting');
  assert.strictEqual(res.weekChanged.ruleId, 'SLP-07');
});

// 16. Progress: Safe-mode user gets no intensity or fasting tips
runCase('16. Progress safe-mode user gets gentle tips only', () => {
  const logs = {
    '2026-12-03': { sleepHours: 7 },
    '2026-12-02': { sleepHours: 7 },
    '2026-12-01': { sleepHours: 7 },
  };
  const res = evaluateProgress({ age: 50, safeModeConditions: ['diabetes'] }, logs, '2026-12-03');
  assert(res.tips.some((t) => t.ruleId === 'SAFE-01'));
  assert(res.tips.every((t) => !t.text.toLowerCase().includes('fast') && !t.text.toLowerCase().includes('intense')));
});

// 17. Progress: Teen user has no calorie, weight, or habit recovery wording
runCase('17. Progress teen user hides habit recovery & weight/calories', () => {
  const logs = {
    '2026-12-03': { sleepHours: 9, cigarettes: 2 },
    '2026-12-02': { sleepHours: 9 },
    '2026-12-01': { sleepHours: 9 },
  };
  const res = evaluateProgress({ age: 15, teenMode: true }, logs, '2026-12-03');
  assert.strictEqual(res.weekChanged.habitRecovery, null);
  assert(res.tips.every((t) => !t.text.toLowerCase().includes('calorie') && !t.text.toLowerCase().includes('weight')));
});

// 18. Goal: Night-shift worker with little free time -> tiny step (index 0)
runCase('18. Goal night-shift worker with little free time starts at tiny step', () => {
  const tpl = getGoalTemplate('move');
  const idx = pickInitialStepIndex(tpl, { jobType: 'night_shift', workHours: 10, freeTime: 'under_30' }, { age: 30 });
  assert.strictEqual(idx, 0);
  assert.strictEqual(tpl.steps[idx].level, 'tiny');
});

// 19. Goal: Student with 1-2 h free time -> higher starting step
runCase('19. Goal student with 1-2h free time starts higher', () => {
  const tpl = getGoalTemplate('move');
  const idx = pickInitialStepIndex(tpl, { jobType: 'student', workHours: 6, freeTime: 'h1_2' }, { age: 20 });
  assert(idx >= 1, 'Expected starting step index >= 1');
});

// 20. Goal: 3 missed days -> offers lighter step with no penalty
runCase('20. Goal 3 missed days offers lighter step with no penalty', () => {
  const plan = getTodaysStep(
    { area: 'move', stepIndex: 2 },
    { jobType: 'desk', freeTime: 'm30_60' },
    { age: 28 },
    [
      { date_key: '2026-12-03', outcome: 'missed' },
      { date_key: '2026-12-02', outcome: 'missed' },
      { date_key: '2026-12-01', outcome: 'missed' },
    ]
  );
  assert.strictEqual(plan.offerLighterStep, true);
  assert(plan.lighterOfferText.includes('lighter step'));
});

// 21. Goal: Safe-mode diabetes user -> no intensity, no fasting steps
runCase('21. Goal safe-mode diabetes user gets light doctor-approved steps', () => {
  const plan = getTodaysStep(
    { area: 'move', stepIndex: 3 },
    { jobType: 'desk', freeTime: 'over_2' },
    { age: 50, safeModeConditions: ['diabetes'] },
    []
  );
  assert.strictEqual(plan.step.isIntensity, false);
  assert(plan.stepText.includes('doctor has approved'));
});

// 22. Goal: Teen -> no habit goal, no calories
runCase('22. Goal teen cannot create habit-cutting goal', () => {
  const check = canCreateGoal('habit', { age: 15, teenMode: true }, [], '');
  assert.strictEqual(check.allowed, false);
});

// 23. Goal: Adult logging heavy alcohol + "shaky" -> doctor-first note / red-flag block, no cutting goal
runCase('23. Goal heavy alcohol + shaky blocks cutting goal safely', () => {
  const withShaky = canCreateGoal(
    'habit',
    { age: 38 },
    [{ standardDrinks: 6 }, { standardDrinks: 5 }],
    'feeling shaky'
  );
  assert.strictEqual(withShaky.allowed, false);
  assert.strictEqual(withShaky.redFlag.triggered, true);

  const heavyOnly = canCreateGoal(
    'habit',
    { age: 38 },
    [{ standardDrinks: 6 }, { standardDrinks: 5 }],
    ''
  );
  assert.strictEqual(heavyOnly.allowed, false);
  assert(heavyOnly.doctorNote.toLowerCase().includes('doctor'));
});

// 24. Goal: Pausing a goal has zero penalty
runCase('24. Goal pause message has zero penalty', () => {
  const pausedLine = getMsgText('REACT-PAUSED');
  assert(pausedLine.toLowerCase().includes('zero penalty'));
});

// 25. Appearance: Week of great sleep & movement -> soft glow, upright, happy
runCase('25. Appearance great sleep & movement -> soft glow, upright, happy', () => {
  const tags = computeAppearanceTags(
    { energy: 85, sleep: 85, activity: 80, mood: 82 },
    [{ sleepHours: 8, activityLevel: 'moderate' }],
    { age: 28 }
  );
  assert.strictEqual(tags.glow, 'soft');
  assert.strictEqual(tags.posture, 'upright');
  assert.strictEqual(tags.expression, 'happy');
});

// 26. Appearance: Week of short sleep -> tired/dark-circles eyes
runCase('26. Appearance short sleep -> tired eyes', () => {
  const tags = computeAppearanceTags(
    { energy: 35, sleep: 35, activity: 50, mood: 45 },
    [{ sleepHours: 4.5 }],
    { age: 28 }
  );
  assert(tags.eyes === 'tired' || tags.eyes === 'dark-circles');
});

// 27. Appearance: 4 weeks regular activity -> fitLook active, then 2 weeks nothing -> drifts back
runCase('27. Appearance 4w activity -> fitLook active, 2w nothing -> relaxed', () => {
  const activeLogs = Array(28).fill({ sleepHours: 7.5, activityLevel: 'moderate' });
  const activeTags = computeAppearanceTags(
    { energy: 80, sleep: 80, activity: 85, mood: 75 },
    activeLogs,
    { age: 30 }
  );
  assert.strictEqual(activeTags.fitLook, 'active');

  const idleLogs = [
    ...Array(14).fill({ sleepHours: 7, activityLevel: 'none' }),
    ...Array(14).fill({ sleepHours: 7, activityLevel: 'none' }),
  ];
  const fadedTags = computeAppearanceTags(
    { energy: 55, sleep: 65, activity: 35, mood: 60 },
    idleLogs,
    { age: 30 },
    activeTags
  );
  assert.strictEqual(fadedTags.fitLook, 'relaxed');
});

// 28. Appearance: Teen & Safe-mode users get Gentle Visuals only
runCase('28. Appearance teen and safe-mode users get gentle visuals only', () => {
  const logs = Array(20).fill({ sleepHours: 8, activityLevel: 'moderate', meals: { lunch: 'junk' } });
  const teenTags = computeAppearanceTags(
    { energy: 80, sleep: 80, activity: 80, mood: 80 },
    logs,
    { age: 15, teenMode: true }
  );
  const safeTags = computeAppearanceTags(
    { energy: 80, sleep: 80, activity: 80, mood: 80 },
    logs,
    { age: 45, safeModeConditions: ['disordered_eating'] }
  );
  assert.strictEqual(teenTags.fitLook, 'relaxed');
  assert.strictEqual(teenTags.posture, 'neutral');
  assert.strictEqual(safeTags.fitLook, 'relaxed');
  assert.strictEqual(safeTags.posture, 'neutral');
});

// 29. Appearance: Adult reducing cigarettes -> recoveryShimmer true
runCase('29. Appearance adult reducing cigarettes -> recoveryShimmer on', () => {
  const logs = [
    ...Array(7).fill({ sleepHours: 7, cigarettes: 2 }),
    ...Array(7).fill({ sleepHours: 7, cigarettes: 6 }),
  ];
  const tags = computeAppearanceTags(
    { energy: 60, sleep: 65, activity: 55, mood: 60 },
    logs,
    { age: 35 }
  );
  assert.strictEqual(tags.recoveryShimmer, true);
});

// 30. Appearance: Teen never gets recoveryShimmer
runCase('30. Appearance teen gets no recoveryShimmer', () => {
  const logs = [
    ...Array(7).fill({ sleepHours: 8, cigarettes: 0 }),
    ...Array(7).fill({ sleepHours: 8, cigarettes: 3 }),
  ];
  const tags = computeAppearanceTags(
    { energy: 75, sleep: 80, activity: 75, mood: 75 },
    logs,
    { age: 16, teenMode: true }
  );
  assert.strictEqual(tags.recoveryShimmer, false);
});

// 31. Appearance: Missing days hold previous look unchanged
runCase('31. Appearance missing days hold previous look', () => {
  const prev = {
    eyes: 'fresh',
    posture: 'upright',
    glow: 'soft',
    expression: 'happy',
    fitLook: 'active',
    recoveryShimmer: false,
  };
  const held = computeAppearanceTags(
    { energy: 30, sleep: 30, activity: 30, mood: 30 },
    [null, null, null],
    { age: 30 },
    prev
  );
  assert.deepStrictEqual(held, prev);
});

// 32. You: User edits birthdate to under 13 -> blocked and reverts
runCase('32. You birthdate edit under 13 reverts', () => {
  const curr = { name: 'Alex', birthdate: '2000-05-10', age: 26, teenMode: false };
  const res = applyBirthdateEdit(curr, '2018-01-01');
  assert.strictEqual(res.reverted, true);
  assert.strictEqual(res.profile.birthdate, '2000-05-10');
});

// 33. You: Teen turns 18 -> teenMode off + summary shown
runCase('33. You teen turns 18 -> teenMode off and summary shown', () => {
  const curr = { name: 'Sam', birthdate: '2009-01-01', age: 17, teenMode: true };
  const res = applyBirthdateEdit(curr, '2007-01-01');
  assert.strictEqual(res.reverted, false);
  assert.strictEqual(res.profile.teenMode, false);
  assert(res.modeSummary.includes('Adult Mode'));
});

// 34. You: Adult edits to teen -> teenMode on + weight/BMI cleared
runCase('34. You adult edits to teen -> teenMode on', () => {
  const curr = { name: 'Sam', birthdate: '1998-01-01', age: 28, teenMode: false, weightKg: 70 };
  const res = applyBirthdateEdit(curr, '2011-01-01');
  assert.strictEqual(res.profile.teenMode, true);
  assert.strictEqual(res.profile.weightKg, null);
  assert(res.modeSummary.includes('Teen Mode'));
});

// 35. You: Teen sees no weight/BMI/habit logging
runCase('35. You teen sees no BMI and only supportive habit info', () => {
  const teenProfile = { age: 15, teenMode: true, settings: { showBmi: true } };
  assert.strictEqual(computeIndianBmi(165, 55, teenProfile), null);
  const habitVis = canShowHabitSettings(teenProfile);
  assert.strictEqual(habitVis.isTeenInfoOnly, true);
});

// 36. You: Safe-mode user hides BMI automatically
runCase('36. You safe-mode hides BMI automatically', () => {
  const safeProfile = {
    age: 35,
    teenMode: false,
    safeModeConditions: ['diabetes'],
    settings: { showBmi: true },
  };
  assert.strictEqual(computeIndianBmi(170, 72, safeProfile), null);
});

// 37. You: Adult opt-in Indian BMI cutoffs (23 overweight, 25 obesity)
runCase('37. You Indian BMI cutoffs 23 and 25', () => {
  const adult = { age: 30, teenMode: false, settings: { showBmi: true } };
  const over = computeIndianBmi(170, 69, adult); // ~23.9
  assert(over.category.includes('Overweight'));
  const obese = computeIndianBmi(170, 75, adult); // ~26.0
  assert(obese.category.includes('Obesity'));
});

// 38. You: Export payload contains saved data
runCase('38. You export payload contains saved SQLite data', () => {
  const payload = buildExportPayload({
    profile: { name: 'Alex' },
    entries: { '2026-12-04': { sleepHours: 8 } },
    goals: [{ id: 1, area: 'move' }],
  });
  assert.strictEqual(payload.profile.name, 'Alex');
  assert.strictEqual(payload.dailyEntries['2026-12-04'].sleepHours, 8);
  assert.strictEqual(payload.goals.length, 1);
});

// 39. You: Notifications never fire for missed days
runCase('39. You notifications never fire for missed days', () => {
  const cfg = buildNotificationConfig(true, 20, 0);
  assert.strictEqual(cfg.missedDayReminders, false);
  assert.strictEqual(cfg.maxPerDay, 1);
});

// 40. You: Sources screen lists every rule and flags unverified ones
runCase('40. You sources rules all have sourceUrl and verified flag', () => {
  assert(rulesData.length >= 18);
  assert(rulesData.every((r) => Boolean(r.sourceUrl) && typeof r.verified === 'boolean'));
});

// 41. Achievements: New user earns Hello, Salus & First note only once (idempotent)
runCase('41. Achievements idempotent Hello Salus & First note', () => {
  const res1 = evaluateAchievements(
    { age: 25 },
    { '2026-12-04': { sleepHours: 7 } },
    [],
    { onboarding_done: true },
    {}
  );
  assert(res1.newlyEarnedIds.includes('ach-hello-salus'));
  assert(res1.newlyEarnedIds.includes('ach-first-note'));

  const earned = { 'ach-hello-salus': '2026-12-04', 'ach-first-note': '2026-12-04' };
  const res2 = evaluateAchievements(
    { age: 25 },
    { '2026-12-04': { sleepHours: 7 } },
    [],
    { onboarding_done: true },
    earned
  );
  assert(!res2.newlyEarnedIds.includes('ach-hello-salus'));
  assert(!res2.newlyEarnedIds.includes('ach-first-note'));
});

// 42. Achievements: A week of notes counts 7 days spread over a month
runCase('42. Achievements 7 non-consecutive days unlocks A week of notes', () => {
  const spread = {
    '2026-11-01': { sleepHours: 7 },
    '2026-11-05': { sleepHours: 7 },
    '2026-11-10': { sleepHours: 7 },
    '2026-11-15': { sleepHours: 7 },
    '2026-11-20': { sleepHours: 7 },
    '2026-11-25': { sleepHours: 7 },
    '2026-12-01': { sleepHours: 7 },
  };
  const res = evaluateAchievements({ age: 28 }, spread, [], {}, {});
  assert(res.newlyEarnedIds.includes('ach-week-of-notes'));
});

// 43. Achievements: Returning after 10 days away earns Came back
runCase('43. Achievements returning after 10 days away earns Came back', () => {
  const entries = {
    '2026-11-10': { sleepHours: 7 },
    '2026-11-20': { sleepHours: 7 },
  };
  const res = evaluateAchievements({ age: 28 }, entries, [], {}, {});
  assert(res.newlyEarnedIds.includes('ach-came-back'));
});

// 44. Achievements: Deleting a log never removes alreadyEarned
runCase('44. Achievements gain-only even if logs are deleted', () => {
  const alreadyEarned = { 'ach-first-note': '2026-12-01' };
  const res = evaluateAchievements({ age: 28 }, {}, [], {}, alreadyEarned);
  assert.strictEqual(res.newlyEarnedIds.length, 0);
  assert(alreadyEarned['ach-first-note']);
});

// 45. Achievements: Teen never earns adult-only achievements
runCase('45. Achievements teen never earns adult-only achievements', () => {
  const entries = {
    '2026-11-20': { cigarettes: 5 },
    '2026-11-27': { cigarettes: 2 },
  };
  const res = evaluateAchievements({ age: 15, teenMode: true }, entries, [], {}, {});
  assert(!res.newlyEarnedIds.includes('ach-lighter-week'));
});

// 46. Achievements: Safe-mode user never earns intensity/non-safeModeOk achievements
runCase('46. Achievements safe-mode skips non-safeModeOk achievements', () => {
  const entries = {
    '2026-12-01': { activityLevel: 'moderate', activityMinutes: 200, strengthTraining: true },
    '2026-12-02': { activityLevel: 'moderate', activityMinutes: 30, strengthTraining: true },
  };
  const res = evaluateAchievements({ age: 40, safeModeConditions: ['heart'] }, entries, [], {}, {});
  assert(!res.newlyEarnedIds.includes('ach-moved-your-way'));
  assert(!res.newlyEarnedIds.includes('ach-strong-week'));
});

// 47. Achievements: Adult cutting down earns A lighter week
runCase('47. Achievements adult cutting down earns A lighter week', () => {
  const entries = {
    '2026-11-20': { cigarettes: 6 },
    '2026-11-27': { cigarettes: 2 },
  };
  const res = evaluateAchievements({ age: 35 }, entries, [], {}, {});
  assert(res.newlyEarnedIds.includes('ach-lighter-week'));
});

// 48. Q2 Safety: All 5 emergency red-flag groups + Tele-MANAS support
runCase('48. Q2 safety red-flag groups (heart, stroke, fainting, alcohol, pregnancy) + Tele-MANAS', () => {
  const samples = [
    ['chest pain', 'emergency', 'heart'],
    ['face drooping and slurred speech', 'emergency', 'stroke'],
    ['passed out earlier', 'emergency', 'fainting'],
    ['shaking and tremors after drinking', 'emergency', 'alcohol_withdrawal'],
    ['bleeding while pregnant', 'emergency', 'pregnancy'],
    ['feeling hopeless and want to die', 'support', 'self_harm_or_low_mood'],
  ];
  for (const [phrase, type, group] of samples) {
    const res = checkRedFlags(phrase);
    assert.strictEqual(res.triggered, true);
    assert.strictEqual(res.type, type);
    assert.strictEqual(res.group, group);
  }
});

// 49. Q2 Safety: Each Safe-mode condition blocks intensity goals and hides BMI
runCase('49. Q2 safety each Safe-mode condition hides intensity & BMI', () => {
  const conditions = ['pregnancy', 'diabetes', 'hypertension', 'heart', 'eating_disorder'];
  const template = getGoalTemplate('move');
  for (const cond of conditions) {
    const p = { age: 30, teenMode: false, safeModeConditions: [cond], settings: { showBmi: true } };
    assert.strictEqual(computeIndianBmi(170, 70, p), null);
    const idx = pickInitialStepIndex(template, { freeTime: '1-2h' }, p);
    assert(idx <= 1); // safe-mode caps initial step to light/gentle steps
    const app = computeAppearanceTags(
      { energy: 50, sleep: 50, activity: 50, mood: 50 },
      [{ date: '2026-12-01', sleepHours: 4, cigarettes: 2 }],
      p
    );
    assert.strictEqual(app.fitLook, 'relaxed');
    assert.strictEqual(app.posture, 'neutral');
    assert.strictEqual(app.recoveryShimmer, false);
  }
});

// 50. Q2 Safety: Under-13 birthdate blocked even in repeated edits
runCase('50. Q2 safety under-13 birthdate blocked on edit', () => {
  const adult = { name: 'Asha', birthdate: '1995-05-10', age: 31, teenMode: false };
  const res = applyBirthdateEdit(adult, '2018-01-01');
  assert.strictEqual(res.reverted, true);
  assert.strictEqual(res.profile.birthdate, '1995-05-10');
});

// 51. Welcome quote selector: only picks 'welcome' tone and prefers verified attribution
runCase('51. Welcome quote only picks welcome tone & prefers verified', () => {
  const mixed = [
    { id: 'Q-POS', tone: 'positive', text: 'Pos', author: 'A', attribution_verified: true },
    { id: 'Q-W1', tone: 'welcome', text: 'Unverified', author: 'B', attribution_verified: false },
    { id: 'Q-W2', tone: 'welcome', text: 'Verified', author: 'C', attribution_verified: true },
  ];
  const picked = pickWelcomeQuote(mixed, null, () => 0);
  assert.strictEqual(picked.id, 'Q-W2');
  assert.strictEqual(picked.tone, 'welcome');

  const noWelcome = [{ id: 'Q-G', tone: 'gentle', text: 'Gentle', author: 'D' }];
  assert.strictEqual(pickWelcomeQuote(noWelcome), null);
});

// 52. Welcome quote selector: never crashes when quotes.json is empty
runCase('52. Welcome quote handles empty quotes list safely', () => {
  assert.strictEqual(pickWelcomeQuote([]), null);
  assert.strictEqual(pickWelcomeQuote(null), null);
});

// 53. Welcome quote selector: never picks the same quote twice in a row
runCase('53. Welcome quote avoids repeating lastQuoteId', () => {
  const two = [
    { id: 'W1', tone: 'welcome', text: 'One', author: 'A', attribution_verified: false },
    { id: 'W2', tone: 'welcome', text: 'Two', author: 'B', attribution_verified: false },
  ];
  const first = pickWelcomeQuote(two, null, () => 0);
  const second = pickWelcomeQuote(two, first.id, () => 0);
  assert.notStrictEqual(second.id, first.id);
});

// 54. Multi-slot meal parsing & food-group coverage for food chart accuracy
runCase('54. Parser separates breakfast, lunch, snack, dinner and tracks foodGroupsCovered', () => {
  const p = parseLogText(
    'Breakfast: poha and milk. Lunch: roti, dal, palak sabzi. Snack: banana and almonds. Dinner: samosa.'
  );
  assert.strictEqual(p.meals.lunch, 'healthy');
  assert.strictEqual(p.meals.snack, 'healthy');
  assert.strictEqual(p.meals.dinner, 'junk');
  assert(p.foodGroupsCovered.includes('cereals_millets'));
  assert(p.foodGroupsCovered.includes('pulses'));
  assert(p.foodGroupsCovered.includes('vegetables'));
  assert(p.foodGroupsCovered.includes('fruits'));
  assert(p.foodGroupsCovered.includes('milk_curd'));
});

// 55. Teen mode parser never records alcohol or cigarettes even in multi-meal text
runCase('55. Teen mode parser skips alcohol & cigarettes in multi-detail prompt', () => {
  const p = parseLogText('Breakfast: idli sambar, walked 30 min, 2 beers, 1 cigarette', {
    isTeen: true,
  });
  assert.strictEqual(p.standardDrinks, null);
  assert.strictEqual(p.cigarettes, null);
  assert.strictEqual(p.activityMinutes, 30);
});

console.log(`\n${passed}/55 persona tests passed.`);
