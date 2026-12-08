// screens/YouAccountScreens.js
// Sub-screens for ACCOUNT & PROGRESS sections in the You tab:
//   - PersonalDetailsScreen (Day/Month/Year picker, <13 revert, Teen<->Adult switch, Hide weight, opt-in Indian BMI)
//   - RoutineLifestyleScreen (edits onboarding routine + user_schedule)
//   - AchievementsPlaceholderScreen ("Coming soon")

import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import Card from '../components/Card';
import Button from '../components/Button';
import FormField from '../components/FormField';
import PixelDatePicker from '../components/PixelDatePicker';
import OptionRow from '../components/OptionRow';
import NumberStepper from '../components/NumberStepper';
import {
  applyBirthdateEdit,
  computeIndianBmi,
  isSafeModeActive,
} from '../engine/profileModes';
import { updateProfile, saveSchedule } from '../storage/sqliteDb';
import { useThemeColors, SPACING, RADII, TYPOGRAPHY, MIN_TAP_SIZE } from '../theme/theme';
import { triggerLightHaptic } from '../utils/haptics';

export function SubScreenHeader({ title, onBack }) {
  const colors = useThemeColors();
  return (
    <View style={styles.header}>
      <TouchableOpacity
        onPress={() => {
          triggerLightHaptic();
          onBack();
        }}
        style={styles.backBtn}
      >
        <Ionicons name="chevron-back" size={20} color={colors.primary} />
        <Text style={[TYPOGRAPHY.callout, { color: colors.primary, marginLeft: 2 }]}>
          Back
        </Text>
      </TouchableOpacity>
      <Text style={[TYPOGRAPHY.title, { color: colors.textPrimary }]}>{title}</Text>
    </View>
  );
}

