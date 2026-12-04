// storage/habitStorage.js
// Saves and loads daily habit logs locally on the device (one entry per date).
// Uses local calendar dates (YYYY-MM-DD) so "today" always matches your phone's clock.

import AsyncStorage from '@react-native-async-storage/async-storage';

const HABIT_LOGS_KEY = '@mirror_daily_logs';

/**
 * Format a Date object as local YYYY-MM-DD.
 */
export function formatDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayDateKey() {
  return formatDateKey(new Date());
}

/**
 * Load all saved daily logs as an object keyed by YYYY-MM-DD.
 */
export async function loadAllLogs() {
  const jsonValue = await AsyncStorage.getItem(HABIT_LOGS_KEY);
  if (!jsonValue) {
    return {};
  }
  return JSON.parse(jsonValue);
}

/**
 * Save or update a single day's log entry.
 */
export async function saveDailyLog(dateKey, entry) {
  const allLogs = await loadAllLogs();
  const updatedLogs = {
    ...allLogs,
    [dateKey]: {
      ...entry,
      updatedAt: new Date().toISOString(),
    },
  };
  await AsyncStorage.setItem(HABIT_LOGS_KEY, JSON.stringify(updatedLogs));
  return updatedLogs;
}

/**
 * Load today's log entry, or null if not logged yet.
 */
export async function loadTodayLog() {
  const allLogs = await loadAllLogs();
  return allLogs[getTodayDateKey()] || null;
}

/**
 * Return the last N days (default 7) in order from today (index 0) backwards.
 * Days with no saved entry have entry: null so they can be treated as neutral.
 */
export async function getRecentLogs(days = 7) {
  const allLogs = await loadAllLogs();
  const today = new Date();
  const recent = [];

  for (let i = 0; i < days; i += 1) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const dateKey = formatDateKey(d);
    recent.push({
      dateKey,
      daysAgo: i,
      entry: allLogs[dateKey] || null,
    });
  }

  return recent;
}

/**
 * Clear all habit logs (used when resetting the app during testing).
 */
export async function clearAllLogs() {
  await AsyncStorage.removeItem(HABIT_LOGS_KEY);
}
