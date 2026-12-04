// storage/achievementStorage.js
// Stores earned achievements and unlocked character items locally.
// Achievements are gain-only: once earned, they are never removed.

import AsyncStorage from '@react-native-async-storage/async-storage';

const ACHIEVEMENTS_KEY = '@mirror_achievements';

const DEFAULT_DATA = {
  earned: {},       // { [achievementId]: { earnedAt: ISOString } }
  unlockedItems: [], // array of unlocked customization IDs
};

export async function loadAchievementsData() {
  const jsonValue = await AsyncStorage.getItem(ACHIEVEMENTS_KEY);
  if (!jsonValue) {
    return { ...DEFAULT_DATA };
  }
  const parsed = JSON.parse(jsonValue);
  return {
    earned: parsed.earned || {},
    unlockedItems: parsed.unlockedItems || [],
  };
}

export async function saveAchievementsData(data) {
  await AsyncStorage.setItem(ACHIEVEMENTS_KEY, JSON.stringify(data));
  return data;
}

export async function clearAchievementsData() {
  await AsyncStorage.removeItem(ACHIEVEMENTS_KEY);
}
