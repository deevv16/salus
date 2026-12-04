// storage/userStorage.js
// Saves and loads the user's profile, routine, character customization,
// and privacy/debug preferences locally on the device.

import AsyncStorage from '@react-native-async-storage/async-storage';

const USER_PROFILE_KEY = '@mirror_user_profile';

export const DEFAULT_CUSTOMIZATION = {
  hairStyle: 'spiky',
  hairColor: 'forest',
  skinTone: 'warm',
  outfit: 'tee',
  accessory: 'none',
};

export const DEFAULT_ROUTINE = {
  workType: 'desk',
  typicalSleepHours: 7,
  activityLevel: 'light',
  dietStyle: 'balanced',
  note: '',
};

export const DEFAULT_SETTINGS = {
  showWeightAndBmi: true,
  showDebugPanel: false,
  notificationsEnabled: false,
};

/**
 * Save the full user profile object to local storage.
 */
export async function saveUserProfile(profile) {
  const normalized = {
    ...profile,
    routine: { ...DEFAULT_ROUTINE, ...(profile.routine || {}) },
    customization: { ...DEFAULT_CUSTOMIZATION, ...(profile.customization || {}) },
    settings: { ...DEFAULT_SETTINGS, ...(profile.settings || {}) },
  };
  await AsyncStorage.setItem(USER_PROFILE_KEY, JSON.stringify(normalized));
  return normalized;
}

/**
 * Load the saved user profile, or return null if this is the first launch.
 */
export async function loadUserProfile() {
  const jsonValue = await AsyncStorage.getItem(USER_PROFILE_KEY);
  if (!jsonValue) {
    return null;
  }
  const parsed = JSON.parse(jsonValue);
  return {
    ...parsed,
    routine: { ...DEFAULT_ROUTINE, ...(parsed.routine || {}) },
    customization: { ...DEFAULT_CUSTOMIZATION, ...(parsed.customization || {}) },
    settings: { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) },
  };
}

/**
 * Update specific fields on the saved profile and return the updated object.
 */
export async function updateUserProfile(partial) {
  const current = (await loadUserProfile()) || {};
  return saveUserProfile({ ...current, ...partial });
}

/**
 * Remove the saved profile.
 */
export async function clearUserProfile() {
  await AsyncStorage.removeItem(USER_PROFILE_KEY);
}
