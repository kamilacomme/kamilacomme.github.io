#!/usr/bin/env node
// Widths of the fallback fonts (step 4.8, No 120). While the own font (Figtree, Inter) loads, the text is drawn with the
// fallback; when its lines are as long as with the own font, the cover does not jump when the font comes.
// Measured in Chrome on the texts of the three cases (FR and EN, headings, paragraphs, lists): the width of the text in the own
// font divided by the width in Arial of the same style (500 and less: Arial, 550 and more: Arial Bold). That ratio is the
// size-adjust of the face «<family> fallback» in fontFallbacks of base/tokens.json (Figtree only; Inter is printed, not judged).
//   node scripts/cases/tools/font-fallback-widths.mjs           print the ratios
//   node scripts/cases/tools/font-fallback-widths.mjs --check   exit 1 when a sizeAdjust of tokens.json is more than 0.5 % away
// Needs the local server on :8000 (tests/runtime/server.mjs). Deadlines: the whole run 90 s, each page 15 s.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const tokens = JSON.parse(fs.readFileSync(path.join(ROOT, 'base/tokens.json'), 'utf8'));
const check = process.argv.includes('--check');
const kill = setTimeout(() => { console.error('font-fallback-widths: over the deadline of 90 s'); process.exit(1); }, 90000);
const b = await chromium.launch({ channel: 'chrome' });
const p = await b.newPage();
p.setDefaultTimeout(15000);
let sample = '';
for (const c of ['jane', 'greenly', 'motion']) for (const l of ['', 'en/']) {
  await p.goto(`http://localhost:8000/${l}cases/${c}/`, { waitUntil: 'load' });
  sample += await p.evaluate(() => [...document.querySelectorAll('h1,h2,h3,p,li')].slice(0, 80).map((e) => e.textContent).join(' '));
}
const ratios = await p.evaluate(async (sample) => {
  const faces = [['normal', 400], ['normal', 700], ['italic', 400], ['italic', 700]];
  await Promise.all(['Figtree', 'Inter'].flatMap((f) => faces.map(([s, w]) => document.fonts.load(`${s} ${w} 16px ${f}`, sample.slice(0, 200)))));
  const cv = document.createElement('canvas').getContext('2d');
  const width = (font) => { cv.font = font; return cv.measureText(sample).width; };
  const out = {};
  for (const fam of ['Figtree', 'Inter']) for (const [s, w] of faces) out[`${fam} ${s} ${w}`] = width(`${s} ${w} 100px ${fam}`) / width(`${s} ${w} 100px Arial`);
  return out;
}, sample);
await b.close(); clearTimeout(kill);
let bad = 0;
for (const [k, r] of Object.entries(ratios)) {
  const [fam, style, w] = k.split(' ');
  const face = (tokens.fontFallbacks?.faces || []).find((f) => f.of === fam && f.style === style && Number(w) >= Number(f.weight.split(' ')[0]) && Number(w) <= Number(f.weight.split(' ')[1]));
  const ours = face ? parseFloat(face.sizeAdjust) / 100 : NaN;
  const off = Math.abs(ours - r) / r;
  const judged = (tokens.fontFallbacks?.faces || []).some((f) => f.of === fam);   // Inter has no fallback face (No 120): printed, not judged
  const wrong = check && judged && !(off <= 0.005);
  if (wrong) bad++;
  console.log(`${k}: ${(r * 100).toFixed(2)} %  (tokens.json ${face ? face.sizeAdjust : judged ? 'missing' : 'no fallback face for ' + fam})${wrong ? '  ✗ more than 0.5 % away' : ''}`);
}
console.log(`${sample.length} characters measured`);
process.exit(bad ? 1 : 0);
