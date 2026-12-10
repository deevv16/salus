// screens/GoalScreen.js
// Complete Goal Tab:
//   - Goal drafts from Progress ("Turn this into small steps?" + Start)
//   - Direct goal creation chips (max 1 main + 2 extra active; Teen & Safe Mode guardrails)
//   - FitToLifeModal schedule sizing
//   - Today's Step card with 3 equal buttons (Completed / Achieved half / Missed today)
//   - Character reaction + line from messages.json, weekly soft dots, and single-event quotes

import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import Card from '../components/Card';
import Button from '../components/Button';
import PixelCharacter from '../components/PixelCharacter';
import FitToLifeModal from '../components/FitToLifeModal';
import RedFlagScreen from '../components/RedFlagScreen';
import {
  getGoalTemplate,
  pickInitialStepIndex,
  canCreateGoal,
  getTodaysStep,
  computeNextStepIndex,
  getMsgText,
} from '../engine/goalPlanner';
import { pickQuote } from '../engine/quotesEngine';
import {
  formatDateKey,
  getTodayDateKey,
  saveSchedule,
  createGoal,
  deleteGoalDraft,
  updateGoalStatus,
  updateGoalStepIndex,
  saveGoalLog,
} from '../storage/sqliteDb';
import { useThemeColors, SPACING, RADII, TYPOGRAPHY, MIN_TAP_SIZE } from '../theme/theme';
import { triggerLightHaptic } from '../utils/haptics';

const GOAL_CHIPS = [
  { area: 'sleep', label: 'Sleep better' },
  { area: 'move', label: 'Move more' },
  { area: 'meals', label: 'Eat more varied meals' },
  { area: 'calm', label: 'Feel calmer' },
  { area: 'habit', label: 'Cut down a habit', adultOnly: true },
];

