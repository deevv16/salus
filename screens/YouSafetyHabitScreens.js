// screens/YouSafetyHabitScreens.js
// Sub-screens for Habit Settings (18+ adults, or supportive info in Teen Mode)
// and Safety & Support (editable Safe Mode conditions, 112 & Tele-MANAS tap-to-call).

import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Linking, StyleSheet } from 'react-native';
import Card from '../components/Card';
import Button from '../components/Button';
import { SubScreenHeader } from './YouAccountScreens';
import rulesData from '../data/rules.json';
import { updateProfile } from '../storage/sqliteDb';
import { useThemeColors, SPACING, RADII, TYPOGRAPHY, MIN_TAP_SIZE } from '../theme/theme';
import { triggerLightHaptic } from '../utils/haptics';

const SAFE_CONDITIONS = [
  { id: 'diabetes', label: 'Diabetes' },
  { id: 'heart', label: 'Heart condition' },
  { id: 'blood_pressure', label: 'Blood pressure' },
  { id: 'pregnancy', label: 'Pregnancy' },
  { id: 'disordered_eating', label: 'History of disordered eating' },
  { id: 'prefer_not', label: 'Prefer not to say' },
];

export function HabitSettingsScreen({ profile, onProfileUpdated, onBack }) {
  const colors = useThemeColors();
  const isTeen = Boolean(profile.teenMode || (profile.age >= 13 && profile.age <= 17));
  const [prefs, setPrefs] = useState(
    profile.habitLogging || { smoking: true, alcohol: true, junkFood: true }
  );

  const tobRule = rulesData.find((r) => r.id === 'TOB-01');
  const timeline = tobRule?.reference?.timeline || [];

  const togglePref = async (key) => {
    triggerLightHaptic();
    const next = { ...prefs, [key]: !prefs[key] };
    setPrefs(next);
    const updated = await updateProfile({ habitLogging: next });
    onProfileUpdated(updated);
  };

  if (isTeen) {
    return (
      <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.screen}>
        <SubScreenHeader title="Habit support" onBack={onBack} />
        <Card tinted>
          <Text style={[TYPOGRAPHY.headline, { color: colors.primary, marginBottom: 6 }]}>
            Support for ages 13–17
          </Text>
          <Text style={[TYPOGRAPHY.subhead, { color: colors.textPrimary }]}>
            Salus does not log alcohol or tobacco for teens. If you ever have questions or feel pressured around habits, talking with a trusted adult, school counselor, or doctor is a great step.
          </Text>
        </Card>
      </ScrollView>
    );
  }

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.screen}>
      <SubScreenHeader title="Habit settings" onBack={onBack} />
      <Card style={styles.card}>
        <Text style={[TYPOGRAPHY.headline, { color: colors.textPrimary, marginBottom: SPACING.sm }]}>
          Choose what to log
        </Text>
        {[
          { key: 'smoking', label: 'Smoking / cigarettes' },
          { key: 'alcohol', label: 'Alcohol (standard drinks, 10g pure alcohol)' },
          { key: 'junkFood', label: 'Extra junk food items' },
        ].map((item) => (
          <TouchableOpacity
            key={item.key}
            style={[styles.toggleRow, { backgroundColor: colors.surfaceTint }]}
            onPress={() => togglePref(item.key)}
          >
            <Text style={[TYPOGRAPHY.subhead, { color: colors.primary, fontWeight: '600' }]}>
              {item.label}: {prefs[item.key] ? 'ON' : 'OFF'}
            </Text>
          </TouchableOpacity>
        ))}
        <Text style={[TYPOGRAPHY.footnote, { color: colors.textSecondary }]}>
          Alcohol helper (ALC-03): volume (ml) × ABV% × 0.789 ÷ 10.
        </Text>
      </Card>

      <Card>
        <Text style={[TYPOGRAPHY.headline, { color: colors.textPrimary, marginBottom: SPACING.sm }]}>
          General quit & reduction timeline (TOB-01)
        </Text>
        {timeline.map((row) => (
          <Text key={row.time} style={[TYPOGRAPHY.subhead, { color: colors.textSecondary, marginBottom: 6 }]}>
            • {row.time}: {row.effect}
          </Text>
        ))}
        <Text style={[TYPOGRAPHY.caption, { color: colors.textTertiary, marginTop: 4 }]}>
          General averages from WHO; individual timelines vary person to person.
        </Text>
      </Card>
    </ScrollView>
  );
}

