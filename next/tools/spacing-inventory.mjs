#!/usr/bin/env node
// Step 4.6б (decision of Kamila 15-12): one table of every role of distance and padding of the base
// (gap-*, inset-*, nav-space, nav-top, grid-gutter, grid-margin). Reads only; changes nothing.
//   node next/tools/spacing-inventory.mjs [--json out.json]
// For every role: its value on 390, 500, 630, 744 and 1080+ (from next/base/tokens.json, the breakpoints phone 500,
// compact 630, two-col 740, desktop 1080), the CSS files of the base that use it, and how many elements of the three
// built cases (FR, next/out/cases/<id>/) get it on 390, 744 and 1440: in a browser (Chrome through Playwright), every
// rule of the page CSS whose media query is active and whose declaration names var(--role) counts the elements its
// selector finds (pseudo-elements count as their element). Elements of a closed window («Prompt») count too.
// Needs the local server on :8000 (tests/runtime/server.mjs). Exit 0 when every role was measured.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const { chromium } = createRequire(import.meta.url)(path.join(ROOT, 'node_modules', 'playwright'));
const tokens = JSON.parse(fs.readFileSync(path.join(ROOT, 'next/base/tokens.json'), 'utf8'));
const HOST = 'http://localhost:8000';
const CASES = ['jane', 'greenly', 'motion'];
const COLS = [390, 500, 630, 744, 1080];
const MEASURE = [390, 744, 1440];
const args = process.argv.slice(2);
const jsonOut = args.includes('--json') ? args[args.indexOf('--json') + 1] : null;

// ---- values by width ----
const bpWidth = (name) => (name === 'base' ? 0 : parseInt(tokens.breakpoints[name].value, 10));
const resolve = (v) => {
  const m = /^\{([a-z]+)\.([a-z0-9-]+)\}$/.exec(String(v));
  if (!m) return String(v);
  return resolve(tokens.primitive[m[1]][m[2]].value);
};
function valueAt(tok, w) {
  const v = tok.value;
  if (typeof v !== 'object') return resolve(v);
  let best = null, bw = -1;
  for (const [k, x] of Object.entries(v)) { const bw2 = bpWidth(k); if (bw2 <= w && bw2 > bw) { best = x; bw = bw2; } }
  return resolve(best);
}
const roles = [];
for (const [name, tok] of Object.entries(tokens.role.space)) roles.push({ name, css: `--${name}`, tok });
for (const name of ['gutter', 'margin']) roles.push({ name: `grid-${name}`, css: `--grid-${name}`, tok: tokens.role.grid[name] });

// ---- files of the base that name the role ----
function walk(d, out = []) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p, out); else if (p.endsWith('.css') && !p.endsWith('tokens.css')) out.push(p);
  }
  return out;
}
const cssFiles = walk(path.join(ROOT, 'next/base'));
const filesOf = {};
for (const r of roles) {
  const re = new RegExp(`var\\(${r.css}[,)]`);
  filesOf[r.name] = cssFiles.filter((f) => re.test(fs.readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')))
    .map((f) => path.relative(path.join(ROOT, 'next/base'), f).replace(/\/style\.css$/, '').replace(/^blocks\//, ''));
}

// ---- elements on the built pages ----
const counts = {};   // role -> width -> case -> n
const browser = await chromium.launch({ channel: 'chrome' });
try {
  for (const w of MEASURE) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    for (const id of CASES) {
      await page.goto(`${HOST}/next/out/cases/${id}/`, { waitUntil: 'load' });
      const got = await page.evaluate((names) => {
        const out = Object.fromEntries(names.map((n) => [n, new Set()]));
        const visit = (rules, active) => {
          for (const r of rules) {
            if (r instanceof CSSMediaRule) { visit(r.cssRules, active && matchMedia(r.conditionText).matches); continue; }
            if (r instanceof CSSSupportsRule) { visit(r.cssRules, active); continue; }
            if (!(r instanceof CSSStyleRule) || !active) continue;
            const text = r.style.cssText;
            const hit = names.filter((n) => text.includes(`var(--${n})`) || text.includes(`var(--${n},`));
            if (!hit.length) continue;
            const sel = r.selectorText.replace(/::?(before|after|marker|placeholder|backdrop)/g, '');
            let els = [];
            try { els = [...document.querySelectorAll(sel)]; } catch { continue; }
            for (const n of hit) for (const e of els) out[n].add(e);
          }
        };
        for (const s of document.styleSheets) visit(s.cssRules, true);
        return Object.fromEntries(Object.entries(out).map(([k, v]) => [k, v.size]));
      }, roles.map((r) => r.css.slice(2)));
      for (const r of roles) {
        ((counts[r.name] ||= {})[w] ||= {})[id] = got[r.css.slice(2)];
      }
    }
    await ctx.close();
  }
} finally { await browser.close(); }

const rows = roles.map((r) => ({
  role: r.name,
  values: Object.fromEntries(COLS.map((w) => [w, valueAt(r.tok, w)])),
  files: filesOf[r.name],
  places: Object.fromEntries(MEASURE.map((w) => [w, CASES.reduce((s, id) => s + counts[r.name][w][id], 0)])),
  byCase: Object.fromEntries(CASES.map((id) => [id, Math.max(...MEASURE.map((w) => counts[r.name][w][id]))])),
  usage: (r.tok.usage || '').split(/ 1[2-5]-12/)[0].trim(),
}));
if (jsonOut) fs.writeFileSync(jsonOut, JSON.stringify(rows, null, 1));
const n = (v) => v.replace('px', '');
console.log(`| роль | ${COLS.map((w) => (w === 1080 ? '1080+' : w)).join(' | ')} | блоки | мест 390 / 744 / 1440 (Jane · Greenly · Motion) |`);
console.log(`|---|${COLS.map(() => '---:').join('|')}|---|---|`);
for (const r of rows) {
  console.log(`| \`${r.role}\` | ${COLS.map((w) => n(r.values[w])).join(' | ')} | ${r.files.join(', ') || '—'} | ${MEASURE.map((w) => r.places[w]).join(' / ')} (${CASES.map((id) => r.byCase[id]).join(' · ')}) |`);
}
const unmeasured = rows.filter((r) => !r.files.length);
console.error(`roles ${rows.length}, without a file of the base ${unmeasured.length}${unmeasured.length ? ': ' + unmeasured.map((r) => r.role).join(', ') : ''}`);
process.exit(0);
