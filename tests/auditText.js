const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

// Forbidden terms (case-insensitive, word-boundary matched)
const FORBIDDEN_PATTERNS = [
  { label: 'streak', regex: /\bstreaks?\b/i },
  { label: 'in a row', regex: /\bin a row\b/i },
  { label: 'lose/lost', regex: /\b(lose|lost)\b/i },
  { label: 'shame', regex: /\bshame(d|ful|less)?\b/i },
  { label: 'fail', regex: /\bfail(ed|ing|ure|s)?\b/i },
  { label: 'calories', regex: /\bcalories?\b/i },
  { label: 'kcal', regex: /\bkcal\b/i },
  { label: 'diet', regex: /\bdiets?\b/i },
  { label: 'overweight', regex: /\boverweight\b/i },
  { label: 'obese', regex: /\bobese\b/i },
];

// Allowed exceptions explicitly approved by Salus rules
const ALLOWED_EXCEPTIONS = [
  /missed today/i,
  // Delete-all-data confirmation may warn that data will be lost / you will lose everything
  /(delete|erase|wipe|permanent|cannot be undone|all your data)/i,
  // "Dietary" or "balanced diet" only if not in UI, wait - we should inspect any hit!
];

/**
 * Extract string literals from a JS file while skipping comments.
 * Returns array of { line, text }.
 */
function extractJsStrings(content) {
  const results = [];
  const lines = content.split(/\r?\n/);
  let inBlockComment = false;

  lines.forEach((rawLine, idx) => {
    let line = rawLine;
    if (inBlockComment) {
      const endIdx = line.indexOf('*/');
      if (endIdx === -1) return;
      line = line.slice(endIdx + 2);
      inBlockComment = false;
    }
    // Strip inline /* ... */ and // ...
    line = line.replace(/\/\*[\s\S]*?\*\//g, '');
    const blockStart = line.indexOf('/*');
    if (blockStart !== -1) {
      line = line.slice(0, blockStart);
      inBlockComment = true;
    }
    const slashComment = line.indexOf('//');
    if (slashComment !== -1) {
      line = line.slice(0, slashComment);
    }

    // Match single, double, or template string literals
    const strRegex = /(['"`])((?:\\.|(?!\1).)*)\1/g;
    let match;
    while ((match = strRegex.exec(line)) !== null) {
      const text = match[2];
      if (text.trim()) {
        results.push({ line: idx + 1, text });
      }
    }

    // Also capture JSX text between > and <
    const jsxRegex = />([^<>{}]+)</g;
    while ((match = jsxRegex.exec(line)) !== null) {
      const text = match[1].trim();
      if (text) {
        results.push({ line: idx + 1, text });
      }
    }
  });

  // Also scan multi-line JSX text between > and < after stripping comments
  const stripped = content
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/.*$/gm, '');
  const multiJsxRegex = />([^<>{}]+)</g;
  let m;
  while ((m = multiJsxRegex.exec(stripped)) !== null) {
    const text = m[1].replace(/\s+/g, ' ').trim();
    if (text) {
      const lineNum = stripped.slice(0, m.index).split(/\r?\n/).length;
      results.push({ line: lineNum, text });
    }
  }

  return results;
}

/**
 * Recursively extract all string values from JSON data.
 */
function extractJsonStrings(node, jsonPath = '') {
  const results = [];
  if (typeof node === 'string') {
    results.push({ jsonPath, text: node });
  } else if (Array.isArray(node)) {
    node.forEach((item, i) => {
      results.push(...extractJsonStrings(item, `${jsonPath}[${i}]`));
    });
  } else if (node && typeof node === 'object') {
    for (const [key, val] of Object.entries(node)) {
      results.push(...extractJsonStrings(val, jsonPath ? `${jsonPath}.${key}` : key));
    }
  }

  return results;
}

function isAllowedException(label, text) {
  if (ALLOWED_EXCEPTIONS[0].test(text)) return true;
  if (label === 'lose/lost' && ALLOWED_EXCEPTIONS[1].test(text)) return true;
  return false;
}

function audit() {
  const findings = [];

  // 1. Scan screens/ and components/
  for (const dir of ['screens', 'components']) {
    const fullDir = path.join(ROOT, dir);
    if (!fs.existsSync(fullDir)) continue;
    const files = fs.readdirSync(fullDir).filter((f) => f.endsWith('.js')).sort();
    for (const file of files) {
      const rel = `${dir}/${file}`;
      const content = fs.readFileSync(path.join(fullDir, file), 'utf8');
      const strings = extractJsStrings(content);
      for (const item of strings) {
        for (const { label, regex } of FORBIDDEN_PATTERNS) {
          if (regex.test(item.text) && !isAllowedException(label, item.text)) {
            findings.push({ file: rel, loc: `L${item.line}`, term: label, text: item.text });
          }
        }
      }
    }
  }

  // 2. Scan data/messages.json, data/achievements.json, data/quotes.json
  for (const dataFile of ['data/messages.json', 'data/achievements.json', 'data/quotes.json']) {
    const fullPath = path.join(ROOT, dataFile);
    if (!fs.existsSync(fullPath)) continue;
    const json = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
    const strings = extractJsonStrings(json);
    for (const item of strings) {
      for (const { label, regex } of FORBIDDEN_PATTERNS) {
        if (regex.test(item.text) && !isAllowedException(label, item.text)) {
          findings.push({ file: dataFile, loc: item.jsonPath, term: label, text: item.text });
        }
      }
    }
  }

  if (findings.length > 0) {
    console.error(`audit-text FAILED (${findings.length} violation(s)):`);
    for (const f of findings) {
      console.error(`  [${f.term}] ${f.file} (${f.loc}): "${f.text}"`);
    }
    process.exit(1);
  }

  console.log('audit-text PASSED (0 forbidden terms across screens, components, messages, achievements, quotes).');
}

audit();
