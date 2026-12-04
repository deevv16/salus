const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));

// Libraries that indicate analytics, ads, tracking, or outbound network clients
const FLAGGED_PACKAGES = [
  'analytics',
  'admob',
  'ads',
  'amplitude',
  'mixpanel',
  'segment',
  'sentry',
  'bugsnag',
  'firebase',
  'crashlytics',
  'appsflyer',
  'adjust',
  'branch',
  'onesignal',
  'axios',
  'node-fetch',
  'got',
  'superagent',
  'apollo',
];

function getPackageLicense(name) {
  const pkgPath = path.join(ROOT, 'node_modules', name, 'package.json');
  if (!fs.existsSync(pkgPath)) return 'unknown (not installed)';
  try {
    const data = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
    if (typeof data.license === 'string') return data.license;
    if (data.license && data.license.type) return data.license.type;
    if (Array.isArray(data.licenses)) return data.licenses.map((l) => l.type || l).join(', ');
    return 'unspecified';
  } catch {
    return 'unreadable';
  }
}

function run() {
  const deps = Object.entries(pkg.dependencies || {});
  const devDeps = Object.entries(pkg.devDependencies || {});
  const all = [...deps, ...devDeps];

  console.log(`Dependencies (${all.length}):`);
  const flagged = [];

  for (const [name, version] of all) {
    const license = getPackageLicense(name);
    console.log(`  - ${name}@${version} [${license}]`);
    const lower = name.toLowerCase();
    if (FLAGGED_PACKAGES.some((token) => lower.includes(token))) {
      flagged.push(name);
    }
  }

  console.log('');
  if (flagged.length > 0) {
    console.error(`FLAGGED analytics/ads/tracking/network packages: ${flagged.join(', ')}`);
    process.exitCode = 1;
  } else {
    console.log('Privacy check PASSED: 0 analytics, ads, tracking, or HTTP client libraries in dependencies.');
  }

  // Run npm audit if available (non-fatal if offline/airplane mode)
  try {
    const out = execSync('npm audit --audit-level=high', {
      cwd: ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    console.log('npm audit PASSED (0 high/critical vulnerabilities).');
    if (out.trim()) console.log(out.trim());
  } catch (err) {
    const msg = `${err.stdout || ''}\n${err.stderr || ''}`.trim();
    if (/ENOTFOUND|EAI_AGAIN|network|offline/i.test(msg)) {
      console.log('npm audit SKIPPED (offline/sandboxed — no network access).');
    } else {
      console.error('npm audit reported issues:\n' + msg);
      process.exitCode = 1;
    }
  }
}

run();
