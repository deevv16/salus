// screens/LogTodayScreen.js
// Quick-tap daily check-in refactored to modern Card, Button, TYPOGRAPHY, and Ionicons.

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import Card from '../components/Card';
import Button from '../components/Button';
import NumberStepper from '../components/NumberStepper';
import OptionRow from '../components/OptionRow';
import HabitHistoryCalendar from '../components/HabitHistoryCalendar';
import { useThemeColors, SPACING, RADII, TYPOGRAPHY, MIN_TAP_SIZE } from '../theme/theme';
import { getTodayDateKey, loadAllEntries, saveDailyEntry } from '../storage/sqliteDb';
import { triggerLightHaptic } from '../utils/haptics';
import { isSafeModeActive } from '../engine/profileModes';

const MEAL_OPTIONS = [
  { value: 'healthy', label: 'Healthy' },
  { value: 'average', label: 'Average' },
  { value: 'junk', label: 'Junk' },
  { value: 'skipped', label: 'Skipped' },
];

const ACTIVITY_OPTIONS = [
  { value: 'none', label: 'None' },
  { value: 'light', label: 'Light walk' },
  { value: 'moderate', label: 'Moderate' },
  { value: 'intense', label: 'Intense' },
];

const MOOD_OPTIONS = [
  { value: 'low', label: 'Low' },
  { value: 'calm', label: 'Calm' },
  { value: 'okay', label: 'Okay' },
  { value: 'good', label: 'Good' },
  { value: 'great', label: 'Great' },
];

const STEP_PRESETS = [2000, 5000, 8000, 10000];

