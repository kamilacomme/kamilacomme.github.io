// Layout report of one case in columns of the 12-column grid (rules: scripts/content/case-layout.mjs).
// Report only: exits 0 whatever it finds, so content:check, npm test and CI are not affected.
// Usage: npm run case:layout-check -- <case-id> [--json] [--render [--base=http://127.0.0.1:8000] [--locale=en]]
// --render also opens the page in Chromium (npm run test:serve must be running) at 1440, 820 and 390 and reports the flags that need a rendered page
// (scripts/content/case-layout-flags.mjs: heading without text, lines of intros and descriptions, titles of a row, holes in a grid, tags of the next cards).
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { loadCases, root } from './case-data.mjs';
import { RULES, layoutIssues } from './case-layout.mjs';
import { caseWarnings } from './validate-case-data.mjs';
import { FLAG_RULES, collectFlags } from './case-layout-flags.mjs';

const args = process.argv.slice(2);
const id = args.find(arg => !arg.startsWith('--'));
const entry = (await loadCases()).find(({ record }) => record.id === id);
if (!id || !entry?.data) {
  console.error(`Usage: npm run case:layout-check -- <case-id> [--json] (cases with a file: ${(await loadCases()).filter(e => e.data).map(e => e.record.id).join(', ')})`);
  process.exit(2);
}
let manifest = {};
try { manifest = JSON.parse(await readFile(path.join(root, 'assets/cases', id, 'images.json'), 'utf8')).images; } catch {}
const issues = layoutIssues(entry.data, manifest);
const warnings = caseWarnings(entry.data);
if (args.includes('--json')) {
  console.log(JSON.stringify({ case: id, issues, warnings }, null, 2));
  process.exit(0);
}
console.log(`Layout check for case ${id} (report only): ${issues.length} issue(s).`);
for (const [rule, text] of Object.entries(RULES)) {
  const found = issues.filter(i => i.rule === rule);
  if (!found.length) continue;
  console.log(`\n${rule}: ${text}`);
  for (const i of found) {
    const at = i.chapter === null ? 'page' : `${i.chapter} / block ${i.block} (${i.type})`;
    console.log(`- ${at}${i.image ? ` | ${i.image}` : ''} | ${i.message}`);
  }
}
if (!issues.length) console.log('No issues.');
if (args.includes('--render')) {
  const base = (args.find(arg => arg.startsWith('--base=')) ?? '--base=http://127.0.0.1:8000').slice('--base='.length);
  const prefix = args.includes('--locale=en') ? '/en' : '';
  const { chromium } = await import('playwright');
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || process.env.CHROMIUM_PATH || (process.platform === 'darwin' ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : '/usr/bin/chromium') });
  console.log(`\nRendered flags (report only) for ${base}${prefix}/cases/${id}/:`);
  let total = 0;
  for (const [width, height] of [[1440, 900], [820, 1180], [390, 844]]) {
    const page = await browser.newPage({ viewport: { width, height } });
    await page.goto(`${base}${prefix}/cases/${id}/`, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(500);
    const flags = await page.evaluate(collectFlags);
    total += flags.length;
    console.log(`${width}px: ${flags.length} flag(s)`);
    for (const { flag, text } of flags) console.log(`- ${flag} | ${text}`);
    await page.close();
  }
  await browser.close();
  for (const [flag, rule] of Object.entries(FLAG_RULES)) console.log(`${flag}: ${rule}`);
  console.log(`${total} rendered flag(s) in all.`);
}
if (warnings.length) console.log(`\nWarnings from the format check (report only):\n- ${warnings.join('\n- ')}`);
