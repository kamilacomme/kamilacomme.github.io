#!/usr/bin/env node
// Check «движение» (step 4.7; rule of Kamila 16-12: every run has deadlines). Exit 0 when clean, 1 with the list of errors.
//   node scripts/cases/tools/motion-check.mjs [--timeout 240]
// A. Files (no browser): no duration outside tokens.json.
//    - every transition / animation of a CSS file of base (tokens.css aside) takes its time from a role --motion-* (or is none);
//    - no script of base holds a duration: no number as the delay of setTimeout / setInterval, no «300ms» or «1s» string,
//      no cubic-bezier, no element.animate(). One exception (28-12, No 149): the fall of the contacts of the home page,
//      base/home/blocks/pied/behavior.js: its frames and its time are worked out by the physics, there is no token to take.
// B. Browser (the local server on :8000, tests/runtime/server.mjs), the three cases:
//    1. «reduce motion» (FR and EN, 1440 and 390): scrolled from top to bottom, nothing is ever held back, every moving element
//       and every word is fully opaque, nothing is scaled, shifted or clipped, no transition or animation runs, the layout does
//       not move while scrolling (CLS of the scroll 0);
//    2. without scripts (FR, 1440 and 390): nothing held back, everything opaque;
//    3. print (FR, 1440 and 390; motion on, so elements below the first screen are held back on the screen): in print everything is opaque and in place;
//    4. motion on (FR, 1440 and 390): nothing of the first screen is held back; scrolled to the bottom, everything has appeared,
//       the layout does not move while scrolling (CLS of the scroll 0).
//    The shift during the load of the page (before any scroll) must stay ≤ 0.001 (step 4.8, No 120: the cover jumped when its
//    font came, Motion FR 390 0.026); without scripts it is not measured (the observer is a script).
// Deadlines: the whole run --timeout seconds (default 240), each page 15 s per step, «done N of M» every 30 s.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const BASE = path.join(ROOT, 'base');
const HOST = 'http://localhost:8000';
const args = process.argv.slice(2);
const TOTAL = Number(args.includes('--timeout') ? args[args.indexOf('--timeout') + 1] : 240);
const STEP = 15000;
const errors = [];
const started = Date.now();