export function SafetySupportScreen({ profile, onProfileUpdated, onBack }) {
  const colors = useThemeColors();
  const isTeen = Boolean(profile.teenMode || (profile.age >= 13 && profile.age <= 17));
  const [conditions, setConditions] = useState(profile.safeModeConditions || []);
  const [summary, setSummary] = useState(null);

  const toggleCondition = async (id) => {
    triggerLightHaptic();
    let next;
    if (id === 'prefer_not') {
      next = conditions.includes('prefer_not') ? [] : ['prefer_not'];
    } else {
      const clean = conditions.filter((c) => c !== 'prefer_not');
      next = clean.includes(id) ? clean.filter((c) => c !== id) : [...clean, id];
    }
    setConditions(next);

    const safeNow = next.some((c) => c && c !== 'none' && c !== 'prefer_not');
    const updated = await updateProfile({
      safeModeConditions: next,
      settings: {
        ...(profile.settings || {}),
        showBmi: safeNow ? false : Boolean(profile.settings?.showBmi),
      },
    });
    onProfileUpdated(updated);
    setSummary(
      safeNow
        ? 'Safe Mode is ON: Gentle Visuals are active, intensity/fasting tips are off, and BMI is hidden.'
        : 'Safe Mode is OFF: standard adult wellness ranges apply.'
    );
  };

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.screen}>
      <SubScreenHeader title="Safety and support" onBack={onBack} />

      {isTeen ? (
        <Card tinted style={styles.card}>
          <Text style={[TYPOGRAPHY.headline, { color: colors.primary, marginBottom: 4 }]}>
            Tell a trusted adult
          </Text>
          <Text style={[TYPOGRAPHY.subhead, { color: colors.textPrimary }]}>
            If you are worried about your health or how you are feeling, please tell a parent, guardian, or trusted adult right away.
          </Text>
        </Card>
      ) : null}

      {/* 112 & Tele-MANAS */}
      <Card style={[styles.card, { backgroundColor: colors.amberBg }]}>
        <Text style={[TYPOGRAPHY.headline, { color: colors.textPrimary, marginBottom: 6 }]}>
          Urgent help & 24x7 support
        </Text>
        <Text style={[TYPOGRAPHY.subhead, { color: colors.textSecondary, marginBottom: SPACING.md }]}>
          For medical emergencies in India call 112. For free, confidential 24x7 mental health support call Tele-MANAS.
        </Text>
        <Button title="Call 112 (Emergency)" onPress={() => Linking.openURL('tel:112')} style={{ marginBottom: SPACING.sm }} />
        <Button title="Call Tele-MANAS (14416)" variant="secondary" onPress={() => Linking.openURL('tel:14416')} style={{ marginBottom: SPACING.sm }} />
        <Button title="Call 1-800-891-4416" variant="secondary" onPress={() => Linking.openURL('tel:18008914416')} />
      </Card>

      {/* Safe Mode editor */}
      <Card style={styles.card}>
        <Text style={[TYPOGRAPHY.headline, { color: colors.textPrimary, marginBottom: 4 }]}>
          Anything we should keep in mind?
        </Text>
        <Text style={[TYPOGRAPHY.footnote, { color: colors.textSecondary, marginBottom: SPACING.md }]}>
          Updates Safe Mode and Gentle Visuals immediately.
        </Text>
        <View style={styles.chipsRow}>
          {SAFE_CONDITIONS.map((c) => {
            const active = conditions.includes(c.id);
            return (
              <TouchableOpacity
                key={c.id}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? colors.primary : colors.background,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}
                onPress={() => toggleCondition(c.id)}
              >
                <Text style={[TYPOGRAPHY.footnote, { color: active ? colors.white : colors.textPrimary, fontWeight: '600' }]}>
                  {c.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
        {summary ? (
          <Text style={[TYPOGRAPHY.footnote, { color: colors.primary, marginTop: SPACING.sm }]}>
            {summary}
          </Text>
        ) : null}
      </Card>

      <Card tinted>
        <Text style={[TYPOGRAPHY.footnote, { color: colors.textSecondary }]}>
          Salus is general wellness guidance, not medical advice.
          {!isTeen ? ' If you are worried, consider speaking with a doctor or a trusted person.' : ''}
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
  toggleRow: {
    minHeight: MIN_TAP_SIZE,
    borderRadius: RADII.input,
    paddingHorizontal: SPACING.md,
    justifyContent: 'center',
    marginBottom: SPACING.sm,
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
});
