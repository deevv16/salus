// engine/quotesEngine.js
// Pure quote selection helpers for Salus.
// Picks short public-domain quotes by tone ('welcome', 'positive', 'gentle').

const quotesData = require('../data/quotes.json');

/**
 * Pure selector for the cold-start loading screen:
 * - Only selects from tone === 'welcome' (never other tones).
 * - Prefers quotes with attribution_verified === true; falls back to unverified welcome quotes.
 * - Avoids repeating lastQuoteId when at least 2 candidates exist.
 * - Never crashes if quotesList is empty or invalid (returns null).
 */
function pickWelcomeQuote(quotesList = quotesData?.quotes, lastQuoteId = null, rng = Math.random) {
  if (!Array.isArray(quotesList) || quotesList.length === 0) {
    return null;
  }

  const welcomeOnly = quotesList.filter((q) => q && q.tone === 'welcome' && q.text);
  if (welcomeOnly.length === 0) {
    return null;
  }

  const verified = welcomeOnly.filter((q) => q.attribution_verified === true);
  const preferredPool = verified.length > 0 ? verified : welcomeOnly;

  const nonRepeating =
    lastQuoteId && preferredPool.length > 1
      ? preferredPool.filter((q) => q.id !== lastQuoteId)
      : preferredPool;

  const finalPool = nonRepeating.length > 0 ? nonRepeating : preferredPool;
  const idx = Math.min(finalPool.length - 1, Math.max(0, Math.floor(rng() * finalPool.length)));
  return finalPool[idx] || null;
}

function pickQuote(tone = 'welcome', excludeId = null) {
  if (tone === 'welcome') {
    return pickWelcomeQuote(quotesData?.quotes, excludeId);
  }
  const allQuotes = Array.isArray(quotesData?.quotes) ? quotesData.quotes : [];
  const pool = allQuotes.filter((q) => q && q.tone === tone && q.id !== excludeId);
  const list = pool.length > 0 ? pool : allQuotes.filter((q) => q && q.tone === tone);
  if (list.length === 0) return null;
  return list[Math.floor(Math.random() * list.length)];
}

module.exports = { pickQuote, pickWelcomeQuote };
