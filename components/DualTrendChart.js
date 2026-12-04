// components/DualTrendChart.js
// Week / Month segmented control + smooth dual-line SVG chart for BODY and MIND.
// Unlogged days are skipped completely (never drawn as zeros).

import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Svg, { Path, Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import Card from './Card';
import { useThemeColors, SPACING, RADII, TYPOGRAPHY, MIN_TAP_SIZE } from '../theme/theme';
import { triggerLightHaptic } from '../utils/haptics';

const PERIODS = [
  { key: 'week', label: 'Week' },
  { key: 'month', label: 'Month' },
];

export default function DualTrendChart({ chartSeries }) {
  const colors = useThemeColors();
  const [period, setPeriod] = useState('week');
  const [width, setWidth] = useState(280);

  const series = (chartSeries && chartSeries[period]) || [];
  const height = 140;
  const padX = 12;
  const padY = 14;
  const plotW = Math.max(20, width - padX * 2);
  const plotH = height - padY * 2;

  const mindColor = '#4A90A4';

  const makeCoords = (key) =>
    series.map((pt, idx) => {
      const x =
        series.length === 1
          ? padX + plotW / 2
          : padX + (idx / (series.length - 1)) * plotW;
      const val = Math.max(0, Math.min(100, Number(pt[key] ?? 50)));
      const y = padY + (1 - val / 100) * plotH;
      return { x, y };
    });

  const bodyCoords = makeCoords('body');
  const mindCoords = makeCoords('mind');

  const toPath = (coords) =>
    coords
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(' ');

  const bodyPath = toPath(bodyCoords);
  const mindPath = toPath(mindCoords);
  const bodyArea =
    bodyCoords.length > 1
      ? `${bodyPath} L ${bodyCoords[bodyCoords.length - 1].x.toFixed(1)} ${(padY + plotH).toFixed(1)} L ${bodyCoords[0].x.toFixed(1)} ${(padY + plotH).toFixed(1)} Z`
      : '';

  return (
    <Card style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={[TYPOGRAPHY.headline, { color: colors.textPrimary }]}>
          Body & Mind trend
        </Text>
        <View style={[styles.segWrap, { backgroundColor: colors.background }]}>
          {PERIODS.map((p) => {
            const active = period === p.key;
            return (
              <TouchableOpacity
                key={p.key}
                style={[styles.segBtn, active ? { backgroundColor: colors.primary } : null]}
                onPress={() => {
                  triggerLightHaptic();
                  setPeriod(p.key);
                }}
              >
                <Text
                  style={[
                    TYPOGRAPHY.caption,
                    { color: active ? colors.white : colors.textSecondary },
                  ]}
                >
                  {p.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {series.length < 2 ? (
        <View style={styles.emptyBox}>
          <Text style={[TYPOGRAPHY.subhead, { color: colors.textSecondary, textAlign: 'center' }]}>
            Log at least 2 days in this period to see your trend line.
          </Text>
        </View>
      ) : (
        <View
          style={{ height }}
          onLayout={(e) => {
            const w = e.nativeEvent.layout.width;
            if (w > 0) setWidth(w);
          }}
        >
          <Svg width={width} height={height}>
            <Defs>
              <LinearGradient id="bodyFill" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0%" stopColor={colors.primary} stopOpacity="0.18" />
                <Stop offset="100%" stopColor={colors.primary} stopOpacity="0.01" />
              </LinearGradient>
            </Defs>

            {bodyArea ? <Path d={bodyArea} fill="url(#bodyFill)" /> : null}

            <Path
              d={bodyPath}
              fill="none"
              stroke={colors.primary}
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <Path
              d={mindPath}
              fill="none"
              stroke={mindColor}
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {bodyCoords.map((p, i) => (
              <Circle key={`b-${i}`} cx={p.x} cy={p.y} r={3.5} fill={colors.surface} stroke={colors.primary} strokeWidth={2} />
            ))}
            {mindCoords.map((p, i) => (
              <Circle key={`m-${i}`} cx={p.x} cy={p.y} r={3.5} fill={colors.surface} stroke={mindColor} strokeWidth={2} />
            ))}
          </Svg>
        </View>
      )}

      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: colors.primary }]} />
          <Text style={[TYPOGRAPHY.caption, { color: colors.textSecondary }]}>BODY</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: mindColor }]} />
          <Text style={[TYPOGRAPHY.caption, { color: colors.textSecondary }]}>MIND</Text>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: SPACING.lg },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  segWrap: {
    flexDirection: 'row',
    borderRadius: RADII.button,
    padding: 3,
  },
  segBtn: {
    minHeight: 34,
    paddingHorizontal: SPACING.md,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyBox: {
    minHeight: 90,
    justifyContent: 'center',
    paddingHorizontal: SPACING.md,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: SPACING.lg,
    marginTop: SPACING.sm,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});
