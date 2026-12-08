// screens/YouSubScreens.js
// All 8 sub-screens opened from the You tab, refactored to modern TYPOGRAPHY,
// 8pt SPACING, Card, Button, Ionicons, and 44pt+ tap targets.

import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  Modal,
  Alert,
  StyleSheet,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import Card from '../components/Card';
import Button from '../components/Button';
import FormField from '../components/FormField';
import PixelDatePicker from '../components/PixelDatePicker';
import OptionRow from '../components/OptionRow';
import NumberStepper from '../components/NumberStepper';
import PixelCharacter from '../components/PixelCharacter';
import CharacterCustomizer from '../components/CharacterCustomizer';
import AchievementsScreen from './AchievementsScreen';
import { calculateAge } from '../utils/profileHelpers';
import { updateUserProfile } from '../storage/userStorage';
import { getAllStoredData, deleteAllStoredData } from '../storage/appDataStorage';
import {
  SMOKING_TIMELINE,
  ALCOHOL_TIMELINE,
  analyzeBadHabitTrends,
} from '../characters/quitBenefits';
import { useThemeColors, SPACING, RADII, TYPOGRAPHY, MIN_TAP_SIZE, CARD_SHADOW } from '../theme/theme';
import { triggerLightHaptic } from '../utils/haptics';

function SubHeader({ title, onBack }) {
  const colors = useThemeColors();
  return (
    <View style={styles.subHeader}>
      <TouchableOpacity
        onPress={() => {
          triggerLightHaptic();
          onBack();
        }}
        style={styles.backBtn}
      >
        <Ionicons name="chevron-back" size={20} color={colors.primary} />
        <Text style={[TYPOGRAPHY.callout, { color: colors.primary, marginLeft: 2 }]}>
          Back
        </Text>
      </TouchableOpacity>
      <Text style={[TYPOGRAPHY.title, { color: colors.textPrimary }]}>{title}</Text>
    </View>
  );
}

export function PersonalDetailsSubScreen({ profile, onProfileUpdated, onBack }) {
  const colors = useThemeColors();
  const [name, setName] = useState(profile.name || '');
  const [birthdate, setBirthdate] = useState(profile.birthdate || '');
  const [heightCm, setHeightCm] = useState(String(profile.heightCm || ''));
  const [weightKg, setWeightKg] = useState(profile.weightKg ? String(profile.weightKg) : '');
  const [showBmi, setShowBmi] = useState(profile.settings?.showWeightAndBmi ?? true);
  const [savedMsg, setSavedMsg] = useState('');

  const handleSave = async () => {
    const age = calculateAge(birthdate) ?? profile.age;
    const h = Number(heightCm);
    const w = weightKg.trim() ? Number(weightKg) : null;
    if (!name.trim() || Number.isNaN(h) || h < 50 || h > 250) {
      Alert.alert('Check details', 'Please enter a valid name and height (50-250 cm).');
      return;
    }
    if (weightKg.trim() && (Number.isNaN(w) || w < 20 || w > 300)) {
      Alert.alert('Check weight', 'Please enter 20-300 kg or leave weight blank.');
      return;
    }
    const updated = await updateUserProfile({
      name: name.trim(),
      birthdate,
      age,
      heightCm: h,
      weightKg: w,
      settings: { ...(profile.settings || {}), showWeightAndBmi: showBmi },
    });
    onProfileUpdated(updated);
    setSavedMsg('Saved locally.');
    setTimeout(() => setSavedMsg(''), 2000);
  };

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.screen}>
      <SubHeader title="Personal details" onBack={onBack} />
      {profile.age < 18 ? (
        <Card tinted style={{ marginBottom: SPACING.lg }}>
          <Text style={[TYPOGRAPHY.footnote, { color: colors.textPrimary }]}>
            Under 18 care: Mirror focuses on sleep, hydration, and movement rather than weight. Please involve a parent or guardian for any health concerns.
          </Text>
        </Card>
      ) : null}
      <Card>
        <FormField label="Name" value={name} onChangeText={setName} />
        <PixelDatePicker
          label={`Birthdate (current: ${birthdate || 'not set'})`}
          onChange={(d) => d && setBirthdate(d)}
          helperText={`Age: ${calculateAge(birthdate) ?? profile.age} years`}
        />
        <FormField label="Height (cm)" value={heightCm} onChangeText={setHeightCm} keyboardType="numeric" />
        <FormField
          label="Weight (kg, optional)"
          value={weightKg}
          onChangeText={setWeightKg}
          keyboardType="numeric"
          placeholder="Leave blank if you prefer"
        />
        <TouchableOpacity
          style={[styles.toggleRow, { backgroundColor: colors.surfaceTint }]}
          onPress={() => {
            triggerLightHaptic();
            setShowBmi((v) => !v);
          }}
        >
          <Text style={[TYPOGRAPHY.subhead, { color: colors.primary, fontWeight: '600' }]}>
            Show weight / BMI note: {showBmi ? 'ON' : 'OFF'}
          </Text>
        </TouchableOpacity>
        {savedMsg ? (
          <Text style={[TYPOGRAPHY.footnote, { color: colors.primary, textAlign: 'center', marginBottom: 8 }]}>
            {savedMsg}
          </Text>
        ) : null}
        <Button title="Save Details" onPress={handleSave} />
      </Card>
    </ScrollView>
  );
}

