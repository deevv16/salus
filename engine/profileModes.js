// engine/profileModes.js
// Pure helpers for Personal Details age/mode switching, Indian BMI cutoffs,
// Habit Settings visibility, JSON export payload, and notification config.
//
// NOTE: Birthdates are self-reported by the user and cannot be fully verified on-device.

const { calculateAge } = require('../utils/profileHelpers');

function isSafeModeActive(profile = {}) {
  return (profile.safeModeConditions || []).some(
    (c) => c && c !== 'none' && c !== 'prefer_not'
  );
}

/**
 * Re-evaluate age & Teen/Adult mode when birthdate is edited.
 * If newAge < 13, reverts to currentProfile with a kind message.
 */
function applyBirthdateEdit(currentProfile = {}, newBirthdate) {
  const newAge = calculateAge(newBirthdate);
  if (newAge === null || newAge < 13) {
    return {
      reverted: true,
      profile: currentProfile,
      modeSummary: 'Salus is designed for ages 13 and up. Your previous birthdate was kept.',
    };
  }

  const wasTeen = Boolean(currentProfile.teenMode || (currentProfile.age >= 13 && currentProfile.age <= 17));
  const nowTeen = newAge <= 17;

  let modeSummary = null;
  if (!wasTeen && nowTeen) {
    modeSummary =
      'Teen Mode (13-17) is now ON: weight, BMI, and alcohol/tobacco logging are turned off, and feedback focuses on sleep, energy, and enjoyment.';
  } else if (wasTeen && !nowTeen) {
    modeSummary =
      'Adult Mode (18+) is now ON: adult sleep/activity ranges and optional habit settings are available.';
  }

  const nextProfile = {
    ...currentProfile,
    birthdate: newBirthdate,
    age: newAge,
    teenMode: nowTeen,
    // Clear weight & turn off BMI automatically if entering Teen Mode
    weightKg: nowTeen ? null : currentProfile.weightKg,
    settings: {
      ...(currentProfile.settings || {}),
      showBmi: nowTeen ? false : Boolean(currentProfile.settings?.showBmi),
    },
  };

  return {
    reverted: false,
    profile: nextProfile,
    modeSummary,
  };
}

/**
 * Optional Indian-cutoff BMI helper (overweight >= 23, obesity >= 25).
 * OFF by default; only shown for adults in standard mode who gave a weight.
 */
function computeIndianBmi(heightCm, weightKg, profile = {}) {
  const isTeen = Boolean(profile.teenMode || (profile.age >= 13 && profile.age <= 17));
  const isSafe = isSafeModeActive(profile);
  const bmiOptIn = Boolean(profile.settings?.showBmi);

  if (!bmiOptIn || isTeen || isSafe || !weightKg || !heightCm || heightCm <= 0) {
    return null;
  }

  const hM = Number(heightCm) / 100;
  const bmi = Number((Number(weightKg) / (hM * hM)).toFixed(1));

  let category = 'Typical range';
  if (bmi < 18.5) category = 'Lower range';
  else if (bmi >= 23 && bmi < 25) category = 'Overweight range (Indian cutoff 23+)';
  else if (bmi >= 25) category = 'Obesity range (Indian cutoff 25+)';

  return {
    bmi,
    category,
    note: 'BMI is an imperfect measure and does not reflect muscle, fitness, or overall health.',
  };
}

/**
 * Determine Habit Settings visibility for adults vs Teen Mode vs Safe Mode.
 */
function canShowHabitSettings(profile = {}) {
  const isTeen = Boolean(profile.teenMode || (profile.age >= 13 && profile.age <= 17));
  if (isTeen) {
    return { visible: true, isTeenInfoOnly: true };
  }
  if (isSafeModeActive(profile)) {
    return { visible: false, isTeenInfoOnly: false };
  }
  return { visible: true, isTeenInfoOnly: false };
}

function buildExportPayload(dbData = {}) {
  return {
    app: 'Salus',
    exportedAt: new Date().toISOString(),
    onDeviceOnly: true,
    profile: dbData.profile || null,
    schedule: dbData.schedule || null,
    dailyEntries: dbData.entries || {},
    goals: dbData.goals || [],
    goalLogs: dbData.goalLogs || [],
    goalDrafts: dbData.goalDrafts || [],
  };
}

function buildNotificationConfig(enabled = false, hour = 20, minute = 0) {
  return {
    enabled: Boolean(enabled),
    hour,
    minute,
    title: 'Salus',
    body: 'Want to tell Salus about your day?',
    missedDayReminders: false,
    maxPerDay: 1,
  };
}

module.exports = {
  isSafeModeActive,
  applyBirthdateEdit,
  computeIndianBmi,
  canShowHabitSettings,
  buildExportPayload,
  buildNotificationConfig,
};