function GoalScreen({
  profile,
  characterState,
  recentEntries,
  schedule,
  drafts = [],
  goals = [],
  goalLogs = [],
  onGoalsChanged,
}) {
  const colors = useThemeColors();
  const [fitModalGoal, setFitModalGoal] = useState(null); // { area, title, note, draftId? }
  const [redFlagResult, setRedFlagResult] = useState(null);
  const [safetyMessage, setSafetyMessage] = useState(null);
  const [reactionLine, setReactionLine] = useState(null);
  const [reactionAnim, setReactionAnim] = useState('idle');
  const [shownQuote, setShownQuote] = useState(null);

  const isTeen = Boolean(profile?.teenMode || (profile?.age >= 13 && profile?.age <= 17));
  const isSafe = (profile?.safeModeConditions || []).some(
    (c) => c && c !== 'none' && c !== 'prefer_not'
  );
  const todayKey = getTodayDateKey();

  const activeGoals = goals.filter((g) => g.status === 'active');
  const pausedGoals = goals.filter((g) => g.status === 'paused');
  const canAddMore = activeGoals.length < 3;

  const startGoalCreation = (area, note = '', draftId = null) => {
    setSafetyMessage(null);
    const check = canCreateGoal(area, profile, recentEntries, note);
    if (check.redFlag) {
      setRedFlagResult(check.redFlag);
      return;
    }
    if (!check.allowed) {
      setSafetyMessage(check.doctorNote);
      return;
    }
    if (!canAddMore) {
      setSafetyMessage('You already have 3 active goals (1 main + 2 extra). Pause one anytime to add another.');
      return;
    }

    const template = getGoalTemplate(area);
    setFitModalGoal({ area, title: template.title, note, draftId });
  };

  const handleConfirmFitToLife = async (newSchedule) => {
    const pending = fitModalGoal;
    setFitModalGoal(null);
    await saveSchedule(newSchedule);

    const template = getGoalTemplate(pending.area);
    const initialIdx = pickInitialStepIndex(template, newSchedule, profile);
    const hasMain = activeGoals.some((g) => g.isMain);

    await createGoal({
      area: pending.area,
      title: template.title,
      note: pending.note || '',
      isMain: !hasMain,
      stepIndex: initialIdx,
    });

    if (pending.draftId) {
      await deleteGoalDraft(pending.draftId);
    }
    await onGoalsChanged();
  };

  const handleOutcome = async (goal, outcome) => {
    triggerLightHaptic();
    await saveGoalLog(goal.id, todayKey, outcome);

    const logsForGoal = goalLogs.filter((l) => l.goal_id === goal.id);
    const updatedLogs = [{ date_key: todayKey, outcome }, ...logsForGoal.filter((l) => l.date_key !== todayKey)];
    const nextIdx = computeNextStepIndex(goal, outcome, updatedLogs, profile);
    if (nextIdx !== goal.stepIndex) {
      await updateGoalStepIndex(goal.id, nextIdx);
    }

    // Character reaction + quote (shown once per event)
    if (outcome === 'completed') {
      setReactionLine(getMsgText('REACT-DONE'));
      setReactionAnim('energetic');
      setShownQuote(pickQuote('positive'));
    } else if (outcome === 'half') {
      setReactionLine(getMsgText('REACT-HALF'));
      setReactionAnim('workout');
      setShownQuote(pickQuote('gentle'));
    } else {
      setReactionLine(getMsgText('REACT-MISSED'));
      setReactionAnim('idle');
      setShownQuote(pickQuote('gentle'));
    }

    setTimeout(() => setReactionAnim('idle'), 2400);
    await onGoalsChanged();
  };

  const handleLighterStep = async (goal) => {
    triggerLightHaptic();
    const nextIdx = Math.max(0, (goal.stepIndex || 0) - 1);
    await updateGoalStepIndex(goal.id, nextIdx);
    await onGoalsChanged();
  };

  const handlePauseGoal = async (goal) => {
    triggerLightHaptic();
    await updateGoalStatus(goal.id, 'paused');
    setReactionLine(getMsgText('REACT-PAUSED'));
    await onGoalsChanged();
  };

  const handleResumeGoal = async (goal) => {
    if (!canAddMore) {
      setSafetyMessage('Pause one of your 3 active goals first to resume this one.');
      return;
    }
    await updateGoalStatus(goal.id, 'active');
    await onGoalsChanged();
  };

  // Build last 7 days keys for "Show this week"
  const last7Keys = [];
  const now = new Date();
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    last7Keys.push(formatDateKey(d));
  }

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.screen}
    >
      <Text style={[TYPOGRAPHY.largeTitle, { color: colors.textPrimary, marginBottom: SPACING.md }]}>
        Goal
      </Text>

      {/* Character reaction banner */}
      {reactionLine ? (
        <Card tinted style={styles.reactionCard}>
          <PixelCharacter
            characterState={characterState}
            customization={profile?.customization}
            animation={reactionAnim}
            pixelSize={4}
          />
          <Text style={[TYPOGRAPHY.subhead, { color: colors.textPrimary, flex: 1, marginLeft: SPACING.md }]}>
            {reactionLine}
          </Text>
        </Card>
      ) : null}

      {/* Single-event Quote */}
      {shownQuote ? (
        <Card style={styles.quoteCard}>
          <Text style={[TYPOGRAPHY.subhead, { color: colors.textPrimary, marginBottom: 4 }]}>
            “{shownQuote.text}”
          </Text>
          <Text style={[TYPOGRAPHY.caption, { color: colors.textTertiary }]}>
            — {shownQuote.author}
          </Text>
        </Card>
      ) : null}

      {/* Safety / Doctor-first note */}
      {safetyMessage ? (
        <Card style={[styles.safetyCard, { backgroundColor: colors.amberBg }]}>
          <Text style={[TYPOGRAPHY.subhead, { color: colors.textPrimary }]}>
            {safetyMessage}
          </Text>
        </Card>
      ) : null}

      {/* Active goals & Today's Step */}
      {activeGoals.map((goal) => {
        const logsForGoal = goalLogs.filter((l) => l.goal_id === goal.id);
        const todayLog = logsForGoal.find((l) => l.date_key === todayKey);
        const plan = getTodaysStep(goal, schedule, profile, logsForGoal);

        return (
          <Card key={goal.id} style={styles.goalCard}>
            <View style={styles.goalHeader}>
              <View style={styles.goalTitleWrap}>
                <Text style={[TYPOGRAPHY.caption, { color: colors.primary }]}>
                  {goal.isMain ? 'MAIN GOAL' : 'EXTRA GOAL'}
                </Text>
                <Text style={[TYPOGRAPHY.headline, { color: colors.textPrimary }]}>
                  {goal.title}
                </Text>
              </View>
              <TouchableOpacity onPress={() => handlePauseGoal(goal)} style={styles.pauseBtn}>
                <Text style={[TYPOGRAPHY.footnote, { color: colors.textSecondary }]}>
                  Pause goal
                </Text>
              </TouchableOpacity>
            </View>

            <Text style={[TYPOGRAPHY.callout, { color: colors.textPrimary, marginTop: SPACING.sm }]}>
              {plan.stepText}
            </Text>
            <Text style={[TYPOGRAPHY.footnote, { color: colors.textSecondary, marginTop: 4, marginBottom: SPACING.md }]}>
              {plan.reasonText}
            </Text>

            {plan.offerLighterStep ? (
              <View style={[styles.lighterBox, { backgroundColor: colors.surfaceTint }]}>
                <Text style={[TYPOGRAPHY.footnote, { color: colors.textPrimary, marginBottom: 6 }]}>
                  {plan.lighterOfferText}
                </Text>
                <Button
                  title="Switch to a lighter step"
                  variant="secondary"
                  pill
                  onPress={() => handleLighterStep(goal)}
                />
              </View>
            ) : null}

            {/* Three buttons with equal visual weight */}
            <View style={styles.outcomeRow}>
              {[
                { key: 'completed', label: 'Completed' },
                { key: 'half', label: 'Achieved half' },
                { key: 'missed', label: 'Missed today' },
              ].map((btn) => {
                const selected = todayLog?.outcome === btn.key;
                return (
                  <TouchableOpacity
                    key={btn.key}
                    style={[
                      styles.outcomeBtn,
                      {
                        backgroundColor: selected ? colors.primary : colors.surfaceTint,
                      },
                    ]}
                    onPress={() => handleOutcome(goal, btn.key)}
                    activeOpacity={0.75}
                  >
                    <Text
                      style={[
                        TYPOGRAPHY.caption,
                        {
                          color: selected ? colors.white : colors.primary,
                          textAlign: 'center',
                        },
                      ]}
                    >
                      {btn.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Show this week */}
            <View style={styles.weekRow}>
              <Text style={[TYPOGRAPHY.caption, { color: colors.textTertiary }]}>
                This week
              </Text>
              <View style={styles.dotsRow}>
                {last7Keys.map((dk) => {
                  const l = logsForGoal.find((item) => item.date_key === dk);
                  let dotColor = colors.divider; // rest / unlogged shown neutrally
                  if (l?.outcome === 'completed') dotColor = colors.primary;
                  else if (l?.outcome === 'half') dotColor = '#73B387';
                  return (
                    <View
                      key={dk}
                      style={[styles.weekDot, { backgroundColor: dotColor }]}
                    />
                  );
                })}
              </View>
            </View>
          </Card>
        );
      })}

      {/* Goal drafts from Progress tab */}
      {drafts.map((draft) => (
        <Card key={draft.id} tinted style={styles.draftCard}>
          <Text style={[TYPOGRAPHY.caption, { color: colors.primary, marginBottom: 2 }]}>
            SAVED IDEA
          </Text>
          <Text style={[TYPOGRAPHY.headline, { color: colors.textPrimary, marginBottom: 4 }]}>
            Turn this into small steps?
          </Text>
          <Text style={[TYPOGRAPHY.subhead, { color: colors.textSecondary, marginBottom: SPACING.md }]}>
            {getGoalTemplate(draft.area).title}
            {draft.note ? ` — “${draft.note}”` : ''}
          </Text>
          <Button
            title="Start"
            onPress={() => startGoalCreation(draft.area, draft.note, draft.id)}
          />
        </Card>
      ))}

      {/* Direct goal creation chips */}
      <Card style={styles.goalCard}>
        <Text style={[TYPOGRAPHY.headline, { color: colors.textPrimary, marginBottom: 4 }]}>
          Start a gentle goal
        </Text>
        <Text style={[TYPOGRAPHY.footnote, { color: colors.textSecondary, marginBottom: SPACING.md }]}>
          Up to 1 main goal and 2 extra goals at a time. Pause anytime with zero penalty.
        </Text>
        <View style={styles.chipsRow}>
          {GOAL_CHIPS.filter(
            (c) => !(c.adultOnly && (isTeen || isSafe))
          ).map((chip) => (
            <TouchableOpacity
              key={chip.area}
              style={[styles.chip, { backgroundColor: colors.surfaceTint }]}
              onPress={() => startGoalCreation(chip.area)}
            >
              <Text style={[TYPOGRAPHY.footnote, { color: colors.primary, fontWeight: '600' }]}>
                + {chip.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </Card>

      {/* Paused goals */}
      {pausedGoals.length > 0 ? (
        <Card style={styles.goalCard}>
          <Text style={[TYPOGRAPHY.subhead, { color: colors.textSecondary, marginBottom: SPACING.sm }]}>
            Paused goals
          </Text>
          {pausedGoals.map((pg) => (
            <View key={pg.id} style={styles.pausedRow}>
              <Text style={[TYPOGRAPHY.callout, { color: colors.textPrimary }]}>{pg.title}</Text>
              <Button title="Resume" variant="secondary" pill onPress={() => handleResumeGoal(pg)} />
            </View>
          ))}
        </Card>
      ) : null}

      <FitToLifeModal
        visible={Boolean(fitModalGoal)}
        initialSchedule={schedule}
        goalTitle={fitModalGoal?.title}
        onConfirm={handleConfirmFitToLife}
        onCancel={() => setFitModalGoal(null)}
      />

      <RedFlagScreen
        redFlag={redFlagResult}
        onDismiss={() => setRedFlagResult(null)}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flexGrow: 1,
    paddingHorizontal: SPACING.screenPadding,
    paddingTop: 56,
    paddingBottom: SPACING.xxl,
  },
  reactionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  quoteCard: {
    marginBottom: SPACING.md,
  },
  safetyCard: {
    marginBottom: SPACING.md,
  },
  goalCard: {
    marginBottom: SPACING.lg,
  },
  draftCard: {
    marginBottom: SPACING.lg,
  },
  goalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  goalTitleWrap: {
    flex: 1,
  },
  pauseBtn: {
    minHeight: MIN_TAP_SIZE,
    justifyContent: 'center',
    paddingLeft: SPACING.sm,
  },
  lighterBox: {
    borderRadius: RADII.input,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  outcomeRow: {
    flexDirection: 'row',
    gap: SPACING.xs,
    marginBottom: SPACING.md,
  },
  outcomeBtn: {
    flex: 1,
    minHeight: MIN_TAP_SIZE,
    borderRadius: RADII.button,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  weekRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 6,
  },
  weekDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  chip: {
    minHeight: MIN_TAP_SIZE,
    borderRadius: RADII.chip,
    paddingHorizontal: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pausedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.xs,
  },
});

export default React.memo(GoalScreen);
