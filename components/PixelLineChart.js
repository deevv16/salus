// components/PixelLineChart.js
// Clean SVG line chart with thin lines, soft gradient fill under the line,
// rounded points, light horizontal gridlines, and readable axis labels.

import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, {
  Path,
  Circle,
  Line,
  Defs,
  LinearGradient as SvgGradient,
  Stop,
} from 'react-native-svg';
import { useThemeColors, TYPOGRAPHY } from '../theme/theme';

export default function PixelLineChart({
  points = [],
  height = 136,
  compact = false,
  strokeColor,
}) {
  const colors = useThemeColors();
  const [width, setWidth] = useState(compact ? 88 : 280);
  const lineColor = strokeColor || colors.primary;

  const data = points.length > 0 ? points : [50, 50];
  const padX = compact ? 4 : 12;
  const padY = compact ? 6 : 14;
  const plotWidth = Math.max(20, width - padX * 2 - (compact ? 0 : 26));
  const plotHeight = Math.max(12, height - padY * 2);

  const coords = data.map((val, idx) => {
    const x =
      data.length === 1
        ? padX + plotWidth / 2
        : padX + (idx / (data.length - 1)) * plotWidth;
    const clamped = Math.max(0, Math.min(100, Number(val)));
    const y = padY + (1 - clamped / 100) * plotHeight;
    return { x, y };
  });

  const linePath = coords
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ');

  const areaPath =
    coords.length > 0
      ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(
          padY + plotHeight
        ).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(padY + plotHeight).toFixed(
          1
        )} Z`
      : '';

  return (
    <View
      style={[styles.container, { height }]}
      onLayout={(e) => {
        const measured = e.nativeEvent.layout.width;
        if (measured > 0) setWidth(measured);
      }}
    >
      <Svg width={width} height={height}>
        <Defs>
          <SvgGradient id="chartFill" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={lineColor} stopOpacity="0.22" />
            <Stop offset="100%" stopColor={lineColor} stopOpacity="0.01" />
          </SvgGradient>
        </Defs>

        {/* Light gridlines for full chart */}
        {!compact
          ? [0, 0.5, 1].map((ratio, idx) => {
              const y = padY + ratio * plotHeight;
              return (
                <Line
                  key={idx}
                  x1={padX}
                  y1={y}
                  x2={padX + plotWidth}
                  y2={y}
                  stroke={colors.divider}
                  strokeWidth={1}
                />
              );
            })
          : null}

        {/* Gradient fill under line */}
        {areaPath ? <Path d={areaPath} fill="url(#chartFill)" /> : null}

        {/* Thin crisp line */}
        {linePath ? (
          <Path
            d={linePath}
            fill="none"
            stroke={lineColor}
            strokeWidth={compact ? 2 : 2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : null}

        {/* Rounded data points */}
        {!compact
          ? coords.map((pt, idx) => (
              <Circle
                key={idx}
                cx={pt.x}
                cy={pt.y}
                r={4}
                fill={colors.surface}
                stroke={lineColor}
                strokeWidth={2}
              />
            ))
          : null}
      </Svg>

      {!compact ? (
        <View style={styles.axisLabels}>
          <Text style={[TYPOGRAPHY.caption, { color: colors.textTertiary }]}>0</Text>
          <Text style={[TYPOGRAPHY.caption, { color: colors.textTertiary }]}>50</Text>
          <Text style={[TYPOGRAPHY.caption, { color: colors.textTertiary }]}>100</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    position: 'relative',
  },
  axisLabels: {
    position: 'absolute',
    right: 0,
    top: 6,
    bottom: 6,
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    flexDirection: 'column-reverse',
  },
});
