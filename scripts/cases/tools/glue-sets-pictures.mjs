#!/usr/bin/env node
// Step 4.6в: pictures «before / after» of the sets of glue-sets.mjs, one example per picture, the sets side by side
// (rule 7 of site-content-rules: one comparison on one screen, real texts). Pink band: the hole of a ragged line;
// yellow ground: a service word hanging at the end of a line.
//   node scripts/cases/tools/glue-sets-pictures.mjs <result.json> <shots dir> <out dir>
//   node scripts/cases/tools/glue-sets-pictures.mjs --list <result.json> <list.json>   the blocks of the examples, for glue-sets.mjs --only
// (result.json and the shots come from: node scripts/cases/tools/glue-sets.mjs --json result.json --shots <dir> [--only list.json])
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const sharp = createRequire(import.meta.url)(path.join(ROOT, 'node_modules', 'sharp'));
const [RES, SHOTS, OUT] = process.argv.slice(2).filter((a) => a !== '--list');
if (process.argv.includes('--list') ? !SHOTS : !OUT) { console.error('usage: glue-sets-pictures.mjs <result.json> <shots dir> <out dir>'); process.exit(2); }
const R = JSON.parse(fs.readFileSync(RES, 'utf8'));
if (OUT) fs.mkdirSync(OUT, { recursive: true });

