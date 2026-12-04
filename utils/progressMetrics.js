// utils/progressMetrics.js
// Central place for Domi's two configurable weekly stats and Progress tab calculations
// (trends over Week / Month / 3 Months, area % changes, and weekly character snapshots).

import { formatDateKey } from '../storage/habitStorage';
import { evaluateHealthFromLogs } from '../characters/healthRules';

// Edit these two keys in one place to change which stats appear on the Domi home tab!
// Supported keys: 'avgSleep', 'activeMinutes', 'avgWater', 'avgSteps'
export const DOMI_STAT_CONFIG = [
  { key: 'avgSleep', label: 'Avg sleep', unit: 'h' },
  { key: 'activeMinutes', label: 'Active minutes', unit: 'm' },
];

const ACTIVITY_DEFAULT_MINUTES = {
  none: 0,
  light: 15,
  moderate: 30,
  intense: 45,
};

function getEntriesInRange(allLogs, daysBackStart, daysBackEnd) {
  const today = new Date();
  const list = [];
  for (let i = daysBackStart; i <= daysBackEnd; i += 1) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = formatDateKey(d);
    list.push({ dateKey: key, entry: allLogs[key] || null });
  }
  return list;
}

/**
 * Compute the 2 configurable stats for the last 7 days on Domi.
 */
export function getDomiWeeklyStats(allLogs = {}) {
  const recent7 = getEntriesInRange(allLogs, 0, 6);
  const logged = recent7.filter((d) => d.entry);

  const avgSleep =
    logged.length > 0
      ? (
          logged.reduce((sum, d) => sum + Number(d.entry.sleepHours ?? 0), 0) /
          logged.length
        ).toFixed(1)
      : '—';

  const activeMinutes =
    logged.length > 0
      ? Math.round(
          logged.reduce((sum, d) => {
            const explicit = d.entry.activityMinutes;
            if (explicit !== null && explicit !== undefined) {
              return sum + Number(explicit);
            }
            return sum + (ACTIVITY_DEFAULT_MINUTES[d.entry.activityLevel] || 0);
          }, 0)
        )
      : '—';

  const avgWater =
    logged.length > 0
      ? (
          logged.reduce((sum, d) => sum + Number(d.entry.waterGlasses ?? 0), 0) /
          logged.length
        ).toFixed(1)
      : '—';

  const stepsDays = logged.filter((d) => d.entry.steps);
  const avgSteps =
    stepsDays.length > 0
      ? Math.round(
          stepsDays.reduce((sum, d) => sum + Number(d.entry.steps), 0) /
            stepsDays.length
        )
      : '—';

  const values = { avgSleep, activeMinutes, avgWater, avgSteps };

  return DOMI_STAT_CONFIG.map((cfg) => ({
    ...cfg,
    displayValue:
      values[cfg.key] === '—' ? '—' : `${values[cfg.key]}${cfg.unit}`,
  }));
}

/**
 * Compute an overall 0-100 wellness score from a characterState object.
 */
export function getOverallScore(state) {
  const keys = ['sleep', 'hydration', 'nutrition', 'fitness', 'energy', 'mood'];
  const avg = keys.reduce((s, k) => s + Number(state[k] ?? 50), 0) / keys.length;
  return Math.round(avg);
}

/**
 * Build full Progress tab data for 'week' (7d), 'month' (30d), or 'quarter' (90d).
 */
export function buildProgressMetrics(allLogs = {}, period = 'week') {
  const periodDays = period === 'week' ? 7 : period === 'month' ? 30 : 90;
  const currentRange = getEntriesInRange(allLogs, 0, periodDays - 1);
  const prevRange = getEntriesInRange(allLogs, periodDays, periodDays * 2 - 1);

  const currentLoggedCount = currentRange.filter((d) => d.entry).length;
  const prevLoggedCount = prevRange.filter((d) => d.entry).length;

  // Build trend points (up to 7 evenly spaced buckets across the period)
  const bucketCount = 7;
  const bucketSize = Math.max(1, Math.floor(periodDays / bucketCount));
  const overallPoints = [];
  const areaBuckets = {
    sleep: [],
    hydration: [],
    nutrition: [],
    fitness: [],
    energy: [],
    mood: [],
    lungs: [],
    liver: [],
  };

  for (let b = bucketCount - 1; b >= 0; b -= 1) {
    const startIdx = b * bucketSize;
    const slice = currentRange.slice(startIdx, startIdx + bucketSize);
    const { state } = evaluateHealthFromLogs(slice);
    overallPoints.push(getOverallScore(state));
    Object.keys(areaBuckets).forEach((k) => {
      areaBuckets[k].push(state[k]);
    });
  }

  const currentEval = evaluateHealthFromLogs(currentRange.slice(0, 14)).state;
  const prevEval = evaluateHealthFromLogs(prevRange.slice(0, 14)).state;

  const hasSmokingOrDrinking = Object.values(allLogs).some(
    (e) => Number(e?.cigarettes || 0) > 0 || Number(e?.alcoholicDrinks || 0) > 0
  );

  const areaKeys = [
    { key: 'sleep', label: 'Sleep' },
    { key: 'hydration', label: 'Hydration' },
    { key: 'nutrition', label: 'Nutrition' },
    { key: 'fitness', label: 'Activity' },
    { key: 'energy', label: 'Energy' },
    { key: 'mood', label: 'Mood' },
  ];

  if (hasSmokingOrDrinking) {
    areaKeys.push({ key: 'lungs', label: 'Lungs' });
    areaKeys.push({ key: 'liver', label: 'Liver' });
  }

  const areas = areaKeys.map(({ key, label }) => {
    const curr = currentEval[key];
    const prev = prevLoggedCount > 0 ? prevEval[key] : curr;
    const diff = curr - prev;
    const pct = prev > 0 ? Math.round((diff / prev) * 100) : 0;

    let statusText = 'Steady 0%';
    let direction = 'steady';
    if (pct >= 3) {
      statusText = `Improved +${pct}%`;
      direction = 'up';
    } else if (pct <= -3) {
      statusText = `Dipped ${pct}%`;
      direction = 'down';
    }

    return {
      key,
      label,
      value: curr,
      pct,
      direction,
      statusText,
      miniPoints: areaBuckets[key],
    };
  });

  // Biggest improvement and biggest dip
  const sortedByPct = [...areas].sort((a, b) => b.pct - a.pct);
  const biggestImprovement = sortedByPct[0]?.pct > 0 ? sortedByPct[0] : null;
  const biggestDip =
    sortedByPct[sortedByPct.length - 1]?.pct < 0
      ? sortedByPct[sortedByPct.length - 1]
      : null;

  // Weekly character snapshots (up to 4 weeks back)
  const weeklySnapshots = [];
  for (let w = 3; w >= 0; w -= 1) {
    const weekSlice = getEntriesInRange(allLogs, w * 7, w * 7 + 6);
    const { state } = evaluateHealthFromLogs(weekSlice);
    weeklySnapshots.push({
      label: w === 0 ? 'Now' : `${w}w ago`,
      state,
      hasData: weekSlice.some((d) => d.entry),
    });
  }

  return {
    hasEnoughData: currentLoggedCount > 0,
    currentLoggedCount,
    overallPoints,
    currentOverall: overallPoints[overallPoints.length - 1] ?? 50,
    areas,
    biggestImprovement,
    biggestDip,
    weeklySnapshots,
  };
}
