// utils/dataCheck.js
// Verifies the first read of every data/*.json file inside try/catch at startup.

export function verifyStartupData() {
  const loaders = [
    ['rules.json', () => require('../data/rules.json')],
    ['messages.json', () => require('../data/messages.json')],
    ['design.json', () => require('../data/design.json')],
    ['foods.json', () => require('../data/foods.json')],
    ['goals.json', () => require('../data/goals.json')],
    ['quotes.json', () => require('../data/quotes.json')],
    ['redflags.json', () => require('../data/redflags.json')],
    ['achievements.json', () => require('../data/achievements.json')],
    ['unlocks.json', () => require('../data/unlocks.json')],
  ];

  for (const [name, loadFn] of loaders) {
    try {
      const data = loadFn();
      if (!data || typeof data !== 'object') {
        throw new Error('empty or invalid JSON');
      }
    } catch (err) {
      throw new Error(`Data failed (${name}): ${err?.message || String(err)}`);
    }
  }
}
