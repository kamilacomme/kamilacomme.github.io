#!/usr/bin/env node
// Thresholds and sizes of the navbar and the dock (step 4.7в, numbers of the navbar and the dock to tokens, No 127): a picture of how
// they behave, to compare before and after a change that must not change the look. Jane, Greenly, Motion, FR and EN, 393 × 852,
// 768 × 1024, 1440 × 900, on the local server :8000. For each page it records, on both sides of every threshold:
//   navbar: a scroll down of 5 and of 7 px (hides from more than 6), up of 5 and of 7 px (comes back from more than 6), the top (shown at 120 or less);
//   dock: shown past 45 % of the window (just under and just over), hidden once the cards «Continuer» are 80 px into the window (78 and 82);
//   the chapter number of the tab: a chapter is current once its top is at 200 px or above (202 and 198);
//   the Sommaire closes after a scroll of more than 40 px (38 and 42);
//   sizes: the pill of the navbar, the bar and the tab of the dock, the largest height of the open Sommaire.
//   node scripts/cases/tools/chrome-thresholds.mjs <out.json> [--compare <before.json>]   exit 0; with --compare 1 when anything differs (listed).
import fs from 'node:fs';
import { chromium } from 'playwright';
const args = process.argv.slice(2);
const out = args[0];
const cmp = args.includes('--compare') ? args[args.indexOf('--compare') + 1] : '';
const DEADLINE = 300000, STEP = 15000, t0 = Date.now();
const cases = ['jane', 'greenly', 'motion'], langs = ['fr', 'en'], sizes = [[393, 852], [768, 1024], [1440, 900]];
const total = cases.length * langs.length * sizes.length;
let done = 0;
const kill = setTimeout(() => { console.log(`chrome-thresholds: the whole deadline ${DEADLINE / 1000} s passed (done ${done} of ${total})`); process.exit(2); }, DEADLINE);
const tick = setInterval(() => console.log(`chrome-thresholds: done ${done} of ${total}, ${Math.round((Date.now() - t0) / 1000)} s`), 30000);
const b = await chromium.launch({ channel: 'chrome' });
const res = {};
const settle = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 60)))));
for (const c of cases) for (const lang of langs) for (const [w, h] of sizes) {
  const key = `${c} ${lang} ${w}`;
  const ctx = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
  const p = await ctx.newPage(); p.setDefaultTimeout(STEP);
  await p.goto(`http://localhost:8000/${lang === 'en' ? 'en/' : ''}cases/${c}/`, { waitUntil: 'load' });
  const to = async (y) => { await p.evaluate((y) => scrollTo(0, y), y); await settle(p); };
  const hidden = () => p.evaluate(() => document.querySelector('.kc-nav').classList.contains('kc-nav--away'));
  const dockOn = () => p.evaluate(() => document.querySelector('.kc-dock').hasAttribute('data-visible'));
  const r = {};
  // navbar
  await to(600); await to(500); r.navTop500Up = await hidden();               // after going up: shown
  await to(505); r.navDown5 = await hidden();
  await to(500); await to(507); r.navDown7 = await hidden();
  await to(502); r.navUp5 = await hidden();
  await to(500); r.navUp7 = await hidden();
  await to(600); await to(700); await to(121); r.navAt121 = await hidden();
  await to(700); await to(800); await to(120); r.navAt120 = await hidden();
  // dock: 45 % of the window
  const vh = await p.evaluate(() => innerHeight);
  await to(Math.floor(vh * 0.45) - 1); r.dockUnder45 = await dockOn();
  await to(Math.floor(vh * 0.45) + 2); r.dockOver45 = await dockOn();
  // dock: the cards «Continuer» 80 px into the window
  const nextTop = await p.evaluate(() => document.querySelector('[data-next]').getBoundingClientRect().top + scrollY);
  await to(nextTop - vh + 78); r.dockCards78 = await dockOn();
  await to(nextTop - vh + 82); r.dockCards82 = await dockOn();
  // chapter line 200: the second chapter of the Sommaire (Motion: the chapter of the cover has no number) at 202 and at 198
  const ch2 = await p.evaluate(() => { const s = document.getElementById(document.querySelectorAll('.kc-sommaire-link')[1].hash.slice(1)); return s.getBoundingClientRect().top + scrollY; });
  const num = () => p.evaluate(() => document.querySelector('.kc-dock-num').textContent);
  await to(ch2 - 202); r.chapterAt202 = await num();
  await to(ch2 - 198); r.chapterAt198 = await num();
  // the Sommaire closes after more than 40 px
  const y0 = ch2 + 100;
  await to(y0); await p.evaluate(() => document.querySelector('.kc-dock-tab').click()); await settle(p);
  r.sommaireOpen = await p.evaluate(() => !document.querySelector('.kc-sommaire').hidden);
  const sz = await p.evaluate(() => { const q = (s) => { const e = document.querySelector(s); if (!e) return null; const x = e.getBoundingClientRect(); return [x.left, x.top, x.width, x.height].map((v) => Math.round(v * 10) / 10); }; return { sommaireMax: getComputedStyle(document.querySelector('.kc-sommaire')).maxBlockSize, sommaire: q('.kc-sommaire'), tab: q('.kc-dock-tab'), bar: q('.kc-dock-read') }; });
  await to(y0 + 38); r.sommaireAfter38 = await p.evaluate(() => !document.querySelector('.kc-sommaire').hidden);
  await to(y0 + 42); r.sommaireAfter42 = await p.evaluate(() => !document.querySelector('.kc-sommaire').hidden);
  // sizes: the pill at the top
  await to(0);
  r.pill = await p.evaluate(() => { const x = document.querySelector('.kc-nav').getBoundingClientRect(); return [x.left, x.top, x.width, x.height].map((v) => Math.round(v * 10) / 10); });
  Object.assign(r, sz);
  res[key] = r;
  await ctx.close(); done++;
}
await b.close(); clearTimeout(kill); clearInterval(tick);
fs.writeFileSync(out, JSON.stringify(res, null, 1));
console.log(`chrome-thresholds: ${total} pages, ${Math.round((Date.now() - t0) / 1000)} s, written ${out}`);
if (cmp) {
  const before = JSON.parse(fs.readFileSync(cmp, 'utf8'));
  const diff = [];
  for (const k of Object.keys(before)) for (const f of Object.keys(before[k])) if (JSON.stringify(before[k][f]) !== JSON.stringify(res[k] && res[k][f])) diff.push(`${k} ${f}: before ${JSON.stringify(before[k][f])}, after ${JSON.stringify(res[k] && res[k][f])}`);
  console.log(`chrome-thresholds: compared ${Object.keys(before).length} pages × ${Object.keys(before[Object.keys(before)[0]]).length} values, ${diff.length} difference(s)`);
  for (const d of diff) console.log('  ✗ ' + d);
  process.exit(diff.length ? 1 : 0);
}
