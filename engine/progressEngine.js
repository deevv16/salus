// engine/progressEngine.js
// Pure functions for the Progress tab:
//   - BODY and MIND bars (0-100, smoothed over 7-14 days using data/design.json)
//   - "What changed" summaries (today & this week, positive wording first)
//   - Week / Month trend chart series (skipping unlogged days—never drawing zeros)
//   - "Where this is heading" (only after 7+ logged days)
//   - "A little better" tips (filtered for Safe Mode & Teen Mode, all from messages.json)

const designData = require('../data/design.json');
const messagesData = require('../data/messages.json');

function getMsg(id) {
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

function formatDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function scoreDayComponents(entry, isTeen = false) {
  if (!entry) return null;

  // Sleep (0-100)
  const hrs = Number(entry.sleepHours ?? 7);
  let sleep = 65;
  if (isTeen) {
    sleep = hrs >= 8 && hrs <= 10 ? 90 : hrs < 7 ? 32 : 70;
  } else {
    sleep = hrs >= 7 ? 88 : hrs < 6 ? 30 : 58;
  }
  if (hrs > 9) sleep = Math.max(sleep, 72);

  // Activity (0-100)
  const mins = Number(entry.activityMinutes || 0);
  let activity = 34;
  if (entry.activityLevel === 'intense') activity = 90;
  else if (entry.activityLevel === 'moderate') activity = mins >= 25 ? 84 : 74;
  else if (entry.activityLevel === 'light') activity = mins >= 15 ? 66 : 56;

  // Steps (0-100)
  const stepsVal = Number(entry.steps || 0);
  const steps = stepsVal >= 7000 ? 88 : stepsVal >= 4000 ? 68 : stepsVal > 0 ? 52 : 50;

  // Meals (0-100, no calories)
  const meals = entry.meals || {};
  let mealsScore = 52;
  let healthyCount = 0;
  let averageCount = 0;
  let junkCount = 0;
  ['breakfast', 'lunch', 'dinner'].forEach((k) => {
    if (meals[k] === 'healthy') {
      mealsScore += 14;
      healthyCount += 1;
    } else if (meals[k] === 'average') {
      mealsScore += 4;
      averageCount += 1;
    } else if (meals[k] === 'junk') {
      mealsScore -= 10;
      junkCount += 1;
    }
  });
  mealsScore = clamp(mealsScore);

  // Mood (0-100)
  const moodMap = { low: 30, calm: 70, okay: 62, good: 80, great: 92 };
  const mood = moodMap[entry.mood] ?? 62;

  // Rest / free time (derived from sleep + non-overloaded activity)
  const rest = clamp(sleep * 0.7 + (mood >= 62 ? 25 : 15));

  const bw = designData.barWeights?.body || { sleep: 0.35, activity: 0.25, steps: 0.15, meals: 0.25 };
  const mw = designData.barWeights?.mind || { mood: 0.45, sleep: 0.35, rest: 0.20 };

  const body = clamp(sleep * bw.sleep + activity * bw.activity + steps * bw.steps + mealsScore * bw.meals);
  const mind = clamp(mood * mw.mood + sleep * mw.sleep + rest * mw.rest);

  return {
    sleep,
    activity,
    steps,
    meals: mealsScore,
    mood,
    body,
    mind,
    healthyCount,
    averageCount,
    junkCount,
  };
}

function getBarStatus(value, prevValue) {
  const thresholds = designData.barThresholds || { restingMax: 44, risingMin: 68 };
  const diff = value - prevValue;
  const trend = diff >= 3 ? 'up' : diff <= -3 ? 'down' : 'steady';

  let status = 'steady';
  if (value <= thresholds.restingMax || trend === 'down') {
    status = 'resting';
  } else if (value >= thresholds.risingMin || trend === 'up') {
    status = 'rising';
  }
  return { status, trend };
}

function getEntriesWindow(allLogs, todayKey, daysCount, offsetDays = 0) {
  const base = todayKey ? new Date(`${todayKey}T12:00:00`) : new Date();
  const list = [];
  for (let i = 0; i < daysCount; i += 1) {
    const d = new Date(base);
    d.setDate(base.getDate() - (i + offsetDays));
    const key = formatDateKey(d);
    list.push({ dateKey: key, entry: allLogs[key] || null });
  }
  return list;
}

function averageWindow(windowItems, isTeen) {
  const weights = designData.dayWeights14 || [1.8, 1.6, 1.4, 1.3, 1.2, 1.1, 1.0];
  let wSum = 0;
  const totals = { body: 0, mind: 0, sleep: 0, activity: 0, meals: 0, mood: 0 };
  let healthyTotal = 0;
  let averageTotal = 0;
  let junkTotal = 0;
  let loggedCount = 0;

  windowItems.forEach((item, idx) => {
    const scored = scoreDayComponents(item.entry, isTeen);
    if (!scored) return;
    const w = weights[idx] ?? 0.65;
    wSum += w;
    loggedCount += 1;
    Object.keys(totals).forEach((k) => {
      totals[k] += scored[k] * w;
    });
    healthyTotal += scored.healthyCount;
    averageTotal += scored.averageCount;
    junkTotal += scored.junkCount;
  });

  if (loggedCount === 0 || wSum === 0) {
    return null;
  }

  const avgs = {};
  Object.keys(totals).forEach((k) => {
    avgs[k] = clamp(totals[k] / wSum);
  });

  return {
    ...avgs,
    loggedCount,
    mealCounts: { healthy: healthyTotal, average: averageTotal, junk: junkTotal },
  };
}

function buildAreaRows(curr, prev) {
  const makeDir = (c, p) => (c - p >= 4 ? 'up' : c - p <= -4 ? 'down' : 'steady');
  return [
    { key: 'sleep', label: 'Sleep', value: curr.sleep, direction: makeDir(curr.sleep, prev.sleep) },
    { key: 'activity', label: 'Movement', value: curr.activity, direction: makeDir(curr.activity, prev.activity) },
    {
      key: 'meals',
      label: 'Meals',
      value: curr.meals,
      direction: makeDir(curr.meals, prev.meals),
      mealCounts: curr.mealCounts,
    },
    { key: 'mood', label: 'Mood', value: curr.mood, direction: makeDir(curr.mood, prev.mood) },
  ];
}

function pickSummaryLine(curr, prev, isTeen) {
  if (curr.sleep >= 72 && curr.sleep >= prev.sleep) {
    return getMsg(isTeen ? 'MSG-SLP-TEEN-OK' : 'MSG-SLP-RISING');
  }
  if (curr.activity >= 68 && curr.activity >= prev.activity) {
    return getMsg('MSG-ACT-RISING');
  }
  if (curr.sleep < 48) {
    return getMsg('MSG-SLP-RESTING');
  }
  if (curr.activity < 48) {
    return getMsg('MSG-ACT-RESTING');
  }
  return getMsg('MSG-NUT-BAL');
}

function buildTipsList(curr, isSafe, isTeen) {
  if (isSafe) {
    return [getMsg('TIP-SAFE-01'), getMsg('TIP-ACT-LUNCH'), getMsg('TIP-SLP-07')];
  }
  if (isTeen) {
    return [getMsg('TIP-TEEN-01'), getMsg('TIP-SLP-TEEN'), getMsg('TIP-ACT-LUNCH')];
  }

  const ordered = [];
  if (curr && curr.sleep < 58) ordered.push(getMsg('TIP-SLP-07'), getMsg('TIP-SLP-01'));
  if (curr && curr.activity < 65) ordered.push(getMsg('TIP-ACT-LUNCH'), getMsg('TIP-ACT-07'));
  ordered.push(getMsg('TIP-NUT-01'), getMsg('TIP-ACT-07'), getMsg('TIP-SLP-07'));

  // Deduplicate by id
  const seen = new Set();
  return ordered.filter((t) => {
    if (!t || seen.has(t.id)) return false;
    seen.add(t.id);
    return true;
  });
}

function evaluateProgress(profile = {}, allLogs = {}, todayKey = formatDateKey(new Date())) {
  const age = profile.age;
  const isTeen = Boolean(profile.teenMode || (age !== null && age !== undefined && age >= 13 && age <= 17));
  const isSafe = (profile.safeModeConditions || []).some(
    (c) => c && c !== 'none' && c !== 'prefer_not'
  );

  const totalLoggedDays = Object.keys(allLogs || {}).length;
  const thresholds = designData.barThresholds || { minDaysForBars: 3, minDaysForTrends: 7 };
  const hasEnoughForBars = totalLoggedDays >= thresholds.minDaysForBars;
  const hasEnoughForTrends = totalLoggedDays >= thresholds.minDaysForTrends;

  const recent14 = getEntriesWindow(allLogs, todayKey, 14, 0);
  const recent7 = recent14.slice(0, 7);
  const prev7 = recent14.slice(7, 14);

  const currWeekAvg = averageWindow(recent7, isTeen) || {
    body: 55, mind: 55, sleep: 55, activity: 55, meals: 55, mood: 55,
    loggedCount: 0, mealCounts: { healthy: 0, average: 0, junk: 0 },
  };
  const prevWeekAvg = averageWindow(prev7, isTeen) || currWeekAvg;
  const smooth14Avg = averageWindow(recent14, isTeen) || currWeekAvg;

  const bodyMeta = getBarStatus(smooth14Avg.body, prevWeekAvg.body);
  const mindMeta = getBarStatus(smooth14Avg.mind, prevWeekAvg.mind);

  // Today vs previous logged day
  const todayScored = scoreDayComponents(allLogs[todayKey], isTeen);
  const yesterdayWindow = getEntriesWindow(allLogs, todayKey, 1, 1);
  const yesterdayScored = scoreDayComponents(yesterdayWindow[0]?.entry, isTeen) || todayScored;

  const todaySummaryMsg = todayScored
    ? pickSummaryLine(todayScored, yesterdayScored, isTeen)
    : getMsg('MSG-NEUTRAL');
  const weekSummaryMsg = pickSummaryLine(currWeekAvg, prevWeekAvg, isTeen);

  // Habit recovery (adults only, if alcohol or cigarettes logged)
  let habitRecovery = null;
  if (!isTeen) {
    const sumField = (arr, field) =>
      arr.reduce((s, d) => s + Number(d.entry?.[field] || 0), 0);
    const currCigs = sumField(recent7, 'cigarettes');
    const prevCigs = sumField(prev7, 'cigarettes');
    const currDrinks = sumField(recent7, 'standardDrinks');
    const prevDrinks = sumField(prev7, 'standardDrinks');

    if (currCigs > 0 || prevCigs > 0 || currDrinks > 0 || prevDrinks > 0) {
      const reduced =
        (prevCigs > 0 && currCigs < prevCigs) ||
        (prevDrinks > 0 && currDrinks < prevDrinks);
      const msg = reduced ? getMsg('MSG-HABIT-REDUCED') : getMsg('SAF-TOB-REDUCE');
      habitRecovery = {
        reduced,
        message: msg.text,
        ruleId: msg.ruleId,
      };
    }
  }

  // Chart series (skipping unlogged days — never drawing zeros)
  const buildSeries = (daysCount) => {
    const win = getEntriesWindow(allLogs, todayKey, daysCount, 0).reverse();
    return win
      .map((item) => {
        const s = scoreDayComponents(item.entry, isTeen);
        if (!s) return null;
        return { dateKey: item.dateKey, body: s.body, mind: s.mind };
      })
      .filter(Boolean);
  };

  // Where this is heading
  let whereMsg = getMsg('MSG-TREND-NEED-MORE');
  if (hasEnoughForTrends) {
    if (smooth14Avg.sleep < 48) whereMsg = getMsg('MSG-TREND-RESTING');
    else if (smooth14Avg.body >= 68 && smooth14Avg.mind >= 68) whereMsg = getMsg('MSG-TREND-RISING');
    else whereMsg = getMsg('MSG-TREND-STEADY');
  }

  return {
    totalLoggedDays,
    hasEnoughForBars,
    hasEnoughForTrends,
    emptyBarsMessage: getMsg('MSG-BAR-KNOW-YOU'),
    bodyBar: { value: smooth14Avg.body, ...bodyMeta },
    mindBar: { value: smooth14Avg.mind, ...mindMeta },
    todayChanged: todayScored
      ? {
          hasLog: true,
          summary: todaySummaryMsg.text,
          ruleId: todaySummaryMsg.ruleId,
          rows: buildAreaRows(todayScored, yesterdayScored),
        }
      : {
          hasLog: false,
          summary: getMsg('MSG-NEUTRAL').text,
          ruleId: getMsg('MSG-NEUTRAL').ruleId,
          rows: [],
        },
    weekChanged: {
      summary: weekSummaryMsg.text,
      ruleId: weekSummaryMsg.ruleId,
      rows: buildAreaRows(currWeekAvg, prevWeekAvg),
      habitRecovery,
    },
    chartSeries: {
      week: buildSeries(7),
      month: buildSeries(30),
    },
    whereHeading: {
      ready: hasEnoughForTrends,
      text: whereMsg.text,
      ruleId: whereMsg.ruleId,
    },
    tips: buildTipsList(currWeekAvg, isSafe, isTeen),
  };
}

module.exports = { evaluateProgress, scoreDayComponents };
