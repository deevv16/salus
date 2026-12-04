// screens/YouPrivacyAppScreens.js
// Sub-screens for Privacy & Data (plain-language view, JSON export, 2-step DELETE),
// Parental Consent (Teen Mode prototype placeholder), Notifications (OFF by default),
// and About & Wellness Disclaimer.

import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Modal,
  Alert,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as Notifications from 'expo-notifications';
import Card from '../components/Card';
import Button from '../components/Button';
import { SubScreenHeader } from './YouAccountScreens';
import { buildExportPayload, buildNotificationConfig } from '../engine/profileModes';
import {
  getAllDatabaseData,
  deleteAllDatabaseData,
  updateProfile,
} from '../storage/sqliteDb';
import { useThemeColors, SPACING, RADII, TYPOGRAPHY, MIN_TAP_SIZE, CARD_SHADOW } from '../theme/theme';
import { triggerLightHaptic } from '../utils/haptics';

const REMINDER_HOURS = [
  { hour: 8, label: '8:00 AM' },
  { hour: 12, label: '12:00 PM' },
  { hour: 18, label: '6:00 PM' },
  { hour: 20, label: '8:00 PM' },
  { hour: 21, label: '9:00 PM' },
];

export function PrivacyDataScreen({ onAllDataDeleted, onBack }) {
  const colors = useThemeColors();
  const [viewModal, setViewModal] = useState(false);
  const [dbSummary, setDbSummary] = useState(null);
  const [deleteStep, setDeleteStep] = useState(0); // 0=idle, 1=explain, 2=type DELETE
  const [deleteConfirmText, setDeleteConfirmText] = useState('');

  const handleViewPlainData = async () => {
    const data = await getAllDatabaseData();
    setDbSummary(data);
    setViewModal(true);
  };

  const handleExportJson = async () => {
    try {
      const raw = await getAllDatabaseData();
      const payload = buildExportPayload(raw);
      const fileUri = `${FileSystem.documentDirectory}salus-data-export.json`;
      await FileSystem.writeAsStringAsync(fileUri, JSON.stringify(payload, null, 2));
      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(fileUri, { mimeType: 'application/json' });
      } else {
        Alert.alert('Exported', `Saved locally to ${fileUri}`);
      }
    } catch (err) {
      Alert.alert('Export could not finish', 'Could not create the export file on this device.');
    }
  };

  const handleFinalDelete = async () => {
    if (deleteConfirmText.trim().toUpperCase() !== 'DELETE') {
      Alert.alert('Type DELETE', 'Please type DELETE in the box to confirm erasing all data.');
      return;
    }
    await deleteAllDatabaseData();
    setDeleteStep(0);
    onAllDataDeleted();
  };

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.screen}>
      <SubScreenHeader title="Privacy and your data" onBack={onBack} />

      <Card tinted style={styles.card}>
        <Text style={[TYPOGRAPHY.subhead, { color: colors.textPrimary }]}>
          Everything stays on this device. There are no analytics, no ads, and no accounts.
        </Text>
      </Card>

      <Card style={styles.card}>
        <Button title="View all my stored data" variant="secondary" onPress={handleViewPlainData} style={{ marginBottom: SPACING.sm }} />
        <Button title="Export my data (JSON)" variant="secondary" onPress={handleExportJson} style={{ marginBottom: SPACING.sm }} />
        <Button title="Delete all my data" variant="ghost" onPress={() => setDeleteStep(1)} />
      </Card>

      {deleteStep === 1 ? (
        <Card style={[styles.card, { backgroundColor: colors.amberBg }]}>
          <Text style={[TYPOGRAPHY.headline, { color: colors.textPrimary, marginBottom: 4 }]}>
            Step 1 of 2: What will be deleted
          </Text>
          <Text style={[TYPOGRAPHY.subhead, { color: colors.textSecondary, marginBottom: SPACING.md }]}>
            This will permanently erase your profile, routine, character customization, daily logs, goals, and drafts from SQLite and return Salus to first launch.
          </Text>
          <Button title="Continue to confirm" onPress={() => setDeleteStep(2)} style={{ marginBottom: SPACING.xs }} />
          <Button title="Cancel" variant="ghost" onPress={() => setDeleteStep(0)} />
        </Card>
      ) : null}

      {deleteStep === 2 ? (
        <Card style={[styles.card, { backgroundColor: colors.amberBg }]}>
          <Text style={[TYPOGRAPHY.headline, { color: colors.textPrimary, marginBottom: 4 }]}>
            Step 2 of 2: Type DELETE
          </Text>
          <TextInput
            style={[
              styles.input,
              TYPOGRAPHY.body,
              { backgroundColor: colors.surface, borderColor: colors.amberBorder, color: colors.textPrimary },
            ]}
            value={deleteConfirmText}
            onChangeText={setDeleteConfirmText}
            placeholder="Type DELETE"
            autoCapitalize="characters"
          />
          <Button title="Delete Everything" onPress={handleFinalDelete} style={{ marginBottom: SPACING.xs }} />
          <Button title="Cancel" variant="ghost" onPress={() => { setDeleteStep(0); setDeleteConfirmText(''); }} />
        </Card>
      ) : null}

      {/* Plain-language SQLite data modal */}
      <Modal visible={viewModal} transparent animationType="fade" onRequestClose={() => setViewModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: colors.surface, ...CARD_SHADOW }]}>
            <Text style={[TYPOGRAPHY.headline, { color: colors.textPrimary, marginBottom: SPACING.sm }]}>
              What Salus stores on this device
            </Text>
            <ScrollView style={{ marginBottom: SPACING.md }}>
              <Text style={[TYPOGRAPHY.subhead, { color: colors.textPrimary, marginBottom: 6 }]}>
                • Profile: {dbSummary?.profile?.name || '—'} (Age {dbSummary?.profile?.age ?? '—'})
              </Text>
              <Text style={[TYPOGRAPHY.subhead, { color: colors.textPrimary, marginBottom: 6 }]}>
                • Daily habit logs: {Object.keys(dbSummary?.entries || {}).length} day(s) saved
              </Text>
              <Text style={[TYPOGRAPHY.subhead, { color: colors.textPrimary, marginBottom: 6 }]}>
                • Goals: {(dbSummary?.goals || []).length} goal(s), {(dbSummary?.goalLogs || []).length} step log(s)
              </Text>
              <Text style={[TYPOGRAPHY.subhead, { color: colors.textPrimary, marginBottom: 6 }]}>
                • Goal drafts: {(dbSummary?.goalDrafts || []).length} saved draft(s)
              </Text>
              <Text style={[TYPOGRAPHY.subhead, { color: colors.textPrimary }]}>
                • Schedule: {dbSummary?.schedule?.jobType || 'desk'}, {dbSummary?.schedule?.workHours ?? 8}h work/study
              </Text>
            </ScrollView>
            <Button title="Close" onPress={() => setViewModal(false)} />
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

