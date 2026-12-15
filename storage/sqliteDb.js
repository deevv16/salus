// storage/sqliteDb.js
// On-device SQLite storage using expo-sqlite (no backend, no analytics).
// Stores the user profile (including Teen Mode & Safe Mode flags) and daily entries.

import * as SQLite from 'expo-sqlite';
import AsyncStorage from '@react-native-async-storage/async-storage';

function safeJsonParse(raw, fallback = null) {
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

let dbPromise = null;

const CURRENT_SCHEMA_VERSION = 3;

async function runMigrations(db) {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA busy_timeout = 3000;
    CREATE TABLE IF NOT EXISTS schema_version (
      id INTEGER PRIMARY KEY NOT NULL,
      version INTEGER NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  const row = await db.getFirstAsync('SELECT version FROM schema_version WHERE id = 1;');
  const existingVersion = row ? Number(row.version) : 0;

  if (existingVersion >= CURRENT_SCHEMA_VERSION) {
    return;
  }

  // Idempotent forward migrations preserve all existing rows (v0 -> v1 -> v2 -> v3).
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS profile (
      id INTEGER PRIMARY KEY NOT NULL,
      json TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS daily_entries (
      date_key TEXT PRIMARY KEY NOT NULL,
      json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS goal_drafts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      area TEXT NOT NULL,
      note TEXT,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS user_schedule (
      id INTEGER PRIMARY KEY NOT NULL,
      json TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS goals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      area TEXT NOT NULL,
      title TEXT NOT NULL,
      note TEXT,
      is_main INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'active',
      step_index INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS goal_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      goal_id INTEGER NOT NULL,
      date_key TEXT NOT NULL,
      outcome TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      UNIQUE(goal_id, date_key)
    );
    CREATE TABLE IF NOT EXISTS achievements (
      id TEXT PRIMARY KEY NOT NULL,
      earned_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS app_events (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL
    );
  `);

  await db.runAsync(
    'INSERT OR REPLACE INTO schema_version (id, version, updated_at) VALUES (1, ?, ?);',
    [CURRENT_SCHEMA_VERSION, new Date().toISOString()]
  );
}

async function getDb() {
  if (!dbPromise) {
    dbPromise = (async () => {
      const db = await SQLite.openDatabaseAsync('salus.db');
      await runMigrations(db);
      return db;
    })();
  }
  return dbPromise;
}

export function formatDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTodayDateKey() {
  return formatDateKey(new Date());
}

export const DEFAULT_CUSTOMIZATION = {
  hairStyle: 'spiky',
  hairColor: 'forest',
  skinTone: 'warm',
  outfit: 'tee',
  accessory: 'none',
};

export const DEFAULT_SETTINGS = {
  showWeightAndBmi: true,
  showDebugPanel: false,
  demoMode: false,
};

export async function loadProfile() {
  const db = await getDb();
  const row = await db.getFirstAsync('SELECT json FROM profile WHERE id = 1');
  if (!row) return null;
  const parsed = safeJsonParse(row.json, null);
  if (!parsed) return null;
  return {
    ...parsed,
    customization: { ...DEFAULT_CUSTOMIZATION, ...(parsed.customization || {}) },
    settings: { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) },
    safeModeConditions: parsed.safeModeConditions || [],
  };
}

export async function saveProfile(profile) {
  const db = await getDb();
  const normalized = {
    ...profile,
    customization: { ...DEFAULT_CUSTOMIZATION, ...(profile.customization || {}) },
    settings: { ...DEFAULT_SETTINGS, ...(profile.settings || {}) },
    safeModeConditions: profile.safeModeConditions || [],
  };
  await db.runAsync(
    'INSERT OR REPLACE INTO profile (id, json) VALUES (1, ?)',
    [JSON.stringify(normalized)]
  );
  return normalized;
}

export async function updateProfile(partial) {
  const current = (await loadProfile()) || {};
  return saveProfile({ ...current, ...partial });
}

export async function saveDailyEntry(dateKey, entry) {
  const db = await getDb();
  const nowIso = new Date().toISOString();
  const payload = { ...entry, dateKey, updatedAt: nowIso };
  await db.runAsync(
    'INSERT OR REPLACE INTO daily_entries (date_key, json, updated_at) VALUES (?, ?, ?)',
    [dateKey, JSON.stringify(payload), nowIso]
  );
  return payload;
}

export async function loadAllEntries() {
  const db = await getDb();
  const rows = await db.getAllAsync('SELECT date_key, json FROM daily_entries');
  const map = {};
  for (const r of rows) {
    const parsed = safeJsonParse(r.json, null);
    if (parsed) map[r.date_key] = parsed;
  }
  return map;
}

export async function getRecentEntries(days = 7) {
  const db = await getDb();
  const today = new Date();
  const oldest = new Date(today);
  oldest.setDate(today.getDate() - Math.max(0, days - 1));
  const minKey = formatDateKey(oldest);

  const rows = await db.getAllAsync(
    'SELECT date_key, json FROM daily_entries WHERE date_key >= ?',
    [minKey]
  );
  const byKey = {};
  for (const r of rows) {
    const parsed = safeJsonParse(r.json, null);
    if (parsed) byKey[r.date_key] = parsed;
  }

  const list = [];
  for (let i = 0; i < days; i += 1) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = formatDateKey(d);
    list.push(byKey[key] || null);
  }
  return list;
}

export async function seedDemoEntries() {
  const today = new Date();
  const recentWeekSamples = [
    { sleepHours: 8, waterGlasses: 7, meals: { breakfast: 'healthy', lunch: 'healthy', dinner: 'average' }, activityLevel: 'moderate', activityMinutes: 35, steps: 7800, mood: 'good', cigarettes: 1 },
    { sleepHours: 7.5, waterGlasses: 6, meals: { breakfast: 'average', lunch: 'healthy', dinner: 'healthy' }, activityLevel: 'light', activityMinutes: 20, steps: 6400, mood: 'good', cigarettes: 1 },
    { sleepHours: 8, waterGlasses: 8, meals: { breakfast: 'healthy', lunch: 'healthy', dinner: 'healthy' }, activityLevel: 'moderate', activityMinutes: 40, steps: 8200, mood: 'great', cigarettes: 0 },
    { sleepHours: 7, waterGlasses: 6, meals: { breakfast: 'average', lunch: 'healthy', dinner: 'average' }, activityLevel: 'none', activityMinutes: 0, steps: 4200, mood: 'calm', cigarettes: 1 },
    { sleepHours: 6, waterGlasses: 5, meals: { breakfast: 'average', lunch: 'junk', dinner: 'average' }, activityLevel: 'light', activityMinutes: 15, steps: 3900, mood: 'okay', cigarettes: 2 },
    { sleepHours: 7.5, waterGlasses: 7, meals: { breakfast: 'healthy', lunch: 'healthy', dinner: 'average' }, activityLevel: 'intense', activityMinutes: 30, steps: 9100, mood: 'good', cigarettes: 1 },
    { sleepHours: 8, waterGlasses: 7, meals: { breakfast: 'healthy', lunch: 'average', dinner: 'healthy' }, activityLevel: 'moderate', activityMinutes: 25, steps: 7100, mood: 'good', cigarettes: 1 },
  ];
  const prevWeekSamples = [
    { sleepHours: 6, waterGlasses: 5, meals: { breakfast: 'average', lunch: 'junk', dinner: 'average' }, activityLevel: 'light', activityMinutes: 15, steps: 4100, mood: 'okay', cigarettes: 4 },
    { sleepHours: 5.5, waterGlasses: 4, meals: { breakfast: 'skipped', lunch: 'average', dinner: 'junk' }, activityLevel: 'none', activityMinutes: 0, steps: 3200, mood: 'low', cigarettes: 4 },
  ];

  for (let i = 0; i < 14; i += 1) {
    // Leave 2 days unlogged to demonstrate neutral missing days
    if (i === 4 || i === 10) continue;
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = formatDateKey(d);
    const sample =
      i < 7
        ? recentWeekSamples[i % recentWeekSamples.length]
        : prevWeekSamples[i % prevWeekSamples.length];
    await saveDailyEntry(key, sample);
  }
}

export async function clearAllEntries() {
  const db = await getDb();
  await db.runAsync('DELETE FROM daily_entries');
}

export async function getAllDatabaseData() {
  const db = await getDb();
  const [profile, entries, goalDrafts, goals, goalLogs, schedule] = await Promise.all([
    loadProfile(),
    loadAllEntries(),
    db.getAllAsync('SELECT * FROM goal_drafts ORDER BY id DESC'),
    db.getAllAsync('SELECT * FROM goals ORDER BY id DESC'),
    db.getAllAsync('SELECT * FROM goal_logs ORDER BY date_key DESC'),
    loadSchedule(),
  ]);
  return { profile, entries, goalDrafts, goals, goalLogs, schedule };
}

export async function saveGoalDraft(area, note = '') {
  const db = await getDb();
  const nowIso = new Date().toISOString();
  await db.runAsync(
    'INSERT INTO goal_drafts (area, note, created_at) VALUES (?, ?, ?)',
    [area, note, nowIso]
  );
}

export async function loadGoalDrafts() {
  const db = await getDb();
  return db.getAllAsync('SELECT * FROM goal_drafts ORDER BY id DESC');
}

export async function deleteGoalDraft(draftId) {
  const db = await getDb();
  await db.runAsync('DELETE FROM goal_drafts WHERE id = ?', [draftId]);
}

export async function loadSchedule() {
  const db = await getDb();
  const row = await db.getFirstAsync('SELECT json FROM user_schedule WHERE id = 1');
  if (!row) {
    return { jobType: 'desk', workHours: 8, freeTime: 'm30_60', restPreference: 'evenings' };
  }
  return JSON.parse(row.json);
}

export async function saveSchedule(schedule) {
  const db = await getDb();
  await db.runAsync(
    'INSERT OR REPLACE INTO user_schedule (id, json) VALUES (1, ?)',
    [JSON.stringify(schedule)]
  );
  return schedule;
}

export async function loadGoals() {
  const db = await getDb();
  const rows = await db.getAllAsync('SELECT * FROM goals ORDER BY is_main DESC, id DESC');
  return rows.map((r) => ({
    ...r,
    isMain: r.is_main === 1,
    stepIndex: r.step_index,
  }));
}

export async function createGoal({ area, title, note = '', isMain = false, stepIndex = 0 }) {
  const db = await getDb();
  const nowIso = new Date().toISOString();
  const res = await db.runAsync(
    'INSERT INTO goals (area, title, note, is_main, status, step_index, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [area, title, note, isMain ? 1 : 0, 'active', stepIndex, nowIso]
  );
  return res.lastInsertRowId;
}

export async function updateGoalStatus(goalId, status) {
  const db = await getDb();
  await db.runAsync('UPDATE goals SET status = ? WHERE id = ?', [status, goalId]);
}

export async function updateGoalStepIndex(goalId, stepIndex) {
  const db = await getDb();
  await db.runAsync('UPDATE goals SET step_index = ? WHERE id = ?', [stepIndex, goalId]);
}

export async function saveGoalLog(goalId, dateKey, outcome) {
  const db = await getDb();
  const nowIso = new Date().toISOString();
  await db.runAsync(
    'INSERT OR REPLACE INTO goal_logs (goal_id, date_key, outcome, updated_at) VALUES (?, ?, ?, ?)',
    [goalId, dateKey, outcome, nowIso]
  );
}

export async function loadGoalLogs(goalId = null) {
  const db = await getDb();
  if (goalId !== null) {
    return db.getAllAsync('SELECT * FROM goal_logs WHERE goal_id = ? ORDER BY date_key DESC', [goalId]);
  }
  return db.getAllAsync('SELECT * FROM goal_logs ORDER BY date_key DESC');
}

export async function loadEarnedAchievements() {
  const db = await getDb();
  const rows = await db.getAllAsync('SELECT id, earned_at FROM achievements');
  const map = {};
  for (const r of rows) {
    map[r.id] = r.earned_at;
  }
  return map;
}

export async function saveEarnedAchievements(ids = []) {
  if (!ids || ids.length === 0) return;
  const db = await getDb();
  const nowIso = new Date().toISOString();
  await db.withTransactionAsync(async () => {
    for (const id of ids) {
      await db.runAsync(
        'INSERT OR IGNORE INTO achievements (id, earned_at) VALUES (?, ?)',
        [id, nowIso]
      );
    }
  });
}

export async function recordAppEvent(eventKey) {
  const db = await getDb();
  await db.runAsync(
    'INSERT OR REPLACE INTO app_events (key, value) VALUES (?, ?)',
    [eventKey, new Date().toISOString()]
  );
}

export async function loadAppEvents() {
  const db = await getDb();
  const rows = await db.getAllAsync('SELECT key, value FROM app_events');
  const map = {};
  for (const r of rows) {
    map[r.key] = r.value;
  }
  return map;
}

export async function loadSeenUnlocks() {
  const db = await getDb();
  const row = await db.getFirstAsync("SELECT value FROM app_events WHERE key = '_seen_unlocks'");
  if (!row) return [];
  const parsed = safeJsonParse(row.value, []);
  return Array.isArray(parsed) ? parsed : [];
}

export async function markUnlocksSeen(itemIds = []) {
  const current = await loadSeenUnlocks();
  const merged = Array.from(new Set([...current, ...itemIds]));
  const db = await getDb();
  await db.runAsync(
    "INSERT OR REPLACE INTO app_events (key, value) VALUES ('_seen_unlocks', ?)",
    [JSON.stringify(merged)]
  );
  return merged;
}

export async function deleteAllDatabaseData() {
  const db = await getDb();
  await db.execAsync(
    'DELETE FROM profile; DELETE FROM daily_entries; DELETE FROM goal_drafts; DELETE FROM user_schedule; DELETE FROM goals; DELETE FROM goal_logs; DELETE FROM achievements; DELETE FROM app_events;'
  );
  try {
    await AsyncStorage.removeItem('last_welcome_quote_id');
  } catch {
    // Ignore AsyncStorage cleanup errors
  }
}
