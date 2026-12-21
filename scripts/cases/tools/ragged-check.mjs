#!/usr/bin/env node
// Holes at the end of lines on the built pages (Kamila 13-12, deviation 13; hole redefined by Kamila 19-12, docs/catalog-vs-lab.md No 111).
// A hole: a line, not the last one, shorter than a neighbouring line by 15 % of the block's width or more. Since No 111 a short word
// hanging at the end of a line (de, d’un, à, les…) is not a problem and is not listed. This check lists, on 7 widths, every hole.
// It is a list for Kamila, not a gate: nothing is changed silently. Exit 0; the count is printed. Needs the server on :8000.
//   node scripts/cases/tools/ragged-check.mjs [jane] [--widths 1440,390]
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const { chromium } = createRequire(import.meta.url)(path.join(ROOT, 'node_modules', 'playwright'));
const args = process.argv.slice(2);
const wi = args.indexOf('--widths');
const WIDTHS = wi > -1 ? args[wi + 1].split(',').map(Number) : [1920, 1440, 1366, 1180, 744, 600, 390];
const ids = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--widths');
const SEL = 'main p, main dd, main dt, main h2, main h3, main figcaption';

const browser = await chromium.launch({ channel: 'chrome' });
let total = 0;
for (const id of ids.length ? ids : ['jane']) for (const lang of ['fr', 'en']) for (const W of WIDTHS) {
  const ctx = await browser.newContext({ viewport: { width: W, height: 900 }, reducedMotion: 'reduce', hasTouch: W === 1366 || W === 1180 });
  const p = await ctx.newPage();
  await p.goto(`http://localhost:8000/${lang === 'fr' ? '' : 'en/'}cases/${id}/`, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  const found = await p.evaluate((sel) => [...document.querySelectorAll(sel)].filter((el) => !el.querySelector('p, dd')).flatMap((el) => {
    const R = el.getBoundingClientRect();
    if (R.width < 250) return [];
    // lines of the visible words only: the chapter number (aria-hidden, a line of its own) is not a line of the text
    const ln = {};
    const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n; (n = tw.nextNode());) {
      if (!/\S/.test(n.nodeValue) || n.parentElement.closest('[aria-hidden="true"]')) continue;
      const rg = document.createRange(); rg.selectNodeContents(n);
      for (const q of rg.getClientRects()) { if (!q.width) continue; const t = Math.round(q.top); ln[t] = Math.max(ln[t] || 0, q.right); }
    }
    const tops = Object.keys(ln).map(Number).sort((a, b) => a - b);
    const fill = (t) => (t === undefined ? 0 : ((ln[t] - R.left) / R.width) * 100);
    return tops.slice(0, -1).filter((t, i) => Math.max(fill(tops[i - 1]), fill(tops[i + 1])) - fill(t) >= 15).map((t) => ({ text: el.textContent.replace(/\s+/g, ' ').trim().slice(0, 70), line: tops.indexOf(t) + 1, of: tops.length, fill: Math.round(fill(t)) }));
  }), SEL);
  await ctx.close();
  total += found.length;
  console.log(`${id} ${lang} ${W}: holes ${found.length}`);
  for (const f of found) console.log(`   · line ${f.line} of ${f.of} filled ${f.fill} %: «${f.text}…»`);
}
await browser.close();
console.log(`ragged-check: ${total} hole(s) (a line 15 % of the width shorter than a neighbour) to show Kamila`);
