// components/OutlinedText.js
// Renders crisp outlined text by layering 8 directional stroke copies behind the foreground fill.
// Duplicate stroke layers are hidden from TalkBack so screen readers announce the text once.

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const DIRECTIONS = [
  [-1, -1],
  [0, -1],
  [1, -1],
  [-1, 0],
  [1, 0],
  [-1, 1],
  [0, 1],
  [1, 1],
];

export default function OutlinedText({
  text,
  fontSize = 36,
  strokeWidth = 2,
  fillColor = '#FFFFFF',
  strokeColor = '#000000',
  style,
}) {
  const flat = StyleSheet.flatten(style) || {};
  const sharedTextStyle = {
    fontFamily: flat.fontFamily || 'Inter_700Bold',
    fontSize,
    letterSpacing: flat.letterSpacing ?? 1.4,
    lineHeight: flat.lineHeight ?? Math.round(fontSize * 1.2),
    textAlign: 'center',
  };

  return (
    <View style={styles.wrap}>
      {DIRECTIONS.map(([dx, dy], idx) => (
        <Text
          key={idx}
          importantForAccessibility="no-hide-descendants"
          accessibilityElementsHidden
          style={[
            styles.strokeCopy,
            sharedTextStyle,
            {
              color: strokeColor,
              transform: [{ translateX: dx * strokeWidth }, { translateY: dy * strokeWidth }],
            },
          ]}
        >
          {text}
        </Text>
      ))}
      <Text style={[sharedTextStyle, { color: fillColor }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  strokeCopy: {
    position: 'absolute',
  },
});
