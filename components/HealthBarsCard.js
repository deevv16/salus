// components/HealthBarsCard.js
// Top of Progress tab: two pixel-style segmented bars (BODY and MIND),
// small character head beside each bar, soft green/amber colors (never red),
// clear disclaimer + info icon, and a friendly empty state under 3 logged days.

import React from 'react';
import { View, Text, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import Card from './Card';
import PixelCharacterHead from './PixelCharacterHead';
import { useThemeColors, SPACING, RADII, TYPOGRAPHY, MIN_TAP_SIZE } from '../theme/theme';
import { triggerLightHaptic } from '../utils/haptics';

const SEGMENTS = 10;

function SegmentedBar({ label, iconName, bar, customization, colors }) {
  const filledCount = Math.max(1, Math.round((bar.value / 100) * SEGMENTS));
  const isResting = bar.status === 'resting';
  const fillColor = isResting ? colors.amberText : colors.primary;
  const badgeBg = isResting ? colors.amberBg : colors.surfaceTint;

  // Map bar value to a mini head expression state
  const headState = {
    energy: bar.value,
    sleep: bar.value,
    mood: bar.value,
    fitness: bar.value,
    nutrition: bar.value,
    hydration: bar.value,
  };

  const statusLabel =
    bar.status === 'rising' ? 'Rising' : isResting ? 'Resting' : 'Steady';

  return (
    <View style={styles.barBlock}>
      <View style={styles.barHeader}>
        <View style={styles.labelLeft}>
          <PixelCharacterHead
            characterState={headState}
            customization={customization}
            pixelSize={2}
          />
          <Ionicons name={iconName} size={18} color={fillColor} style={{ marginLeft: 8, marginRight: 6 }} />
          <Text style={[TYPOGRAPHY.headline, { color: colors.textPrimary }]}>{label}</Text>
        </View>

        <View style={[styles.statusChip, { backgroundColor: badgeBg }]}>
          <Text style={[TYPOGRAPHY.caption, { color: fillColor }]}>
            {statusLabel} • {bar.value}
          </Text>
        </View>
      </View>

      {/* Crisp pixel-style segmented bar */}
      <View style={styles.segmentsRow}>
        {Array.from({ length: SEGMENTS }).map((_, idx) => {
          const filled = idx < filledCount;
          return (
            <View
              key={idx}
              style={[
                styles.segment,
                {
                  backgroundColor: filled ? fillColor : colors.background,
                  borderColor: filled ? fillColor : colors.border,
                },
              ]}
            />
          );
        })}
      </View>
    </View>
  );
}

export default function HealthBarsCard({
  hasEnoughForBars,
  emptyMessage,
  bodyBar,
  mindBar,
  customization,
}) {
  const colors = useThemeColors();

  if (!hasEnoughForBars) {
    return (
      <Card style={styles.emptyCard}>
        <Ionicons name="leaf-outline" size={32} color={colors.primary} style={{ marginBottom: SPACING.sm }} />
        <Text style={[TYPOGRAPHY.headline, { color: colors.textPrimary, marginBottom: 4 }]}>
          Salus is still getting to know you
        </Text>
        <Text style={[TYPOGRAPHY.subhead, { color: colors.textSecondary, textAlign: 'center' }]}>
          {emptyMessage}
        </Text>
      </Card>
    );
  }

  const showInfo = () => {
    triggerLightHaptic();
    Alert.alert(
      'About BODY and MIND bars',
      'These bars are gentle estimates smoothed over your last 7 to 14 logged days. One off day never crashes them, and a dip simply means your body or mind is resting.'
    );
  };

  return (
    <Card style={styles.card}>
      <SegmentedBar
        label="BODY"
        iconName="walk-outline"
        bar={bodyBar}
        customization={customization}
        colors={colors}
      />

      <View style={{ height: SPACING.md }} />

      <SegmentedBar
        label="MIND"
        iconName="happy-outline"
        bar={mindBar}
        customization={customization}
        colors={colors}
      />

      <View style={styles.footerRow}>
        <Text style={[TYPOGRAPHY.footnote, { color: colors.textSecondary, flex: 1 }]}>
          Estimates based on what you log, not a medical measurement.
        </Text>
        <TouchableOpacity onPress={showInfo} style={styles.infoBtn} accessibilityLabel="More info about bars">
          <Ionicons name="information-circle-outline" size={20} color={colors.textTertiary} />
        </TouchableOpacity>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  emptyCard: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
    marginBottom: SPACING.lg,
  },
  card: {
    marginBottom: SPACING.lg,
  },
  barBlock: {},
  barHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  labelLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusChip: {
    borderRadius: RADII.chip,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  segmentsRow: {
    flexDirection: 'row',
    gap: 4,
  },
  segment: {
    flex: 1,
    height: 14,
    borderWidth: 1,
    borderRadius: 2, // crisp pixel segments
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.md,
  },
  infoBtn: {
    minWidth: MIN_TAP_SIZE,
    minHeight: MIN_TAP_SIZE,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
});