export function PersonalDetailsScreen({ profile, onProfileUpdated, onBack }) {
  const colors = useThemeColors();
  const [name, setName] = useState(profile.name || '');
  const [birthdate, setBirthdate] = useState(profile.birthdate || '');
  const [heightCm, setHeightCm] = useState(String(profile.heightCm || ''));
  const [weightKg, setWeightKg] = useState(profile.weightKg ? String(profile.weightKg) : '');
  const [hideWeight, setHideWeight] = useState(Boolean(profile.settings?.hideWeight));
  const [showBmi, setShowBmi] = useState(Boolean(profile.settings?.showBmi));
  const [modeSummary, setModeSummary] = useState(null);

  const isTeen = Boolean(profile.teenMode || (profile.age >= 13 && profile.age <= 17));
  const isSafe = isSafeModeActive(profile);

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Name required', 'Please enter a name.');
      return;
    }
    const h = Number(heightCm);
    if (Number.isNaN(h) || h < 50 || h > 250) {
      Alert.alert('Check height', 'Please enter a height between 50 and 250 cm.');
      return;
    }
    const w = !isTeen && weightKg.trim() ? Number(weightKg) : null;
    if (!isTeen && weightKg.trim() && (Number.isNaN(w) || w < 20 || w > 300)) {
      Alert.alert('Check weight', 'Please enter 20-300 kg or leave weight blank.');
      return;
    }

    const birthCheck = applyBirthdateEdit(profile, birthdate);
    if (birthCheck.reverted) {
      setBirthdate(profile.birthdate);
      Alert.alert('Minimum age 13', birthCheck.modeSummary);
      return;
    }

    const nextProfile = await updateProfile({
      ...birthCheck.profile,
      name: name.trim(),
      heightCm: h,
      weightKg: birthCheck.profile.teenMode ? null : w,
      settings: {
        ...(birthCheck.profile.settings || {}),
        hideWeight,
        showBmi: birthCheck.profile.teenMode || isSafe ? false : showBmi,
      },
    });

    onProfileUpdated(nextProfile);
    if (birthCheck.modeSummary) {
      setModeSummary(birthCheck.modeSummary);
    } else {
      Alert.alert('Saved', 'Your personal details have been updated.');
    }
  };

  const bmiPreview = computeIndianBmi(
    Number(heightCm),
    Number(weightKg),
    { ...profile, settings: { ...(profile.settings || {}), showBmi } }
  );

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.screen}>
      <SubScreenHeader title="Personal details" onBack={onBack} />

      {modeSummary ? (
        <Card tinted style={styles.card}>
          <Text style={[TYPOGRAPHY.subhead, { color: colors.textPrimary }]}>{modeSummary}</Text>
        </Card>
      ) : null}

      <Card style={styles.card}>
        <FormField label="Name" value={name} onChangeText={setName} />
        <PixelDatePicker
          label={`Birthdate (current: ${birthdate || 'not set'})`}
          onChange={(d) => d && setBirthdate(d)}
          helperText={`Current age: ${profile.age} years`}
        />
        <FormField label="Height (cm)" value={heightCm} onChangeText={setHeightCm} keyboardType="numeric" />

        {!isTeen ? (
          <>
            <FormField
              label="Weight (kg, optional)"
              value={weightKg}
              onChangeText={setWeightKg}
              keyboardType="numeric"
              placeholder="Leave blank if you prefer"
            />
            <TouchableOpacity
              style={[styles.toggleRow, { backgroundColor: colors.surfaceTint }]}
              onPress={() => {
                triggerLightHaptic();
                setHideWeight((v) => !v);
              }}
            >
              <Text style={[TYPOGRAPHY.subhead, { color: colors.primary, fontWeight: '600' }]}>
                Hide weight: {hideWeight ? 'ON' : 'OFF'}
              </Text>
            </TouchableOpacity>

            {!isSafe && weightKg.trim() ? (
              <TouchableOpacity
                style={[styles.toggleRow, { backgroundColor: colors.surfaceTint }]}
                onPress={() => {
                  triggerLightHaptic();
                  setShowBmi((v) => !v);
                }}
              >
                <Text style={[TYPOGRAPHY.subhead, { color: colors.primary, fontWeight: '600' }]}>
                  Show optional BMI reference (OFF by default): {showBmi ? 'ON' : 'OFF'}
                </Text>
              </TouchableOpacity>
            ) : null}

            {bmiPreview ? (
              <View style={[styles.bmiBox, { backgroundColor: colors.background }]}>
                <Text style={[TYPOGRAPHY.callout, { color: colors.textPrimary }]}>
                  BMI: {bmiPreview.bmi} — {bmiPreview.category}
                </Text>
                <Text style={[TYPOGRAPHY.footnote, { color: colors.textSecondary, marginTop: 4 }]}>
                  {bmiPreview.note}
                </Text>
              </View>
            ) : null}
          </>
        ) : null}

        <Button title="Save Details" onPress={handleSave} />
      </Card>
    </ScrollView>
  );
}

const WORK_OPTIONS = [
  { value: 'desk', label: 'Desk' },
  { value: 'on_feet', label: 'On my feet' },
  { value: 'night_shift', label: 'Night shift' },
  { value: 'student', label: 'Student' },
  { value: 'not_working', label: 'Not working' },
];
const ACT_OPTIONS = [
  { value: 'sedentary', label: 'Low' },
  { value: 'light', label: 'Light' },
  { value: 'moderate', label: 'Moderate' },
  { value: 'active', label: 'Active' },
];
const DIET_OPTIONS = [
  { value: 'balanced', label: 'Balanced' },
  { value: 'home', label: 'Home-cooked' },
  { value: 'convenience', label: 'Quick/fast' },
  { value: 'plant', label: 'Plant-based' },
];
const FREE_TIME_OPTIONS = [
  { value: 'under_30', label: 'Under 30m' },
  { value: 'm30_60', label: '30-60m' },
  { value: 'h1_2', label: '1-2 h' },
  { value: 'over_2', label: 'More' },
];
const REST_OPTIONS = [
  { value: 'evenings', label: 'Evenings' },
  { value: 'mornings', label: 'Mornings' },
  { value: 'weekends', label: 'Weekends' },
];

