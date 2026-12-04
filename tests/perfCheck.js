// tests/perfCheck.js
// Benchmarks 2 years (730 days) of daily entries through Progress, Achievements, and Appearance engines.

const { evaluateProgress } = require('../engine/progressEngine');
const { evaluateAchievements } = require('../engine/achievements');
const { computeAppearanceTags } = require('../engine/appearance');

const entries = {};
const base = new Date('2025-01-01T12:00:00Z');
for (let i = 0; i < 730; i += 1) {
  const d = new Date(base.getTime() + i * 86400000);
  const key = d.toISOString().slice(0, 10);
  entries[key] = {
    sleepHours: 6.5 + (i % 3) * 0.5,
    waterGlasses: 5 + (i % 4),
    activityLevel: i % 2 === 0 ? 'moderate' : 'light',
    activityMinutes: i % 2 === 0 ? 35 : 20,
    steps: 5500 + (i % 5) * 800,
    mood: i % 3 === 0 ? 'good' : 'calm',
    meals: { breakfast: 'healthy', lunch: 'healthy', dinner: 'average' },
    cigarettes: 0,
    alcoholicDrinks: 0,
  };
}

const profile = { age: 30, teenMode: false, safeModeConditions: [] };

const t0 = performance.now();
const progress = evaluateProgress(entries, profile, '2026-12-31');
const t1 = performance.now();
const ach = evaluateAchievements(profile, entries, [], { opened_sources: '1' }, {});
const t2 = performance.now();
const recent = Object.keys(entries).sort().slice(-28).map((k) => entries[k]);
const appearance = computeAppearanceTags(progress.bars || {}, recent, profile);
const t3 = performance.now();

console.log(`2-year (730 days) Progress engine: ${(t1 - t0).toFixed(2)} ms`);
console.log(`2-year (730 days) Achievements engine: ${(t2 - t1).toFixed(2)} ms (${ach.newlyEarnedIds.length} earned)`);
console.log(`28-day Appearance engine: ${(t3 - t2).toFixed(2)} ms (${appearance.moodFace})`);
console.log(`Total 2-year compute: ${(t3 - t0).toFixed(2)} ms`);
