// tests/checkRules.js
// Fails if:
//   - any rule lacks a sourceUrl
//   - any health message lacks a valid ruleId (or 'no-claim' for goal/tap lines)
//   - any goal step lacks a valid ruleId or 'no-claim'
//   - any quote lacks an author or source
//   - any archetype lacks all required layers
//   - any key asset is missing from ASSETS.md
//   - any achievement lacks ruleId, or unlocks an unknown item, or contains forbidden words

const fs = require('fs');
const path = require('path');
const rules = require('../data/rules.json');
const messages = require('../data/messages.json');
const goals = require('../data/goals.json');
const quotesData = require('../data/quotes.json');
const archetypes = require('../characters/archetypes.json');
const achievements = require('../data/achievements.json');
const unlocks = require('../data/unlocks.json');

const ruleIds = new Set();
let errors = 0;

for (const r of rules) {
  if (!r.id) {
    console.error('Rule missing id:', r);
    errors += 1;
  }
  if (!r.sourceUrl || !String(r.sourceUrl).startsWith('http')) {
    console.error(`Rule ${r.id} is missing a valid sourceUrl.`);
    errors += 1;
  }
  ruleIds.add(r.id);
}

const healthMessages = [
  messages.neutral,
  ...(messages.insights || []),
  ...(messages.tips || []),
  ...(messages.safety || []),
];

for (const m of healthMessages) {
  if (!m.ruleId || !ruleIds.has(m.ruleId)) {
    console.error(`Message ${m.id} lacks a valid ruleId (${m.ruleId}).`);
    errors += 1;
  }
}

for (const m of [
  ...(messages.goalSteps || []),
  ...(messages.goalReactions || []),
  ...(messages.characterTapLines || []),
  ...(messages.achievementToasts || []),
]) {
  if (!m.ruleId || (m.ruleId !== 'no-claim' && !ruleIds.has(m.ruleId))) {
    console.error(`Message ${m.id} has invalid ruleId (${m.ruleId}).`);
    errors += 1;
  }
}

if (!Array.isArray(messages.characterTapLines) || messages.characterTapLines.length < 15) {
  console.error('messages.json must include at least 15 characterTapLines.');
  errors += 1;
}

for (const g of goals) {
  for (const step of g.steps || []) {
    if (!step.ruleId || (step.ruleId !== 'no-claim' && !ruleIds.has(step.ruleId))) {
      console.error(`Goal step ${step.stepId} lacks a valid ruleId or "no-claim".`);
      errors += 1;
    }
  }
}

const unlockIds = new Set(unlocks.map((u) => u.id));
const FORBIDDEN_ACH_WORDS = ['streak', 'in a row', 'lose', 'missed', 'weight', 'bmi', 'calorie', 'calories'];
for (const ach of achievements) {
  if (!ach.ruleId || (ach.ruleId !== 'no-claim' && !ruleIds.has(ach.ruleId))) {
    console.error(`Achievement ${ach.id} lacks a valid ruleId or "no-claim".`);
    errors += 1;
  }
  for (const uId of ach.unlocks || []) {
    if (!unlockIds.has(uId)) {
      console.error(`Achievement ${ach.id} unlocks unknown item "${uId}".`);
      errors += 1;
    }
  }
  const combined = `${ach.title} ${ach.description}`.toLowerCase();
  for (const word of FORBIDDEN_ACH_WORDS) {
    if (combined.includes(word)) {
      console.error(`Achievement ${ach.id} contains forbidden word "${word}".`);
      errors += 1;
    }
  }
}

const quotes = quotesData.quotes || [];
for (const q of quotes) {
  if (!q.author || !q.source) {
    console.error(`Quote ${q.id} is missing author or source.`);
    errors += 1;
  }
}

const REQUIRED_LAYERS = ['body', 'skinTone', 'hairBack', 'hairFront', 'eyesFace', 'outfit', 'accessory'];
for (const arch of archetypes) {
  for (const layerKey of REQUIRED_LAYERS) {
    if (!arch.layers || !arch.layers[layerKey]) {
      console.error(`Archetype ${arch.id} is missing layer "${layerKey}".`);
      errors += 1;
    }
  }
}

const assetsMd = fs.readFileSync(path.join(__dirname, '..', 'ASSETS.md'), 'utf8');
for (const assetName of ['pixelLayers.js', 'archetypes.json', 'mirrorCharacterSprites.js', 'quotes.json']) {
  if (!assetsMd.includes(assetName)) {
    console.error(`Asset ${assetName} is not listed in ASSETS.md.`);
    errors += 1;
  }
}

if (!Array.isArray(messages.greetings) || messages.greetings.length < 20) {
  console.error('messages.json must include at least 20 warm greeting lines.');
  errors += 1;
}

if (errors > 0) {
  console.error(`check-rules FAILED with ${errors} error(s).`);
  process.exit(1);
}

console.log(
  `check-rules PASSED (${rules.length} rules, ${healthMessages.length} health messages, ${goals.length} goal ladders, ${quotes.length} quotes, ${archetypes.length} archetypes, ${achievements.length} achievements).`
);
