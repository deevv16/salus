// screens/SourcesScreen.js
// Lists every rule from data/rules.json (id, description, link, verified, checkedDate)
// plus a section for data/design.json tunable choices.

import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Linking, StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import Card from '../components/Card';
import rulesData from '../data/rules.json';
import designData from '../data/design.json';
import quotesData from '../data/quotes.json';
import { useThemeColors, SPACING, RADII, TYPOGRAPHY, MIN_TAP_SIZE } from '../theme/theme';

export default function SourcesScreen({ onBack }) {
  const colors = useThemeColors();

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.screen}
    >
      <TouchableOpacity onPress={onBack} style={styles.backBtn}>
        <Ionicons name="chevron-back" size={20} color={colors.primary} />
        <Text style={[TYPOGRAPHY.callout, { color: colors.primary, marginLeft: 2 }]}>
          Back
        </Text>
      </TouchableOpacity>

      <Text style={[TYPOGRAPHY.title, { color: colors.textPrimary, marginBottom: 4 }]}>
        Sources and status
      </Text>

      <Card style={[styles.banner, { backgroundColor: colors.amberBg }]}>
        <Text style={[TYPOGRAPHY.subhead, { color: colors.amberText }]}>
          Numbers marked unverified have not been checked yet.
        </Text>
      </Card>

      {rulesData.map((rule) => (
        <Card key={rule.id} style={styles.card}>
          <View style={styles.topRow}>
            <View style={[styles.chip, { backgroundColor: colors.surfaceTint }]}>
              <Text style={[TYPOGRAPHY.caption, { color: colors.primary }]}>{rule.id}</Text>
            </View>
            <View
              style={[
                styles.chip,
                { backgroundColor: rule.verified ? colors.surfaceTint : colors.amberBg },
              ]}
            >
              <Text
                style={[
                  TYPOGRAPHY.caption,
                  { color: rule.verified ? colors.primary : colors.amberText },
                ]}
              >
                {rule.verified ? 'Verified' : 'Unverified'}
              </Text>
            </View>
          </View>

          <Text style={[TYPOGRAPHY.subhead, { color: colors.textPrimary, marginBottom: 6 }]}>
            {rule.note}
          </Text>

          <Text style={[TYPOGRAPHY.caption, { color: colors.textTertiary, marginBottom: 4 }]}>
            Date checked: {rule.checkedDate || 'Not yet checked'}
          </Text>

          <TouchableOpacity onPress={() => Linking.openURL(rule.sourceUrl)}>
            <Text style={[TYPOGRAPHY.footnote, { color: colors.primary }]}>
              {rule.sourceUrl}
            </Text>
          </TouchableOpacity>
        </Card>
      ))}

      <Card tinted style={styles.card}>
        <Text style={[TYPOGRAPHY.headline, { color: colors.primary, marginBottom: 4 }]}>
          Tunable design parameters (data/design.json)
        </Text>
        <Text style={[TYPOGRAPHY.subhead, { color: colors.textSecondary }]}>
          These are tunable product choices (7-day / 14-day smoothing weights, BODY/MIND bar thresholds, activity bands, and goal sizing offsets)—not medical facts.
        </Text>
        <Text style={[TYPOGRAPHY.caption, { color: colors.textTertiary, marginTop: 6 }]}>
          Completions to advance goal step: {designData.goalSizing?.completionsToAdvance ?? 3} • Missed days for lighter offer: {designData.goalSizing?.missedDaysForLighterOffer ?? 3}
        </Text>
      </Card>

      <Card style={styles.card}>
        <Text style={[TYPOGRAPHY.headline, { color: colors.textPrimary, marginBottom: 4 }]}>
          Quotes attribution (data/quotes.json)
        </Text>
        <Text style={[TYPOGRAPHY.footnote, { color: colors.amberText, marginBottom: SPACING.sm }]}>
          Quotes marked "Attribution unverified" need primary-text verification before public release.
        </Text>
        {(quotesData.quotes || []).map((q) => (
          <View key={q.id} style={{ paddingVertical: 6, borderTopWidth: 1, borderTopColor: colors.divider }}>
            <View style={styles.topRow}>
              <Text style={[TYPOGRAPHY.caption, { color: colors.textSecondary }]}>
                {q.id} • {q.author}
              </Text>
              <View
                style={[
                  styles.chip,
                  { backgroundColor: q.attribution_verified ? colors.surfaceTint : colors.amberBg },
                ]}
              >
                <Text
                  style={[
                    TYPOGRAPHY.caption,
                    { color: q.attribution_verified ? colors.primary : colors.amberText },
                  ]}
                >
                  {q.attribution_verified ? 'Attribution verified' : 'Attribution unverified'}
                </Text>
              </View>
            </View>
            <Text style={[TYPOGRAPHY.footnote, { color: colors.textPrimary }]}>
              "{q.text}"
            </Text>
          </View>
        ))}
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
  backBtn: {
    minHeight: MIN_TAP_SIZE,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  banner: {
    marginBottom: SPACING.lg,
  },
  card: {
    marginBottom: SPACING.md,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  chip: {
    borderRadius: RADII.chip,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
});
