// components/ChatLogBar.js
// Bottom chat-style check-in bar on Domi:
//   - Prompt: "What did you eat, do or work on today?"
//   - Quick-tap chips (Sleep, Meal, Activity, Water, Mood)
//   - Free-text input + send button

import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useThemeColors, SPACING, RADII, TYPOGRAPHY, MIN_TAP_SIZE, CARD_SHADOW } from '../theme/theme';
import { triggerLightHaptic } from '../utils/haptics';

const QUICK_CHIPS = [
  { key: 'sleep', label: 'Sleep', template: 'Slept 7.5 hours' },
  { key: 'meal', label: 'Meal', template: 'Lunch: rice, dal, spinach' },
  { key: 'activity', label: 'Activity', template: 'Walked 25 minutes' },
  { key: 'water', label: 'Water', template: '6 glasses of water' },
  { key: 'mood', label: 'Mood', template: 'Feeling calm' },
];

export default function ChatLogBar({ onSubmitText, onOpenFullEditor }) {
  const colors = useThemeColors();
  const [text, setText] = useState('');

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
    setText((prev) => (prev.trim() ? `${prev.trim()}, ${chip.template}` : chip.template));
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
      <Text style={[TYPOGRAPHY.subhead, { color: colors.textSecondary, marginBottom: SPACING.sm }]}>
        What did you eat, do or work on today?
      </Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsRow}
      >
        {QUICK_CHIPS.map((chip) => (
          <TouchableOpacity
            key={chip.key}
            style={[styles.chip, { backgroundColor: colors.surfaceTint }]}
            onPress={() => handleChipPress(chip)}
            activeOpacity={0.75}
          >
            <Text style={[TYPOGRAPHY.caption, { color: colors.primary }]}>
              + {chip.label}
            </Text>
          </TouchableOpacity>
        ))}
        <TouchableOpacity
          style={[styles.chip, { backgroundColor: colors.background, borderWidth: 1, borderColor: colors.border }]}
          onPress={() => {
            triggerLightHaptic();
            onOpenFullEditor?.();
          }}
          activeOpacity={0.75}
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
          placeholder="e.g. Slept 7h, lunch rice dal, walked 20m..."
          placeholderTextColor={colors.textTertiary}
          returnKeyType="send"
          onSubmitEditing={handleSend}
        />
        <TouchableOpacity
          style={[styles.sendBtn, { backgroundColor: colors.primary }]}
          onPress={handleSend}
          activeOpacity={0.8}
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
  chipsRow: {
    gap: SPACING.sm,
    paddingBottom: SPACING.sm,
  },
  chip: {
    minHeight: 34,
    borderRadius: RADII.chip,
    paddingHorizontal: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  input: {
    flex: 1,
    minHeight: MIN_TAP_SIZE,
    borderWidth: 1,
    borderRadius: RADII.button,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  sendBtn: {
    width: MIN_TAP_SIZE,
    height: MIN_TAP_SIZE,
    borderRadius: MIN_TAP_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
