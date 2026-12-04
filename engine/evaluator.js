// engine/evaluator.js
// Pure evaluation function:
//   evaluate(profile, entries, today) -> { characterState, insightLine, oneTip, safetyNotes, rulesFired }
// Zero network calls. Every health message comes from data/messages.json and carries a ruleId.

const rulesData = require('../data/rules.json');
const designData = require('../data/design.json');
const messagesData = require('../data/messages.json');

const RULES_BY_ID = Object.fromEntries(rulesData.map((r) => [r.id, r]));

function getMessageById(id) {
  const all = [
    messagesData.neutral,
    ...(messagesData.insights || []),
    ...(messagesData.tips || []),
    ...(messagesData.safety || []),
  ];
  return all.find((m) => m.id === id) || messagesData.neutral;
}

function clamp(v, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Math.round(v)));
}

function getAgeGroup(age) {
  if (age === null || age === undefined) return 'adult';
  if (age < 13) return 'under13';
  if (age <= 17) return 'teen';
  if (age <= 60) return 'adult';
  if (age <= 64) return 'adult_61_64';
  return 'older_65';
}

function getActivityBand(moderateEqMinutes) {
  const bands = designData.activityBands || [];
  return (
    bands.find(
      (b) => moderateEqMinutes >= b.minModerateEq && moderateEqMinutes <= b.maxModerateEq
    ) || bands[0]
  );
}

/**
 * Evaluate the last 7 days of entries against rules.json & design.json.
 * @param {object} profile - User profile ({ age, safeModeConditions, ... })
 * @param {Array} entries - Array of up to 7 day entries, index 0 = today (null if unlogged)
 * @param {string} today - YYYY-MM-DD
 */
