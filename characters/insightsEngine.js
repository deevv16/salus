// characters/insightsEngine.js
// Produces:
//   1. A short Home screen reflection (starting with something positive when possible)
//   2. Trend-style "Where this is heading" predictions (never diagnoses)
//   3. Exactly ONE small, practical suggestion at a time

import { analyzeBadHabitTrends } from './quitBenefits';

const POSITIVE_LABELS = {
  sleep: 'your sleep has been steady',
  hydration: 'your hydration is looking good',
  nutrition: 'your meals have been balanced',
  fitness: 'your movement is helping your body',
  mood: 'your mood has been steady',
};

const FACTOR_LABELS = {
  sleep: 'sleep has been low lately',
  hydration: 'water intake has been a bit light',
  nutrition: 'meals have been a little uneven',
  fitness: 'movement has been quiet recently',
  mood: 'stress or mood has been heavy',
};

const SINGLE_TIPS = {
  sleep: 'Try dimming screens 20 minutes earlier tonight to give your sleep a gentle head start.',
  hydration: 'Keep a glass or bottle of water within reach today and take a few sips between tasks.',
  nutrition: 'Add one simple whole food—like a piece of fruit, greens, or a home-cooked side—to your next meal.',
  fitness: 'Take a calm 10-minute walk outside or stretch your shoulders for a few minutes today.',
  mood: 'Step away for 5 quiet minutes of fresh air or slow breathing today—no pressure to fix everything at once.',
  steady: 'A short daily walk and a glass of water right after waking up are easy ways to keep this steady rhythm.',
};

/**
 * Build home reflection, trend predictions, and one practical tip
 * from the evaluated character state and recent logs.
 */
export function buildInsights(characterState, recentLogs = [], loggedDaysCount = 0) {
  const badHabitTrends = analyzeBadHabitTrends(recentLogs);

  if (loggedDaysCount === 0) {
    return {
      homeLine: 'No logs yet — check in whenever you feel like it.',
      predictions: [
        'Once you log a few days, Mirror will show gentle trends based on your recent patterns.',
      ],
      singleTip: SINGLE_TIPS.steady,
      badHabitTrends,
    };
  }

  const coreKeys = ['sleep', 'hydration', 'nutrition', 'fitness', 'mood'];
  const sorted = coreKeys
    .map((key) => ({ key, value: characterState[key] ?? 50 }))
    .sort((a, b) => a.value - b.value);

  const lowest = sorted[0];
  const highest = sorted[sorted.length - 1];

  // 1. Home line: start with something positive when possible
  let homeLine = 'Things look calm and steady over your recent days.';
  if (highest.value >= 62 && lowest.value < 45 && highest.key !== lowest.key) {
    homeLine = `${capitalize(POSITIVE_LABELS[highest.key])}, while ${FACTOR_LABELS[lowest.key]}.`;
  } else if (lowest.value < 45) {
    homeLine = `Your ${FACTOR_LABELS[lowest.key]}.`;
  } else if (highest.value >= 62) {
    homeLine = `${capitalize(POSITIVE_LABELS[highest.key])}!`;
  }

  // 2. Trend-style predictions ("If this pattern continues...")
  const predictions = [];
  if (characterState.sleep < 45) {
    predictions.push(
      'If this sleep pattern continues, your energy and focus may stay low and tired cues may stick around.'
    );
  } else if (characterState.sleep >= 72) {
    predictions.push(
      'If this sleep pattern continues, your daytime energy and recovery are likely to stay steady.'
    );
  }

  if (characterState.fitness >= 70) {
    predictions.push(
      'If this movement pattern continues, your stamina and posture will likely keep building.'
    );
  } else if (characterState.fitness < 42) {
    predictions.push(
      'If movement stays quiet, your overall fitness and energy may feel a bit sluggish.'
    );
  }

  if (characterState.hydration < 42) {
    predictions.push(
      'If water intake stays low, you may notice drier energy and slower recovery.'
    );
  }

  if (badHabitTrends.reducedSmoking) {
    predictions.push(
      'You logged fewer cigarettes this week than last week—if you keep this pace, breathing and energy often feel easier over time.'
    );
  }
  if (badHabitTrends.reducedAlcohol) {
    predictions.push(
      'You logged fewer alcoholic drinks this week than last week—continuing this pace supports steadier sleep and liver recovery.'
    );
  }

  if (predictions.length === 0) {
    predictions.push(
      'If your current pattern continues, your energy, fitness, and mood are on track to stay balanced.'
    );
  }

  // 3. Exactly ONE small, practical suggestion
  const singleTip = lowest.value < 55 ? SINGLE_TIPS[lowest.key] : SINGLE_TIPS.steady;

  return {
    homeLine,
    predictions,
    singleTip,
    badHabitTrends,
  };
}

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
