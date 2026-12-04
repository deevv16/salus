// components/QuoteSplashOverlay.js
// Non-blocking welcome quote banner shown briefly on app open.
// User can tap Continue anytime; never blocks navigation.

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Card from './Card';
import Button from './Button';
import { useThemeColors, SPACING, TYPOGRAPHY } from '../theme/theme';

export default function QuoteSplashOverlay({ quote, onDismiss }) {
  const colors = useThemeColors();
  if (!quote) return null;

  return (
    <View style={[styles.wrap, { backgroundColor: colors.background }]}>
      <Card tinted style={styles.card}>
        <Text style={[TYPOGRAPHY.callout, { color: colors.textPrimary, textAlign: 'center', marginBottom: SPACING.md }]}>
          “{quote.text}”
        </Text>
        <Text style={[TYPOGRAPHY.footnote, { color: colors.textSecondary, textAlign: 'center', marginBottom: SPACING.lg }]}>
          — {quote.author}
        </Text>
        <Button title="Continue" pill onPress={onDismiss} />
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 50,
    justifyContent: 'center',
    padding: SPACING.screenPadding,
  },
  card: {
    paddingVertical: SPACING.xl,
    paddingHorizontal: SPACING.xl,
  },
});