// ---- A. files ----
const walk = (d, ext) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name), ext) : e.name.endsWith(ext) ? [path.join(d, e.name)] : []);
const rel = (f) => path.relative(ROOT, f);
let decl = 0;
for (const f of walk(BASE, '.css').filter((f) => !f.endsWith('tokens.css'))) {
  const text = fs.readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '));
  for (const m of text.matchAll(/(?:^|[{;])\s*(transition(?:-duration|-delay)?|animation(?:-duration|-delay)?)\s*:([^;{}]*)/gim)) {
    decl++;
    const v = m[2].trim(), line = text.slice(0, m.index).split('\n').length;
    if (v === 'none') continue;
    if (!/var\(--motion-/.test(v)) errors.push(`${rel(f)}:${line}: ${m[1]}: ${v} takes no --motion-* token`);
  }
}
let scripts = 0;
for (const f of walk(BASE, '.js')) {
  scripts++;
  const text = fs.readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
  const bad = [
    [/set(?:Timeout|Interval)\([^;]*?,\s*\d+(?:\.\d+)?\s*\)/g, 'a number as the delay of a timer'],
    [/['"]\s*\d+(?:\.\d+)?\s*m?s\s*['"]/g, 'a duration string'],
    [/cubic-bezier/g, 'a curve'],
    [/\.animate\(/g, 'element.animate()'],
  ];
  if (rel(f) === path.join('base', 'home', 'blocks', 'pied', 'behavior.js')) bad.pop();
  for (const [re, what] of bad) for (const m of text.matchAll(re)) errors.push(`${rel(f)}: ${what}: ${m[0].slice(0, 60)}`);
}
console.log(`motion-check A: ${decl} transitions / animations in the CSS of the base, ${scripts} scripts; errors so far ${errors.length}`);

// ---- B. browser ----
const CASES = ['jane', 'greenly', 'motion'];
const SIZES = [[1440, 900], [390, 844]];
const runs = [];
for (const id of CASES) for (const [w, h] of SIZES) {
  for (const lang of ['fr', 'en']) runs.push({ mode: 'reduce', id, lang, w, h });
  runs.push({ mode: 'noscript', id, lang: 'fr', w, h });
  runs.push({ mode: 'print', id, lang: 'fr', w, h });
  runs.push({ mode: 'on', id, lang: 'fr', w, h });
}
let done = 0;
const tick = setInterval(() => console.log(`motion-check: done ${done} of ${runs.length}, ${Math.round((Date.now() - started) / 1000)} s`), 30000);
const killer = setTimeout(() => { console.error(`motion-check: the whole deadline ${TOTAL} s passed (done ${done} of ${runs.length})`); process.exit(2); }, TOTAL * 1000);

const withDeadline = (p, what) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error(`step over 15 s: ${what}`)), STEP))]);
const CLS = () => { window.__shift = { load: 0, scroll: 0 }; window.__scrolled = false; new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__shift[window.__scrolled ? 'scroll' : 'load'] += e.value; }).observe({ type: 'layout-shift', buffered: true }); };
// state of the page: what is held back, what is not fully opaque, scaled, shifted or clipped
const STATE = () => {
  const out = { wait: document.querySelectorAll('[data-motion-wait]').length, items: document.querySelectorAll('[data-motion]').length, words: document.querySelectorAll('.kc-word').length, faint: [], moved: [], running: document.getAnimations().length };
  const name = (e) => (e.getAttribute('data-motion') || e.className || e.nodeName) + '';
  for (const e of document.querySelectorAll('[data-motion], [data-motion] .kc-frame, [data-motion] .kc-bar-fill, .kc-word')) {
    const s = getComputedStyle(e);
    if (s.opacity !== '1') out.faint.push(name(e) + ' ' + s.opacity);
    if ((s.scale !== 'none' && s.scale !== '1') || (s.translate !== 'none' && s.translate !== '0px') || (s.clipPath !== 'none' && s.clipPath !== 'inset(0px)')) out.moved.push(name(e) + ` scale ${s.scale} translate ${s.translate} clip ${s.clipPath}`);
  }
  return out;
};
async function scrollThrough(p) {
  await p.evaluate(() => { window.__scrolled = true; });
  const H = await p.evaluate(() => document.documentElement.scrollHeight);
  let held = 0;
  for (let y = 0; y < H; y += 400) {
    await p.mouse.wheel(0, 400);
    await p.waitForTimeout(40);
    held = Math.max(held, await p.evaluate(() => document.querySelectorAll('[data-motion-wait]').length));
  }
  return held;
}

