// utils/profileHelpers.js
// Small helper functions for calculating age, validating profile inputs,
// and computing an optional, neutral BMI note for adults.

/**
 * Calculate age in years from a birthdate string formatted as YYYY-MM-DD.
 * Returns null if the string is not a valid past date.
 */
export function calculateAge(birthdateText) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec((birthdateText || '').trim());
  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return null;
  }

  const birthDate = new Date(year, month - 1, day);
  if (
    birthDate.getFullYear() !== year ||
    birthDate.getMonth() !== month - 1 ||
    birthDate.getDate() !== day
  ) {
    return null;
  }

  const today = new Date();
  if (birthDate > today) {
    return null;
  }

  let age = today.getFullYear() - year;
  const monthDiff = today.getMonth() - (month - 1);
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < day)) {
    age -= 1;
  }

  if (age < 0 || age > 120) {
    return null;
  }

  return age;
}

/**
 * Validate all onboarding fields and return an object of friendly error messages.
 */
export function validateProfile({ name, birthdate, heightCm, weightKg }) {
  const errors = {};

  if (!name.trim()) {
    errors.name = 'Please tell us what to call you.';
  }

  const age = calculateAge(birthdate);
  if (age === null) {
    errors.birthdate = 'Please select a valid past birthdate.';
  }

  const height = Number(heightCm);
  if (!String(heightCm).trim() || Number.isNaN(height) || height < 50 || height > 250) {
    errors.heightCm = 'Please enter a realistic height between 50 and 250 cm.';
  }

  if (String(weightKg).trim()) {
    const weight = Number(weightKg);
    if (Number.isNaN(weight) || weight < 20 || weight > 300) {
      errors.weightKg = 'If you add weight, please enter between 20 and 300 kg.';
    }
  }

  return errors;
}

/**
 * Compute an approximate, neutral BMI summary if weight is provided.
 * Under-18 users do not receive adult BMI categories or weight-loss framing.
 */
export function getBmiSummary(heightCm, weightKg, age) {
  if (!weightKg || !heightCm || heightCm <= 0) {
    return null;
  }

  if (age !== null && age < 18) {
    return {
      isUnder18: true,
      bmi: null,
      label: 'Under 18: Mirror focuses on sleep, hydration, movement, and balanced meals—not weight.',
    };
  }

  const heightM = Number(heightCm) / 100;
  const bmi = Number((Number(weightKg) / (heightM * heightM)).toFixed(1));

  let rangeLabel = 'mid range';
  if (bmi < 18.5) {
    rangeLabel = 'lower range';
  } else if (bmi >= 25 && bmi < 30) {
    rangeLabel = 'above mid range';
  } else if (bmi >= 30) {
    rangeLabel = 'higher range';
  }

  return {
    isUnder18: false,
    bmi,
    label: `Approximate BMI: ${bmi} (${rangeLabel}, general adult reference only)`,
  };
}
