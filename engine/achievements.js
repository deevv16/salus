// engine/achievements.js
// Pure, idempotent achievement evaluator.
// Gain-only: once earned, never removed. Reads guideline numbers from data/rules.json.

const achievementsCatalog = require('../data/achievements.json');
const rulesData = require('../data/rules.json');

const RULES_BY_ID = Object.fromEntries(rulesData.map((r) => [r.id, r]));

function isSafeModeActive(profile = {}) {
  return (profile.safeModeConditions || []).some(
    (c) => c && c !== 'none' && c !== 'prefer_not'
  );
}

function isSleepInAgeRange(sleepHours, age) {
  const hrs = Number(sleepHours || 0);
  if (hrs <= 0) return false;
  if (age >= 13 && age <= 17) {
    const r = RULES_BY_ID['SLP-04']?.reference || { minHours: 8, maxHours: 10 };
    return hrs >= r.minHours && hrs <= r.maxHours;
  }
  if (age >= 65) {
    const r = RULES_BY_ID['SLP-03']?.reference || { minHours: 7, maxHours: 8 };
    return hrs >= r.minHours && hrs <= r.maxHours;
  }
  if (age >= 61 && age <= 64) {
    const r = RULES_BY_ID['SLP-02']?.reference || { minHours: 7, maxHours: 9 };
    return hrs >= r.minHours && hrs <= r.maxHours;
  }
  const r = RULES_BY_ID['SLP-01']?.reference || { minHours: 7 };
  return hrs >= r.minHours;
}

function countGapReturn(sortedDateKeys, minGapDays) {
  for (let i = 1; i < sortedDateKeys.length; i += 1) {
    const prev = new Date(`${sortedDateKeys[i - 1]}T12:00:00`).getTime();
    const curr = new Date(`${sortedDateKeys[i]}T12:00:00`).getTime();
    const diffDays = Math.round((curr - prev) / (1000 * 60 * 60 * 24));
    if (diffDays >= minGapDays) return true;
  }
  return false;
}

function getIsoWeekKey(dateKey) {
  const d = new Date(`${dateKey}T12:00:00`);
  const jan1 = new Date(d.getFullYear(), 0, 1);
  const days = Math.floor((d - jan1) / (1000 * 60 * 60 * 24));
  const wk = Math.ceil((days + jan1.getDay() + 1) / 7);
  return `${d.getFullYear()}-W${String(wk).padStart(2, '0')}`;
}

function countWeeklyActivityRef(entriesByDate, age) {
  const isTeen = age >= 13 && age <= 17;
  const targetModMin = isTeen
    ? (RULES_BY_ID['ACT-05']?.reference?.dailyMvpaMinutes || 60) * 7
    : RULES_BY_ID['ACT-01']?.reference?.weeklyModerateMin || 150;
  const targetStrengthDays = isTeen
    ? RULES_BY_ID['ACT-05']?.reference?.strengthDaysPerWeek || 3
    : age >= 65
    ? RULES_BY_ID['ACT-04']?.reference?.balanceStrengthDays || 3
    : RULES_BY_ID['ACT-03']?.reference?.strengthDaysPerWeek || 2;
  const vigMult = RULES_BY_ID['ACT-02']?.reference?.vigorousMultiplier || 2;

  const byWeek = {};
  for (const [dk, entry] of Object.entries(entriesByDate || {})) {
    if (!entry) continue;
    const wk = getIsoWeekKey(dk);
    if (!byWeek[wk]) byWeek[wk] = { modEq: 0, strengthDays: 0 };
    const mins = Number(entry.activityMinutes || 0);
    if (entry.activityLevel === 'intense') byWeek[wk].modEq += mins * vigMult;
    else if (entry.activityLevel === 'moderate') byWeek[wk].modEq += mins;
    else if (entry.activityLevel === 'light') byWeek[wk].modEq += mins > 0 ? mins : 10;
    if (entry.strengthTraining) byWeek[wk].strengthDays += 1;
  }

  const weeks = Object.values(byWeek);
  return {
    metActivityRef: weeks.some((w) => w.modEq >= targetModMin),
    metStrengthRef: weeks.some((w) => w.strengthDays >= targetStrengthDays),
  };
}

