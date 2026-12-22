#!/usr/bin/env node
// Screen videos BEFORE / AFTER the fix No 119 (report docs/rebuild-step-4.7b-report.md): Greenly, the first visit of Safari.
//   node scripts/cases/tools/motion-latency-videos.mjs [out dir = docs/rebuild-step-4.7b] [--before <commit> = 6c35dcb]
// WebKit (Playwright, the engine of Safari), 1280 × 800, style.css answered 1 s late (as on the first visit, when the deferred
// script.js ran before the stylesheet). The page is scrolled from the top by the wheel, 4 stops of 1.6 s: the list «Ce qui
// entre / se passe / est livré» and the list «Refondre / Créer» come over the line 75 %. BEFORE: the script.js of <commit>;
// AFTER: the script.js of now. Each video at most 12 s, H.264 MP4 (ffmpeg).
// Deadlines (rule of Kamila 16-12): the whole run 120 s, each step 15 s.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { webkit } = createRequire(import.meta.url)('playwright');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const args = process.argv.slice(2);
const BEFORE = args.includes('--before') ? args[args.indexOf('--before') + 1] : '6c35dcb';
const OUT = path.resolve(ROOT, args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--before') || 'docs/rebuild-step-4.7b');
const URL_ = 'http://localhost:8000/cases/greenly/';
const W = 1280, H = 800, STEP = 15000;
const killer = setTimeout(() => { console.error('motion-latency-videos: the whole deadline 120 s passed'); process.exit(2); }, 120000);
fs.mkdirSync(OUT, { recursive: true });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'motion-latency-videos-'));
const old = execFileSync('git', ['show', `${BEFORE}:next/out/cases/greenly/script.js`], { cwd: ROOT, encoding: 'utf8' });
const step = (p, what) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('step over 15 s: ' + what)), STEP))]);

const browser = await webkit.launch();
const made = [];
for (const [name, script] of [['avant-greenly-premiere-visite', old], ['apres-greenly-premiere-visite', null]]) {
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, recordVideo: { dir: tmp, size: { width: W, height: H } } });
  const p = await ctx.newPage();
  p.setDefaultTimeout(STEP);
  await p.route(/\/style\.css$/, async (r) => { await new Promise((ok) => setTimeout(ok, 1000)); await r.continue(); });
  if (script) await p.route(/\/cases\/greenly\/script\.js$/, (r) => r.fulfill({ contentType: 'text/javascript', body: script }));
  const t0 = Date.now();
  await step(p.goto(URL_, { waitUntil: 'load' }), 'load ' + name);
  await p.waitForTimeout(600);
  const mark = Date.now();
  await p.mouse.move(W / 2, H / 2);
  for (let stop = 0; stop < 4; stop++) {
    await step((async () => { for (let k = 0; k < 8; k++) { await p.mouse.wheel(0, 80); await p.waitForTimeout(40); } })(), 'scroll ' + name);
    await p.waitForTimeout(1600);
  }
  // the end: what is still held back above the line
  const late = await p.evaluate(() => [...document.querySelectorAll('[data-motion-wait]')].filter((el) => { const r = el.getBoundingClientRect(); return r.height && r.top < innerHeight * 0.75; }).length);
  const start = Math.max(0, (mark - t0) / 1000 - 0.3), length = Math.min(12, (Date.now() - t0) / 1000 - start + 0.2);
  const raw = await p.video().path();
  await ctx.close();
  const mp4 = path.join(OUT, name + '.mp4');
  const r = spawnSync('ffmpeg', ['-y', '-v', 'error', '-ss', start.toFixed(2), '-i', raw, '-t', length.toFixed(2), '-an', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '28', '-preset', 'slow', '-movflags', '+faststart', mp4], { timeout: STEP * 4 });
  if (r.status !== 0) { console.error(`motion-latency-videos: ffmpeg ${name}: ${r.stderr}`); process.exit(1); }
  made.push(`${path.relative(ROOT, mp4)}: ${length.toFixed(1)} s, ${Math.round(fs.statSync(mp4).size / 1024)} KB; at the end, held back above the line: ${late}`);
  console.log(`motion-latency-videos: done ${made.length} of 2`);
}
await browser.close();
fs.rmSync(tmp, { recursive: true, force: true });
clearTimeout(killer);
made.forEach((m) => console.log('  ' + m));