export function ParentalConsentScreen({ profile, onBack }) {
  const colors = useThemeColors();
  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.screen}>
      <SubScreenHeader title="Parental consent" onBack={onBack} />
      <Card tinted style={styles.card}>
        <Text style={[TYPOGRAPHY.caption, { color: colors.primary, marginBottom: 4 }]}>
          PROTOTYPE PLACEHOLDER — REAL VERIFICATION REQUIRED BEFORE ANY PUBLIC LAUNCH
        </Text>
        <Text style={[TYPOGRAPHY.headline, { color: colors.textPrimary, marginBottom: 4 }]}>
          Status: {profile.parentConsentPrototype ? 'Confirmed (prototype)' : 'Pending'}
        </Text>
        <Text style={[TYPOGRAPHY.subhead, { color: colors.textSecondary }]}>
          Teen Mode (13–17) is active. Weight, BMI, food numbers, alcohol, and tobacco logging are turned off.
        </Text>
      </Card>
    </ScrollView>
  );
}

export function NotificationsScreen({ profile, onProfileUpdated, onBack }) {
  const colors = useThemeColors();
  const [enabled, setEnabled] = useState(Boolean(profile.settings?.notificationsEnabled));
  const [hour, setHour] = useState(profile.settings?.notificationHour ?? 20);

  const applyNotificationState = async (nextEnabled, nextHour) => {
    const cfg = buildNotificationConfig(nextEnabled, nextHour, 0);
    if (nextEnabled) {
      const { status: existing } = await Notifications.getPermissionsAsync();
      let finalStatus = existing;
      if (existing !== 'granted') {
        const req = await Notifications.requestPermissionsAsync();
        finalStatus = req.status;
      }
      if (finalStatus !== 'granted') {
        Alert.alert('Permission not granted', 'Reminders remain off. You can enable notifications in Android settings anytime.');
        return;
      }
      await Notifications.cancelAllScheduledNotificationsAsync();
      await Notifications.scheduleNotificationAsync({
        content: { title: cfg.title, body: cfg.body },
        trigger: { type: 'daily', hour: cfg.hour, minute: cfg.minute },
      });
    } else {
      await Notifications.cancelAllScheduledNotificationsAsync();
    }

    setEnabled(nextEnabled);
    setHour(nextHour);
    const updated = await updateProfile({
      settings: {
        ...(profile.settings || {}),
        notificationsEnabled: nextEnabled,
        notificationHour: nextHour,
      },
    });
    onProfileUpdated(updated);
  };

  const handleToggle = () => {
    triggerLightHaptic();
    if (!enabled) {
      Alert.alert(
        'Gentle daily reminder',
        'Salus will ask Android for notification permission to send at most one gentle check-in ("Want to tell Salus about your day?") at your chosen time. Never for missed days.',
        [
          { text: 'Not now', style: 'cancel' },
          { text: 'Continue', onPress: () => applyNotificationState(true, hour) },
        ]
      );
    } else {
      applyNotificationState(false, hour);
    }
  };

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.screen}>
      <SubScreenHeader title="Notifications" onBack={onBack} />
      <Card style={styles.card}>
        <Text style={[TYPOGRAPHY.subhead, { color: colors.textSecondary, marginBottom: SPACING.md }]}>
          Reminders are OFF by default. At most one gentle check-in per day—never for missed days, and never any guilt wording.
        </Text>
        <TouchableOpacity
          style={[styles.toggleRow, { backgroundColor: colors.surfaceTint }]}
          onPress={handleToggle}
        >
          <Text style={[TYPOGRAPHY.subhead, { color: colors.primary, fontWeight: '600' }]}>
            Daily gentle reminder: {enabled ? 'ON' : 'OFF'}
          </Text>
        </TouchableOpacity>

        {enabled ? (
          <>
            <Text style={[TYPOGRAPHY.footnote, { color: colors.textSecondary, marginBottom: SPACING.sm }]}>
              Reminder time
            </Text>
            <View style={styles.chipsRow}>
              {REMINDER_HOURS.map((r) => {
                const active = hour === r.hour;
                return (
                  <TouchableOpacity
                    key={r.hour}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: active ? colors.primary : colors.background,
                        borderColor: active ? colors.primary : colors.border,
                      },
                    ]}
                    onPress={() => applyNotificationState(true, r.hour)}
                  >
                    <Text style={[TYPOGRAPHY.footnote, { color: active ? colors.white : colors.textPrimary, fontWeight: '600' }]}>
                      {r.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </>
        ) : null}
      </Card>
    </ScrollView>
  );
}

