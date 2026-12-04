// components/MilestoneCardModal.js
// Privacy-first Strava-style Milestone Card preview + share sheet (react-native-view-shot + expo-sharing).
// NO health numbers, weight, logs, or habit details.
// Teen Mode: sharing OFF by default, hidden unless parental-consent placeholder is complete
// and teen explicitly enables it, and teen cards NEVER include name or date.

import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  Alert,
  StyleSheet,
} from 'react-native';
import ViewShot from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import { LinearGradient } from 'expo-linear-gradient';
import PixelCharacter from './PixelCharacter';
import Button from './Button';
import { useThemeColors, SPACING, RADII, TYPOGRAPHY, MIN_TAP_SIZE, CARD_SHADOW } from '../theme/theme';
import { triggerLightHaptic } from '../utils/haptics';

const CARD_STYLES = [
  { id: 'green', label: 'Calm Green', colors: ['#DFF1E5', '#F2F9F4'], text: '#161F19', sub: '#2E7D4B' },
  { id: 'sunset', label: 'Soft Sunset', colors: ['#FCEAD7', '#FDF6EE'], text: '#2C221E', sub: '#9A5B32' },
  { id: 'night', label: 'Night', colors: ['#1A2421', '#283832'], text: '#F0F5F1', sub: '#8ED1A4' },
];

export default function MilestoneCardModal({
  visible,
  achievement,
  earnedDate,
  profile,
  appearance,
  onClose,
}) {
  const colors = useThemeColors();
  const shotRef = useRef(null);
  const [styleId, setStyleId] = useState('green');
  const [includeFirstName, setIncludeFirstName] = useState(false);
  const [teenOptIn, setTeenOptIn] = useState(false);

  if (!achievement) return null;

  const isTeen = Boolean(profile?.teenMode || (profile?.age >= 13 && profile?.age <= 17));
  const parentConsentOk = Boolean(profile?.parentConsentPrototype);
  const teenSharingAllowed = isTeen ? parentConsentOk && teenOptIn : true;

  const activeStyle = CARD_STYLES.find((s) => s.id === styleId) || CARD_STYLES[0];
  const formattedDate = earnedDate
    ? new Date(earnedDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
    : '';

  const handleShare = async () => {
    try {
      const uri = await shotRef.current.capture();
      const available = await Sharing.isAvailableAsync();
      if (available) {
        await Sharing.shareAsync(uri, { mimeType: 'image/png' });
      } else {
        Alert.alert('Captured', 'Milestone card saved locally.');
      }
    } catch (e) {
      Alert.alert('Could not share', 'Please try again.');
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={[styles.sheet, { backgroundColor: colors.surface, ...CARD_SHADOW }]}>
          <Text style={[TYPOGRAPHY.headline, { color: colors.textPrimary, marginBottom: SPACING.md }]}>
            Share milestone card
          </Text>

          {/* Teen Mode opt-in gate */}
          {isTeen && !parentConsentOk ? (
            <View style={[styles.noteBox, { backgroundColor: colors.surfaceTint }]}>
              <Text style={[TYPOGRAPHY.subhead, { color: colors.textPrimary }]}>
                Sharing is turned off in Teen Mode unless the parental-consent placeholder is completed.
              </Text>
            </View>
          ) : isTeen ? (
            <TouchableOpacity
              style={[styles.toggleRow, { backgroundColor: colors.surfaceTint }]}
              onPress={() => {
                triggerLightHaptic();
                setTeenOptIn((v) => !v);
              }}
            >
              <Text style={[TYPOGRAPHY.footnote, { color: colors.primary, fontWeight: '600' }]}>
                Allow sharing this card (no name or date): {teenOptIn ? 'ON' : 'OFF'}
              </Text>
            </TouchableOpacity>
          ) : null}

          {/* Captured Preview */}
          <ViewShot ref={shotRef} options={{ format: 'png', quality: 1 }}>
            <LinearGradient colors={activeStyle.colors} style={styles.previewCard}>
              <Text style={[TYPOGRAPHY.caption, { color: activeStyle.sub, letterSpacing: 1 }]}>
                SALUS
              </Text>
              <View style={{ marginVertical: SPACING.md }}>
                <PixelCharacter
                  appearance={appearance}
                  customization={profile?.customization}
                  animation="celebrate"
                  pixelSize={3.6}
                />
              </View>
              <Text style={[TYPOGRAPHY.title, { color: activeStyle.text, textAlign: 'center' }]}>
                {achievement.title}
              </Text>
              {!isTeen && formattedDate ? (
                <Text style={[TYPOGRAPHY.footnote, { color: activeStyle.sub, marginTop: 4 }]}>
                  {formattedDate}
                </Text>
              ) : null}
              {!isTeen && includeFirstName && profile?.name ? (
                <Text style={[TYPOGRAPHY.caption, { color: activeStyle.text, marginTop: 4 }]}>
                  {profile.name}
                </Text>
              ) : null}
            </LinearGradient>
          </ViewShot>

          {/* 3 styles */}
          <View style={styles.stylesRow}>
            {CARD_STYLES.map((s) => {
              const active = s.id === styleId;
              return (
                <TouchableOpacity
                  key={s.id}
                  style={[
                    styles.styleChip,
                    {
                      backgroundColor: active ? colors.primary : colors.background,
                      borderColor: active ? colors.primary : colors.border,
                    },
                  ]}
                  onPress={() => {
                    triggerLightHaptic();
                    setStyleId(s.id);
                  }}
                >
                  <Text style={[TYPOGRAPHY.caption, { color: active ? colors.white : colors.textPrimary }]}>
                    {s.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {!isTeen ? (
            <TouchableOpacity
              style={[styles.toggleRow, { backgroundColor: colors.surfaceTint }]}
              onPress={() => {
                triggerLightHaptic();
                setIncludeFirstName((v) => !v);
              }}
            >
              <Text style={[TYPOGRAPHY.footnote, { color: colors.primary, fontWeight: '600' }]}>
                Include my first name: {includeFirstName ? 'ON' : 'OFF'}
              </Text>
            </TouchableOpacity>
          ) : null}

          {teenSharingAllowed ? (
            <Button title="Share card" onPress={handleShare} style={{ marginBottom: SPACING.xs }} />
          ) : null}
          <Button title="Close" variant="ghost" onPress={onClose} />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(22,31,25,0.5)',
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  sheet: {
    borderRadius: RADII.card,
    padding: SPACING.lg,
  },
  previewCard: {
    borderRadius: RADII.card,
    paddingVertical: SPACING.xl,
    paddingHorizontal: SPACING.lg,
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  stylesRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  styleChip: {
    flex: 1,
    minHeight: MIN_TAP_SIZE - 6,
    borderWidth: 1,
    borderRadius: RADII.chip,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleRow: {
    minHeight: MIN_TAP_SIZE,
    borderRadius: RADII.input,
    paddingHorizontal: SPACING.md,
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  noteBox: {
    borderRadius: RADII.input,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
});
