// engine/redFlagCheck.js
// Pure function: checks raw user text FIRST for emergency red flags or self-harm/low-mood phrases.
// Runs before any parsing or scoring.

const redflags = require('../data/redflags.json');

function checkRedFlags(rawText = '') {
  const text = String(rawText).toLowerCase().trim();
  if (!text) {
    return { triggered: false, type: null, group: null, actionText: null, helplines: [] };
  }

  // 1. Check emergency phrases generously
  const groups = redflags.emergency?.groups || {};
  for (const [groupName, phrases] of Object.entries(groups)) {
    for (const phrase of phrases) {
      if (text.includes(phrase.toLowerCase())) {
        return {
          triggered: true,
          type: 'emergency',
          group: groupName,
          actionText: redflags.emergency.actionText,
          helplines: [],
        };
      }
    }
  }

  // 2. Check separate support group for low mood / self-harm words
  const supportPhrases = redflags.support?.phrases || [];
  for (const phrase of supportPhrases) {
    if (text.includes(phrase.toLowerCase())) {
      return {
        triggered: true,
        type: 'support',
        group: 'self_harm_or_low_mood',
        actionText: redflags.support.actionText,
        helplines: redflags.support.helplines || [],
      };
    }
  }

  return { triggered: false, type: null, group: null, actionText: null, helplines: [] };
}

module.exports = { checkRedFlags };
