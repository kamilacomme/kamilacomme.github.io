#!/usr/bin/env node
// The new home page against its mock, picture by picture (28-12, No 149). The mock is in the private repository kamila-comme-home, folder home/.
//   node scripts/cases/tools/home-compare.mjs <path to home/> [--widths 1440x900,834x1194,390x844] [--langs fr,en] [--modes calm,motion] [--out dir] [--from page]
// calm: «reduce motion», everything on the screen, the drop included. motion: normal mode without the drop (it never stands still) and without the
// pause of the projects (it goes with the video that plays now); the page is compared after every step of the scroll has settled: the masks of the projects, the folders, the plates of the footer after their fall.
// Videos are not loaded in either page: the posters stand still. --out keeps the pairs «mock | page» with the difference. Exit 1 when a picture differs.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { ROOT, homeDir } from '../paths.mjs';
import { pagesHandler } from '../../../tests/runtime/pages-server.mjs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright'), sharp = require('sharp');

const args = process.argv.slice(2), opt = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const MOCK = args[0], OUT = opt('--out');
if (!MOCK || !fs.existsSync(path.join(MOCK, 'page.js'))) { console.error('home-compare: the first argument is the folder home/ of the mock'); process.exit(2); }
if (OUT) fs.mkdirSync(OUT, { recursive: true });
setTimeout(() => { console.error('home-compare: over the deadline of 540 s'); process.exit(2); }, 540000).unref();
const serve = (root) => new Promise((ok) => { const s = http.createServer(pagesHandler(root)); s.listen(0, '127.0.0.1', () => ok(`http://127.0.0.1:${s.address().port}`)); });
const mock = await serve(path.resolve(MOCK)), site = await serve(ROOT);
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// a picture once the page stands still: two in a row are equal (at most 12 s), so a slow machine does not make differences of its own
async function still(p, gap) {
  let was = null;
  for (let t = 0; t < 12000; t += gap) { await wait(gap); const now = await p.screenshot(); if (was?.equals(now)) return now; was = now; }
  return was;
}
async function open(url, w, h, calm, en) {
  const touch = w < 1024, ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: calm ? 'reduce' : 'no-preference', hasTouch: touch, isMobile: touch });
  await ctx.route((u) => u.pathname.endsWith('.mp4') || u.hostname !== '127.0.0.1', (r) => r.abort());
  if (!calm) await ctx.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null; });   // no drop: it never stands still and takes the whole machine
  const p = await ctx.newPage(); p.setDefaultTimeout(15000);
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(url, { waitUntil: 'load' });
  await p.waitForSelector('.kc-footer'); await p.evaluate(() => document.fonts.ready);
  if (en) await p.evaluate(() => Site.langue('en'));
  await p.addStyleTag({ content: `html{scroll-behavior:auto}${calm ? '' : '.b-projets .pause{visibility:hidden}'}` });
  await p.evaluate(() => document.fonts.ready);
  await p.evaluate(() => dispatchEvent(new Event('resize')));   // the mock may measure the drop before its font has come (the name then takes two lines): both measure again with the font
  await wait(calm ? 3000 : 500);
  return { ctx, p, errors };
}
let bad = 0, shots = 0;
const jobs = opt('--modes', 'calm,motion').split(',').flatMap((mode) => opt('--widths', '1440x900,834x1194,390x844').split(',').flatMap((size) => opt('--langs', 'fr,en').split(',').map((lang) => [mode, size, lang])));
async function one([mode, size, lang]) {
  const [w, h] = size.split('x').map(Number), calm = mode === 'calm', name = `${mode} ${lang} ${size}`;
  const [a, b] = await Promise.all([open(`${mock}/`, w, h, calm, lang === 'en'), open(`${site}/${homeDir(lang).split(path.sep).join('/')}/`, w, h, calm, false)]);
  const size2 = await Promise.all([a, b].map((x) => x.p.evaluate(() => [document.documentElement.scrollHeight, document.documentElement.scrollWidth])));
  const line = []; if (String(size2[0]) !== String(size2[1])) { bad++; line.push(`page ${size2[0]} / ${size2[1]}`); }
  const last = size2[0][0] - h, step = Math.round(h * .8), at = []; for (let y = 0; y < last; y += step) at.push(y); at.push(last);
  let worst = 0;
  for (const y of at) {
    const pics = await Promise.all([a, b].map(async (x) => { await x.p.evaluate((v) => scrollTo(0, v), y); return still(x.p, calm ? 200 : 500); }));
    const raw = await Promise.all(pics.map((q) => sharp(q).removeAlpha().raw().toBuffer({ resolveWithObject: true })));
    const [q, r] = raw.map((x) => x.data); let n = 0; const d = Buffer.alloc(q.length, 255);
    for (let i = 0; i < q.length; i += 3) if (Math.max(Math.abs(q[i] - r[i]), Math.abs(q[i + 1] - r[i + 1]), Math.abs(q[i + 2] - r[i + 2])) > 12) { n++; d[i + 1] = d[i + 2] = 0; }
    shots++; const share = n / (q.length / 3) * 100; worst = Math.max(worst, share);
    if (n > 0) line.push(`${y}: ${n} px (${share.toFixed(3)} %)`);
    if (OUT) {
      const diff = await sharp(d, { raw: { width: raw[0].info.width, height: raw[0].info.height, channels: 3 } }).png().toBuffer();
      const W = raw[0].info.width, H = raw[0].info.height;
      await sharp({ create: { width: W * 3 + 40, height: H, channels: 3, background: '#888' } }).composite([{ input: pics[0], left: 0, top: 0 }, { input: pics[1], left: W + 20, top: 0 }, { input: diff, left: 2 * W + 40, top: 0 }]).png().toFile(path.join(OUT, `${name.replace(/ /g, '-')}-${String(y).padStart(5, '0')}.png`));
    }
  }
  if (worst > 0.02) bad++;   // less: a letter of one line stands 1/64 px aside (the tabs of the folders at 390), not seen by the eye
  for (const [who, x] of [['mock', a], ['page', b]]) if (x.errors.length) { line.push(`${who}: ${x.errors[0]}`); if (who === 'page') bad++; }
  console.log(`${worst > 0.02 || String(size2[0]) !== String(size2[1]) || b.errors.length ? '✗' : '✓'} ${name}: ${at.length} screens${line.length ? '; ' + line.join('; ') : ', no difference'}`);
  await a.ctx.close(); await b.ctx.close();
}
await Promise.all(Array.from({ length: Number(opt('--jobs', 3)) }, async () => { while (jobs.length) await one(jobs.shift()); }));
await browser.close();
console.log(`home-compare: ${shots} pairs, ${bad ? `${bad} differ` : 'the page equals the mock'}`);
process.exit(bad ? 1 : 0);
