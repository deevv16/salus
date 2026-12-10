// screens/ProgressScreen.js
// Complete Progress Tab:
//   1. BODY & MIND pixel-style segmented bars (<3 days friendly empty state)
//   2. "What changed" cards for Today and This week
//   3. Dual-line SVG trend chart (Week / Month, skipping empty days)
//   4. "Where this is heading" (7+ days only + medical disclaimer)
//   5. "A little better" single-tip cycler
//   6. "I want to change something" (saves to SQLite goal_drafts + red-flag check)

import React, { useState } from 'react';
import { Text, ScrollView, KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import HealthBarsCard from '../components/HealthBarsCard';
import WhatChangedCard from '../components/WhatChangedCard';
import DualTrendChart from '../components/DualTrendChart';
import TipBoxCard from '../components/TipBoxCard';
import ChangeSomethingCard from '../components/ChangeSomethingCard';
import RedFlagScreen from '../components/RedFlagScreen';
import Card from '../components/Card';
import { evaluateProgress } from '../engine/progressEngine';
import { getTodayDateKey, saveGoalDraft } from '../storage/sqliteDb';
import { useThemeColors, SPACING, TYPOGRAPHY } from '../theme/theme';

function ProgressScreen({ profile, allLogs, onDraftSaved }) {
  const colors = useThemeColors();
  const [redFlagResult, setRedFlagResult] = useState(null);

  const isTeen = Boolean(profile?.teenMode);
  const isSafeMode = (profile?.safeModeConditions || []).some(
    (c) => c && c !== 'none' && c !== 'prefer_not'
  );

  const progress = evaluateProgress(profile, allLogs, getTodayDateKey());

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.screen}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={[TYPOGRAPHY.largeTitle, { color: colors.textPrimary, marginBottom: SPACING.lg }]}>
          Progress
        </Text>

        {/* 1. Health Bars */}
        <HealthBarsCard
          hasEnoughForBars={progress.hasEnoughForBars}
          emptyMessage={progress.emptyBarsMessage.text}
          bodyBar={progress.bodyBar}
          mindBar={progress.mindBar}
          customization={profile?.customization}
        />

        {/* 2. What Changed Cards */}
        {progress.hasEnoughForBars ? (
          <>
            <WhatChangedCard title="Today" data={progress.todayChanged} />
            <WhatChangedCard title="This week" data={progress.weekChanged} />
          </>
        ) : null}

        {/* 3. Trend Chart */}
        <DualTrendChart chartSeries={progress.chartSeries} />

        {/* 4. Where this is heading */}
        <Card style={styles.card}>
          <Text style={[TYPOGRAPHY.headline, { color: colors.textPrimary, marginBottom: 4 }]}>
            Where this is heading
          </Text>
          <Text style={[TYPOGRAPHY.subhead, { color: colors.textSecondary, marginBottom: SPACING.sm }]}>
            {progress.whereHeading.text}
          </Text>
          <Text style={[TYPOGRAPHY.footnote, { color: colors.textTertiary }]}>
            General wellness guidance, not medical advice.
          </Text>
        </Card>

        {/* 5. Tip Box: A little better */}
        <TipBoxCard tips={progress.tips} />

        {/* 6. I want to change something */}
        <ChangeSomethingCard
          isTeen={isTeen}
          isSafeMode={isSafeMode}
          onSaveDraft={async (area, note) => {
            await saveGoalDraft(area, note);
            if (onDraftSaved) await onDraftSaved();
          }}
          onRedFlag={(flag) => setRedFlagResult(flag)}
        />
      </ScrollView>

      <RedFlagScreen
        redFlag={redFlagResult}
        onDismiss={() => setRedFlagResult(null)}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flexGrow: 1,
    paddingHorizontal: SPACING.screenPadding,
    paddingTop: 56,
    paddingBottom: SPACING.xxl,
  },
  card: {
    marginBottom: SPACING.lg,
  },
});

export default React.memo(ProgressScreen);