const NAME = { was: 'было (до 16-12)', F4: 'пункт 4: дефис', F45: 'пункты 4 + 5', now: 'стало (4 + 5 + 6)', A: 'A — как сейчас', B: 'B — + служебные слова и числа', C: 'C — B + строже в заголовках', D: 'D — B + короче склейка в конце', 'A+fine': 'A + узкий пробел перед « : »', 'B+fine': 'B + узкий пробел перед « : »', L: 'L — + только предлоги из 3–4 букв' };
const REF = R.sets.A ? 'A' : R.sets.before ? 'before' : 'was';      // 15-12: sets A…D; 16-12: was, F4, F45, now; 19-12 (No 111): before, now, minF
if (REF === 'before') Object.assign(NAME, { before: 'до (правила 16-12)', now: 'после (№ 111, минимум)', minF: 'минимум + склейка последнего (F), не применено' });
const find = (key, start) => R.sets[REF][key].findIndex((b) => b.text.startsWith(start));
// [file, case lang width, beginning of the text, sets, what the picture shows]
const EXAMPLES_APPLY = [      // step 4.6в, decisions of Kamila 16-12
  ['p4-1-rock-contact-fr-1440', 'jane fr 1440', 'Make the physical compression', ['was', 'F4'], ''],
  ['p4-2-contre-plongee-fr-744', 'jane fr 744', 'Format 4:5', ['was', 'F4'], ''],
  ['p4-3-page-layout-en-744', 'greenly en 744', 'I turned years', ['was', 'F4'], ''],
  ['p4-4-personnage-logo-fr-390', 'motion fr 390', null, ['was', 'F4'], 'personnage'],
  ['p5-1-automatiser-fr-390', 'greenly fr 390', 'Comment je peux', ['F4', 'F45'], ''],
  ['p5-2-best-fr-744', 'greenly fr 744', null, ['F4', 'F45'], 'best5'],
  ['p5-3-best-en-1440', 'greenly en 1440', null, ['F4', 'F45'], 'best5'],
  ['p6-1-ce-que-j-ai-fr-744', 'greenly fr 744', 'Ce qui manquait', ['F45', 'now'], ''],
  ['p6-2-hang-ne-fr-390', 'greenly fr 390', 'Prochaine itération', ['F45', 'now'], ''],
  ['p6-3-hang-ne-fr-744', 'greenly fr 744', 'J’ai testé en trois', ['F45', 'now'], ''],
  ['p6-4-hang-je-fr-744', 'greenly fr 744', 'Voici ce que le workflow', ['F45', 'now'], ''],
  ['p6-5-hang-je-fr-744', 'greenly fr 744', 'Voici une même slide', ['F45', 'now'], ''],
];
const EXAMPLES_SETS = [
  ['01-hang-fr-390', 'jane fr 390', null, ['A', 'B', 'C', 'D'], 'hang'],
  ['02-hang-en-744', 'greenly en 744', null, ['A', 'B', 'C', 'D'], 'hang'],
  ['03-end-chain-fr-744', 'greenly fr 744', 'Ce qui manquait', ['A', 'B', 'C', 'D'], ''],
  ['04-more-lines-fr-744', 'greenly fr 744', 'C’est le projet qui a clos', ['A', 'B', 'C', 'D'], ''],
  ['05-more-lines-en-1440', 'greenly en 1440', 'I compare each table', ['A', 'B', 'C', 'D'], ''],
  ['06-title-fr-390', 'greenly fr 390', 'Comment je peux', ['A', 'B', 'C', 'D'], ''],
  ['07-tour-de-parole-fr-390', 'motion fr 390', 'Animation de l’interface', ['A', 'A+fine', 'B', 'B+fine'], ''],
  ['08-two-square-loops-en-390', 'motion en 390', 'Two square loops', ['A', 'B', 'C', 'D'], ''],
  ['09-quote-en-1440', 'jane en 1440', 'Make the physical compression', ['A', 'B', 'C', 'D'], ''],
  ['10-light-fix-fr-390', 'jane fr 390', 'Logo, identité', ['A', 'L', 'B'], ''],
  ['11-light-cost-fr-1440', 'greenly fr 1440', 'Une présentation Google Slides à la charte', ['A', 'L', 'B'], ''],
];
// step 4.6г (Kamila 19-12, No 111): every example is chosen from the numbers, not by hand:
//   «w» — a last line of one word after No 111: the two most visible of each case and language (large type first, then the widest page);
//   «h» — a hole before (15 % shorter than a neighbour) that is gone after: the five deepest, one per block text;
//   «k» — the two examples of Kamila («d’un support», «se porte de»), Jane FR 1440.
function examplesG() {
  const S = R.sets, out = [], rank = ['kc-cover-desc', 'kc-subheading', 'kc-lead', 'kc-intro', 'kc-callout', 'kc-text'];
  const keys = Object.keys(S.now).filter((k) => k !== 'sum');
  const slug = (t) => t.normalize('NFD').replace(/[^\w ]/g, '').trim().split(/\s+/).slice(0, 3).join('-').toLowerCase();
  for (const id of ['jane', 'greenly', 'motion']) for (const lang of ['fr', 'en']) {
    const ws = keys.filter((k) => k.startsWith(`${id} ${lang} `)).flatMap((k) => S.now[k].map((b, i) => ({ k, i, b })).filter((x) => x.b.widow));
    const r = (x) => { const c = rank.indexOf(String(x.b.cls).split(' ')[0]); return (c < 0 ? 9 : c) * 10000 - Number(x.k.split(' ')[2]); };
    const seen = new Set();
    for (const x of ws.sort((a, b) => r(a) - r(b))) { if (seen.has(x.b.text) || seen.size >= 2) continue; seen.add(x.b.text); out.push([`w-${id}-${lang}-${x.k.split(' ')[2]}-${slug(x.b.text)}`, x.k, x.i, ['before', 'now', 'minF'], 'idx']); }
  }
  const hs = keys.flatMap((k) => S.before[k].map((b, i) => ({ k, i, b, a: S.now[k][i] })).filter((x) => x.b.holes.length && x.a && !x.a.holes.length && x.a.text === x.b.text));
  const seen = new Set();
  for (const x of hs.sort((a, b) => Math.max(...b.b.holes.map((h) => h.depth)) - Math.max(...a.b.holes.map((h) => h.depth)))) {
    if (seen.has(x.b.text.slice(0, 40)) || seen.size >= 5) continue; seen.add(x.b.text.slice(0, 40));
    out.push([`h-${x.k.replace(/ /g, '-')}-${slug(x.b.text)}`, x.k, x.i, ['before', 'now', 'minF'], 'idx']);
  }
  for (const [f, start] of [['k-1-dun-support-fr-1440', 'Le logo porte trois idées'], ['k-2-se-porte-de-fr-1440', 'Les beaux sacs d’épaule']]) out.push([f, 'jane fr 1440', start, ['before', 'now', 'minF'], '']);
  return out;
}
const EXAMPLES = REF === 'A' ? EXAMPLES_SETS : REF === 'before' ? examplesG() : EXAMPLES_APPLY;
// «best5»: the block of this page where point 5 (F4 → F45) takes away the most holes; «personnage»: the block with «personnage-logo»
const sig = (b) => b.lines.map((l) => l.words.join(' ')).join('|');
function pick(key, start, kind) {
  if (kind === 'idx') return start;
  if (kind === 'hang') return bestHang(key);
  if (kind === 'personnage') return R.sets[REF][key].findIndex((b) => /personnage.logo/.test(b.text));
  if (kind === 'best5') {
    let best = -1, gain = 0;
    R.sets.F4[key].forEach((a, i) => { const b = R.sets.F45[key][i]; const g = a.ragged.length - b.ragged.length; if (g > gain || (g === gain && g > 0 && best < 0)) { gain = g; best = i; } });
    return best;
  }
  return find(key, start);
}
// «hang»: the block of this page where B takes away the most hanging words without a new line and without a new hole
function bestHang(key) {
  let best = -1, gain = 0;
  R.sets.A[key].forEach((a, i) => {
    const b = R.sets.B[key][i];
    if (b.lines.length !== a.lines.length || b.ragged.length > a.ragged.length) return;
    if (a.hang.length - b.hang.length > gain) { gain = a.hang.length - b.hang.length; best = i; }
  });
  return best;
}
const svg = (lines, w, size = 20, h) => {
  const hh = h || lines.length * (size + 10) + 12;
  const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${hh}"><rect width="100%" height="100%" fill="#fff"/>${lines.map((t, k) => `<text x="0" y="${(k + 1) * (size + 10) - 4}" font-family="Helvetica, Arial" font-size="${k ? size - 4 : size}" fill="${k ? '#555' : '#111'}">${esc(t)}</text>`).join('')}</svg>`);
};
// --list: write the list of blocks to photograph (for glue-sets.mjs --only), so that only the examples are taken (about 36 pictures,
// not every block of every set: 15-12 the first run took every changed block, 322 × 6 sets, and needed hours)
if (process.argv.includes('--list')) {
  const OUT = SHOTS;     // --list <result.json> <list.json>
  const only = {};
  for (const [, key, start, , kind] of EXAMPLES) { const i = pick(key, start, kind); if (i > -1) (only[key] ||= []).push(R.sets[REF][key][i].idx); }
  fs.writeFileSync(OUT, JSON.stringify(only)); console.log(`list of ${Object.values(only).flat().length} blocks → ${OUT}`); process.exit(0);
}
const report = [];
for (const [file, key, start, sets, kind] of EXAMPLES) {
  const i = pick(key, start, kind);
  if (i < 0) { console.error(`not found: ${key} «${start}»`); process.exitCode = 1; continue; }
  const [id, lang, W] = key.split(' ');
  const cells = [];
  for (const s of sets) {
    const b = R.sets[s][key][i];
    const f = path.join(SHOTS, s, `${id}-${lang}-${W}`, `${b.idx}.png`);
    if (!fs.existsSync(f)) { console.error(`no picture: ${f}`); process.exitCode = 1; continue; }
    const over = b.lines.some((l) => l.fill > 100.5);
    cells.push({ s, f, b, cap: [NAME[s], `строк ${b.lines.length}${b.labLines ? ` (в лабе ${b.labLines})` : ''} · дыр ${(b.holes || b.ragged).length} ${REF === 'before' ? '' : ` · висящих слов ${b.hang.length}${b.hangShort?.length ? ` (из 1–2 букв: ${b.hangShort.length})` : ''}`}${b.widow ? ' · одно слово в конце' : ''}${over ? ' · ВЫЛЕЗАЕТ за край' : ''}`] });
  }
  const metas = await Promise.all(cells.map((c) => sharp(c.f).metadata()));
  const scale = Number(W) >= 1080 ? 0.5 : 1;          // pictures are 2×; the wide ones are shown at 1×
  const imgs = await Promise.all(cells.map((c, k) => sharp(c.f).resize(Math.round(metas[k].width * scale)).png().toBuffer()));
  const im = await Promise.all(imgs.map((b) => sharp(b).metadata()));
  const cw = Math.max(...im.map((m) => m.width), 360), gut = 32, capH = 76;
  const cols = cw > 900 ? 1 : Math.min(4, cells.length);       // wide blocks one under the other, narrow ones side by side
  const rows = Math.ceil(cells.length / cols);
  const rowH = Array.from({ length: rows }, (_, r) => Math.max(...im.slice(r * cols, r * cols + cols).map((m) => m.height)) + capH);
  const head = svg([`${id[0].toUpperCase() + id.slice(1)} · ${lang.toUpperCase()} · ${W} px`, `«${R.sets[REF][key][i].text.slice(0, 90)}${R.sets[REF][key][i].text.length > 90 ? '…' : ''}»`], cols * cw + (cols - 1) * gut, 24);
  const headH = (await sharp(head).metadata()).height;
  const width = cols * cw + (cols + 1) * gut, height = headH + rowH.reduce((a, b) => a + b, 0) + gut * (rows + 2);
  const comp = [{ input: head, left: gut, top: gut }];
  let y = gut * 2 + headH;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const k = r * cols + c; if (k >= cells.length) break;
      const x = gut + c * (cw + gut);
      comp.push({ input: svg(cells[k].cap, cw, 20, capH - 8), left: x, top: y });
      comp.push({ input: { create: { width: cw, height: im[k].height + 2, channels: 3, background: '#d9d4d9' } }, left: x, top: y + capH - 1 });
      comp.push({ input: { create: { width: cw - 2, height: im[k].height, channels: 3, background: '#ffffff' } }, left: x + 1, top: y + capH });
      comp.push({ input: imgs[k], left: x + 1, top: y + capH });
    }
    y += rowH[r] + gut;
  }
  const out = path.join(OUT, `${file}.jpg`);
  await sharp({ create: { width, height, channels: 3, background: '#ffffff' } }).composite(comp).jpeg({ quality: 85 }).toFile(out);
  report.push({ file: path.basename(out), key, text: R.sets[REF][key][i].text, sets: Object.fromEntries(cells.map((c) => [c.s, { lines: c.b.lines.length, lab: c.b.labLines ?? null, holes: c.b.holes?.length ?? null, ragged: c.b.ragged.length, hang: c.b.hang.length, hangShort: c.b.hangShort?.length ?? 0, widow: !!c.b.widow, over: c.b.lines.some((l) => l.fill > 100.5), text: c.b.lines.map((l) => l.words.join(' ')) }])) });
  console.log(`wrote ${path.relative(ROOT, out)}`);
}
fs.writeFileSync(path.join(OUT, 'examples.json'), JSON.stringify(report, null, 1));