function countReductionWeeks(entriesByDate) {
  const byWeek = {};
  for (const [dk, entry] of Object.entries(entriesByDate || {})) {
    if (!entry) continue;
    const wk = getIsoWeekKey(dk);
    if (!byWeek[wk]) byWeek[wk] = { cigs: 0, drinks: 0, days: 0 };
    byWeek[wk].cigs += Number(entry.cigarettes || 0);
    byWeek[wk].drinks += Number(entry.standardDrinks || 0);
    byWeek[wk].days += 1;
  }
  const sortedWeeks = Object.keys(byWeek).sort();
  let reductionCount = 0;
  for (let i = 1; i < sortedWeeks.length; i += 1) {
    const prev = byWeek[sortedWeeks[i - 1]];
    const curr = byWeek[sortedWeeks[i]];
    const cigsReduced = prev.cigs > 0 && curr.cigs < prev.cigs;
    const drinksReduced = prev.drinks > 0 && curr.drinks < prev.drinks;
    if (cigsReduced || drinksReduced) reductionCount += 1;
  }
  return reductionCount;
}

/**
 * Pure, idempotent evaluator.
 * Returns { newlyEarnedIds, newlyUnlockedItems, newlyEarnedCatalog }.
 */
function evaluateAchievements(
  profile = {},
  entriesByDate = {},
  goalLogs = [],
  events = {},
  alreadyEarned = {},
  goals = []
) {
  const age = Number(profile.age ?? 25);
  const isTeen = Boolean(profile.teenMode || (age >= 13 && age <= 17));
  const isSafe = isSafeModeActive(profile);

  const dateKeys = Object.keys(entriesByDate || {}).sort();
  const entriesList = dateKeys.map((k) => entriesByDate[k]).filter(Boolean);
  const totalLogs = entriesList.length;

  const sleepInRangeCount = entriesList.filter((e) =>
    isSleepInAgeRange(e.sleepHours, age)
  ).length;

  const activityTypes = new Set(
    entriesList
      .map((e) => e.activityLevel)
      .filter((lvl) => lvl && lvl !== 'none')
  );

  const healthyMealsCount = entriesList.reduce((acc, e) => {
    const m = e.meals || {};
    const c = ['breakfast', 'lunch', 'dinner'].filter((k) => m[k] === 'healthy').length;
    return acc + c;
  }, 0);

  const weeklyAct = countWeeklyActivityRef(entriesByDate, age);
  const reductionWeeks = isTeen ? 0 : countReductionWeeks(entriesByDate);

  const goalStepsDone = (goalLogs || []).filter(
    (l) => l.outcome === 'completed' || l.outcome === 'half'
  ).length;
  const goalHalfDone = (goalLogs || []).filter((l) => l.outcome === 'half').length;
  const calmGoalIds = new Set((goals || []).filter((g) => g.area === 'calm').map((g) => g.id));
  const calmStepDone = (goalLogs || []).some(
    (l) => (l.outcome === 'completed' || l.outcome === 'half') && calmGoalIds.has(l.goal_id)
  );

  const newlyEarnedCatalog = [];

  for (const ach of achievementsCatalog) {
    if (alreadyEarned[ach.id]) continue;
    if (isTeen && ach.audience === 'adult-only') continue;
    if (!isTeen && ach.audience === 'teen-only') continue;
    if (isSafe && !ach.safeModeOk) continue;

    const req = ach.requirement || {};
    let met = false;

    if (req.type === 'event') met = Boolean(events[req.event]);
    else if (req.type === 'total_logs') met = totalLogs >= req.count;
    else if (req.type === 'gap_return') met = countGapReturn(dateKeys, req.minGapDays || 7);
    else if (req.type === 'sleep_in_range') met = sleepInRangeCount >= req.count;
    else if (req.type === 'new_activity_type') met = activityTypes.size >= req.count;
    else if (req.type === 'weekly_activity_ref') met = weeklyAct.metActivityRef;
    else if (req.type === 'weekly_strength_ref') met = weeklyAct.metStrengthRef;
    else if (req.type === 'healthy_meals') met = healthyMealsCount >= req.count;
    else if (req.type === 'goal_steps_done') met = goalStepsDone >= req.count;
    else if (req.type === 'goal_half_done') met = goalHalfDone >= req.count;
    else if (req.type === 'habit_reduction_weeks') met = reductionWeeks >= req.count;
    else if (req.type === 'calm_step_done') met = calmStepDone;

    if (met) {
      newlyEarnedCatalog.push(ach);
    }
  }

  return {
    newlyEarnedIds: newlyEarnedCatalog.map((a) => a.id),
    newlyUnlockedItems: newlyEarnedCatalog.flatMap((a) => a.unlocks || []),
    newlyEarnedCatalog,
  };
}

module.exports = { evaluateAchievements, isSleepInAgeRange };
