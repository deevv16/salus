// components/DebugStatePanel.js
// TEMPORARY DEBUG PANEL — toggles appearance tags directly for testing.
// Hidden behind the 5-tap toggle in You -> About.

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Card from './Card';
import { useThemeColors, SPACING, RADII, TYPOGRAPHY, MIN_TAP_SIZE } from '../theme/theme';

const TAG_TOGGLES = [
  { key: 'eyes', values: ['fresh', 'normal', 'tired', 'dark-circles'] },
  { key: 'posture', values: ['upright', 'neutral', 'slouched'] },
  { key: 'glow', values: ['none', 'soft'] },
  { key: 'expression', values: ['happy', 'calm', 'weary'] },
  { key: 'fitLook', values: ['relaxed', 'active'] },
  { key: 'recoveryShimmer', values: [false, true] },
];

export default function DebugStatePanel({ appearance = {}, onChangeAppearance, onSelectVariant }) {
  const colors = useThemeColors();

  const cycleTag = (key, values) => {
    const curr = appearance[key];
    const idx = values.indexOf(curr);
    const next = values[(idx + 1) % values.length];
    onChangeAppearance?.({ ...appearance, [key]: next });
  };

  return (
    <Card tinted style={styles.container}>
      <Text style={[TYPOGRAPHY.caption, { color: colors.primary, textAlign: 'center', marginBottom: 4 }]}>
        DEBUG: APPEARANCE TAGS (Tap to cycle)
      </Text>

      <View style={styles.presetsRow}>
        {['low', 'normal', 'great'].map((v) => (
          <TouchableOpacity
            key={v}
            style={[styles.presetBtn, { backgroundColor: colors.surface }]}
            onPress={() => onSelectVariant?.(v)}
          >
            <Text style={[TYPOGRAPHY.caption, { color: colors.primary }]}>{v.toUpperCase()}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.tagsWrap}>
        {TAG_TOGGLES.map((t) => (
          <TouchableOpacity
            key={t.key}
            style={[styles.tagBtn, { backgroundColor: colors.surface }]}
            onPress={() => cycleTag(t.key, t.values)}
          >
            <Text style={[TYPOGRAPHY.caption, { color: colors.textPrimary }]}>
              {t.key}: {String(appearance[t.key])}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  container: { width: '100%', marginTop: SPACING.md },
  presetsRow: { flexDirection: 'row', gap: SPACING.xs, marginBottom: SPACING.sm },
  presetBtn: {
    flex: 1,
    minHeight: 36,
    borderRadius: RADII.button,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tagsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.xs },
  tagBtn: {
    minHeight: MIN_TAP_SIZE - 8,
    borderRadius: RADII.chip,
    paddingHorizontal: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
