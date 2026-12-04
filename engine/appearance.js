// engine/appearance.js
// Pure function mapping characterState + recentLogs + profile mode flags
// into appearance TAGS (not drawings):
//   { eyes, posture, glow, expression, fitLook, recoveryShimmer }
//
// Enforces Gentle Visuals for Teen Mode, Safe Mode, and disordered-eating history.
// Missing days hold the previous look cleanly with zero penalties.

const designData = require('../data/design.json');

const NEUTRAL_TAGS = {
  eyes: 'normal',
  posture: 'neutral',
  glow: 'none',
  expression: 'calm',
  fitLook: 'relaxed',
  recoveryShimmer: false,
};

function isGentleMode(profile = {}) {
  const isTeen = Boolean(profile.teenMode || (profile.age >= 13 && profile.age <= 17));
  const conds = profile.safeModeConditions || [];
  const hasSafeOrEd = conds.some((c) => c && c !== 'none' && c !== 'prefer_not');
  return { isTeen, gentleOnly: isTeen || hasSafeOrEd };
}

/**
 * Compute appearance tags from state, recentLogs (index 0 = today), and profile.
 */
function computeAppearanceTags(
  characterState = {},
  recentLogs = [],
  profile = {},
  previousTags = null
) {
  const t = designData.appearanceThresholds || {};
  const { isTeen, gentleOnly } = isGentleMode(profile);

  // Missing-day hold: if today has no log and we have a previous look, hold it
  const hasTodayLog = Boolean(recentLogs[0]);
  const anyRecentLog = recentLogs.some(Boolean);
  if (!hasTodayLog && previousTags) {
    return { ...previousTags };
  }
  if (!anyRecentLog) {
    return { ...NEUTRAL_TAGS };
  }

  const sleep = Number(characterState.sleep ?? 55);
  const activity = Number(characterState.activity ?? 55);
  const mood = Number(characterState.mood ?? 55);
  const energy = Number(characterState.energy ?? 55);

  // 1. Expression & Soft Glow (allowed in both Standard and Gentle modes)
  let expression = 'calm';
  if (mood >= (t.happyMoodMin ?? 72)) expression = 'happy';
  else if (mood < (t.wearyMoodMax ?? 42) || energy < 38) expression = 'weary';

  const glow =
    sleep >= (t.glowSleepMin ?? 72) &&
    activity >= (t.glowActivityMin ?? 65) &&
    mood >= (t.glowMoodMin ?? 68)
      ? 'soft'
      : 'none';

  // 2. Gentle Visuals (Teen Mode, Safe Mode, disordered-eating history)
  if (gentleOnly) {
    let eyes = 'normal';
    if (sleep < (t.tiredSleepMax ?? 52)) eyes = 'tired';
    else if (sleep >= (t.freshSleepMin ?? 78)) eyes = 'fresh';

    return {
      eyes,
      posture: 'neutral',
      glow,
      expression,
      fitLook: 'relaxed',
      recoveryShimmer: false, // Never shown to teens; kept gentle in Safe Mode
    };
  }

  // 3. Standard Adult Mode
  let eyes = 'normal';
  if (sleep < (t.darkCirclesSleepMax ?? 40)) eyes = 'dark-circles';
  else if (sleep < (t.tiredSleepMax ?? 52)) eyes = 'tired';
  else if (sleep >= (t.freshSleepMin ?? 78)) eyes = 'fresh';

  let posture = 'neutral';
  if (activity >= (t.uprightActivityMin ?? 72) || energy >= 74) posture = 'upright';
  else if (energy < (t.slouchedEnergyMax ?? 42)) posture = 'slouched';

  // fitLook: changes slowly after ~3+ weeks (12+ active days in 28d), drifts back after 14d idle
  const windowDays = t.fitLookWindowDays ?? 28;
  const neededActiveDays = t.fitLookActiveDaysNeeded ?? 12;
  const zeroFadeDays = t.fitLookFadeZeroDays ?? 14;

  const recent28 = recentLogs.slice(0, windowDays);
  const activeDays28 = recent28.filter(
    (e) => e && e.activityLevel && e.activityLevel !== 'none'
  ).length;
  const recent14 = recentLogs.slice(0, zeroFadeDays);
  const activeDays14 = recent14.filter(
    (e) => e && e.activityLevel && e.activityLevel !== 'none'
  ).length;

  let fitLook = previousTags?.fitLook || 'relaxed';
  if (activeDays28 >= neededActiveDays) {
    fitLook = 'active';
  } else if (activeDays14 === 0) {
    fitLook = 'relaxed';
  }

  // Recovery shimmer: subtle sparkle when adult is reducing cigarettes or alcohol
  let recoveryShimmer = false;
  if (!isTeen) {
    const thisWeek = recentLogs.slice(0, 7).filter(Boolean);
    const prevWeek = recentLogs.slice(7, 14).filter(Boolean);
    const sum = (arr, k) => arr.reduce((acc, e) => acc + Number(e?.[k] || 0), 0);
    const cigsDown =
      prevWeek.length > 0 &&
      thisWeek.length > 0 &&
      sum(thisWeek, 'cigarettes') < sum(prevWeek, 'cigarettes');
    const drinksDown =
      prevWeek.length > 0 &&
      thisWeek.length > 0 &&
      sum(thisWeek, 'standardDrinks') < sum(prevWeek, 'standardDrinks');
    recoveryShimmer = cigsDown || drinksDown;
  }

  return {
    eyes,
    posture,
    glow,
    expression,
    fitLook,
    recoveryShimmer,
  };
}

module.exports = { computeAppearanceTags, NEUTRAL_TAGS };
