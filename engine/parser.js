// engine/parser.js
// Offline, deterministic keyword & number parser.
// Extracts sleep, meals (with ICMR food-group tags), activity, steps, water,
// mood, standard alcohol drinks (10 g pure alcohol), and cigarettes.
// Never computes calories or nutrient numbers.

const foods = require('../data/foods.json');

/**
 * India/FSSAI standard drink helper (10 g pure alcohol):
 *   volume_ml * ABV% * 0.789 / 10
 */
function calcStandardDrinks(volumeMl, abvPercent, count = 1) {
  const vol = Number(volumeMl || 0);
  const abv = Number(abvPercent || 0);
  const n = Number(count || 1);
  if (vol <= 0 || abv <= 0 || n <= 0) return 0;
  return Number((((vol * (abv / 100) * 0.789) / 10) * n).toFixed(2));
}

function tagMealFromText(mealText = '') {
  const lower = String(mealText).toLowerCase();
  if (!lower.trim()) {
    return { items: [], groups: [], hasHfss: false, tag: 'average' };
  }
  if (lower.includes('skip') || lower.includes('fasted') || lower.includes('nothing')) {
    return { items: ['skipped'], groups: [], hasHfss: false, tag: 'skipped' };
  }

  const matchedGroups = new Set();
  const matchedItems = [];

  for (const [groupName, keywords] of Object.entries(foods.groups || {})) {
    for (const kw of keywords) {
      if (lower.includes(kw)) {
        matchedGroups.add(groupName);
        if (!matchedItems.includes(kw)) matchedItems.push(kw);
      }
    }
  }

  let hasHfss = false;
  for (const hfss of foods.hfss_upf || []) {
    if (lower.includes(hfss)) {
      hasHfss = true;
      if (!matchedItems.includes(hfss)) matchedItems.push(hfss);
    }
  }

  const hasProduce = matchedGroups.has('vegetables') || matchedGroups.has('fruits');
  const hasProtein =
    matchedGroups.has('pulses') ||
    matchedGroups.has('eggs_fish_meat') ||
    matchedGroups.has('milk_curd') ||
    matchedGroups.has('nuts_seeds');

  let tag = 'average';
  if (hasHfss && !hasProduce) {
    tag = 'junk';
  } else if (hasProduce && hasProtein && !hasHfss) {
    tag = 'healthy';
  } else if (hasHfss) {
    tag = 'junk';
  }

  return {
    items: matchedItems,
    groups: Array.from(matchedGroups),
    hasHfss,
    tag,
  };
}

const WORD_NUMBERS = {
  zero: '0', one: '1', two: '2', three: '3', four: '4', five: '5',
  six: '6', seven: '7', eight: '8', nine: '9', ten: '10',
  twenty: '20', thirty: '30', forty: '40', fifty: '50', sixty: '60',
};

const TEXT_ALIASES = [
  [/\bforty[\s-]+five\b/gi, '45'],
  [/\b(zero|one|two|three|four|five|six|seven|eight|nine|ten|twenty|thirty|forty|fifty|sixty)\b/gi, (m) => WORD_NUMBERS[m.toLowerCase()] || m],
  [/\bslpet\b/gi, 'slept'],
  [/\bhors\b/gi, 'hrs'],
  [/\bwter\b/gi, 'water'],
  [/\bglases\b/gi, 'glasses'],
  [/\bwalkd\b/gi, 'walked'],
  [/\bjoging\b/gi, 'jogging'],
  [/\bminuts\b/gi, 'minutes'],
  [/\bstps\b/gi, 'steps'],
  [/\bcigaretes\b/gi, 'cigarettes'],
  [/\bhapppy\b/gi, 'happy'],
  [/\bchiken\b/gi, 'chicken'],
  [/\bveggies\b/gi, 'vegetables'],
  [/\bpaani\b/gi, 'water'],
  [/\bkadam\b/gi, 'steps'],
  [/\bghante\b/gi, 'hrs'],
  [/\bneend\b/gi, 'sleep'],
  [/\b(?:soyi|soya)\b/gi, 'slept'],
  [/\bthaka\b/gi, 'tired'],
  [/😴/g, ' sleep '],
  [/🚶/g, ' walk '],
  [/🏃/g, ' run '],
  [/💧/g, ' water '],
  [/😊/g, ' good '],
  [/😔/g, ' low '],
  [/🍺/g, ' beer '],
  [/🚬/g, ' cigarettes '],
];

function normalizeInputText(rawText = '') {
  let out = String(rawText || '');
  for (const [pattern, replacement] of TEXT_ALIASES) {
    out = out.replace(pattern, replacement);
  }
  return out.replace(/\s+/g, ' ').trim();
}