export function RoutineLifestyleScreen({ profile, schedule, onProfileUpdated, onScheduleUpdated, onBack }) {
  const colors = useThemeColors();
  const [jobType, setJobType] = useState(schedule?.jobType || profile.routine?.workType || 'desk');
  const [workHours, setWorkHours] = useState(schedule?.workHours ?? 8);
  const [typicalSleep, setTypicalSleep] = useState(profile.routine?.typicalSleepHours ?? 7);
  const [activityLevel, setActivityLevel] = useState(profile.routine?.activityLevel || 'light');
  const [dietStyle, setDietStyle] = useState(profile.routine?.dietStyle || 'balanced');
  const [freeTime, setFreeTime] = useState(schedule?.freeTime || 'm30_60');
  const [restPreference, setRestPreference] = useState(schedule?.restPreference || 'evenings');

  const handleSave = async () => {
    const nextSchedule = { jobType, workHours, freeTime, restPreference };
    await saveSchedule(nextSchedule);
    const updated = await updateProfile({
      routine: {
        ...(profile.routine || {}),
        workType: jobType,
        typicalSleepHours: typicalSleep,
        activityLevel,
        dietStyle,
      },
    });
    onProfileUpdated(updated);
    await onScheduleUpdated();
    Alert.alert('Saved', 'Your routine and goal sizing have been updated.');
  };

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.screen}>
      <SubScreenHeader title="Routine and lifestyle" onBack={onBack} />
      <Card>
        <OptionRow label="Work or study type" options={WORK_OPTIONS} value={jobType} onChange={setJobType} />
        <NumberStepper label="Usual work or study hours" value={workHours} onChange={setWorkHours} min={0} max={14} step={1} unit="hrs" />
        <NumberStepper label="Typical sleep hours" value={typicalSleep} onChange={setTypicalSleep} min={3} max={12} step={0.5} unit="hrs" />
        <OptionRow label="Usual activity level" options={ACT_OPTIONS} value={activityLevel} onChange={setActivityLevel} />
        <OptionRow label="Usual food style" options={DIET_OPTIONS} value={dietStyle} onChange={setDietStyle} />
        <OptionRow label="Free time per day (for goal sizing)" options={FREE_TIME_OPTIONS} value={freeTime} onChange={setFreeTime} />
        <OptionRow label="Rest preference" options={REST_OPTIONS} value={restPreference} onChange={setRestPreference} />
        <Button title="Save Routine" onPress={handleSave} />
      </Card>
    </ScrollView>
  );
}

export function AchievementsPlaceholderScreen({ onBack }) {
  const colors = useThemeColors();
  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.screen}>
      <SubScreenHeader title="Achievements and rewards" onBack={onBack} />
      <Card style={{ alignItems: 'center', paddingVertical: SPACING.xl }}>
        <Ionicons name="ribbon-outline" size={34} color={colors.primary} style={{ marginBottom: SPACING.sm }} />
        <Text style={[TYPOGRAPHY.headline, { color: colors.textPrimary, marginBottom: 4 }]}>
          Coming soon
        </Text>
        <Text style={[TYPOGRAPHY.subhead, { color: colors.textSecondary, textAlign: 'center' }]}>
          Quiet, gain-only milestones and character rewards will live here—never any pressure or progress bars.
        </Text>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flexGrow: 1,
    paddingHorizontal: SPACING.screenPadding,
    paddingTop: 52,
    paddingBottom: SPACING.xxl,
  },
  header: { marginBottom: SPACING.lg },
  backBtn: {
    minHeight: MIN_TAP_SIZE,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  card: { marginBottom: SPACING.lg },
  toggleRow: {
    minHeight: MIN_TAP_SIZE,
    borderRadius: RADII.input,
    paddingHorizontal: SPACING.md,
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  bmiBox: {
    borderRadius: RADII.input,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
});
