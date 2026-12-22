#!/usr/bin/env node
// Step 4.6в, decision (2) of Kamila 15-12 on 3б: the distance «title of the cover → description», 32 now and 24 as a variant,
// on the covers of Jane, Greenly and Motion at 1440 and 744, FR, real texts, on one picture. Reads only: the base is not
// changed; the variant is a style put into the page in the browser for the picture only (from 1080 the role is 32; on 744 it is
// 24 already, so both columns are the same there and the picture says so).
//   node scripts/cases/tools/cover-gap-compare.mjs <out dir>      (the server of tests/runtime/server.mjs on :8000)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const req = createRequire(import.meta.url);
const { chromium } = req(path.join(ROOT, 'node_modules', 'playwright'));
const sharp = req(path.join(ROOT, 'node_modules', 'sharp'));
const OUT = process.argv[2];
if (!OUT) { console.error('usage: cover-gap-compare.mjs <out dir>'); process.exit(2); }
fs.mkdirSync(OUT, { recursive: true });
const CASES = ['jane', 'greenly', 'motion'];
const VARIANTS = [['32 (сейчас)', ''], ['24 (вариант)', '@media (min-width: 1080px) { .kc-cover-desc { margin-top: 24px; } }']];
const label = (text, w, h = 44) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="100%" height="100%" fill="#fff"/><text x="0" y="30" font-family="Helvetica, Arial" font-size="22" fill="#111">${text}</text></svg>`);

const browser = await chromium.launch({ channel: 'chrome' });
const measures = [];
for (const W of [1440, 744]) {
  const cells = [];     // [case][variant] png buffers
  for (const id of CASES) {
    const row = [];
    for (const [name, css] of VARIANTS) {
      const ctx = await browser.newContext({ viewport: { width: W, height: 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
      const p = await ctx.newPage();
      await p.goto(`http://localhost:8000/cases/${id}/`, { waitUntil: 'networkidle' });
      await p.evaluate(() => document.fonts.ready);
      await p.addStyleTag({ content: '.kc-nav, .kc-dock { visibility: hidden; }' + css });
      const box = await p.evaluate(() => {
        const r = (s) => document.querySelector(s).getBoundingClientRect();
        const tags = r('.kc-cover-tags'), desc = r('.kc-cover-desc'), title = [...document.querySelectorAll('.kc-cover-title')].map((e) => e.getBoundingClientRect());
        const t = title.at(-1);
        return { x: tags.left, y: tags.top, w: Math.max(desc.right, t.right, tags.right) - tags.left, h: desc.bottom - tags.top, gap: Math.round(desc.top - t.bottom) };
      });
      measures.push({ case: id, width: W, variant: name, gap: box.gap });
      const pad = 24;
      row.push(await p.screenshot({ clip: { x: Math.max(0, box.x - pad), y: Math.max(0, box.y - pad), width: Math.min(W - Math.max(0, box.x - pad), box.w + 2 * pad), height: box.h + 2 * pad } }));
      await ctx.close();
    }
    cells.push(row);
  }
  // one picture: a column per variant, a row per case
  const metas = await Promise.all(cells.flat().map((b) => sharp(b).metadata()));
  const cw = Math.max(...metas.map((m) => m.width)), gutter = 32, head = 44;
  const rowsH = cells.map((row, i) => Math.max(...row.map((_, j) => metas[i * 2 + j].height)) + head);
  const width = cw * 2 + gutter * 3, height = rowsH.reduce((a, b) => a + b, 0) + head + gutter * (cells.length + 1);
  const comp = [];
  let y = gutter;
  VARIANTS.forEach(([name], j) => comp.push({ input: label(`${W} px · название → описание ${name}`, cw), left: gutter + j * (cw + gutter), top: y }));
  y += head;
  cells.forEach((row, i) => {
    row.forEach((b, j) => {
      const g = measures.find((m) => m.case === CASES[i] && m.width === W && m.variant === VARIANTS[j][0]).gap;
      comp.push({ input: label(`${CASES[i][0].toUpperCase() + CASES[i].slice(1)} — на странице ${g} px`, cw, head), left: gutter + j * (cw + gutter), top: y });
      comp.push({ input: b, left: gutter + j * (cw + gutter), top: y + head });
    });
    y += rowsH[i] + gutter;
  });
  // a thin grey line between the columns
  comp.push({ input: { create: { width: 1, height: height - 2 * gutter, channels: 3, background: '#d9d4d9' } }, left: gutter + cw + gutter / 2, top: gutter });
  const file = path.join(OUT, `cover-title-desc-${W}.jpg`);
  await sharp({ create: { width, height, channels: 3, background: '#ffffff' } }).composite(comp).jpeg({ quality: 86 }).toFile(file);
  console.log(`wrote ${path.relative(ROOT, file)}`);
}
await browser.close();
for (const m of measures) console.log(`${m.case} ${m.width}: ${m.variant} → ${m.gap} px`);
