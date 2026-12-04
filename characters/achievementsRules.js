// characters/achievementsRules.js
// Quiet, gain-only milestones. Achievements can only be earned, never lost,
// and there are no progress bars or pressure timers.

import { analyzeBadHabitTrends } from './quitBenefits';
import {
  loadAchievementsData,
  saveAchievementsData,
} from '../storage/achievementStorage';

export const ACHIEVEMENTS_CATALOG = [
  {
    id: 'first_check_in',
    title: 'First Reflection',
    description: 'Saved your first daily check-in in Mirror.',
    rewardId: null,
    rewardLabel: 'Started your Mirror journey',
  },
  {
    id: 'sleep_three',
    title: 'Rested Nights',
    description: 'Slept 7+ hours on three logged days.',
    rewardId: 'silver',
    rewardLabel: 'Unlocks Silver hair color',
  },
  {
    id: 'water_three',
    title: 'Steady Hydration',
    description: 'Drank 6+ glasses of water on three logged days.',
    rewardId: 'headband',
    rewardLabel: 'Unlocks Headband accessory',
  },
  {
    id: 'active_three',
    title: 'Moving Gently',
    description: 'Logged any physical activity three times.',
    rewardId: 'sport',
    rewardLabel: 'Unlocks Active Top outfit',
  },
  {
    id: 'healthy_meals_three',
    title: 'Nourished',
    description: 'Had at least two healthy meals on three logged days.',
    rewardId: 'sunglasses',
    rewardLabel: 'Unlocks Sunglasses accessory',
  },
  {
    id: 'first_week',
    title: 'First Week Logged',
    description: 'Checked in on 7 separate days at your own pace.',
    rewardId: 'cap',
    rewardLabel: 'Unlocks Pixel Cap',
  },
  {
    id: 'cut_down',
    title: 'Gentle Shift',
    description: 'Reduced smoking or alcohol compared to the week before.',
    rewardId: 'coat',
    rewardLabel: 'Unlocks Long Coat outfit',
  },
];

/**
 * Check all saved logs and quietly grant any newly reached milestones.
 * Existing earned achievements are always preserved.
 */
export async function evaluateAndUnlockAchievements(allLogs = {}, recentLogs = []) {
  const current = await loadAchievementsData();
  const earned = { ...(current.earned || {}) };
  const unlockedSet = new Set(current.unlockedItems || []);
  const newlyUnlocked = [];

  const entries = Object.values(allLogs);
  const totalLoggedDays = entries.length;

  const sleepGoodDays = entries.filter((e) => Number(e.sleepHours || 0) >= 7).length;
  const waterGoodDays = entries.filter((e) => Number(e.waterGlasses || 0) >= 6).length;
  const activeDays = entries.filter((e) => e.activityLevel && e.activityLevel !== 'none').length;
  const healthyMealDays = entries.filter((e) => {
    const m = e.meals || {};
    const count = ['breakfast', 'lunch', 'dinner'].filter((k) => m[k] === 'healthy').length;
    return count >= 2;
  }).length;

  const habitTrends = analyzeBadHabitTrends(recentLogs);

  const conditions = {
    first_check_in: totalLoggedDays >= 1,
    sleep_three: sleepGoodDays >= 3,
    water_three: waterGoodDays >= 3,
    active_three: activeDays >= 3,
    healthy_meals_three: healthyMealDays >= 3,
    first_week: totalLoggedDays >= 7,
    cut_down: habitTrends.reducedSmoking || habitTrends.reducedAlcohol,
  };

  ACHIEVEMENTS_CATALOG.forEach((item) => {
    if (conditions[item.id] && !earned[item.id]) {
      earned[item.id] = { earnedAt: new Date().toISOString() };
      if (item.rewardId) {
        unlockedSet.add(item.rewardId);
      }
      newlyUnlocked.push(item);
    } else if (earned[item.id] && item.rewardId) {
      unlockedSet.add(item.rewardId);
    }
  });

  const nextData = {
    earned,
    unlockedItems: Array.from(unlockedSet),
  };

  await saveAchievementsData(nextData);
  return { data: nextData, newlyUnlocked };
}
