// engine/quotesEngine.js
// Picks a short public-domain quote by tone ('welcome', 'positive', 'gentle').

const quotesData = require('../data/quotes.json');

function pickQuote(tone = 'welcome', excludeId = null) {
  const pool = (quotesData.quotes || []).filter(
    (q) => q.tone === tone && q.id !== excludeId
  );
  const list = pool.length > 0 ? pool : quotesData.quotes || [];
  if (list.length === 0) return null;
  return list[Math.floor(Math.random() * list.length)];
}

module.exports = { pickQuote };
