// characters/healthRules.js
// Plain, readable, easy-to-edit wellness rules converting the last 14 days of logs
// into the full character state:
//   { energy, fitness, nutrition, hydration, sleep, mood, lungs, liver } (0-100).
//
// NOTE: General wellness guidance only — never medical advice.

// Recent days are weighted more than older days (index 0 = today, index 13 = 13 days ago).
export const DAY_WEIGHTS_14 = [
  1.8, 1.6, 1.4, 1.2, 1.1, 1.0, 0.9,
  0.8, 0.75, 0.7, 0.65, 0.6, 0.55, 0.5,
];

const NEUTRAL = 50;

// Tune any number below to adjust how habits affect the character.
export const HEALTH_RULES = {
  sleep: {
    // General wellness: most adults do well on 7 to 9 hours of sleep per night.
    optimalMin: 7,
    optimalMax: 9,
    lowThreshold: 6,
    optimalScore: 86,
    slightlyLowScore: 56,
    lowScore: 22,
    oversleepScore: 68,
  },
  water: {
    // General wellness: steady hydration (around 6-8+ glasses) supports focus and skin.
    goodMin: 6,
    lowThreshold: 3,
    goodScore: 85,
    midScore: 58,
    lowScore: 24,
  },
  meals: {
    // General wellness: balanced meals keep blood sugar, energy, and mood steady.
    points: {
      healthy: 28,
      average: 16,
      junk: 4,
      skipped: 2,
    },
  },
  activity: {
    // General wellness: regular movement supports heart fitness, strength, and mood.
    baseScore: {
      none: 28,
      light: 62,
      moderate: 80,
      intense: 90,
    },
    bonusMinutesThreshold: 20,
    bonusMinutesPoints: 8,
    // General wellness: 7,000+ steps adds a gentle boost to daily fitness.
    goodStepsThreshold: 7000,
    goodStepsBonus: 8,
  },
  moodPick: {
    low: 25,
    calm: 65,
    okay: 58,
    good: 78,
    great: 92,
  },
  badHabits: {
    // General wellness: smoking strains lung capacity; reducing brings gradual recovery.
    cigarettePenaltyPerUnit: 4.5, // e.g., 10/day -> -45 on lungs (gradually recovers as you cut down)
    // General wellness: alcohol strains liver recovery and sleep quality.
    drinkPenaltyPerUnit: 8,       // e.g., 5/day -> -40 on liver
    // General wellness: frequent ultra-processed snacks lower nutrition and energy.
    junkItemPenalty: 6,
  },
};

function clamp(value, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Math.round(value)));
}

/**
 * Score a single day's log entry. Unlogged days return neutral baselines.
 */
function scoreSingleDay(entry) {
  if (!entry) {
    return {
      logged: false,
      sleep: NEUTRAL,
      hydration: NEUTRAL,
      nutrition: NEUTRAL,
      fitness: NEUTRAL,
      mood: NEUTRAL,
      energy: NEUTRAL,
      lungs: 100,
      liver: 100,
    };
  }

  // 1. Sleep
  const sleepHrs = Number(entry.sleepHours ?? 7);
  let sleep = HEALTH_RULES.sleep.slightlyLowScore;
  if (sleepHrs >= HEALTH_RULES.sleep.optimalMin && sleepHrs <= HEALTH_RULES.sleep.optimalMax) {
    sleep = HEALTH_RULES.sleep.optimalScore;
  } else if (sleepHrs < HEALTH_RULES.sleep.lowThreshold) {
    sleep = HEALTH_RULES.sleep.lowScore;
  } else if (sleepHrs > HEALTH_RULES.sleep.optimalMax) {
    sleep = HEALTH_RULES.sleep.oversleepScore;
  }

  // 2. Hydration
  const water = Number(entry.waterGlasses ?? 6);
  let hydration = HEALTH_RULES.water.midScore;
  if (water >= HEALTH_RULES.water.goodMin) {
    hydration = HEALTH_RULES.water.goodScore;
  } else if (water < HEALTH_RULES.water.lowThreshold) {
    hydration = HEALTH_RULES.water.lowScore;
  }

  // 3. Nutrition (3 meals + optional extra junk food items)
  const meals = entry.meals || {};
  let nutrition = 12; // baseline
  ['breakfast', 'lunch', 'dinner'].forEach((k) => {
    const choice = meals[k] || 'average';
    nutrition += HEALTH_RULES.meals.points[choice] ?? HEALTH_RULES.meals.points.average;
  });
  const junkItems = Number(entry.junkFoodCount || 0);
  nutrition -= junkItems * HEALTH_RULES.badHabits.junkItemPenalty;
  nutrition = clamp(nutrition);

  // 4. Fitness (activity level + optional minutes + optional steps)
  const act = entry.activityLevel || 'none';
  let fitness = HEALTH_RULES.activity.baseScore[act] ?? HEALTH_RULES.activity.baseScore.none;
  if (act !== 'none' && Number(entry.activityMinutes || 0) >= HEALTH_RULES.activity.bonusMinutesThreshold) {
    fitness += HEALTH_RULES.activity.bonusMinutesPoints;
  }
  if (Number(entry.steps || 0) >= HEALTH_RULES.activity.goodStepsThreshold) {
    fitness += HEALTH_RULES.activity.goodStepsBonus;
  }
  fitness = clamp(fitness);

  // 5. Mood (blends user's mood pick with sleep & movement)
  const moodBase = HEALTH_RULES.moodPick[entry.mood] ?? 58;
  const mood = clamp(moodBase * 0.65 + sleep * 0.2 + fitness * 0.15);

  // 6. Energy (driven by sleep, hydration, nutrition, and movement)
  const energy = clamp(sleep * 0.38 + hydration * 0.22 + nutrition * 0.22 + fitness * 0.18);

  // 7. Lungs & Liver (gradually recover over 14 days when smoking/drinking drop)
  const cigarettes = Number(entry.cigarettes || 0);
  const drinks = Number(entry.alcoholicDrinks || 0);
  const lungs = clamp(100 - cigarettes * HEALTH_RULES.badHabits.cigarettePenaltyPerUnit);
  const liver = clamp(100 - drinks * HEALTH_RULES.badHabits.drinkPenaltyPerUnit);

  return {
    logged: true,
    sleep,
    hydration,
    nutrition,
    fitness,
    mood,
    energy,
    lungs,
    liver,
  };
}

/**
 * Evaluate the last 14 days of logs (index 0 = today) into:
 *   { state: { energy, fitness, nutrition, hydration, sleep, mood, lungs, liver }, loggedDaysCount }
 */
export function evaluateHealthFromLogs(recentLogs = []) {
  let totalWeight = 0;
  const sums = {
    energy: 0,
    fitness: 0,
    nutrition: 0,
    hydration: 0,
    sleep: 0,
    mood: 0,
    lungs: 0,
    liver: 0,
  };
  let loggedDaysCount = 0;

  for (let i = 0; i < 14; i += 1) {
    const weight = DAY_WEIGHTS_14[i] ?? 0.5;
    const entry = recentLogs[i]?.entry || null;
    const scored = scoreSingleDay(entry);
    if (scored.logged) loggedDaysCount += 1;

    Object.keys(sums).forEach((key) => {
      sums[key] += scored[key] * weight;
    });
    totalWeight += weight;
  }

  const state = {};
  Object.keys(sums).forEach((key) => {
    state[key] = clamp(sums[key] / totalWeight);
  });

  return {
    state,
    loggedDaysCount,
  };
}
