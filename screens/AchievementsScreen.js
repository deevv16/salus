// screens/AchievementsScreen.js
// "Your moments": calm grid of earned gain-only milestones with dates,
// detail modal with unlocked items + Share button, "More to discover" mystery cards
// (no counts or percentages), and friendly empty state.

import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Modal,
  StyleSheet,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import Card from '../components/Card';
import Button from '../components/Button';
import MilestoneCardModal from '../components/MilestoneCardModal';
import achievementsCatalog from '../data/achievements.json';
import unlocksCatalog from '../data/unlocks.json';
import { useThemeColors, SPACING, RADII, TYPOGRAPHY, MIN_TAP_SIZE, CARD_SHADOW } from '../theme/theme';
import { triggerLightHaptic } from '../utils/haptics';

export default function AchievementsScreen({
  earnedMap = {},
  profile,
  appearance,
  onBack,
}) {
  const colors = useThemeColors();
  const [selectedAch, setSelectedAch] = useState(null);
  const [shareAch, setShareAch] = useState(null);

  const isTeen = Boolean(profile?.teenMode || (profile?.age >= 13 && profile?.age <= 17));
  const isSafe = (profile?.safeModeConditions || []).some(
    (c) => c && c !== 'none' && c !== 'prefer_not'
  );

  const visibleCatalog = achievementsCatalog.filter((a) => {
    if (isTeen && a.audience === 'adult-only') return false;
    if (!isTeen && a.audience === 'teen-only') return false;
    if (isSafe && !a.safeModeOk) return false;
    return true;
  });

  const earnedList = visibleCatalog.filter((a) => Boolean(earnedMap[a.id]));
  const mysteryList = visibleCatalog.filter((a) => !earnedMap[a.id]).slice(0, 3);

  const getUnlockLabels = (unlockIds = []) =>
    unlockIds
      .map((id) => unlocksCatalog.find((u) => u.id === id)?.label)
      .filter(Boolean);

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.screen}
    >
      {onBack ? (
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={20} color={colors.primary} />
          <Text style={[TYPOGRAPHY.callout, { color: colors.primary, marginLeft: 2 }]}>
            Back
          </Text>
        </TouchableOpacity>
      ) : null}

      <Text style={[TYPOGRAPHY.largeTitle, { color: colors.textPrimary, marginBottom: 4 }]}>
        Your moments
      </Text>
      <Text style={[TYPOGRAPHY.subhead, { color: colors.textSecondary, marginBottom: SPACING.lg }]}>
        Quiet milestones you have gained along the way. Once earned, they stay yours.
      </Text>

      {earnedList.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Ionicons name="sparkles-outline" size={32} color={colors.primary} style={{ marginBottom: SPACING.sm }} />
          <Text style={[TYPOGRAPHY.headline, { color: colors.textPrimary, marginBottom: 4 }]}>
            Your moments will appear here
          </Text>
          <Text style={[TYPOGRAPHY.subhead, { color: colors.textSecondary, textAlign: 'center' }]}>
            As you check in at your own pace, milestones and character unlocks appear quietly—no pressure, no rush.
          </Text>
        </Card>
      ) : (
        <View style={styles.grid}>
          {earnedList.map((ach) => {
            const dateStr = new Date(earnedMap[ach.id]).toLocaleDateString(undefined, {
              month: 'short',
              day: 'numeric',
            });
            return (
              <Card
                key={ach.id}
                style={styles.gridCard}
                onPress={() => setSelectedAch(ach)}
              >
                <View style={[styles.iconCircle, { backgroundColor: colors.surfaceTint }]}>
                  <Ionicons name={ach.icon || 'sparkles-outline'} size={22} color={colors.primary} />
                </View>
                <Text style={[TYPOGRAPHY.headline, { color: colors.textPrimary, marginTop: SPACING.sm }]}>
                  {ach.title}
                </Text>
                <Text style={[TYPOGRAPHY.caption, { color: colors.textTertiary, marginTop: 2 }]}>
                  {dateStr}
                </Text>
              </Card>
            );
          })}
        </View>
      )}

      {/* More to discover (mystery cards, no counts or percentages) */}
      {mysteryList.length > 0 ? (
        <>
          <Text style={[TYPOGRAPHY.headline, { color: colors.textPrimary, marginTop: SPACING.lg, marginBottom: SPACING.sm }]}>
            More to discover
          </Text>
          <View style={styles.mysteryRow}>
            {mysteryList.map((m) => (
              <Card key={m.id} tinted style={styles.mysteryCard}>
                <Ionicons name="help-outline" size={20} color={colors.primary} />
                <Text style={[TYPOGRAPHY.caption, { color: colors.textSecondary, marginTop: 6, textAlign: 'center' }]}>
                  Quiet moment ahead
                </Text>
              </Card>
            ))}
          </View>
        </>
      ) : null}

      {/* Earned detail modal */}
      <Modal
        visible={Boolean(selectedAch)}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedAch(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: colors.surface, ...CARD_SHADOW }]}>
            <Text style={[TYPOGRAPHY.title, { color: colors.textPrimary, marginBottom: 4 }]}>
              {selectedAch?.title}
            </Text>
            <Text style={[TYPOGRAPHY.body, { color: colors.textSecondary, marginBottom: SPACING.md }]}>
              {selectedAch?.description}
            </Text>

            {selectedAch?.unlocks?.length > 0 ? (
              <View style={[styles.unlockBox, { backgroundColor: colors.surfaceTint }]}>
                <Text style={[TYPOGRAPHY.caption, { color: colors.primary, marginBottom: 2 }]}>
                  UNLOCKED
                </Text>
                <Text style={[TYPOGRAPHY.subhead, { color: colors.textPrimary }]}>
                  {getUnlockLabels(selectedAch.unlocks).join(', ')}
                </Text>
              </View>
            ) : null}

            <Button
              title="Share"
              onPress={() => {
                triggerLightHaptic();
                const ach = selectedAch;
                setSelectedAch(null);
                setShareAch(ach);
              }}
              style={{ marginBottom: SPACING.xs }}
            />
            <Button title="Close" variant="ghost" onPress={() => setSelectedAch(null)} />
          </View>
        </View>
      </Modal>

      <MilestoneCardModal
        visible={Boolean(shareAch)}
        achievement={shareAch}
        earnedDate={shareAch ? earnedMap[shareAch.id] : null}
        profile={profile}
        appearance={appearance}
        onClose={() => setShareAch(null)}
      />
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
  backBtn: {
    minHeight: MIN_TAP_SIZE,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
  },
  gridCard: {
    width: '47%',
    padding: SPACING.md,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mysteryRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  mysteryCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: SPACING.lg,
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
  },
  unlockBox: {
    borderRadius: RADII.input,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
});
