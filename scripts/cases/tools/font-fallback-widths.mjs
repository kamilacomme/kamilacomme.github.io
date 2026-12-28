#!/usr/bin/env node
// Widths of the fallback fonts (step 4.8, No 120). While the own font (Host Grotesk; Newsreader on the second line of the cover) loads, the text is drawn with the
// fallback; when its lines are as long as with the own font, the cover does not jump when the font comes.
// Measured in Chrome on the texts of the three cases (FR and EN, headings, paragraphs, lists): the width of the text in the own
// font divided by the width in the font of the device: Arial for Host Grotesk (500 and less: Arial, 550 and more: Arial Bold), Times New Roman Italic
// for Newsreader, on the second lines only. That ratio is the size-adjust of the face «<family> fallback» in fontFallbacks of base/tokens.json.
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
const axes = /^"opsz" (\d+)$/.exec(tokens.primitive.font['accent-axes'].value)[1];   // Newsreader is drawn at this optical size
let sample = '', line2 = '';
for (const c of ['jane', 'greenly', 'motion']) for (const l of ['', 'en/']) {
  await p.goto(`http://localhost:8000/${l}cases/${c}/`, { waitUntil: 'load' });
  const [s, t] = await p.evaluate(() => [[...document.querySelectorAll('h1,h2,h3,p,li')].slice(0, 80).map((e) => e.textContent).join(' '), document.querySelector('.kc-cover-line2').textContent + ' ']);
  sample += s; line2 += t;
}
const FACES = [['Host Grotesk', 'normal', 400, 'Arial', sample], ['Host Grotesk', 'normal', Number(tokens.primitive.weight.semibold.value), 'Arial', sample], ['Newsreader', 'italic', 400, 'Times New Roman', line2]];
const ratios = await p.evaluate(async ([FACES, axes]) => {
  const width = (family, style, weight, text) => {   // a line of the page, not a canvas: only here the optical size can be set
    const e = document.createElement('span');
    Object.assign(e.style, { position: 'absolute', whiteSpace: 'pre', font: `${style} ${weight} 20px "${family}"`, fontVariationSettings: family === 'Newsreader' ? `"opsz" ${axes}` : 'normal' });
    e.textContent = text; document.body.append(e);
    const w = e.getBoundingClientRect().width; e.remove(); return w;
  };
  const out = [];
  for (const [fam, s, w, device, text] of FACES) {
    await document.fonts.load(`${s} ${w} 20px "${fam}"`, text.slice(0, 200));
    out.push([fam, s, w, device, width(fam, s, w, text) / width(device, s, w, text)]);
  }
  return out;
}, [FACES, axes]);
await b.close(); clearTimeout(kill);
let bad = 0;
for (const [fam, style, w, device, r] of ratios) {
  const face = (tokens.fontFallbacks?.faces || []).find((f) => f.of === fam && f.style === style && w >= Number(f.weight.split(' ')[0]) && w <= Number(f.weight.split(' ')[1]));
  const wrong = check && !(face && Math.abs(parseFloat(face.sizeAdjust) / 100 - r) / r <= 0.005);
  if (wrong) bad++;
  console.log(`${fam} ${style} ${w}: ${(r * 100).toFixed(2)} % of ${device}  (tokens.json ${face ? face.sizeAdjust : 'missing'})${wrong ? '  ✗ more than 0.5 % away' : ''}`);
}
console.log(`${sample.length} characters measured`);
process.exit(bad ? 1 : 0);
