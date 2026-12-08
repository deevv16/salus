// components/RedFlagScreen.js
// Calm, full-screen safety screen for emergency phrases (India 112)
// and low-mood / self-harm support (Tele-MANAS 14416 / 1-800-891-4416).
// Never guesses a diagnosis or says what it might be.

import React from 'react';
import { View, Text, Modal, Linking, StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import Card from './Card';
import Button from './Button';
import { useThemeColors, SPACING, TYPOGRAPHY } from '../theme/theme';

export default function RedFlagScreen({ redFlag, onDismiss }) {
  const colors = useThemeColors();
  if (!redFlag?.triggered) return null;

  const isEmergency = redFlag.type === 'emergency';

  return (
    <Modal visible animationType="fade" onRequestClose={onDismiss}>
      <View style={[styles.screen, { backgroundColor: colors.background }]}>
        <Card style={[styles.card, { backgroundColor: isEmergency ? colors.amberBg : colors.surfaceTint }]}>
          <Ionicons
            name={isEmergency ? 'medkit-outline' : 'heart-outline'}
            size={40}
            color={isEmergency ? colors.amberText : colors.primary}
            style={{ marginBottom: SPACING.md }}
          />
          <Text style={[TYPOGRAPHY.title, { color: colors.textPrimary, textAlign: 'center', marginBottom: SPACING.md }]}>
            {isEmergency ? 'Please get medical help now' : 'Support is here'}
          </Text>
          <Text style={[TYPOGRAPHY.body, { color: colors.textPrimary, textAlign: 'center', marginBottom: SPACING.xl }]}>
            {redFlag.actionText}
          </Text>

          {isEmergency ? (
            <Button
              title="Call 112"
              onPress={() => Linking.openURL('tel:112')}
              style={{ width: '100%', marginBottom: SPACING.sm }}
            />
          ) : (
            <>
              <Button
                title="Call Tele-MANAS (14416)"
                onPress={() => Linking.openURL('tel:14416')}
                style={{ width: '100%', marginBottom: SPACING.sm }}
              />
              <Button
                title="Call 1-800-891-4416"
                variant="secondary"
                onPress={() => Linking.openURL('tel:18008914416')}
                style={{ width: '100%', marginBottom: SPACING.sm }}
              />
            </>
          )}

          <Button
            title="Go back"
            variant="ghost"
            onPress={onDismiss}
            style={{ width: '100%' }}
          />
        </Card>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    justifyContent: 'center',
    padding: SPACING.screenPadding,
  },
  card: {
    alignItems: 'center',
    paddingVertical: SPACING.xxl,
    paddingHorizontal: SPACING.xl,
  },
});
