// components/ChangeSomethingCard.js
// "I want to change something": saves a goal DRAFT to SQLite (goal_drafts).
// Runs red-flag check first on free text. Hides "Cut down a habit" in Safe/Teen modes.

import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import Card from './Card';
import Button from './Button';
import { checkRedFlags } from '../engine/redFlagCheck';
import { useThemeColors, SPACING, RADII, TYPOGRAPHY, MIN_TAP_SIZE } from '../theme/theme';
import { triggerLightHaptic } from '../utils/haptics';

const AREAS = [
  { id: 'sleep', label: 'Sleep better' },
  { id: 'move', label: 'Move more' },
  { id: 'meals', label: 'Eat more varied meals' },
  { id: 'habit', label: 'Cut down a habit', hideInRestricted: true },
  { id: 'calm', label: 'Feel calmer' },
];

export default function ChangeSomethingCard({
  isTeen,
  isSafeMode,
  onSaveDraft,
  onRedFlag,
}) {
  const colors = useThemeColors();
  const [selectedArea, setSelectedArea] = useState('sleep');
  const [note, setNote] = useState('');
  const [savedBanner, setSavedBanner] = useState(false);

  const visibleAreas = AREAS.filter(
    (a) => !(a.hideInRestricted && (isTeen || isSafeMode))
  );

  const handleSave = async () => {
    const flag = checkRedFlags(note);
    if (flag.triggered) {
      onRedFlag(flag);
      return;
    }

    await onSaveDraft(selectedArea, note.trim());
    setNote('');
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 3500);
  };

  return (
    <Card style={styles.card}>
      <Text style={[TYPOGRAPHY.headline, { color: colors.textPrimary, marginBottom: 4 }]}>
        I want to change something
      </Text>
      <Text style={[TYPOGRAPHY.subhead, { color: colors.textSecondary, marginBottom: SPACING.md }]}>
        What would you like to change?
      </Text>

      <View style={styles.chipsRow}>
        {visibleAreas.map((area) => {
          const active = selectedArea === area.id;
          return (
            <TouchableOpacity
              key={area.id}
              style={[
                styles.chip,
                {
                  backgroundColor: active ? colors.primary : colors.background,
                  borderColor: active ? colors.primary : colors.border,
                },
              ]}
              onPress={() => {
                triggerLightHaptic();
                setSelectedArea(area.id);
              }}
            >
              <Text
                style={[
                  TYPOGRAPHY.footnote,
                  { color: active ? colors.white : colors.textPrimary, fontWeight: '600' },
                ]}
              >
                {area.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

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
        value={note}
        onChangeText={setNote}
        placeholder="Optional note (e.g. walk after lunch)..."
        placeholderTextColor={colors.textTertiary}
      />

      {savedBanner ? (
        <View style={[styles.savedBox, { backgroundColor: colors.surfaceTint }]}>
          <Text style={[TYPOGRAPHY.footnote, { color: colors.primary }]}>
            Saved. Your Goal tab will turn this into small steps.
          </Text>
        </View>
      ) : null}

      <Button title="Save draft" onPress={handleSave} />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: SPACING.lg },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  chip: {
    minHeight: MIN_TAP_SIZE,
    borderWidth: 1,
    borderRadius: RADII.chip,
    paddingHorizontal: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    minHeight: MIN_TAP_SIZE,
    borderWidth: 1,
    borderRadius: RADII.input,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    marginBottom: SPACING.md,
  },
  savedBox: {
    borderRadius: RADII.input,
    padding: SPACING.sm,
    marginBottom: SPACING.md,
  },
});
