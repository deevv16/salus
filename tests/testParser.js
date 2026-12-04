const fs = require('fs');
const path = require('path');
const { parseLogText } = require('../engine/parser');

const phrases = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'parser_phrases.json'), 'utf8')
);

function hasAnyParsedField(p) {
  return Boolean(
    p.sleepHours !== null ||
      p.waterGlasses !== null ||
      Object.keys(p.meals || {}).length > 0 ||
      p.activityLevel !== null ||
      p.activityMinutes !== null ||
      p.steps !== null ||
      p.mood !== null ||
      p.standardDrinks !== null ||
      p.needsAlcoholDetails ||
      p.cigarettes !== null
  );
}

function evaluatePhrase(item) {
  const res = parseLogText(item.text, { isTeen: false });
  const exp = item.expected || {};
  const reasons = [];

  if (exp.sleepHours !== undefined && res.sleepHours !== exp.sleepHours) {
    reasons.push(`sleepHours expected ${exp.sleepHours}, got ${res.sleepHours}`);
  }
  if (exp.waterGlasses !== undefined && res.waterGlasses !== exp.waterGlasses) {
    reasons.push(`waterGlasses expected ${exp.waterGlasses}, got ${res.waterGlasses}`);
  }
  if (exp.steps !== undefined && res.steps !== exp.steps) {
    reasons.push(`steps expected ${exp.steps}, got ${res.steps}`);
  }
  if (exp.activityMinutes !== undefined && res.activityMinutes !== exp.activityMinutes) {
    reasons.push(`activityMinutes expected ${exp.activityMinutes}, got ${res.activityMinutes}`);
  }
  if (exp.activityLevel !== undefined && res.activityLevel !== exp.activityLevel) {
    reasons.push(`activityLevel expected ${exp.activityLevel}, got ${res.activityLevel}`);
  }
  if (exp.strengthTraining !== undefined && res.strengthTraining !== exp.strengthTraining) {
    reasons.push(`strengthTraining expected ${exp.strengthTraining}, got ${res.strengthTraining}`);
  }
  if (exp.mood !== undefined && res.mood !== exp.mood) {
    reasons.push(`mood expected ${exp.mood}, got ${res.mood}`);
  }
  if (exp.cigarettes !== undefined && res.cigarettes !== exp.cigarettes) {
    reasons.push(`cigarettes expected ${exp.cigarettes}, got ${res.cigarettes}`);
  }
  if (exp.standardDrinks === true && !(res.standardDrinks > 0)) {
    reasons.push(`standardDrinks expected > 0, got ${res.standardDrinks}`);
  }
  if (exp.needsAlcoholDetails === true && !res.needsAlcoholDetails && !(res.standardDrinks > 0)) {
    reasons.push(`expected needsAlcoholDetails or standardDrinks`);
  }
  if (exp.mealTag !== undefined) {
    const tags = Object.values(res.meals || {});
    if (!tags.includes(exp.mealTag)) {
      reasons.push(`mealTag "${exp.mealTag}" not in ${JSON.stringify(res.meals)}`);
    }
  }
  if (exp.hasMealItems === true && (res.mealItemsSummary || []).length === 0 && Object.keys(res.meals || {}).length === 0) {
    reasons.push(`expected meal items, got none`);
  }
  if (exp.fallbackEmpty === true && hasAnyParsedField(res)) {
    reasons.push(`expected empty fallback, got ${JSON.stringify(res)}`);
  }

  return {
    id: item.id,
    category: item.category,
    text: item.text,
    passed: reasons.length === 0,
    reasons,
  };
}

const results = phrases.map(evaluatePhrase);
const passed = results.filter((r) => r.passed).length;
const failed = results.filter((r) => !r.passed);
const pct = ((passed / results.length) * 100).toFixed(1);

console.log(`Parser benchmark: ${passed}/${results.length} passed (${pct}%)`);
if (failed.length > 0) {
  console.log(`\nTop ${Math.min(10, failed.length)} failures:`);
  failed.slice(0, 10).forEach((f) => {
    console.log(`  #${f.id} [${f.category}] "${f.text.slice(0, 60)}" -> ${f.reasons.join('; ')}`);
  });
}