const WORK_OPTIONS = [
  { value: 'desk', label: 'Desk' },
  { value: 'active', label: 'Active' },
  { value: 'night_shift', label: 'Night shift' },
  { value: 'student', label: 'Student' },
];
const ACT_OPTIONS = [
  { value: 'sedentary', label: 'Low' },
  { value: 'light', label: 'Light' },
  { value: 'moderate', label: 'Moderate' },
  { value: 'active', label: 'Active' },
];
const DIET_OPTIONS = [
  { value: 'balanced', label: 'Balanced' },
  { value: 'home', label: 'Home-cooked' },
  { value: 'convenience', label: 'Quick/fast' },
  { value: 'plant', label: 'Plant-based' },
];

export function RoutineSubScreen({ profile, onProfileUpdated, onBack }) {
  const colors = useThemeColors();
  const [workType, setWorkType] = useState(profile.routine?.workType || 'desk');
  const [sleep, setSleep] = useState(profile.routine?.typicalSleepHours ?? 7);
  const [act, setAct] = useState(profile.routine?.activityLevel || 'light');
  const [diet, setDiet] = useState(profile.routine?.dietStyle || 'balanced');
  const [note, setNote] = useState(profile.routine?.note || '');
  const [savedMsg, setSavedMsg] = useState('');

  const handleSave = async () => {
    const updated = await updateUserProfile({
      routine: { workType, typicalSleepHours: sleep, activityLevel: act, dietStyle: diet, note: note.trim() },
    });
    onProfileUpdated(updated);
    setSavedMsg('Routine saved.');
    setTimeout(() => setSavedMsg(''), 2000);
  };

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.screen}>
      <SubHeader title="Routine and lifestyle" onBack={onBack} />
      <Card>
        <OptionRow label="Work schedule" options={WORK_OPTIONS} value={workType} onChange={setWorkType} />
        <NumberStepper label="Typical sleep" value={sleep} onChange={setSleep} min={3} max={12} step={0.5} unit="hrs" />
        <OptionRow label="Usual activity" options={ACT_OPTIONS} value={act} onChange={setAct} />
        <OptionRow label="Usual food" options={DIET_OPTIONS} value={diet} onChange={setDiet} />
        <Text style={[TYPOGRAPHY.footnote, { color: colors.textSecondary, marginBottom: 6 }]}>
          Routine note
        </Text>
        <TextInput
          style={[
            styles.textArea,
            TYPOGRAPHY.body,
            { backgroundColor: colors.background, borderColor: colors.border, color: colors.textPrimary },
          ]}
          value={note}
          onChangeText={setNote}
          placeholder="Optional note about your schedule..."
          placeholderTextColor={colors.textTertiary}
          multiline
        />
        {savedMsg ? (
          <Text style={[TYPOGRAPHY.footnote, { color: colors.primary, textAlign: 'center', marginBottom: 8 }]}>
            {savedMsg}
          </Text>
        ) : null}
        <Button title="Save Routine" onPress={handleSave} />
      </Card>
    </ScrollView>
  );
}

export function CharacterSubScreen({
  profile,
  characterState,
  unlockedItems,
  onProfileUpdated,
  onBack,
}) {
  const colors = useThemeColors();
  const [custom, setCustom] = useState(profile.customization || {});
  const [savedMsg, setSavedMsg] = useState('');

  const handleSave = async () => {
    const updated = await updateUserProfile({ customization: custom });
    onProfileUpdated(updated);
    setSavedMsg('Look saved.');
    setTimeout(() => setSavedMsg(''), 2000);
  };

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.screen}>
      <SubHeader title="Character and customization" onBack={onBack} />
      <Card>
        <View style={[styles.previewBox, { backgroundColor: colors.background }]}>
          <PixelCharacter characterState={characterState} customization={custom} pixelSize={7} />
        </View>
        <CharacterCustomizer customization={custom} unlockedIds={unlockedItems} onChange={setCustom} />
        {savedMsg ? (
          <Text style={[TYPOGRAPHY.footnote, { color: colors.primary, textAlign: 'center', marginBottom: 8 }]}>
            {savedMsg}
          </Text>
        ) : null}
        <Button title="Save Character" onPress={handleSave} />
      </Card>
    </ScrollView>
  );
}

