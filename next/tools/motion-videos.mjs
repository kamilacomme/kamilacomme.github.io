#!/usr/bin/env node
// Short screen videos of the motion (step 4.7, report docs/rebuild-step-4.7-report.md): motion cannot be seen in a picture.
//   node next/tools/motion-videos.mjs [out dir = docs/rebuild-step-4.7]
// Each video at most 10 s, 1280 × 800, H.264 MP4 (ffmpeg), from the pages of next/out on the local server :8000.
// Deadlines (rule of Kamila 16-12): the whole run 180 s, each step 15 s.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT = path.resolve(ROOT, process.argv[2] || 'docs/rebuild-step-4.7');
const HOST = 'http://localhost:8000/next/out';
const W = 1280, H = 800, STEP = 15000;
const killer = setTimeout(() => { console.error('motion-videos: the whole deadline 180 s passed'); process.exit(2); }, 180000);
fs.mkdirSync(OUT, { recursive: true });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'motion-videos-'));

// put the top of `sel` (nth match) `below` px under the bottom of the window, at once, then wait
let mark = 0;     // when before() left the page standing still, just before the action
async function before(p, sel, below = 40, nth = 0) {
  await p.evaluate(([s, b, n]) => { const el = document.querySelectorAll(s)[n]; const y = el.getBoundingClientRect().top + scrollY - innerHeight + b; window.scrollTo({ top: Math.max(0, y), behavior: 'instant' }); }, [sel, below, nth]);
  await p.waitForTimeout(1800);   // the photos near the window get their files (one screen ahead) before the action
  mark = Date.now();
}
async function wheel(p, total, steps, pause) { for (let i = 0; i < steps; i++) { await p.mouse.wheel(0, total / steps); await p.waitForTimeout(pause); } }

const SHOTS = [
  { name: '1-jane-lianes-masque', url: '/cases/jane/', what: 'Jane, «De la nature à la forme»: three photos of the vines open from left to right one after another (mask)',
    async run(p) { await before(p, '.kc-photo-row'); await wheel(p, 560, 14, 40); await p.waitForTimeout(2200); } },
  { name: '2-greenly-grand-texte', url: '/cases/greenly/', what: 'Greenly, «Blocs»: the words of the large text follow the scroll down, then back up',
    async run(p) { await before(p, '.kc-lead', 60); await wheel(p, 700, 28, 70); await p.waitForTimeout(400); await wheel(p, -700, 28, 70); } },
  { name: '3-greenly-rideau', url: '/cases/greenly/', what: 'Greenly, cover chapter: the curtain «avant / après» swings once when it reaches the middle of the window',
    async run(p) { await before(p, '.kc-slider', 0); await wheel(p, 520, 10, 40); await p.waitForTimeout(3200); } },
  { name: '4-cartes-continuer', url: '/cases/motion/', what: 'Motion, cards «Continuer à explorer»: the loops of the covers of Jane and Greenly play; the mouse over a card enlarges it',
    async run(p) { await before(p, '.kc-next', -200); await wheel(p, 600, 10, 40); await p.waitForTimeout(1800);
      const box = await p.locator('.kc-next-card').first().boundingBox(); await p.mouse.move(box.x + box.width / 2, box.y + box.height / 3, { steps: 8 }); await p.waitForTimeout(1300);
      await p.mouse.move(box.x + box.width * 1.6, box.y + box.height / 3, { steps: 10 }); await p.waitForTimeout(1300); } },
];

const browser = await chromium.launch();
const made = [];
for (const s of SHOTS) {
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, recordVideo: { dir: tmp, size: { width: W, height: H } } });
  const p = await ctx.newPage();
  p.setDefaultTimeout(STEP);
  const t0 = Date.now();
  await p.goto(HOST + s.url, { waitUntil: 'load' });
  await p.waitForTimeout(800);
  mark = Date.now();
  await Promise.race([s.run(p), new Promise((_, no) => setTimeout(() => no(new Error('step over 15 s: ' + s.name)), STEP))]);
  const start = Math.max(0, (mark - t0) / 1000 - 0.3);   // seconds of the raw video where the cut begins
  const length = Math.min(10, (Date.now() - t0) / 1000 - start + 0.3);
  const raw = await p.video().path();
  await ctx.close();
  const mp4 = path.join(OUT, s.name + '.mp4');
  const r = spawnSync('ffmpeg', ['-y', '-v', 'error', '-ss', start.toFixed(2), '-i', raw, '-t', length.toFixed(2), '-an', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '28', '-preset', 'slow', '-movflags', '+faststart', mp4], { timeout: STEP * 4 });
  if (r.status !== 0) { console.error(`motion-videos: ffmpeg ${s.name}: ${r.stderr}`); process.exit(1); }
  made.push(`${path.relative(ROOT, mp4)}: ${length.toFixed(1)} s, ${Math.round(fs.statSync(mp4).size / 1024)} KB — ${s.what}`);
  console.log(`motion-videos: done ${made.length} of ${SHOTS.length}`);
}
await browser.close();
fs.rmSync(tmp, { recursive: true, force: true });
clearTimeout(killer);
made.forEach((m) => console.log('  ' + m));
