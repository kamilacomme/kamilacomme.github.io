#!/usr/bin/env node
// The stages of a track follow the scroll (step 4.7в; as on the site now and in the lab a74be87, scripts/case/track.js): every page of
// the built pages with a track (Greenly), FR and EN, 1440 × 900 and 390 × 844, on the local server :8000.
//   top of the block at 85 % of the window: only the first stage reached, the others with an empty dot and their text at 0.82;
//   in the middle: some reached, a line drawn part way; past the block: every stage in its real look (done: full dot, dark line, text 1);
//   back up: the stages go out again (both directions); «reduce motion», no scripts and print: every stage in its real look at once.
//   node scripts/cases/tools/track-check.mjs [--shots <dir>]   exit 0 when every point passes, 1 with the names, 2 when the deadline passed.
import { chromium } from 'playwright';
const BASE = 'http://localhost:8000/';
const shots = process.argv.includes('--shots') ? process.argv[process.argv.indexOf('--shots') + 1] : '';
const DEADLINE = 180000, STEP = 15000, t0 = Date.now();
const pages = [['greenly fr', 'cases/greenly/'], ['greenly en', 'en/cases/greenly/']], sizes = [[1440, 900], [390, 844]];
const total = pages.length * sizes.length + pages.length;
let done = 0;
const kill = setTimeout(() => { console.log(`track-check: the whole deadline ${DEADLINE / 1000} s passed (done ${done} of ${total})`); process.exit(2); }, DEADLINE);
const tick = setInterval(() => console.log(`track-check: done ${done} of ${total}, ${Math.round((Date.now() - t0) / 1000)} s`), 30000);
const bad = [];
const ok = (c, w) => { if (!c) bad.push(w); };
const INK = 'rgb(34, 32, 34)';
const look = (p) => p.evaluate(() => { const t = document.querySelector('[data-motion="track"]'); return { wait: t.hasAttribute('data-motion-live'), stages: [...t.querySelectorAll('.kc-stage')].map((s) => ({ on: s.hasAttribute('data-motion-on'), done: s.classList.contains('kc-stage--done'), dot: getComputedStyle(s.querySelector('.kc-stage-dot')).backgroundColor, op: getComputedStyle(s.querySelector('.kc-stage-text')).opacity, fill: s.querySelector('.kc-stage-line').style.getPropertyValue('--motion-track'), line: getComputedStyle(s.querySelector('.kc-stage-line')).backgroundImage })) }; });
const at = async (p, f) => { await p.evaluate((f) => { const t = document.querySelector('[data-motion="track"]'); scrollTo(0, t.getBoundingClientRect().top + scrollY - innerHeight * f); }, f); await p.waitForTimeout(600); return look(p); };
const real = (s) => s.stages.every((x) => (x.done ? x.dot === INK : true) && x.op === '1');
const b = await chromium.launch({ channel: 'chrome' });
for (const [name, path] of pages) {
  for (const [w, h] of sizes) {
    const n = `${name} ${w}`;
    const ctx = await b.newContext({ viewport: { width: w, height: h } });
    const p = await ctx.newPage(); p.setDefaultTimeout(STEP);
    await p.goto(BASE + path, { waitUntil: 'load' });
    let s = await at(p, 0.85);
    ok(s.wait, `${n}: the script drives the track (data-motion-live)`);
    ok(s.stages[0].on && s.stages.slice(1).every((x) => !x.on), `${n}: at 85 % only the first stage is reached (${s.stages.map((x) => x.on ? 1 : 0).join('')})`);
    ok(s.stages.slice(1).every((x) => x.dot === 'rgba(0, 0, 0, 0)' && x.op === '0.82'), `${n}: a stage not reached has an empty dot and its text at 0.82 (${s.stages[1].dot}, ${s.stages[1].op})`);
    if (shots && w === 1440 && name.endsWith('fr')) await p.screenshot({ path: `${shots}/track-1-start-1440.png` });
    s = await at(p, 0.4);
    const reached = s.stages.filter((x) => x.on).length, part = s.stages.some((x) => Number(x.fill) > 0 && Number(x.fill) < 1);
    ok(reached > 1 && reached < s.stages.length, `${n}: in the middle some stages are reached (${reached} of ${s.stages.length})`);
    ok(part, `${n}: in the middle a line is drawn part way (${s.stages.map((x) => x.fill).join(' ')})`);
    ok(/linear-gradient/.test(s.stages[0].line), `${n}: the line of a done stage is drawn by the share (${s.stages[0].line.slice(0, 40)})`);
    if (shots && w === 1440 && name.endsWith('fr')) await p.screenshot({ path: `${shots}/track-2-middle-1440.png` });
    if (shots && w === 390 && name.endsWith('fr')) await p.screenshot({ path: `${shots}/track-2-middle-390.png` });
    s = await at(p, -0.6);
    ok(s.stages.every((x) => x.on && x.fill === '1.000') || s.stages.every((x, i) => x.on && (x.fill === '1.000' || i === s.stages.length - 1)), `${n}: past the block every stage is reached and every line drawn`);
    ok(real(s), `${n}: past the block every stage shows its real look (full dot, text 1)`);
    if (shots && w === 1440 && name.endsWith('fr')) await p.screenshot({ path: `${shots}/track-3-end-1440.png` });
    s = await at(p, 0.85);
    ok(s.stages.slice(1).every((x) => !x.on), `${n}: back up, the stages go out again`);
    await ctx.close(); done++;
  }
  // «reduce motion», no scripts, print
  for (const [what, opts] of [['reduce motion', { reducedMotion: 'reduce' }], ['no scripts', { javaScriptEnabled: false }]]) {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, ...opts });
    const p = await ctx.newPage(); p.setDefaultTimeout(STEP);
    await p.goto(BASE + path, { waitUntil: 'load' });
    const s = await at(p, 0.9);
    ok(!s.wait && real(s), `${name}: ${what}: every stage in its real look at once`);
    await ctx.close();
  }
  {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
    const p = await ctx.newPage(); p.setDefaultTimeout(STEP);
    await p.goto(BASE + path, { waitUntil: 'load' });
    await p.emulateMedia({ media: 'print' });
    const s = await at(p, 0.9);
    ok(real(s), `${name}: print: every stage in its real look`);
    await ctx.close();
  }
  done++;
}
await b.close(); clearTimeout(kill); clearInterval(tick);
console.log(`track-check: ${total} steps, ${bad.length} error(s), ${Math.round((Date.now() - t0) / 1000)} s`);
for (const x of bad) console.log('  ✗ ' + x);
process.exit(bad.length ? 1 : 0);