// the server first: without it every page would fail one by one
try { const res = await fetch(`${HOST}/cases/jane/`, { signal: AbortSignal.timeout(STEP) }); if (!res.ok) throw new Error('HTTP ' + res.status); }
catch (e) { console.error(`motion-check: no local server on :8000 (node tests/runtime/server.mjs): ${e.message}`); process.exit(1); }
const browser = await chromium.launch({ channel: 'chrome' });   // the installed Chrome, as the other checks (19-12: the bundled Chromium of Playwright is no longer in the cache)
const summary = [];
for (const r of runs) {
  const where = `${r.mode} ${r.id} ${r.lang} ${r.w}`;
  const ctx = await browser.newContext({ viewport: { width: r.w, height: r.h }, reducedMotion: r.mode === 'reduce' ? 'reduce' : 'no-preference', javaScriptEnabled: r.mode !== 'noscript' });
  const p = await ctx.newPage();
  p.setDefaultTimeout(STEP);
  const pageErrors = [];
  p.on('pageerror', (e) => pageErrors.push(String(e)));
  try {
    await p.addInitScript(CLS);
    await withDeadline(p.goto(`${HOST}/${r.lang === 'fr' ? '' : 'en/'}cases/${r.id}/`, { waitUntil: 'load' }), 'load ' + where);
    await p.waitForTimeout(300);
    const first = await p.evaluate(() => {
      const h = innerHeight;
      return [...document.querySelectorAll('[data-motion-wait]')].filter((e) => e.getBoundingClientRect().top < h).length;
    }).catch(() => 0);
    let s, held = 0;
    if (r.mode === 'reduce') {
      held = await withDeadline(scrollThrough(p), 'scroll ' + where);
      s = await p.evaluate(STATE);
      if (held || s.wait) errors.push(`${where}: ${Math.max(held, s.wait)} element(s) held back with «reduce motion»`);
      if (s.faint.length) errors.push(`${where}: not fully opaque with «reduce motion»: ${s.faint.slice(0, 5).join('; ')}`);
      if (s.moved.length) errors.push(`${where}: moved with «reduce motion»: ${s.moved.slice(0, 5).join('; ')}`);
      if (s.running) errors.push(`${where}: ${s.running} transition(s) / animation(s) run with «reduce motion»`);
    } else if (r.mode === 'noscript') {
      s = await p.evaluate(STATE);
      if (s.wait) errors.push(`${where}: ${s.wait} element(s) held back without scripts`);
      if (s.faint.length) errors.push(`${where}: not fully opaque without scripts: ${s.faint.slice(0, 5).join('; ')}`);
      if (s.moved.length) errors.push(`${where}: moved without scripts: ${s.moved.slice(0, 5).join('; ')}`);
    } else if (r.mode === 'print') {
      const before = await p.evaluate(() => document.querySelectorAll('[data-motion-wait]').length);
      await p.emulateMedia({ media: 'print' });
      s = await p.evaluate(STATE);
      s.heldOnScreen = before;
      if (s.faint.length) errors.push(`${where}: not fully opaque in print: ${s.faint.slice(0, 5).join('; ')}`);
      if (s.moved.length) errors.push(`${where}: moved in print: ${s.moved.slice(0, 5).join('; ')}`);
    } else {
      if (first) errors.push(`${where}: ${first} element(s) of the first screen held back`);
      held = await withDeadline(scrollThrough(p), 'scroll ' + where);
      await p.waitForTimeout(3000);   // the longest way (settle 1.6 s) plus the longest delay in a block
      s = await p.evaluate(STATE);
      if (s.wait) errors.push(`${where}: ${s.wait} element(s) still held back at the bottom of the page`);
      if (s.moved.filter((x) => !x.startsWith('kc-word')).length) errors.push(`${where}: still moved at the bottom: ${s.moved.slice(0, 5).join('; ')}`);
    }
    const shift = await p.evaluate(() => window.__shift || { load: 0, scroll: 0 }).catch(() => ({ load: 0, scroll: 0 }));
    if (r.mode !== 'noscript' && r.mode !== 'print' && shift.scroll > 0) errors.push(`${where}: the layout moved while scrolling, CLS ${shift.scroll.toFixed(5)}`);
    if (r.mode !== 'noscript' && shift.load > 0.001) errors.push(`${where}: the layout moved during the load, CLS ${shift.load.toFixed(5)} (the font of the cover? No 120: fontFallbacks of tokens.json)`);
    if (pageErrors.length) errors.push(`${where}: script errors: ${pageErrors.join(' | ').slice(0, 200)}`);
    summary.push(`${where}: moving ${s.items}, words ${s.words}, held back at most ${held || s.heldOnScreen || 0}, first screen held ${first}, CLS load ${shift.load.toFixed(5)} scroll ${shift.scroll.toFixed(5)}`);
  } catch (e) {
    errors.push(`${where}: ${e.message}`);
  }
  await ctx.close();
  done++;
}
await browser.close();
clearInterval(tick); clearTimeout(killer);
summary.forEach((x) => console.log('  ' + x));
console.log(`motion-check: ${runs.length} pages, ${Math.round((Date.now() - started) / 1000)} s`);
if (errors.length) { errors.forEach((e) => console.error('  ✗ ' + e)); console.error(`motion-check: ${errors.length} error(s)`); process.exit(1); }
console.log('motion-check: 0 errors');
