#!/usr/bin/env node
// Ragged lines of the built pages (Kamila 13-12, answers to 4.3b, point 4; deviation 13 of docs/catalog-vs-lab.md).
// The build glues the last word of a paragraph; it cannot un-glue it by width as the lab did at run time.
// This check lists, on 7 widths, every text block whose line (not the last one) ends before 66 % of its width — the lab's test.
// It is a list for Kamila, not a gate: nothing is changed silently. Exit 0; the count is printed. Needs the server on :8000.
//   node next/tools/ragged-check.mjs [jane] [--widths 1440,390]
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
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
  await p.goto(`http://localhost:8000/next/out/${lang === 'fr' ? '' : 'en/'}cases/${id}/`, { waitUntil: 'networkidle' });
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
    return tops.slice(0, -1).filter((t) => ln[t] - R.left < R.width * 0.66).map((t) => ({ text: el.textContent.replace(/\s+/g, ' ').trim().slice(0, 70), line: tops.indexOf(t) + 1, of: tops.length, fill: Math.round(((ln[t] - R.left) / R.width) * 100) }));
  }), SEL);
  await ctx.close();
  total += found.length;
  console.log(`${id} ${lang} ${W}: ragged lines ${found.length}`);
  for (const f of found) console.log(`   · line ${f.line} of ${f.of} filled ${f.fill} %: «${f.text}…»`);
}
await browser.close();
console.log(`ragged-check: ${total} ragged line(s) to show Kamila`);
