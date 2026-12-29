#!/usr/bin/env node
// Check «motion-latency» (No 119, 19-12): every element with data-motion that was held back and whose top crossed the line
// motion-reveal-line is seen (opacity >= 0.9; a mask open, a photo back to its size, a bar filled) within 1.5 s; none stays
// held back without a further scroll. Exit 0 when clean, 1 with the list, 2 when the deadline passed.
//   node scripts/cases/tools/motion-latency-check.mjs [--timeout 300] [--before <commit>]
// Greenly and Jane (FR), Chrome and WebKit (Playwright), wheel scroll in steps of 80 px, a stop of 1.6 s every 640 px (under
// 75 % of the window, so an element that crossed the line is still on the screen at the next stop); all 8 pages side by side (they mostly wait).
// Two loads: «normal» at 1440×900 and «css-late» at 1280×720 (style.css answered 1 s late: the first visit of Safari, when the deferred
// script.js ran before the stylesheet; the bug of No 119). The page is sampled by a timer every 50 ms, not by frames.
// --before <commit>: the pages get the script.js of that commit (to show the check red on the bug), the rest as now.
// Deadlines (rule of Kamila 16-12): the whole run --timeout seconds, each step (load, scroll, read) 15 s, «done N of M» every 30 s.
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { chromium, webkit } = createRequire(import.meta.url)('playwright');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const HOST = 'http://localhost:8000';
const args = process.argv.slice(2);
const opt = (n, d) => (args.includes(n) ? args[args.indexOf(n) + 1] : d);
const TOTAL = Number(opt('--timeout', 300));
const BEFORE = opt('--before', null);
const STEP = 15000, LIMIT = 1500, CSS_LATE = 1000;
const started = Date.now();

const runs = [];
for (const browser of ['chrome', 'webkit']) for (const id of ['greenly', 'jane']) for (const [w, h, load] of [[1440, 900, 'normal'], [1280, 720, 'css-late']]) runs.push({ browser, id, w, h, load });
let done = 0;
const tick = setInterval(() => console.log(`motion-latency: done ${done} of ${runs.length}, ${Math.round((Date.now() - started) / 1000)} s`), 30000);
const killer = setTimeout(() => { console.error(`motion-latency: the whole deadline ${TOTAL} s passed (done ${done} of ${runs.length})`); process.exit(2); }, TOTAL * 1000);
const step = (p, what) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error(`step over 15 s: ${what}`)), STEP))]);
const oldScript = (id) => execFileSync('git', ['show', `${BEFORE}:next/out/cases/${id}/script.js`], { cwd: ROOT, encoding: 'utf8' });

// in the page, from the first line: a timer (not frames) notes for each held element when its top crossed the line, when it
// was let go and when it was seen
const RECORD = () => {
  const t0 = performance.now(), st = new Map();
  const seen = (el, k) => {
    const cs = getComputedStyle(el);
    if (k === 'sequence' || k === 'pop') return parseFloat(cs.opacity) >= 0.9;
    if (k === 'mask') { const m = cs.clipPath.match(/inset\(([^)]*)\)/); return !m || parseFloat(m[1].split(' ')[1] ?? m[1]) <= 10; }
    const part = el.querySelector(k === 'settle' ? '.kc-frame' : '.kc-bar-fill');
    if (!part) return true;
    const s = getComputedStyle(part).scale;
    if (s === 'none') return true;
    return k === 'settle' ? parseFloat(s) <= 1.015 : parseFloat(s) >= 0.9;
  };
  setInterval(() => {
    const H = innerHeight, now = performance.now() - t0;
    const line = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--motion-reveal-line')) / 100;
    for (const el of document.querySelectorAll('[data-motion]:not([data-motion="follow"])')) {
      const k = el.getAttribute('data-motion');
      const s = st.get(el) || { kind: k, name: (el.textContent || '').trim().slice(0, 28) || el.className.split(' ')[0], held: false, cross: null, free: null, seen: null };
      const wait = el.hasAttribute('data-motion-wait');
      if (wait) s.held = true;
      // the top in the layout: without the shift and the scale of the waiting state
      const r = el.getBoundingClientRect(), cs = getComputedStyle(el), tr = cs.translate, dy = tr && tr !== 'none' ? parseFloat(tr.split(' ')[1] || 0) : 0;
      const sc = parseFloat(cs.scale) > 0 ? parseFloat(cs.scale) : 1, top = r.top - dy - (r.height / sc) * (1 - sc) / 2;
      if (s.held && s.cross === null && r.height && top < H * line) s.cross = now;
      if (s.held && s.free === null && !wait) s.free = now;
      if (s.held && s.seen === null && !wait && seen(el, k)) s.seen = now;
      st.set(el, s);
    }
  }, 50);
  window.__latency = () => [...st.values()].filter((s) => s.held);
};