function evaluate(profile = {}, entries = [], today = '') {
  const ageGroup = getAgeGroup(profile.age);
  const isTeen = ageGroup === 'teen';
  const safeConditions = (profile.safeModeConditions || []).filter(
    (c) => c && c !== 'none' && c !== 'prefer_not'
  );
  const isSafeMode = safeConditions.length > 0;

  const rulesFiredMap = new Map();
  const addRule = (ruleId) => {
    const r = RULES_BY_ID[ruleId];
    if (r) {
      rulesFiredMap.set(ruleId, { ruleId: r.id, sourceUrl: r.sourceUrl });
    }
  };

  const weights = designData.dayWeights7 || [1.8, 1.5, 1.3, 1.1, 0.9, 0.8, 0.7];
  const neutral = designData.neutralBaseline || 55;

  let loggedCount = 0;
  let totalWeight = 0;
  let sleepSum = 0;
  let nutritionSum = 0;
  let moodSum = 0;
  let weeklyModerateEq = 0;
  let strengthDays = 0;
  let heavyDrinkDays = 0;
  let smokingDays = 0;

  for (let i = 0; i < 7; i += 1) {
    const w = weights[i] ?? 0.7;
    const e = entries[i] || null;
    totalWeight += w;

    if (!e) {
      sleepSum += neutral * w;
      nutritionSum += neutral * w;
      moodSum += neutral * w;
      continue;
    }

    loggedCount += 1;

    // 1. Sleep evaluation (SLP-01..SLP-05)
    const hrs = Number(e.sleepHours ?? 7);
    let sleepScore = 65;
    if (isTeen) {
      addRule('SLP-04');
      sleepScore = hrs >= 8 && hrs <= 10 ? 88 : hrs < 7 ? 30 : 68;
    } else if (ageGroup === 'older_65') {
      addRule('SLP-03');
      sleepScore = hrs >= 7 && hrs <= 8 ? 86 : hrs < 6 ? 30 : 68;
    } else if (ageGroup === 'adult_61_64') {
      addRule('SLP-02');
      sleepScore = hrs >= 7 && hrs <= 9 ? 86 : hrs < 6 ? 30 : 68;
    } else {
      addRule('SLP-01');
      sleepScore = hrs >= 7 ? 86 : hrs < 6 ? 28 : 55;
    }
    if (hrs > 9) {
      addRule('SLP-05'); // Over 9h stays neutral
      sleepScore = Math.max(sleepScore, 70);
    }
    sleepSum += sleepScore * w;

    // 2. Activity (ACT-01..06): 1 vigorous min = 2 moderate min
    const mins = Number(e.activityMinutes || 0);
    if (e.activityLevel === 'intense') {
      addRule('ACT-02');
      weeklyModerateEq += mins * 2;
    } else if (e.activityLevel === 'moderate') {
      weeklyModerateEq += mins;
    } else if (e.activityLevel === 'light') {
      weeklyModerateEq += mins > 0 ? mins : 10;
    }
    if (e.strengthTraining) strengthDays += 1;

    // 3. Nutrition (NUT-01, no calories)
    const meals = e.meals || {};
    let nutScore = 50;
    ['breakfast', 'lunch', 'dinner'].forEach((k) => {
      if (meals[k] === 'healthy') nutScore += 14;
      else if (meals[k] === 'average') nutScore += 5;
      else if (meals[k] === 'junk') nutScore -= 10;
    });
    nutritionSum += clamp(nutScore) * w;

    // 4. Mood
    const moodMap = { low: 28, calm: 68, okay: 60, good: 80, great: 92 };
    moodSum += (moodMap[e.mood] ?? 60) * w;

    // 5. Alcohol & tobacco (adults only)
    if (!isTeen) {
      if (Number(e.standardDrinks || 0) >= 4) heavyDrinkDays += 1;
      if (Number(e.cigarettes || 0) > 0) smokingDays += 1;
    }
  }

  // Missing days -> neutral, no message invented
  if (loggedCount === 0) {
    addRule('HYD-01');
    const neutralMsg = getMessageById('MSG-NEUTRAL');
    return {
      characterState: {
        energy: neutral,
        sleep: neutral,
        nutrition: neutral,
        activity: neutral,
        mood: neutral,
      },
      insightLine: neutralMsg.text,
      oneTip: getMessageById('TIP-ACT-06').text,
      safetyNotes: isSafeMode ? [getMessageById('SAF-MODE-DOCTOR').text] : [],
      rulesFired: Array.from(rulesFiredMap.values()),
    };
  }

  const sleepAvg = clamp(sleepSum / totalWeight);
  const nutritionAvg = clamp(nutritionSum / totalWeight);
  const moodAvg = clamp(moodSum / totalWeight);

  addRule('ACT-06');
  const band = getActivityBand(weeklyModerateEq);
  const activityAvg = band.score;

  if (isTeen) {
    addRule('ACT-05');
    addRule('TEEN-01');
  } else if (ageGroup === 'older_65') {
    addRule('ACT-04');
  } else {
    addRule('ACT-01');
    if (strengthDays >= 2) addRule('ACT-03');
  }

  const energyAvg = clamp(sleepAvg * 0.4 + activityAvg * 0.3 + nutritionAvg * 0.3);

  // Pick ONE insightLine from data/messages.json (positive first when possible)
  let insightMsg = null;
  if (band.id === 'on_target') {
    insightMsg = getMessageById('MSG-ACT-ON');
  } else if (isTeen && sleepAvg >= 78) {
    insightMsg = getMessageById('MSG-SLP-TEEN-OK');
  } else if (!isTeen && sleepAvg >= 78) {
    insightMsg = getMessageById('MSG-SLP-OK');
  } else if (band.id === 'building') {
    insightMsg = getMessageById('MSG-ACT-BUILD');
  } else if (isTeen && sleepAvg < 50) {
    insightMsg = getMessageById('MSG-SLP-TEEN-LOW');
  } else if (!isTeen && sleepAvg < 50) {
    insightMsg = getMessageById('MSG-SLP-LOW');
  } else if (band.id === 'warming_up') {
    insightMsg = getMessageById('MSG-ACT-WARM');
  } else {
    insightMsg = getMessageById('MSG-NUT-BAL');
  }
  addRule(insightMsg.ruleId);

  // Pick ONE small tip (respecting Safe Mode & Teen Mode)
  let tipMsg = null;
  if (isSafeMode) {
    addRule('SAFE-01');
    tipMsg = getMessageById('TIP-SAFE-01');
  } else if (isTeen) {
    tipMsg = sleepAvg < 55 ? getMessageById('TIP-SLP-TEEN') : getMessageById('TIP-TEEN-01');
  } else if (sleepAvg < 55) {
    tipMsg = getMessageById('TIP-SLP-01');
  } else if (band.id === 'resting' || band.id === 'warming_up') {
    tipMsg = getMessageById('TIP-ACT-06');
  } else if (nutritionAvg < 58) {
    tipMsg = getMessageById('TIP-NUT-01');
  } else {
    tipMsg = getMessageById('TIP-ACT-03');
  }
  addRule(tipMsg.ruleId);

  // Safety notes
  const safetyNotes = [];
  if (isSafeMode) {
    addRule('SAFE-01');
    safetyNotes.push(getMessageById('SAF-MODE-DOCTOR').text);
  }
  if (!isTeen && heavyDrinkDays >= 2) {
    addRule('ALC-03');
    safetyNotes.push(getMessageById('SAF-ALC-DOCTOR').text);
  }
  if (!isTeen && smokingDays > 0) {
    addRule('TOB-01');
    safetyNotes.push(getMessageById('SAF-TOB-REDUCE').text);
  }

  return {
    characterState: {
      energy: energyAvg,
      sleep: sleepAvg,
      nutrition: nutritionAvg,
      activity: activityAvg,
      mood: moodAvg,
    },
    insightLine: insightMsg.text,
    oneTip: tipMsg.text,
    safetyNotes,
    rulesFired: Array.from(rulesFiredMap.values()),
  };
}

module.exports = { evaluate, getAgeGroup, getActivityBand };
