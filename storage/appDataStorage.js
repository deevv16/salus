// storage/appDataStorage.js
// Helpers for inspecting all locally stored data and deleting everything cleanly.

import { loadUserProfile, clearUserProfile } from './userStorage';
import { loadAllLogs, clearAllLogs } from './habitStorage';
import { loadAchievementsData, clearAchievementsData } from './achievementStorage';

export async function getAllStoredData() {
  const [profile, dailyLogs, achievements] = await Promise.all([
    loadUserProfile(),
    loadAllLogs(),
    loadAchievementsData(),
  ]);

  return {
    profile,
    dailyLogs,
    achievements,
  };
}

export async function deleteAllStoredData() {
  await Promise.all([
    clearUserProfile(),
    clearAllLogs(),
    clearAchievementsData(),
  ]);
}