export default function LogTodayScreen({ profile, onSaved, onCancel }) {
  const colors = useThemeColors();
  const isTeen = Boolean(profile?.teenMode || (profile?.age >= 13 && profile?.age <= 17));
  const isSafe = isSafeModeActive(profile || {});
  const activityOptions = isSafe
    ? ACTIVITY_OPTIONS.filter((o) => o.value !== 'intense')
    : ACTIVITY_OPTIONS;
  const [selectedDate, setSelectedDate] = useState(getTodayDateKey());
  const [allLogs, setAllLogs] = useState({});

  const [sleepHours, setSleepHours] = useState(7);
  const [waterGlasses, setWaterGlasses] = useState(6);
  const [breakfast, setBreakfast] = useState('average');
  const [lunch, setLunch] = useState('average');
  const [dinner, setDinner] = useState('average');
  const [activityLevel, setActivityLevel] = useState('none');
  const [activityMinutes, setActivityMinutes] = useState('');
  const [steps, setSteps] = useState('');
  const [mood, setMood] = useState('okay');
  const [cigarettes, setCigarettes] = useState(0);
  const [alcoholicDrinks, setAlcoholicDrinks] = useState(0);
  const [junkFoodCount, setJunkFoodCount] = useState(0);
  const [isSaving, setIsSaving] = useState(false);

  const loadEntryIntoForm = (logsMap, dateKey) => {
    const entry = logsMap[dateKey];
    setSleepHours(entry?.sleepHours ?? 7);
    setWaterGlasses(entry?.waterGlasses ?? 6);
    setBreakfast(entry?.meals?.breakfast ?? 'average');
    setLunch(entry?.meals?.lunch ?? 'average');
    setDinner(entry?.meals?.dinner ?? 'average');
    setActivityLevel(entry?.activityLevel ?? 'none');
    setActivityMinutes(entry?.activityMinutes ? String(entry.activityMinutes) : '');
    setSteps(entry?.steps ? String(entry.steps) : '');
    setMood(entry?.mood ?? 'okay');
    setCigarettes(entry?.cigarettes ?? 0);
    setAlcoholicDrinks(entry?.alcoholicDrinks ?? 0);
    setJunkFoodCount(entry?.junkFoodCount ?? 0);
  };

  useEffect(() => {
    async function init() {
      const logs = await loadAllEntries();
      setAllLogs(logs);
      loadEntryIntoForm(logs, selectedDate);
    }
    init();
  }, []);

  const handleSelectDate = (dateKey) => {
    setSelectedDate(dateKey);
    loadEntryIntoForm(allLogs, dateKey);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const parsedMinutes = activityMinutes.trim() ? Number(activityMinutes) : null;
      const parsedSteps = steps.trim() ? Number(steps) : null;

      const entry = {
        ...(allLogs[selectedDate] || {}),
        sleepHours,
        waterGlasses,
        meals: { breakfast, lunch, dinner },
        activityLevel,
        activityMinutes:
          activityLevel !== 'none' && parsedMinutes && !Number.isNaN(parsedMinutes)
            ? parsedMinutes
            : null,
        steps: parsedSteps && !Number.isNaN(parsedSteps) ? parsedSteps : null,
        mood,
        cigarettes,
        alcoholicDrinks,
        junkFoodCount,
      };

      const saved = await saveDailyEntry(selectedDate, entry);
      setAllLogs((prev) => ({ ...prev, [selectedDate]: saved }));

      let actionAnim = 'idle';
      if (activityLevel !== 'none') actionAnim = 'workout';
      else if (waterGlasses >= 6) actionAnim = 'drink';
      else if (breakfast === 'healthy' || lunch === 'healthy' || dinner === 'healthy') {
        actionAnim = 'eat';
      }

      if (onSaved) onSaved(actionAnim);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.screen, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {onCancel ? (
          <TouchableOpacity
            onPress={() => {
              triggerLightHaptic();
              onCancel();
            }}
            style={styles.backBtn}
          >
            <Ionicons name="chevron-back" size={20} color={colors.primary} />
            <Text style={[TYPOGRAPHY.callout, { color: colors.primary, marginLeft: 2 }]}>
              Back
            </Text>
          </TouchableOpacity>
        ) : null}

        <Text style={[TYPOGRAPHY.largeTitle, { color: colors.textPrimary }]}>
          Daily Log
        </Text>
        <Text style={[TYPOGRAPHY.subhead, { color: colors.textSecondary, marginBottom: SPACING.lg }]}>
          Editing: {selectedDate === getTodayDateKey() ? `${selectedDate} (Today)` : selectedDate}
        </Text>

        <HabitHistoryCalendar
          allLogs={allLogs}
          selectedDate={selectedDate}
          onSelectDate={handleSelectDate}
        />

        <Card>
          <NumberStepper
            label="Sleep last night"
            value={sleepHours}
            onChange={setSleepHours}
            min={0}
            max={12}
            step={0.5}
            unit="hrs"
          />

          <NumberStepper
            label="Water"
            value={waterGlasses}
            onChange={setWaterGlasses}
            min={0}
            max={15}
            step={1}
            unit="glasses"
          />

          <Text style={[TYPOGRAPHY.headline, { color: colors.textPrimary, marginBottom: SPACING.sm }]}>
            Meals
          </Text>
          <OptionRow label="Breakfast" options={MEAL_OPTIONS} value={breakfast} onChange={setBreakfast} />
          <OptionRow label="Lunch" options={MEAL_OPTIONS} value={lunch} onChange={setLunch} />
          <OptionRow label="Dinner" options={MEAL_OPTIONS} value={dinner} onChange={setDinner} />

          <Text style={[TYPOGRAPHY.headline, { color: colors.textPrimary, marginTop: SPACING.sm, marginBottom: SPACING.sm }]}>
            Activity
          </Text>
          <OptionRow options={activityOptions} value={activityLevel} onChange={setActivityLevel} />

          {activityLevel !== 'none' ? (
            <View style={{ marginBottom: SPACING.md }}>
              <Text style={[TYPOGRAPHY.footnote, { color: colors.textSecondary, marginBottom: 6 }]}>
                Minutes (optional)
              </Text>
              <TextInput
                style={[
                  styles.textInput,
                  TYPOGRAPHY.body,
                  {
                    backgroundColor: colors.background,
                    borderColor: colors.border,
                    color: colors.textPrimary,
                  },
                ]}
                value={activityMinutes}
                onChangeText={setActivityMinutes}
                placeholder="e.g. 30"
                placeholderTextColor={colors.textTertiary}
                keyboardType="numeric"
                maxLength={4}
              />
            </View>
          ) : null}

          <Text style={[TYPOGRAPHY.headline, { color: colors.textPrimary, marginTop: SPACING.sm, marginBottom: SPACING.sm }]}>
            Steps (Optional)
          </Text>
          <View style={styles.presetRow}>
            {STEP_PRESETS.map((preset) => {
              const active = Number(steps) === preset;
              return (
                <TouchableOpacity
                  key={preset}
                  style={[
                    styles.presetChip,
                    {
                      backgroundColor: active ? colors.primary : colors.background,
                      borderColor: active ? colors.primary : colors.border,
                    },
                  ]}
                  onPress={() => {
                    triggerLightHaptic();
                    setSteps(String(preset));
                  }}
                >
                  <Text
                    style={[
                      TYPOGRAPHY.footnote,
                      {
                        color: active ? colors.white : colors.textPrimary,
                        fontWeight: '600',
                      },
                    ]}
                  >
                    {preset / 1000}k
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
          <TextInput
            style={[
              styles.textInput,
              TYPOGRAPHY.body,
              {
                backgroundColor: colors.background,
                borderColor: colors.border,
                color: colors.textPrimary,
                marginBottom: SPACING.lg,
              },
            ]}
            value={steps}
            onChangeText={setSteps}
            placeholder="Or type exact steps (e.g. 6400)"
            placeholderTextColor={colors.textTertiary}
            keyboardType="numeric"
            maxLength={6}
          />

          <Text style={[TYPOGRAPHY.headline, { color: colors.textPrimary, marginBottom: SPACING.sm }]}>
            Mood
          </Text>
          <OptionRow options={MOOD_OPTIONS} value={mood} onChange={setMood} />

          <Text style={[TYPOGRAPHY.headline, { color: colors.textPrimary, marginTop: SPACING.sm, marginBottom: SPACING.sm }]}>
            Habits to keep an eye on (Optional)
          </Text>
          {!isTeen ? (
            <>
              <NumberStepper label="Cigarettes" value={cigarettes} onChange={setCigarettes} min={0} max={40} step={1} />
              <NumberStepper label="Alcoholic drinks" value={alcoholicDrinks} onChange={setAlcoholicDrinks} min={0} max={20} step={1} />
            </>
          ) : null}
          <NumberStepper label="Extra junk food items" value={junkFoodCount} onChange={setJunkFoodCount} min={0} max={15} step={1} />

          {!isTeen && alcoholicDrinks >= 4 ? (
            <View style={[styles.safetyBox, { backgroundColor: colors.amberBg, borderColor: colors.amberBorder }]}>
              <Text style={[TYPOGRAPHY.footnote, { color: colors.textPrimary }]}>
                If you drink heavily most days, stopping suddenly can be unsafe for some people. Consider talking to a doctor or local support service before making a sudden stop.
              </Text>
            </View>
          ) : null}

          <View style={{ marginTop: SPACING.md }}>
            <Button
              title={isSaving ? 'Saving...' : 'Save Log'}
              onPress={handleSave}
              disabled={isSaving}
            />
          </View>
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: SPACING.screenPadding,
    paddingTop: 52,
    paddingBottom: SPACING.xxl,
  },
  backBtn: {
    minHeight: MIN_TAP_SIZE,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  presetRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  presetChip: {
    flex: 1,
    minHeight: MIN_TAP_SIZE,
    borderWidth: 1,
    borderRadius: RADII.button,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textInput: {
    minHeight: MIN_TAP_SIZE,
    borderWidth: 1,
    borderRadius: RADII.input,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  safetyBox: {
    borderWidth: 1,
    borderRadius: RADII.input,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
});
