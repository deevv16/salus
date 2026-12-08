// screens/OnboardingScreen.js
// Two-step onboarding with age gate (<13 polite block), Teen Mode (13-17 with
// simulated parental consent prototype placeholder), and optional Safe Mode conditions.

import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import Card from '../components/Card';
import Button from '../components/Button';
import FormField from '../components/FormField';
import PixelDatePicker from '../components/PixelDatePicker';
import { useThemeColors, SPACING, RADII, TYPOGRAPHY, MIN_TAP_SIZE } from '../theme/theme';
import { calculateAge, validateProfile } from '../utils/profileHelpers';
import { saveProfile } from '../storage/sqliteDb';
import { triggerLightHaptic } from '../utils/haptics';

const SAFE_CONDITIONS = [
  { id: 'diabetes', label: 'Diabetes' },
  { id: 'heart', label: 'Heart condition' },
  { id: 'blood_pressure', label: 'Blood pressure' },
  { id: 'pregnancy', label: 'Pregnancy' },
  { id: 'disordered_eating', label: 'History of disordered eating' },
  { id: 'prefer_not', label: 'Prefer not to say' },
];

export default function OnboardingScreen({ onComplete }) {
  const colors = useThemeColors();
  const [name, setName] = useState('');
  const [birthdate, setBirthdate] = useState('');
  const [heightCm, setHeightCm] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [parentConsent, setParentConsent] = useState(false);
  const [safeConditions, setSafeConditions] = useState([]);
  const [errors, setErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);

  const age = calculateAge(birthdate);
  const isUnder13 = age !== null && age < 13;
  const isTeen = age !== null && age >= 13 && age <= 17;

  const toggleCondition = (id) => {
    triggerLightHaptic();
    setSafeConditions((prev) => {
      if (id === 'prefer_not') return prev.includes('prefer_not') ? [] : ['prefer_not'];
      const withoutPrefer = prev.filter((c) => c !== 'prefer_not');
      return withoutPrefer.includes(id)
        ? withoutPrefer.filter((c) => c !== id)
        : [...withoutPrefer, id];
    });
  };

  const handleSave = async () => {
    if (isUnder13) return;
    const validationErrors = validateProfile({ name, birthdate, heightCm, weightKg: isTeen ? '' : weightKg });
    if (isTeen && !parentConsent) {
      validationErrors.parentConsent = 'Please confirm the simulated parental consent checkbox to continue.';
    }
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setIsSaving(true);
    try {
      const saved = await saveProfile({
        name: name.trim(),
        birthdate: birthdate.trim(),
        age,
        teenMode: isTeen,
        parentConsentPrototype: isTeen ? parentConsent : false,
        heightCm: Number(heightCm),
        weightKg: !isTeen && weightKg.trim() ? Number(weightKg) : null,
        safeModeConditions: safeConditions,
        createdAt: new Date().toISOString(),
      });
      onComplete(saved);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.screen, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Text style={[TYPOGRAPHY.largeTitle, { color: colors.textPrimary, marginBottom: 4 }]}>
            Salus
          </Text>
          <Text style={[TYPOGRAPHY.subhead, { color: colors.textSecondary }]}>
            A calm, on-device health mirror. No pressure, no penalties, no cloud tracking.
          </Text>
        </View>

        <Card>
          <FormField
            label="Your name"
            value={name}
            onChangeText={(t) => {
              setName(t);
              if (errors.name) setErrors((p) => ({ ...p, name: undefined }));
            }}
            placeholder="e.g. Alex"
            error={errors.name}
          />

          <PixelDatePicker
            label="Birthdate"
            onChange={(d) => {
              setBirthdate(d);
              if (errors.birthdate) setErrors((p) => ({ ...p, birthdate: undefined }));
            }}
            helperText={
              age !== null ? `Calculated age: ${age} years old` : 'Select your day, month, and year.'
            }
            error={errors.birthdate}
          />

          {/* Under-13 polite block */}
          {isUnder13 ? (
            <Card tinted style={{ marginBottom: SPACING.lg }}>
              <Text style={[TYPOGRAPHY.headline, { color: colors.primary, marginBottom: 4 }]}>
                Ages 13 and up
              </Text>
              <Text style={[TYPOGRAPHY.subhead, { color: colors.textPrimary }]}>
                Salus is designed for ages 13 and up. Please ask a parent or guardian to support you with daily health habits.
              </Text>
            </Card>
          ) : null}

          {/* Teen Mode (13-17) simulated parental consent */}
          {isTeen ? (
            <View style={[styles.teenBox, { backgroundColor: colors.surfaceTint }]}>
              <Text style={[TYPOGRAPHY.caption, { color: colors.primary, marginBottom: 4 }]}>
                TEEN MODE (13–17) • PROTOTYPE PLACEHOLDER
              </Text>
              <Text style={[TYPOGRAPHY.footnote, { color: colors.textSecondary, marginBottom: SPACING.sm }]}>
                In Teen Mode, weight, BMI, food numbers, alcohol, and tobacco are turned off. Focus stays on energy, mood, and enjoyment.
              </Text>
              <TouchableOpacity
                style={styles.consentRow}
                onPress={() => {
                  triggerLightHaptic();
                  setParentConsent((v) => !v);
                  if (errors.parentConsent) setErrors((p) => ({ ...p, parentConsent: undefined }));
                }}
              >
                <Ionicons
                  name={parentConsent ? 'checkbox' : 'square-outline'}
                  size={22}
                  color={colors.primary}
                />
                <Text style={[TYPOGRAPHY.subhead, { color: colors.textPrimary, marginLeft: 8, flex: 1 }]}>
                  Simulated parental consent (prototype placeholder)
                </Text>
              </TouchableOpacity>
              {errors.parentConsent ? (
                <Text style={[TYPOGRAPHY.footnote, { color: colors.error, marginTop: 4 }]}>
                  {errors.parentConsent}
                </Text>
              ) : null}
            </View>
          ) : null}

          {!isUnder13 ? (
            <>
              <FormField
                label="Height (cm)"
                value={heightCm}
                onChangeText={(t) => {
                  setHeightCm(t);
                  if (errors.heightCm) setErrors((p) => ({ ...p, heightCm: undefined }));
                }}
                placeholder="e.g. 172"
                keyboardType="numeric"
                maxLength={5}
                error={errors.heightCm}
              />

              {!isTeen ? (
                <FormField
                  label="Weight (kg) — Optional"
                  value={weightKg}
                  onChangeText={(t) => {
                    setWeightKg(t);
                    if (errors.weightKg) setErrors((p) => ({ ...p, weightKg: undefined }));
                  }}
                  placeholder="Leave blank if you prefer"
                  keyboardType="numeric"
                  maxLength={5}
                  helperText="Optional and stored only on your device."
                  error={errors.weightKg}
                />
              ) : null}

              {/* Safe Mode optional question */}
              <Text style={[TYPOGRAPHY.subhead, { color: colors.textPrimary, fontWeight: '600', marginBottom: 4 }]}>
                Anything we should keep in mind? (Optional — Safe Mode)
              </Text>
              <Text style={[TYPOGRAPHY.footnote, { color: colors.textSecondary, marginBottom: SPACING.sm }]}>
                Selecting a condition keeps guidance extra gentle (no intensity goals, no fasting tips, doctor-first).
              </Text>
              <View style={styles.chipGrid}>
                {SAFE_CONDITIONS.map((item) => {
                  const active = safeConditions.includes(item.id);
                  return (
                    <TouchableOpacity
                      key={item.id}
                      style={[
                        styles.chip,
                        {
                          backgroundColor: active ? colors.primary : colors.background,
                          borderColor: active ? colors.primary : colors.border,
                        },
                      ]}
                      onPress={() => toggleCondition(item.id)}
                    >
                      <Text
                        style={[
                          TYPOGRAPHY.footnote,
                          { color: active ? colors.white : colors.textPrimary, fontWeight: '600' },
                        ]}
                      >
                        {item.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <Button
                title={isSaving ? 'Saving...' : 'Enter Salus'}
                onPress={handleSave}
                disabled={isSaving}
              />
            </>
          ) : null}
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: SPACING.screenPadding,
    paddingTop: 56,
    paddingBottom: SPACING.xxl,
  },
  header: { marginBottom: SPACING.xl },
  teenBox: {
    borderRadius: RADII.input,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
  },
  consentRow: {
    minHeight: MIN_TAP_SIZE,
    flexDirection: 'row',
    alignItems: 'center',
  },
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginBottom: SPACING.xl,
  },
  chip: {
    minHeight: MIN_TAP_SIZE,
    borderWidth: 1,
    borderRadius: RADII.chip,
    paddingHorizontal: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