export function AchievementsSubScreen({ achievementsData, onBack }) {
  const colors = useThemeColors();
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={styles.subTopPad}>
        <SubHeader title="Achievements and rewards" onBack={onBack} />
      </View>
      <AchievementsScreen achievementsData={achievementsData} />
    </View>
  );
}

export function HabitGoalsSubScreen({ recentLogs, onBack }) {
  const colors = useThemeColors();
  const trends = analyzeBadHabitTrends(recentLogs);
  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.screen}>
      <SubHeader title="Habit goals" onBack={onBack} />
      <Card tinted style={{ marginBottom: SPACING.lg }}>
        <Text style={[TYPOGRAPHY.subhead, { color: colors.textPrimary }]}>
          Log cigarettes, alcoholic drinks, or extra junk food anytime in the + Log screen. Mirror rewards cutting down—even small reductions count, and a slip never erases your progress.
        </Text>
      </Card>
      {trends.showAlcoholSafetyNote ? (
        <Card style={{ backgroundColor: colors.amberBg, marginBottom: SPACING.lg }}>
          <Text style={[TYPOGRAPHY.headline, { color: colors.amberText, marginBottom: 4 }]}>
            A gentle safety note
          </Text>
          <Text style={[TYPOGRAPHY.subhead, { color: colors.textPrimary }]}>
            {trends.safetyMessage}
          </Text>
        </Card>
      ) : null}
      <Card style={{ marginBottom: SPACING.lg }}>
        <Text style={[TYPOGRAPHY.headline, { color: colors.textPrimary, marginBottom: SPACING.sm }]}>
          Reducing smoking — general timeline
        </Text>
        {SMOKING_TIMELINE.map((t) => (
          <Text key={t.when} style={[TYPOGRAPHY.subhead, { color: colors.textSecondary, marginBottom: 6 }]}>
            • {t.when}: {t.note}
          </Text>
        ))}
        <Text style={[TYPOGRAPHY.caption, { color: colors.textTertiary, marginTop: 4 }]}>
          {trends.generalNote}
        </Text>
      </Card>
      <Card>
        <Text style={[TYPOGRAPHY.headline, { color: colors.textPrimary, marginBottom: SPACING.sm }]}>
          Reducing alcohol — general timeline
        </Text>
        {ALCOHOL_TIMELINE.map((t) => (
          <Text key={t.when} style={[TYPOGRAPHY.subhead, { color: colors.textSecondary, marginBottom: 6 }]}>
            • {t.when}: {t.note}
          </Text>
        ))}
        <Text style={[TYPOGRAPHY.caption, { color: colors.textTertiary, marginTop: 4 }]}>
          {trends.generalNote}
        </Text>
      </Card>
    </ScrollView>
  );
}

export function PrivacySubScreen({ onAllDataDeleted, onBack }) {
  const colors = useThemeColors();
  const [modalVisible, setModalVisible] = useState(false);
  const [jsonText, setJsonText] = useState('');

  const handleView = async () => {
    const data = await getAllStoredData();
    setJsonText(JSON.stringify(data, null, 2));
    setModalVisible(true);
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete all my data?',
      'This erases your profile, daily logs, and achievements from this device.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Everything',
          style: 'destructive',
          onPress: async () => {
            await deleteAllStoredData();
            onAllDataDeleted();
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.screen}>
      <SubHeader title="Privacy and your data" onBack={onBack} />
      <Card>
        <Text style={[TYPOGRAPHY.subhead, { color: colors.textSecondary, marginBottom: SPACING.lg }]}>
          Everything in Mirror stays locally on your device. There are no accounts, no analytics trackers, and no cloud uploads.
        </Text>
        <Button title="View All My Stored Data" variant="secondary" onPress={handleView} />
        <View style={{ height: SPACING.sm }} />
        <Button title="Delete All My Data" variant="secondary" onPress={handleDelete} />
      </Card>

      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: colors.surface, ...CARD_SHADOW }]}>
            <Text style={[TYPOGRAPHY.headline, { color: colors.textPrimary, marginBottom: SPACING.sm }]}>
              Stored Data (Local)
            </Text>
            <ScrollView style={[styles.jsonScroll, { backgroundColor: colors.background }]}>
              <Text style={[TYPOGRAPHY.caption, { fontFamily: 'monospace', color: colors.textPrimary }]}>
                {jsonText}
              </Text>
            </ScrollView>
            <Button title="Close" onPress={() => setModalVisible(false)} />
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

