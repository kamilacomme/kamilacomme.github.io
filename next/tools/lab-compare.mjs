#!/usr/bin/env node
// Built page against the lab (a74be87), in a browser (Chrome through Playwright), with reduced motion.
//   node next/tools/lab-compare.mjs [jane] [--widths 1440,390]
// For every text element the new base writes (titles of chapters, intros, texts, subheadings, callouts, quote, list items):
//   1. text: the visible text equals the lab's (spaces of every kind counted as one space) — must be 0 differences;
//   2. typography: where the lab and the page put a non-breaking space differently (U+202F of the lab counts as U+00A0,
//      decision 11) — listed, not an error: the lab un-glues words by width at run time, the page does not (decision 13);
//   3. layout: x, width, height, and the distance to the element above when no block of the data stands between them
//      (blocks not in the base yet are skipped on the page) — within 1 px.
// Needs the local server on :8000 (tests/runtime/server.mjs). Exit 0 when 1 and 3 are clean.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const { chromium } = createRequire(import.meta.url)(path.join(ROOT, 'node_modules', 'playwright'));
const args = process.argv.slice(2);
const wi = args.indexOf('--widths');
const WIDTHS = wi > -1 ? args[wi + 1].split(',').map(Number) : [1920, 1440, 1366, 1180, 744, 600, 390];
const TOUCH = new Set([1366, 1180]);
const ids = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--widths');
const HOST = 'http://localhost:8000';
const BLOCKS = new Set(fs.readdirSync(path.join(ROOT, 'next/base/blocks')));

// Expected elements from the data, in page order: per element, its kind and whether the element above is its neighbour in the data.
function expected(c) {
  const out = [];
  let lastWritten = true;     // was the previous block of the data written on the page?
  for (const ch of c.chapters) {
    const head = ch.blocks.findIndex((b) => b.type !== 'hero-reveal');
    ch.blocks.forEach((b, i) => {
      if (i === head) { out.push({ kind: 'chapter-title', adj: lastWritten && out.length > 0 }); lastWritten = true; }
      if (!BLOCKS.has(b.type)) { lastWritten = false; return; }
      const first = { adj: lastWritten && out.length > 0 };
      if (b.type === 'quote') out.push({ kind: 'quote-source', ...first }, { kind: 'quote-text', adj: true });
      else if (b.type === 'principles-list') b.items.forEach((it, k) => out.push({ kind: 'list-title', ...(k ? { adj: true } : first) }, { kind: 'list-text', adj: true }));
      else out.push({ kind: b.type, ...first });
      lastWritten = true;
    });
  }
  return out;
}

const LAB_SEL = '.kc-case-chapter-title, .kc-case-intro, .kc-case-text6 .kc-case-text, .kc-case-subhead, .kc-case-callout, .kc-case-quote-source, .kc-case-quote-text p, .kc-case-principle-title, .kc-case-principle .kc-case-text';
const NEW_SEL = '.kc-chapter-title, .kc-intro, .kc-text, .kc-subheading, .kc-callout, .kc-quote-source, .kc-quote-text p, .kc-list-title, .kc-list-text';

async function grab(page, frameUrlIsLab, sel) {
  const f = frameUrlIsLab ? page.frames().find((x) => x.url() === 'about:srcdoc') : page.mainFrame();
  return f.evaluate((sel) => [...document.querySelectorAll(sel)].filter((e) => e.getClientRects().length && !e.closest('[hidden]')).map((e) => {
    const r = e.getBoundingClientRect();
    return { text: e.textContent, x: r.left, y: r.top + scrollY, w: r.width, h: r.height };
  }), sel);
}

const nz = (s) => s.replace(/[\s  ]+/g, ' ').trim();
const nb = (s) => s.replace(/ /g, ' ').replace(/[^\S ]+/g, ' ').trim();
let bad = 0;
const browser = await chromium.launch({ channel: 'chrome' });
for (const id of ids.length ? ids : ['jane']) {
  const exp = expected(JSON.parse(fs.readFileSync(path.join(ROOT, `next/content/cases/${id}.json`), 'utf8')));
  for (const lang of ['fr', 'en']) {
    const typo = new Map();
    for (const W of WIDTHS) {
      const ctx = await browser.newContext({ viewport: { width: W, height: W < 500 ? 844 : 900 }, reducedMotion: 'reduce', hasTouch: TOUCH.has(W) });
      const p = await ctx.newPage();
      await p.goto(`${HOST}/artifacts/responsive-lab/?device&case=${id}&lang=${lang}`, { waitUntil: 'networkidle' });
      await p.waitForTimeout(2600);
      const lab = await grab(p, true, LAB_SEL);
      const q = await ctx.newPage();
      await q.goto(`${HOST}/next/out/${lang === 'fr' ? '' : 'en/'}cases/${id}/`, { waitUntil: 'networkidle' });
      await q.evaluate(() => document.fonts.ready);
      const ours = await grab(q, false, NEW_SEL);
      await ctx.close();
      const errs = [];
      if (ours.length !== exp.length) errs.push(`page has ${ours.length} elements, the data expects ${exp.length}`);
      if (lab.length !== ours.length) errs.push(`lab has ${lab.length} elements, page ${ours.length}`);
      const n = Math.min(lab.length, ours.length);
      let checkedGaps = 0;
      for (let i = 0; i < n; i++) {
        const a = lab[i], b = ours[i], k = exp[i] ? exp[i].kind : '?';
        if (nz(a.text) !== nz(b.text)) { errs.push(`#${i} ${k}: text differs\n      lab : ${nz(a.text).slice(0, 110)}\n      page: ${nz(b.text).slice(0, 110)}`); continue; }
        if (nb(a.text) !== nb(b.text)) {
          const wa = nb(a.text).split(' '), wb = nb(b.text).split(' ');
          const key = `${k}: lab «${wa.filter((x) => !wb.includes(x)).join(' | ')}» / page «${wb.filter((x) => !wa.includes(x)).join(' | ')}»`;
          if (!typo.has(key)) typo.set(key, []);
          typo.get(key).push(W);
        }
        for (const [prop, va, vb] of [['x', a.x, b.x], ['width', a.w, b.w], ['height', a.h, b.h]]) if (Math.abs(va - vb) > 1) errs.push(`#${i} ${k} «${nz(b.text).slice(0, 30)}»: ${prop} lab ${va.toFixed(1)} / page ${vb.toFixed(1)}`);
        if (i > 0 && exp[i] && exp[i].adj) {
          checkedGaps++;
          const ga = a.y - (lab[i - 1].y + lab[i - 1].h), gb = b.y - (ours[i - 1].y + ours[i - 1].h);
          if (Math.abs(ga - gb) > 1) errs.push(`#${i} ${k} «${nz(b.text).slice(0, 30)}»: distance to the element above lab ${ga.toFixed(1)} / page ${gb.toFixed(1)}`);
        }
      }
      bad += errs.length;
      console.log(`${id} ${lang} ${W}${TOUCH.has(W) ? ' touch' : ''}: ${n} elements, ${checkedGaps} distances checked, ${errs.length} differences`);
      errs.forEach((e) => console.log('   ✗ ' + e));
    }
    console.log(`${id} ${lang}: non-breaking spaces placed differently from the lab (listed, not an error): ${typo.size}`);
    for (const [k, w] of typo) console.log(`   · ${k}  [${w.length === WIDTHS.length ? 'all widths' : w.join(', ')}]`);
  }
}
await browser.close();
console.log(bad ? `DIFFERENCES: ${bad}` : 'OK: text and layout equal to the lab');
process.exit(bad ? 1 : 0);