const errors = [];
const table = [];
const order = (r) => runs.findIndex((x) => `${x.browser} ${x.id} ${x.w}×${x.h} ${x.load}` === r.slice(0, 36).trim());
// every page in a browser of its own: in one Chrome the wheel does not reach a page behind another one, and the run stood still (29-12)
const LAUNCH = { chrome: () => chromium.launch({ channel: 'chrome' }), webkit: () => webkit.launch() };
async function one(run) {
  const { browser, id, w, h, load } = run;
  const own = await LAUNCH[browser]();
  const ctx = await own.newContext({ viewport: { width: w, height: h }, reducedMotion: 'no-preference' });
  const page = await ctx.newPage();
  page.setDefaultTimeout(STEP);
  await page.addInitScript(RECORD);
  if (load === 'css-late') await page.route(/\/style\.css$/, async (r) => { await new Promise((ok) => setTimeout(ok, CSS_LATE)); await r.continue(); });
  if (BEFORE) { const body = oldScript(id); await page.route(new RegExp(`/cases/${id}/script\\.js$`), (r) => r.fulfill({ contentType: 'text/javascript', body })); }
  const label = `${browser} ${id} ${w}×${h} ${load}`;
  try {
    await step(page.goto(`${HOST}/cases/${id}/`, { waitUntil: 'load' }), `load ${label}`);
    await page.mouse.move(w / 2, h / 2);
    const total = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    const t = Date.now();
    for (let y = 0; y <= total + 640; y += 640) {
      await step((async () => { for (let k = 0; k < 8; k++) { await page.mouse.wheel(0, 80); await page.waitForTimeout(40); } })(), `scroll ${label}`);
      await page.waitForTimeout(1600);
    }
    const items = await step(page.evaluate(() => window.__latency()), `read ${label}`);
    const late = items.filter((s) => s.cross !== null && (s.seen === null || s.seen - s.cross > LIMIT));
    const lat = items.filter((s) => s.cross !== null && s.seen !== null).map((s) => s.seen - s.cross);
    const max = Math.round(Math.max(0, ...lat));
    table.push(`${label.padEnd(36)} held ${String(items.length).padStart(2)}, crossed ${String(items.filter((s) => s.cross !== null).length).padStart(2)}, longest ${String(max).padStart(4)} ms, late ${late.length}, ${Math.round((Date.now() - t) / 1000)} s`);
    for (const s of late) errors.push(`${label}: ${s.kind} «${s.name}» crossed the line at ${Math.round(s.cross)} ms, ${s.seen === null ? `never seen (let go: ${s.free === null ? 'never' : Math.round(s.free) + ' ms'})` : `seen ${Math.round(s.seen - s.cross)} ms later`}`);
  } catch (e) { errors.push(`${label}: ${e.message}`); }
  await own.close();
  done++;
}
try {
  await Promise.all(runs.map(one));
} finally {
  clearInterval(tick); clearTimeout(killer);
}
console.log(`motion-latency${BEFORE ? ` (script.js of ${BEFORE})` : ''}: limit ${LIMIT} ms from the line to seen`);
for (const row of table.sort((p, q) => order(p) - order(q))) console.log('  ' + row);
if (errors.length) { console.log(`motion-latency: ${errors.length} late`); for (const e of errors) console.log('  ' + e); process.exit(1); }
console.log(`motion-latency: clean, ${runs.length} runs, ${Math.round((Date.now() - started) / 1000)} s`);
