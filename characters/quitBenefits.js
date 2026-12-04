// characters/quitBenefits.js
// Gentle, general timelines of common health changes when reducing or quitting
// smoking or alcohol, plus a calm safety check for heavy daily alcohol use.
//
// NOTE: General wellness information only — individual timelines vary person to person.

export const SMOKING_TIMELINE = [
  { when: 'Within days', note: 'Taste, smell, and morning breathing often begin to feel fresher.' },
  { when: '2 to 12 weeks', note: 'Circulation and everyday stamina generally start to feel easier.' },
  { when: 'Over months', note: 'Coughing and shortness of breath often ease gradually.' },
];

export const ALCOHOL_TIMELINE = [
  { when: 'Within days', note: 'Hydration and sleep depth often begin to feel steadier.' },
  { when: '1 to 4 weeks', note: 'Morning energy and focus commonly feel more consistent.' },
  { when: 'Over months', note: 'Liver recovery and resting blood pressure often improve gradually.' },
];

/**
 * Analyze the last 14 days of logs (index 0 = today .. 13 = 13 days ago)
 * for smoking/alcohol reduction progress and heavy-alcohol safety guidance.
 */
export function analyzeBadHabitTrends(recentLogs = []) {
  const thisWeek = recentLogs.slice(0, 7).filter((d) => d.entry);
  const lastWeek = recentLogs.slice(7, 14).filter((d) => d.entry);

  const sumField = (arr, key) =>
    arr.reduce((acc, item) => acc + Number(item.entry?.[key] || 0), 0);

  const thisCigs = sumField(thisWeek, 'cigarettes');
  const lastCigs = sumField(lastWeek, 'cigarettes');
  const thisDrinks = sumField(thisWeek, 'alcoholicDrinks');
  const lastDrinks = sumField(lastWeek, 'alcoholicDrinks');

  const avgCigsThisWeek = thisWeek.length > 0 ? thisCigs / thisWeek.length : 0;
  const avgCigsLastWeek = lastWeek.length > 0 ? lastCigs / lastWeek.length : 0;
  const avgDrinksThisWeek = thisWeek.length > 0 ? thisDrinks / thisWeek.length : 0;
  const avgDrinksLastWeek = lastWeek.length > 0 ? lastDrinks / lastWeek.length : 0;

  const reducedSmoking =
    lastWeek.length > 0 && thisWeek.length > 0 && avgCigsThisWeek < avgCigsLastWeek;
  const reducedAlcohol =
    lastWeek.length > 0 && thisWeek.length > 0 && avgDrinksThisWeek < avgDrinksLastWeek;

  // Safety check: detect heavy daily alcohol pattern (e.g., 4+ drinks/day average
  // over 3+ logged days this week, or 5+ drinks on 3+ days)
  const heavyDrinkDays = thisWeek.filter(
    (d) => Number(d.entry?.alcoholicDrinks || 0) >= 5
  ).length;
  const showAlcoholSafetyNote =
    (thisWeek.length >= 3 && avgDrinksThisWeek >= 4) || heavyDrinkDays >= 3;

  return {
    hasSmokingLogs: thisCigs > 0 || lastCigs > 0,
    hasAlcoholLogs: thisDrinks > 0 || lastDrinks > 0,
    reducedSmoking,
    reducedAlcohol,
    showAlcoholSafetyNote,
    safetyMessage:
      'A gentle safety note: if you drink heavily most days, stopping alcohol suddenly can be dangerous for some people. Consider talking with a doctor or a local health support service before making a sudden stop.',
    generalNote:
      'Timelines are general averages from public health sources and vary person to person.',
  };
}
