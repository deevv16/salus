// screens/DomiScreen.js
// Tab 1 (Domi): Header, hero card with greeting/reaction from data/messages.json,
// week strip + monthly calendar modal, chat bar with red-flag check -> parser ->
// ConfirmationCard -> SQLite save -> engine re-evaluation.

import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';
import PixelSceneCard from '../components/PixelSceneCard';
import WeekStrip from '../components/WeekStrip';
import MonthlyCalendarModal from '../components/MonthlyCalendarModal';
import ChatLogBar from '../components/ChatLogBar';
import ConfirmationCard from '../components/ConfirmationCard';
import RedFlagScreen from '../components/RedFlagScreen';
import Card from '../components/Card';
import DebugStatePanel from '../components/DebugStatePanel';
import { checkRedFlags } from '../engine/redFlagCheck';
import { parseLogText } from '../engine/parser';
import { useThemeColors, SPACING, RADII, TYPOGRAPHY } from '../theme/theme';

function formatFriendlyDate(dateKey) {
  const d = dateKey ? new Date(`${dateKey}T12:00:00`) : new Date();
  return d.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });
}

function DomiScreen({
  profile,
  allLogs,
  goalLogs,
  earnedMap,
  selectedDate,
  onSelectDate,
  appearance,
  characterState,
  activeAnimation,
  heroLine,
  oneTip,
  safetyNotes,
  onConfirmParsedEntry,
  onOpenFullEditor,
  onOpenCharacterBuilder,
  onChangeDebugAppearance,
  onDebugOverride,
  paused = false,
}) {
  const colors = useThemeColors();
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [redFlagResult, setRedFlagResult] = useState(null);
  const [pendingParsed, setPendingParsed] = useState(null);

  const isTeen = Boolean(profile.teenMode);
  const isSafe = (profile.safeModeConditions || []).some(
    (c) => c && c !== 'none' && c !== 'prefer_not'
  );

  // Force neutral body shape in Teen Mode & Safe Mode (no body-shape change)
  const safeCharacterState =
    isTeen || isSafe
      ? {
          ...characterState,
          fitness: 55,
          nutrition: 60,
          hydration: 60,
        }
      : characterState;

  const handleChatSubmit = (rawText) => {
    // a) Run red-flag check on raw text FIRST
    const flag = checkRedFlags(rawText);
    if (flag.triggered) {
      setRedFlagResult(flag);
      return;
    }

    // b) Parse offline and show ConfirmationCard
    const parsed = parseLogText(rawText, { isTeen });
    setPendingParsed(parsed);
  };

  return (
    <KeyboardAvoidingView
      style={[styles.wrapper, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.screen}
        keyboardShouldPersistTaps="handled"
      >
        {/* 1. Header: Hi, <name> + soft date line */}
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <Text style={[TYPOGRAPHY.largeTitle, { color: colors.textPrimary }]}>
              Hi, {profile.name}
            </Text>
            {isTeen ? (
              <View style={[styles.modeChip, { backgroundColor: colors.surfaceTint }]}>
                <Text style={[TYPOGRAPHY.caption, { color: colors.primary }]}>Teen Mode</Text>
              </View>
            ) : isSafe ? (
              <View style={[styles.modeChip, { backgroundColor: colors.surfaceTint }]}>
                <Text style={[TYPOGRAPHY.caption, { color: colors.primary }]}>Safe Mode</Text>
              </View>
            ) : null}
          </View>
          <Text style={[TYPOGRAPHY.subhead, { color: colors.textSecondary }]}>
            {formatFriendlyDate(selectedDate)}
          </Text>
        </View>

        {/* 2. Hero card */}
        <PixelSceneCard
          appearance={appearance}
          characterState={safeCharacterState}
          customization={profile.customization}
          activeAnimation={activeAnimation}
          characterLine={heroLine}
          paused={paused}
          onEditCharacter={onOpenCharacterBuilder}
        />

        {/* 3. Week strip under hero + monthly calendar trigger */}
        <WeekStrip
          allLogs={allLogs}
          goalLogs={goalLogs}
          earnedMap={earnedMap}
          selectedDate={selectedDate}
          onSelectDate={onSelectDate}
          onOpenMonthCalendar={() => setCalendarOpen(true)}
        />

        {/* Confirmation card (only appears after parsing text, before saving) */}
        {pendingParsed ? (
          <ConfirmationCard
            parsed={pendingParsed}
            isTeen={isTeen}
            onConfirm={(confirmed) => {
              setPendingParsed(null);
              onConfirmParsedEntry(confirmed);
            }}
            onEdit={() => {
              const draft = pendingParsed;
              setPendingParsed(null);
              onOpenFullEditor(draft);
            }}
            onCancel={() => setPendingParsed(null)}
          />
        ) : null}

        {/* 4. Chat bar at the bottom */}
        <ChatLogBar
          onSubmitText={handleChatSubmit}
          onOpenFullEditor={() => onOpenFullEditor(null)}
          isTeen={isTeen}
          isSafe={isSafe}
          todayEntry={allLogs?.[selectedDate] || null}
        />

        {/* ONE small tip (from data/messages.json via engine) */}
        {oneTip ? (
          <Card tinted style={styles.tipCard}>
            <Text style={[TYPOGRAPHY.caption, { color: colors.primary, marginBottom: 4 }]}>
              ONE SMALL SUGGESTION
            </Text>
            <Text style={[TYPOGRAPHY.subhead, { color: colors.textPrimary }]}>
              {oneTip}
            </Text>
          </Card>
        ) : null}

        {/* Any calm safety notes (Safe Mode / heavy drinking) */}
        {(safetyNotes || []).map((note, idx) => (
          <Card
            key={idx}
            style={[styles.safetyCard, { backgroundColor: colors.amberBg }]}
          >
            <Text style={[TYPOGRAPHY.footnote, { color: colors.textPrimary }]}>
              {note}
            </Text>
          </Card>
        ))}

        {/* Hidden debug panel */}
        {profile.settings?.showDebugPanel ? (
          <DebugStatePanel
            appearance={appearance}
            onChangeAppearance={onChangeDebugAppearance}
            onSelectVariant={onDebugOverride}
          />
        ) : null}
      </ScrollView>

      <MonthlyCalendarModal
        visible={calendarOpen}
        allLogs={allLogs}
        goalLogs={goalLogs}
        earnedMap={earnedMap}
        selectedDate={selectedDate}
        onSelectDate={onSelectDate}
        onClose={() => setCalendarOpen(false)}
      />

      <RedFlagScreen
        redFlag={redFlagResult}
        onDismiss={() => setRedFlagResult(null)}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  wrapper: { flex: 1 },
  screen: {
    flexGrow: 1,
    paddingHorizontal: SPACING.screenPadding,
    paddingTop: 56,
    paddingBottom: SPACING.xxl,
  },
  header: {
    marginBottom: SPACING.lg,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modeChip: {
    borderRadius: RADII.chip,
    paddingHorizontal: SPACING.md,
    paddingVertical: 4,
  },
  tipCard: {
    marginBottom: SPACING.md,
  },
  safetyCard: {
    marginBottom: SPACING.md,
  },
});

export default React.memo(DomiScreen);
