// components/ChatLogBar.js
// Guided check-in prompt box on Domi:
//   - Multiline input for meals (breakfast, lunch, snack, dinner), sleep, water, movement & mood
//   - Live coverage pills showing what is already captured for today's food & wellness chart
//   - Quick-tap meal & wellness templates (respects Teen Mode & Safe Mode)

import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { parseLogText } from '../engine/parser';
import { useThemeColors, SPACING, RADII, TYPOGRAPHY, MIN_TAP_SIZE, CARD_SHADOW } from '../theme/theme';
import { triggerLightHaptic } from '../utils/haptics';

const COVERAGE_ITEMS = [
  { key: 'breakfast', label: 'Breakfast' },
  { key: 'lunch', label: 'Lunch' },
  { key: 'snack', label: 'Snack' },
  { key: 'dinner', label: 'Dinner' },
  { key: 'sleep', label: 'Sleep' },
  { key: 'water', label: 'Water' },
  { key: 'movement', label: 'Movement' },
  { key: 'mood', label: 'Mood' },
];

export default function ChatLogBar({
  onSubmitText,
  onOpenFullEditor,
  isTeen = false,
  isSafe = false,
  todayEntry = null,
}) {
  const colors = useThemeColors();
  const [text, setText] = useState('');

  const quickChips = useMemo(
    () => [
      { key: 'breakfast', label: 'Breakfast', template: 'Breakfast: poha, milk' },
      { key: 'lunch', label: 'Lunch', template: 'Lunch: roti, dal, sabzi' },
      { key: 'snack', label: 'Snack', template: 'Snack: fruit, nuts' },
      { key: 'dinner', label: 'Dinner', template: 'Dinner: rice, rajma, salad' },
      { key: 'sleep', label: 'Sleep', template: 'Slept 7.5 hours' },
      {
        key: 'activity',
        label: 'Movement',
        template: isSafe ? 'Light walk 20 minutes' : 'Walked 25 minutes',
      },
      { key: 'water', label: 'Water', template: '6 glasses of water' },
      { key: 'mood', label: 'Mood', template: 'Feeling calm' },
    ],
    [isSafe]
  );

  // Lightweight live preview so users see which meal/day details are captured
  const liveParsed = useMemo(
    () => (text.trim() ? parseLogText(text, { isTeen }) : null),
    [text, isTeen]
  );

  const coveredMap = useMemo(() => {
    const m = todayEntry?.meals || {};
    const pm = liveParsed?.meals || {};
    return {
      breakfast: Boolean(pm.breakfast || m.breakfast),
      lunch: Boolean(pm.lunch || m.lunch),
      snack: Boolean(pm.snack || m.snack),
      dinner: Boolean(pm.dinner || m.dinner),
      sleep: liveParsed?.sleepHours !== null && liveParsed?.sleepHours !== undefined
        ? true
        : Boolean(todayEntry?.sleepHours),
      water: liveParsed?.waterGlasses !== null && liveParsed?.waterGlasses !== undefined
        ? true
        : Boolean(todayEntry?.waterGlasses),
      movement: Boolean(
        liveParsed?.activityLevel ||
          liveParsed?.steps ||
          (todayEntry?.activityLevel && todayEntry.activityLevel !== 'none') ||
          todayEntry?.steps
      ),
      mood: Boolean(liveParsed?.mood || todayEntry?.mood),
    };
  }, [liveParsed, todayEntry]);

  const handleSend = () => {
    const trimmed = text.trim();
    if (!trimmed) {
      onOpenFullEditor?.();
      return;
    }
    triggerLightHaptic();
    onSubmitText(trimmed);
    setText('');
  };

  const handleChipPress = (chip) => {
    triggerLightHaptic();
    setText((prev) => (prev.trim() ? `${prev.trim()}. ${chip.template}` : chip.template));
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.surface,
          borderRadius: RADII.card,
          ...CARD_SHADOW,
          shadowColor: colors.shadow,
        },
      ]}
    >
      <Text style={[TYPOGRAPHY.subhead, { color: colors.textPrimary, fontWeight: '600', marginBottom: 2 }]}>
        What did you eat, do, or feel today?
      </Text>
      <Text style={[TYPOGRAPHY.caption, { color: colors.textSecondary, marginBottom: SPACING.sm }]}>
        Include breakfast, lunch, snacks, dinner, water, sleep, or movement for an accurate food &amp; wellness chart.
      </Text>

      {/* Live coverage strip */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.coverageRow}
      >
        {COVERAGE_ITEMS.map((item) => {
          const done = coveredMap[item.key];
          return (
            <View
              key={item.key}
              style={[
                styles.coveragePill,
                {
                  backgroundColor: done ? colors.surfaceTint : colors.background,
                  borderColor: done ? colors.primarySoft : colors.divider,
                },
              ]}
            >
              <Text
                style={[
                  TYPOGRAPHY.caption,
                  { color: done ? colors.primary : colors.textTertiary, fontSize: 11 },
                ]}
              >
                {done ? '✓ ' : ''}
                {item.label}
              </Text>
            </View>
          );
        })}
      </ScrollView>

      {/* Quick-insert meal & habit chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsRow}
      >
        {quickChips.map((chip) => (
          <TouchableOpacity
            key={chip.key}
            style={[styles.chip, { backgroundColor: colors.surfaceTint }]}
            onPress={() => handleChipPress(chip)}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel={`Add ${chip.label}`}
          >
            <Text style={[TYPOGRAPHY.caption, { color: colors.primary }]}>
              + {chip.label}
            </Text>
          </TouchableOpacity>
        ))}
        <TouchableOpacity
          style={[
            styles.chip,
            { backgroundColor: colors.background, borderWidth: 1, borderColor: colors.border },
          ]}
          onPress={() => {
            triggerLightHaptic();
            onOpenFullEditor?.();
          }}
          activeOpacity={0.75}
          accessibilityRole="button"
          accessibilityLabel="Open full form"
        >
          <Text style={[TYPOGRAPHY.caption, { color: colors.textSecondary }]}>
            Full form
          </Text>
        </TouchableOpacity>
      </ScrollView>

      <View style={styles.inputRow}>
        <TextInput
          style={[
            styles.input,
            TYPOGRAPHY.subhead,
            {
              backgroundColor: colors.background,
              borderColor: colors.border,
              color: colors.textPrimary,
            },
          ]}
          value={text}
          onChangeText={setText}
          multiline
          placeholder="e.g. Breakfast poha & curd, lunch roti dal palak, 7h sleep, 6 glasses water..."
          placeholderTextColor={colors.textTertiary}
          accessibilityLabel="Daily food and wellness prompt"
        />
        <TouchableOpacity
          style={[styles.sendBtn, { backgroundColor: colors.primary }]}
          onPress={handleSend}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Send log"
        >
          <Ionicons name="arrow-up" size={20} color={colors.white} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  coverageRow: {
    gap: 6,
    paddingBottom: SPACING.sm,
  },
  coveragePill: {
    borderRadius: RADII.chip,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  chipsRow: {
    gap: SPACING.sm,
    paddingBottom: SPACING.sm,
  },
  chip: {
    minHeight: 36,
    borderRadius: RADII.chip,
    paddingHorizontal: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: SPACING.sm,
  },
  input: {
    flex: 1,
    minHeight: 54,
    maxHeight: 110,
    borderWidth: 1,
    borderRadius: RADII.button,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    textAlignVertical: 'top',
  },
  sendBtn: {
    width: MIN_TAP_SIZE,
    height: MIN_TAP_SIZE,
    borderRadius: MIN_TAP_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
