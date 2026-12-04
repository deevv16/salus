// engine/goalPlanner.js
// Pure goal planning functions:
//   - Size initial step from user_schedule (job type, hours, free time) & data/design.json
//   - Respect Safe Mode, Teen Mode, pregnancy/heart/BP flags, and heavy alcohol safety
//   - Advance ladder only after completed/half-done days (never time passing)
//   - Never drop automatically on missed days; offer "Want a lighter step for now?" after 3 misses

const goalsData = require('../data/goals.json');
const designData = require('../data/design.json');
const messagesData = require('../data/messages.json');
const { checkRedFlags } = require('./redFlagCheck');

function getMsgText(id) {
  const all = [
    ...(messagesData.goalSteps || []),
    ...(messagesData.goalReactions || []),
    ...(messagesData.safety || []),
  ];
  return all.find((m) => m.id === id)?.text || '';
}

function getGoalTemplate(areaOrId) {
  return goalsData.find((g) => g.area === areaOrId || g.id === areaOrId) || goalsData[0];
}

function isSafeModeActive(profile = {}) {
  return (profile.safeModeConditions || []).some(
    (c) => c && c !== 'none' && c !== 'prefer_not'
  );
}

function hasDoctorFirstCondition(profile = {}) {
  const conds = profile.safeModeConditions || [];
  return (
    conds.includes('pregnancy') ||
    conds.includes('heart') ||
    conds.includes('blood_pressure') ||
    isSafeModeActive(profile)
  );
}

/**
 * Pick the initial step index on the ladder based on schedule & profile.
 */
function pickInitialStepIndex(template, schedule = {}, profile = {}) {
  const sizing = designData.goalSizing || {};
  const isTeen = Boolean(profile.teenMode || (profile.age >= 13 && profile.age <= 17));
  const isSafe = isSafeModeActive(profile);

  // Night shift, long work hours, or Safe Mode always start at the tiniest step (0)
  const isNightShift = schedule.jobType === 'night_shift';
  const highHours = Number(schedule.workHours || 8) >= (sizing.highWorkHours || 9);
  if (isNightShift || highHours || isSafe) {
    return 0;
  }

  let idx = sizing.freeTimeOffsets?.[schedule.freeTime] ?? 0;
  if (isTeen) {
    idx = Math.min(idx, 1);
  }

  // Clamp to safe steps if needed
  const maxIdx = template.steps.length - 1;
  idx = Math.max(0, Math.min(idx, maxIdx));
  while (idx > 0 && isSafe && !template.steps[idx].safeModeAllowed) {
    idx -= 1;
  }
  return idx;
}

/**
 * Check whether creating a goal is allowed (Teen Mode, heavy alcohol / shaky safety).
 */
function canCreateGoal(area, profile = {}, recentEntries = [], rawText = '') {
  const flag = checkRedFlags(rawText);
  if (flag.triggered) {
    return { allowed: false, redFlag: flag, doctorNote: null };
  }

  const isTeen = Boolean(profile.teenMode || (profile.age >= 13 && profile.age <= 17));
  if (isTeen && area === 'habit') {
    return {
      allowed: false,
      redFlag: null,
      doctorNote: 'Habit-cutting goals are for adults only. Try Sleep, Move, Meals, or Feel calmer.',
    };
  }

  // Heavy daily alcohol or "shaky" check before creating a cutting-down goal
  if (area === 'habit') {
    const heavyDays = (recentEntries || []).filter(
      (e) => Number(e?.standardDrinks || 0) >= 4
    ).length;
    const textLower = String(rawText || '').toLowerCase();
    if (heavyDays >= 2 || textLower.includes('shaky') || textLower.includes('sweaty')) {
      return {
        allowed: false,
        redFlag: null,
        doctorNote: getMsgText('REACT-ALC-DOCTOR'),
      };
    }
  }

  return { allowed: true, redFlag: null, doctorNote: null };
}

/**
 * Compute today's single step for a goal, why it fits, and whether to offer a lighter step.
 */
function getTodaysStep(goal, schedule = {}, profile = {}, goalLogs = []) {
  const template = getGoalTemplate(goal.area || goal.templateId);
  const isSafe = isSafeModeActive(profile);
  const doctorFirst = hasDoctorFirstCondition(profile);

  let stepIdx = Math.max(0, Math.min(goal.stepIndex || 0, template.steps.length - 1));
  while (stepIdx > 0 && (isSafe || doctorFirst) && !template.steps[stepIdx].safeModeAllowed) {
    stepIdx -= 1;
  }

  const step = template.steps[stepIdx];
  let stepText = getMsgText(step.messageId);
  if (doctorFirst && goal.area !== 'calm') {
    stepText = `${stepText} (Light pace, as your doctor has approved.)`;
  }

  // Friendly reason why this step fits
  let reasonText = 'Chosen to match your current pace';
  if (schedule.jobType === 'night_shift' || schedule.freeTime === 'under_30') {
    reasonText = 'Chosen for a busy schedule';
  } else if (schedule.freeTime === 'h1_2' || schedule.freeTime === 'over_2') {
    reasonText = 'Sized for your available free time';
  } else if (doctorFirst) {
    reasonText = 'Kept light and gentle for Safe Mode';
  }

  // Check consecutive missed days (never auto-drops; offers lighter step instead)
  const missedThreshold = designData.goalSizing?.missedDaysForLighterOffer || 3;
  const sortedLogs = [...(goalLogs || [])].sort((a, b) =>
    String(b.date_key).localeCompare(String(a.date_key))
  );
  let consecutiveMissed = 0;
  for (const log of sortedLogs) {
    if (log.outcome === 'missed') consecutiveMissed += 1;
    else break;
  }

  const offerLighterStep = consecutiveMissed >= missedThreshold && stepIdx > 0;

  return {
    step,
    stepText,
    reasonText,
    offerLighterStep,
    lighterOfferText: offerLighterStep ? getMsgText('REACT-LIGHTER') : null,
    doctorNote: doctorFirst ? getMsgText('REACT-SAFE-APPROVED') : null,
  };
}

/**
 * Decide if the user should advance up the ladder after logging an outcome.
 * Advances only after enough completed/half days, never because of time passing.
 */
function computeNextStepIndex(goal, outcome, goalLogs = [], profile = {}) {
  const template = getGoalTemplate(goal.area || goal.templateId);
  const currentIdx = goal.stepIndex || 0;
  if (outcome === 'missed') {
    return currentIdx; // Missed days never move the user down automatically
  }

  const needed = designData.goalSizing?.completionsToAdvance || 3;
  const doneCount = (goalLogs || []).filter(
    (l) => l.outcome === 'completed' || l.outcome === 'half'
  ).length;

  const isSafe = isSafeModeActive(profile);
  if (doneCount >= needed && currentIdx < template.steps.length - 1) {
    const nextIdx = currentIdx + 1;
    if (isSafe && !template.steps[nextIdx].safeModeAllowed) {
      return currentIdx;
    }
    return nextIdx;
  }
  return currentIdx;
}

module.exports = {
  getGoalTemplate,
  pickInitialStepIndex,
  canCreateGoal,
  getTodaysStep,
  computeNextStepIndex,
  getMsgText,
};