export function NotificationsSubScreen({ profile, onProfileUpdated, onBack }) {
  const colors = useThemeColors();
  const [enabled, setEnabled] = useState(profile.settings?.notificationsEnabled ?? false);

  const handleToggle = async () => {
    triggerLightHaptic();
    const next = !enabled;
    setEnabled(next);
    const updated = await updateUserProfile({
      settings: { ...(profile.settings || {}), notificationsEnabled: next },
    });
    onProfileUpdated(updated);
  };

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.screen}>
      <SubHeader title="Notifications" onBack={onBack} />
      <Card>
        <Text style={[TYPOGRAPHY.subhead, { color: colors.textSecondary, marginBottom: SPACING.lg }]}>
          Gentle reminders are completely optional and OFF by default. Salus never sends pressure warnings or guilt messages.
        </Text>
        <TouchableOpacity
          style={[styles.toggleRow, { backgroundColor: colors.surfaceTint }]}
          onPress={handleToggle}
        >
          <Text style={[TYPOGRAPHY.subhead, { color: colors.primary, fontWeight: '600' }]}>
            Gentle daily check-in reminder: {enabled ? 'ON' : 'OFF'}
          </Text>
        </TouchableOpacity>
      </Card>
    </ScrollView>
  );
}

export function AboutSubScreen({ profile, onProfileUpdated, onBack }) {
  const colors = useThemeColors();
  const [taps, setTaps] = useState(0);
  const debugOn = profile.settings?.showDebugPanel ?? false;

  const handleVersionTap = async () => {
    const next = taps + 1;
    if (next >= 5) {
      const nextDebug = !debugOn;
      setTaps(0);
      const updated = await updateUserProfile({
        settings: { ...(profile.settings || {}), showDebugPanel: nextDebug },
      });
      onProfileUpdated(updated);
      Alert.alert(
        'Debug Panel',
        nextDebug ? 'Debug panel enabled on the Domi tab.' : 'Debug panel hidden.'
      );
    } else {
      setTaps(next);
    }
  };

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.screen}>
      <SubHeader title="About and wellness disclaimer" onBack={onBack} />
      <Card>
        <Text style={[TYPOGRAPHY.headline, { color: colors.textPrimary, marginBottom: SPACING.sm }]}>
          About Mirror
        </Text>
        <Text style={[TYPOGRAPHY.subhead, { color: colors.textSecondary, marginBottom: SPACING.lg }]}>
          Mirror is a calm, pressure-free health reflection tool. It offers general wellness guidance—not medical advice or diagnosis.
        </Text>
        <TouchableOpacity onPress={handleVersionTap} style={styles.versionBtn}>
          <Text style={[TYPOGRAPHY.caption, { color: colors.textTertiary, textAlign: 'center' }]}>
            Mirror v1.0 (Local){debugOn ? ' • Debug ON' : ''}
          </Text>
        </TouchableOpacity>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  subTopPad: {
    paddingHorizontal: SPACING.screenPadding,
    paddingTop: 52,
  },
  screen: {
    flexGrow: 1,
    paddingHorizontal: SPACING.screenPadding,
    paddingTop: 52,
    paddingBottom: SPACING.xxl,
  },
  subHeader: {
    marginBottom: SPACING.lg,
  },
  backBtn: {
    minHeight: MIN_TAP_SIZE,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  previewBox: {
    borderRadius: RADII.card,
    paddingVertical: SPACING.lg,
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  toggleRow: {
    minHeight: MIN_TAP_SIZE,
    borderRadius: RADII.input,
    paddingHorizontal: SPACING.md,
    justifyContent: 'center',
    marginBottom: SPACING.lg,
  },
  textArea: {
    borderWidth: 1,
    borderRadius: RADII.input,
    padding: SPACING.md,
    minHeight: 80,
    textAlignVertical: 'top',
    marginBottom: SPACING.lg,
  },
  versionBtn: {
    minHeight: MIN_TAP_SIZE,
    justifyContent: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(22,31,25,0.45)',
    justifyContent: 'center',
    padding: SPACING.xl,
  },
  modalCard: {
    borderRadius: RADII.card,
    padding: SPACING.lg,
    maxHeight: '80%',
  },
  jsonScroll: {
    borderRadius: RADII.input,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
});