function parseLogText(rawText = '', options = {}) {
  const raw = String(rawText || '').trim();
  const text = normalizeInputText(raw);
  const lower = text.toLowerCase();
  const isTeen = Boolean(options.isTeen);

  const parsed = {
    rawText: raw,
    sleepHours: null,
    waterGlasses: null,
    meals: {},
    mealDetails: {},
    foodGroupsCovered: [],
    mealItemsSummary: [],
    activityLevel: null,
    activityMinutes: null,
    activityType: null,
    strengthTraining: false,
    steps: null,
    mood: null,
    standardDrinks: null,
    needsAlcoholDetails: false,
    cigarettes: null,
  };

  if (!text) return parsed;

  // 1. Sleep hours (e.g. "slept 7.5 hours", "6 hrs sleep", "sleep 8h", "neend kam thi 5 hrs")
  const sleepMatch =
    /(?:slept|sleep)\s*(?:for)?\s*(\d+(?:\.\d+)?)\s*(?:h|hr|hrs|hours?)?/i.exec(text) ||
    /(\d+(?:\.\d+)?)\s*(?:h|hr|hrs|hours?)\s*(?:of\s*)?(?:sleep|slept)/i.exec(text) ||
    /(?:slept|sleep)[^\d]{0,18}(\d+(?:\.\d+)?)\s*(?:h|hr|hrs|hours?)/i.exec(text);
  if (sleepMatch) {
    parsed.sleepHours = Math.min(16, Math.max(0, Number(sleepMatch[1])));
  }

  // 2. Water glasses (e.g. "6 glasses water", "drank 8 cups of water", "water 6 glasses")
  const waterMatch =
    /(\d+)\s*(?:glasses?|cups?)\s*(?:of\s*)?water/i.exec(text) ||
    /water\s*(?:for)?\s*(\d+)\s*(?:glasses?|cups?)?/i.exec(text);
  if (waterMatch) {
    parsed.waterGlasses = Math.min(25, Math.max(0, Number(waterMatch[1])));
  }

  // 3. Steps (e.g. "7500 steps", "walked 6000 steps")
  const stepsMatch = /(\d{3,6})\s*steps/i.exec(text);
  if (stepsMatch) {
    parsed.steps = Number(stepsMatch[1]);
  }

  // 4. Activity type, minutes, intensity
  const actMinMatch =
    /(?:walk|walked|run|ran|jog|jogged|cycle|cycled|swim|swam|workout|gym|yoga|play|played|exercise|exercised|strength|lift)\s*(?:for)?\s*(\d+)\s*(?:m|min|mins|minutes?)?/i.exec(text) ||
    /(\d+)\s*(?:m|min|mins|minutes?)\s*(?:of\s*)?(?:brisk\s+)?(?:walk|walking|run|running|jog|cycling|swim|swimming|workout|gym|yoga|play|exercise|strength)/i.exec(text);

  if (actMinMatch) {
    parsed.activityMinutes = Number(actMinMatch[1]);
  }

  if (/\b(run|ran|running|hiit|intense|vigorous|sprint|football|basketball|swim|swam)\b/i.test(lower)) {
    parsed.activityLevel = 'intense';
    parsed.activityType = 'vigorous';
  } else if (/\b(workout|gym|cycle|cycled|strength|lift|moderate|badminton|cricket|play|played)\b/i.test(lower)) {
    parsed.activityLevel = 'moderate';
    parsed.activityType = 'moderate';
  } else if (/\b(walk|walked|walking|yoga|stretch|stretching|light)\b/i.test(lower)) {
    parsed.activityLevel = 'light';
    parsed.activityType = 'light';
  }

  if (/\b(strength|weights|pushup|push-up|squat|gym|resistance)\b/i.test(lower)) {
    parsed.strengthTraining = true;
  }

  // 5. Meals (supports multiple slots in one message: breakfast, lunch, snack, dinner)
  const slotRegex = /\b(breakfast|lunch|snacks?|dinner)\b/gi;
  const slotMatches = [];
  let sm;
  while ((sm = slotRegex.exec(text)) !== null) {
    const rawSlot = sm[1].toLowerCase();
    slotMatches.push({
      slot: rawSlot.startsWith('snack') ? 'snack' : rawSlot,
      index: sm.index,
    });
  }

  const allItems = [];
  const allGroups = new Set();

  if (slotMatches.length === 1) {
    const slot = slotMatches[0].slot;
    const tagged = tagMealFromText(text);
    if (tagged.items.length > 0) {
      parsed.meals[slot] = tagged.tag;
      parsed.mealDetails[slot] = {
        tag: tagged.tag,
        items: tagged.items,
        groups: tagged.groups,
      };
      parsed.mealSlotLabel = slot;
      tagged.items.forEach((it) => {
        if (!allItems.includes(it)) allItems.push(it);
      });
      tagged.groups.forEach((g) => allGroups.add(g));
    }
  } else if (slotMatches.length > 1) {
    for (let i = 0; i < slotMatches.length; i += 1) {
      const start = i === 0 ? 0 : slotMatches[i].index;
      const end = i + 1 < slotMatches.length ? slotMatches[i + 1].index : text.length;
      const segment = text.slice(start, end);
      const tagged = tagMealFromText(segment);
      if (tagged.items.length > 0) {
        const slot = slotMatches[i].slot;
        parsed.meals[slot] = tagged.tag;
        parsed.mealDetails[slot] = {
          tag: tagged.tag,
          items: tagged.items,
          groups: tagged.groups,
        };
        if (!parsed.mealSlotLabel) parsed.mealSlotLabel = slot;
        tagged.items.forEach((it) => {
          if (!allItems.includes(it)) allItems.push(it);
        });
        tagged.groups.forEach((g) => allGroups.add(g));
      }
    }
  } else {
    const tagged = tagMealFromText(text);
    if (tagged.items.length > 0) {
      parsed.meals.lunch = tagged.tag;
      parsed.mealDetails.lunch = {
        tag: tagged.tag,
        items: tagged.items,
        groups: tagged.groups,
      };
      parsed.mealSlotLabel = 'lunch';
      tagged.items.forEach((it) => allItems.push(it));
      tagged.groups.forEach((g) => allGroups.add(g));
    }
  }

  parsed.mealItemsSummary = allItems;
  parsed.foodGroupsCovered = Array.from(allGroups);

  // 6. Mood
  if (/\b(great|amazing|happy|energized|excited)\b/i.test(lower)) parsed.mood = 'great';
  else if (/\b(calm|peaceful|relaxed)\b/i.test(lower)) parsed.mood = 'calm';
  else if (/\b(good|nice|fine)\b/i.test(lower)) parsed.mood = 'good';
  else if (/\b(okayish|okay)\b/i.test(lower)) parsed.mood = 'okay';
  else if (/\b(tired|low|down|stressed|exhausted|sad)\b/i.test(lower)) parsed.mood = 'low';

  // 7. Alcohol & cigarettes (adults only; Teen Mode skips logging these)
  if (!isTeen) {
    const drinkMatch = /(\d+)\s*(?:drinks?|beers?|glasses?\s*of\s*wine|shots?|whisky|rum|vodka)/i.exec(text);
    const hasAlcoholWord = /\b(beer|beers|wine|whisky|vodka|rum|alcohol|drinks?)\b/i.test(lower);
    const isDrankWaterOnly = /\bdrank\b/i.test(lower) && /\bwater\b/i.test(lower) && !hasAlcoholWord;
    if (drinkMatch || ((hasAlcoholWord || /\bdrank\b/i.test(lower)) && !isDrankWaterOnly)) {
      if (options.volumeMl && options.abvPercent) {
        const count = drinkMatch ? Number(drinkMatch[1]) : 1;
        parsed.standardDrinks = calcStandardDrinks(options.volumeMl, options.abvPercent, count);
      } else {
        parsed.needsAlcoholDetails = true;
        parsed.standardDrinks = drinkMatch ? Number(drinkMatch[1]) : 1;
      }
    }

    const cigMatch = /(\d+)\s*(?:cigs?|cigarettes?|smoked)/i.exec(text);
    if (cigMatch) {
      parsed.cigarettes = Number(cigMatch[1]);
    }
  }

  return parsed;
}