export function AboutScreen({ onBack }) {
  const colors = useThemeColors();
  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.screen}>
      <SubScreenHeader title="About and wellness disclaimer" onBack={onBack} />

      <Card style={styles.card}>
        <Text style={[TYPOGRAPHY.headline, { color: colors.textPrimary, marginBottom: 4 }]}>
          Salus v1.0
        </Text>
        <Text style={[TYPOGRAPHY.subhead, { color: colors.textSecondary }]}>
          Salus is general wellness guidance, not medical advice.
        </Text>
      </Card>

      <Card style={styles.card}>
        <Text style={[TYPOGRAPHY.headline, { color: colors.textPrimary, marginBottom: 6 }]}>
          How safety works
        </Text>
        <Text style={[TYPOGRAPHY.subhead, { color: colors.textSecondary, marginBottom: 6 }]}>
          • Every health sentence comes from verified-structure rule files—no AI-invented health advice.
        </Text>
        <Text style={[TYPOGRAPHY.subhead, { color: colors.textSecondary, marginBottom: 6 }]}>
          • Emergency and low-mood phrases trigger calm 112 / Tele-MANAS support screens first.
        </Text>
        <Text style={[TYPOGRAPHY.subhead, { color: colors.textSecondary }]}>
          • All data stays locally on your device in SQLite.
        </Text>
      </Card>

      <Card tinted>
        <Text style={[TYPOGRAPHY.headline, { color: colors.primary, marginBottom: 4 }]}>
          Credits (placeholder)
        </Text>
        <Text style={[TYPOGRAPHY.footnote, { color: colors.textSecondary }]}>
          Pixel art layers & archetypes: Original Salus Project (MIT). Quotes: Public-domain Stoic translations (attributions pending verification). Icons: Ionicons. Font: Inter / San Francisco.
        </Text>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flexGrow: 1,
    paddingHorizontal: SPACING.screenPadding,
    paddingTop: 52,
    paddingBottom: SPACING.xxl,
  },
  card: { marginBottom: SPACING.lg },
  input: {
    minHeight: MIN_TAP_SIZE,
    borderWidth: 1,
    borderRadius: RADII.input,
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.md,
  },
  toggleRow: {
    minHeight: MIN_TAP_SIZE,
    borderRadius: RADII.input,
    paddingHorizontal: SPACING.md,
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  chip: {
    minHeight: MIN_TAP_SIZE,
    borderWidth: 1,
    borderRadius: RADII.chip,
    paddingHorizontal: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(22,31,25,0.45)',
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  modalCard: {
    borderRadius: RADII.card,
    padding: SPACING.lg,
    maxHeight: '75%',
  },
});
