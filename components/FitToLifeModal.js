// components/FitToLifeModal.js
// Friendly "Fit it to your life" quick-tap step shown when creating a goal.
// Prefills from saved user_schedule / onboarding routine and saves to SQLite.

import React, { useState } from 'react';
import { View, Text, Modal, ScrollView, StyleSheet } from 'react-native';
import OptionRow from './OptionRow';
import NumberStepper from './NumberStepper';
import Button from './Button';
import { useThemeColors, SPACING, RADII, TYPOGRAPHY, CARD_SHADOW } from '../theme/theme';

const JOB_OPTIONS = [
  { value: 'desk', label: 'Desk' },
  { value: 'on_feet', label: 'On my feet' },
  { value: 'night_shift', label: 'Night shift' },
  { value: 'student', label: 'Student' },
  { value: 'not_working', label: 'Not working' },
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

export default function FitToLifeModal({
  visible,
  initialSchedule,
  goalTitle,
  onConfirm,
  onCancel,
}) {
  const colors = useThemeColors();
  const [jobType, setJobType] = useState(initialSchedule?.jobType || 'desk');
  const [workHours, setWorkHours] = useState(initialSchedule?.workHours ?? 8);
  const [freeTime, setFreeTime] = useState(initialSchedule?.freeTime || 'm30_60');
  const [restPreference, setRestPreference] = useState(
    initialSchedule?.restPreference || 'evenings'
  );

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.overlay}>
        <View style={[styles.card, { backgroundColor: colors.surface, ...CARD_SHADOW }]}>
          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={[TYPOGRAPHY.caption, { color: colors.primary, marginBottom: 4 }]}>
              FIT IT TO YOUR LIFE
            </Text>
            <Text style={[TYPOGRAPHY.title, { color: colors.textPrimary, marginBottom: 4 }]}>
              {goalTitle || 'New Goal'}
            </Text>
            <Text style={[TYPOGRAPHY.subhead, { color: colors.textSecondary, marginBottom: SPACING.lg }]}>
              We use this to pick a starting step that actually fits your day.
            </Text>

            <OptionRow
              label="Job or daily routine"
              options={JOB_OPTIONS}
              value={jobType}
              onChange={setJobType}
            />

            <NumberStepper
              label="Usual work or study hours"
              value={workHours}
              onChange={setWorkHours}
              min={0}
              max={14}
              step={1}
              unit="hrs"
            />

            <OptionRow
              label="Free time per day"
              options={FREE_TIME_OPTIONS}
              value={freeTime}
              onChange={setFreeTime}
            />

            <OptionRow
              label="When you prefer to rest"
              options={REST_OPTIONS}
              value={restPreference}
              onChange={setRestPreference}
            />

            <View style={styles.actions}>
              <Button
                title="Start with a tiny step"
                onPress={() =>
                  onConfirm({ jobType, workHours, freeTime, restPreference })
                }
              />
              <View style={{ height: SPACING.xs }} />
              <Button title="Cancel" variant="ghost" onPress={onCancel} />
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(22, 31, 25, 0.45)',
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  card: {
    borderRadius: RADII.card,
    padding: SPACING.lg,
    maxHeight: '85%',
  },
  actions: {
    marginTop: SPACING.md,
  },
});