function buildConfirmationSummary(parsed) {
  const parts = [];
  if (parsed.sleepHours !== null) parts.push(`sleep: ${parsed.sleepHours}h`);
  const mealEntries = Object.entries(parsed.mealDetails || {});
  if (mealEntries.length > 0) {
    mealEntries.forEach(([slot, detail]) => {
      parts.push(`${slot}: ${detail.tag} (${(detail.items || []).join(', ')})`);
    });
  } else if (parsed.mealItemsSummary?.length > 0) {
    parts.push(`${parsed.mealSlotLabel || 'meal'} - ${parsed.mealItemsSummary.join(', ')}`);
  }
  if (parsed.activityLevel) {
    const mins = parsed.activityMinutes ? ` (${parsed.activityMinutes} min)` : '';
    parts.push(`activity: ${parsed.activityLevel}${mins}`);
  }
  if (parsed.steps !== null) parts.push(`steps: ${parsed.steps}`);
  if (parsed.waterGlasses !== null) parts.push(`water: ${parsed.waterGlasses} glasses`);
  if (parsed.mood) parts.push(`mood: ${parsed.mood}`);
  if (parsed.cigarettes !== null) parts.push(`cigarettes: ${parsed.cigarettes}`);
  if (parsed.standardDrinks !== null) parts.push(`alcohol: ${parsed.standardDrinks} std drinks`);

  if (parts.length === 0) {
    return 'I did not catch specific numbers yet. Tap Edit to adjust, or save a note.';
  }
  return `I understood: ${parts.join(' • ')}. Right?`;
}

module.exports = {
  calcStandardDrinks,
  tagMealFromText,
  parseLogText,
  buildConfirmationSummary,
};
