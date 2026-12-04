// components/TipBoxCard.js
// "A little better": shows ONE small practical tip at a time from messages.json
// with an "Another idea" button to cycle through tips.

import React, { useState } from 'react';
import { Text, StyleSheet } from 'react-native';
import Card from './Card';
import Button from './Button';
import { useThemeColors, SPACING, TYPOGRAPHY } from '../theme/theme';

export default function TipBoxCard({ tips = [] }) {
  const colors = useThemeColors();
  const [idx, setIdx] = useState(0);

  if (!tips || tips.length === 0) return null;
  const current = tips[idx % tips.length];

  return (
    <Card tinted style={styles.card}>
      <Text style={[TYPOGRAPHY.caption, { color: colors.primary, marginBottom: 4 }]}>
        A LITTLE BETTER
      </Text>
      <Text style={[TYPOGRAPHY.callout, { color: colors.textPrimary, marginBottom: SPACING.md }]}>
        {current.text}
      </Text>
      {tips.length > 1 ? (
        <Button
          title="Another idea"
          variant="secondary"
          pill
          onPress={() => setIdx((i) => (i + 1) % tips.length)}
        />
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: SPACING.lg,
  },
});
