#!/usr/bin/env node
// Step 4.6б (decision of Kamila 15-12): before / after of every proposed merge of distances, on the built cases (FR),
// real texts. «After» is shown by a style added in the browser only (Playwright addStyleTag): the base is not changed.
//   node next/tools/spacing-compare.mjs [--out docs/rebuild-step-4.6b]
// Writes <out>/<proposal>-<width>-before.jpg / -after.jpg, <out>/measures.json and one page <out>/compare.html
// (every proposal: before | after side by side on 2–3 widths, the measured distance under each picture).
// Needs the local server on :8000 (tests/runtime/server.mjs). Exit 0 when every crop was taken and every measure is a number.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const { chromium } = createRequire(import.meta.url)(path.join(ROOT, 'node_modules', 'playwright'));
const args = process.argv.slice(2);
const OUT = path.resolve(ROOT, args.includes('--out') ? args[args.indexOf('--out') + 1] : 'docs/rebuild-step-4.6b');
const HOST = 'http://localhost:8000';
fs.mkdirSync(OUT, { recursive: true });

// In the page: R(sel, i) is the rectangle of the i-th element in page coordinates; a crop is {x, y, w, h}; a measure is a number.
const P = [
  {
    id: 'p1-anatomy-photo', case: 'jane', widths: [390, 744],
    title: 'Текст над кадром: анатомия промпта (столбиком, ниже 1080)',
    css: '.kc-anatomy { row-gap: 0; }',
    crop: `(() => { const a = R('.kc-anatomy .kc-action'), p = R('.kc-anatomy-photo'), g = R('.kc-anatomy');
      return { x: g.x - 16, y: a.y - 48, w: g.w + 32, h: p.y - a.y + 48 + 200 }; })()`,
    measure: `R('.kc-anatomy-photo').y - (R('.kc-anatomy .kc-action').y + R('.kc-anatomy .kc-action').h)`,
  },
  {
    id: 'p2-anatomy-action', case: 'jane', widths: [390, 744],
    title: 'Таблица → строка «Prompt complet» (анатомия 24, эпизоды ИИ 32)',
    css: ':root { --gap-action: var(--gap-list); }',
    crop: `(() => { const t = R('.kc-anatomy-rows'), a = R('.kc-anatomy .kc-action'), g = R('.kc-anatomy');
      return { x: g.x - 16, y: t.y + t.h - 140, w: g.w + 32, h: a.y + a.h - (t.y + t.h) + 140 + 48 }; })()`,
    measure: `R('.kc-anatomy .kc-action').y - (R('.kc-anatomy-rows').y + R('.kc-anatomy-rows').h)`,
  },
  {
    id: 'p3-plate', case: 'greenly', widths: [390, 744, 1440],
    title: 'Плашка от угла кадра: «Avant / Après» 8 → как теги карточек и плашка анатомии (8 ниже 500, 16 от 500)',
    css: ':root { --inset-tag: var(--inset-plate); }',
    crop: `(() => { const s = R('.kc-compare-stage'); return { x: s.x - 8, y: s.y - 8, w: Math.min(440, s.w + 16), h: 150 }; })()`,
    measure: `R('.kc-compare-before .kc-compare-tag').x - R('.kc-compare-stage').x`,
  },
  {
    id: 'p4-tabs', case: 'jane', widths: [744, 1440],
    title: 'Ряд ↔ ряд в сетке: вкладки эпизодов ИИ 2 × 2 (16) → гаттер (16 / 24)',
    css: ':root { --gap-tabs: var(--grid-gutter); }',
    crop: `(() => { const t = R('.kc-episode-tabs'); return { x: t.x - 16, y: t.y - 32, w: t.w + 32, h: t.h + 64 }; })()`,
    measure: `(() => { const a = R('.kc-episode-tab', 0), c = R('.kc-episode-tab', 2); return c.y > a.y + a.h ? c.y - (a.y + a.h) : 0; })()`,
  },
  {
    id: 'p4-panels', case: 'greenly', widths: [390, 744],
    title: 'Ряд ↔ ряд в сетке: плашки цифр (24) → гаттер (16 / 24)',
    css: ':root { --gap-panel: var(--grid-gutter); }',
    crop: `(() => { const t = R('.kc-figures-list'); return { x: t.x - 16, y: t.y - 32, w: t.w + 32, h: Math.min(t.h, 520) + 64 }; })()`,
    measure: `(() => { const a = R('.kc-figure', 0), all = [...document.querySelectorAll('.kc-figure')].map((e) => e.getBoundingClientRect());
      const b = all.find((r) => r.top > a.y - scrollY + a.h - 1); return b ? b.top + scrollY - (a.y + a.h) : NaN; })()`,
  },
  {
    id: 'p5-code', case: 'greenly', widths: [390, 744],
    title: 'Поле серой плашки: код и цифры 24 → 16 ниже 500 / 24 от 500 (как окно «Prompt»)',
    css: ':root { --inset-panel: var(--grid-gutter); }',
    crop: `(() => { const t = R('.kc-code'); return { x: t.x - 16, y: t.y - 24, w: t.w + 32, h: Math.min(t.h, 360) + 48 }; })()`,
    measure: `parseFloat(getComputedStyle(document.querySelector('.kc-code-text')).paddingLeft)`,
  },
  {
    id: 'p5-drawer', case: 'jane', widths: [390, 744], fixed: true,
    title: 'Поле окна «Prompt»: текст окна сверху 24 → 16 ниже 500 / 24 от 500 (одно поле с серыми плашками)',
    css: ':root { --inset-drawer-body: var(--grid-gutter); }',
    setup: `document.querySelector('.kc-anatomy .kc-action').click()`,
    crop: `(() => { const r = document.querySelector('dialog.kc-drawer[open]').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: Math.min(r.height, 520) }; })()`,
    measure: `parseFloat(getComputedStyle(document.querySelector('dialog.kc-drawer[open] .kc-drawer-body')).paddingTop)`,
  },
  {
    id: 'p6-photo', case: 'jane', widths: [390, 744],
    title: 'Фото-блок ↔ фото-блок (24) → гаттер, как кадр ↔ кадр внутри блока (16 / 24)',
    css: ':root { --gap-photo: var(--grid-gutter); }',
    crop: `(() => { const e = R('.kc-gap-photo'), g = R('.kc-case .kc-grid'); return { x: 0, y: e.y - 200, w: innerWidth, h: 400 }; })()`,
    measure: `(() => { const e = document.querySelector('.kc-gap-photo'), p = e.previousElementSibling.getBoundingClientRect(); return e.getBoundingClientRect().top - p.bottom; })()`,
  },
  {
    id: 'p7-cover', case: 'motion', widths: [390, 744, 1440],
    title: 'Обложка: описание → видео 48 и видео → паспорт 64 → шаг блока (48 ниже 630, 64 от 630)',
    css: ':root { --gap-cover-media: var(--gap-block); --gap-cover-passport: var(--gap-block); }',
    crop: `(() => { const c = R('.kc-cover'); return { x: Math.max(0, c.x - 16), y: R('.kc-cover-desc').y - 40, w: Math.min(innerWidth, c.w + 32), h: c.y + c.h - R('.kc-cover-desc').y + 80 }; })()`,
    measure: `[R('.kc-cover-media').y - (R('.kc-cover-desc').y + R('.kc-cover-desc').h), R('.kc-passport').y - (R('.kc-cover-media').y + R('.kc-cover-media').h)]`,
  },
  {
    id: 'p8-group', case: 'greenly', widths: [390, 744, 1440],
    title: 'Вступление главы → таблица пар (48) → как после любого вступления (48 ниже 630, 64 от 630)',
    css: ':root { --gap-group: var(--gap-block); }',
    crop: `(() => { const e = document.querySelector('.kc-gap-group'), p = e.previousElementSibling.getBoundingClientRect(), r = e.getBoundingClientRect();
      return { x: 0, y: p.bottom + scrollY - 150, w: innerWidth, h: r.top - p.bottom + 330 }; })()`,
    measure: `(() => { const e = document.querySelector('.kc-gap-group'), p = e.previousElementSibling.getBoundingClientRect(); return e.getBoundingClientRect().top - p.bottom; })()`,
  },
  {
    id: 'p9-next', case: 'jane', widths: [390, 744, 1440],
    title: '«Continuer à explorer.» → карточки (24) → заголовок → сетка (32)',
    css: ':root { --gap-next: var(--gap-list); }',
    crop: `(() => { const t = R('.kc-next-title'), l = R('.kc-next-list'); return { x: 0, y: t.y - 40, w: innerWidth, h: l.y - t.y + 220 }; })()`,
    measure: `R('.kc-next-list').y - (R('.kc-next-title').y + R('.kc-next-title').h)`,
  },
];

const HELP = `window.R = (sel, i = 0) => { const e = document.querySelectorAll(sel)[i]; if (!e) throw new Error('no ' + sel);
  const r = e.getBoundingClientRect(); return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height }; };`;
const round = (v) => (Array.isArray(v) ? v.map(round) : Math.round(v * 10) / 10);

async function settle(page, crop) {
  await page.evaluate((y) => window.scrollTo(0, Math.max(0, y - 100)), crop.y);
  await page.waitForTimeout(500);
  await page.evaluate(() => Promise.all([...document.images].filter((i) => !i.complete).map((i) => new Promise((r) => { i.onload = i.onerror = r; setTimeout(r, 3000); }))));
}

const measures = [];
let bad = 0;
const browser = await chromium.launch({ channel: 'chrome' });
try {
  for (const p of P) {
    for (const w of p.widths) {
      const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, reducedMotion: 'reduce', deviceScaleFactor: 2 });
      const page = await ctx.newPage();
      await page.goto(`${HOST}/next/out/cases/${p.case}/`, { waitUntil: 'load' });
      await page.addStyleTag({ content: '.kc-nav, .kc-dock { visibility: hidden; }' });   // the navbar and the dock over the crop hide it
      await page.evaluate(HELP);
      if (p.setup) { await page.evaluate(p.setup); await page.waitForTimeout(400); }
      const row = { id: p.id, width: w };
      for (const state of ['before', 'after']) {
        if (state === 'after') { await page.addStyleTag({ content: p.css }); await page.waitForTimeout(100); }
        let crop = await page.evaluate(p.crop);
        if (!p.fixed) { await settle(page, crop); crop = await page.evaluate(p.crop); }
        const m = await page.evaluate(p.measure);
        row[state] = round(m);
        if ([].concat(m).some((v) => !Number.isFinite(v))) bad++;
        const clip = { x: Math.max(0, crop.x), y: Math.max(0, crop.y), width: Math.round(crop.w), height: Math.round(crop.h) };
        await page.screenshot({ path: path.join(OUT, `${p.id}-${w}-${state}.jpg`), type: "jpeg", quality: 82, clip, fullPage: !p.fixed });
      }
      measures.push(row);
      console.log(`${p.id} ${w}: before ${JSON.stringify(row.before)} after ${JSON.stringify(row.after)}`);
      await ctx.close();
    }
  }
} finally { await browser.close(); }
fs.writeFileSync(path.join(OUT, 'measures.json'), JSON.stringify(measures, null, 1) + '\n');

// ---- one page: every proposal, before | after on its widths ----
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const fmt = (v) => [].concat(v).map((x) => `${x} px`).join(' · ');
const sections = P.map((p) => {
  const rows = p.widths.map((w) => {
    const m = measures.find((x) => x.id === p.id && x.width === w);
    const same = JSON.stringify(m.before) === JSON.stringify(m.after);
    return `<div class="w"><h3>${w}${same ? ' <em>не меняется</em>' : ''}</h3><div class="pair">
<figure><img src="${p.id}-${w}-before.jpg" alt=""><figcaption>до: ${fmt(m.before)}</figcaption></figure>
<figure><img src="${p.id}-${w}-after.jpg" alt=""><figcaption>после: ${fmt(m.after)}</figcaption></figure></div></div>`;
  }).join('\n');
  return `<section id="${p.id}"><h2>${esc(p.title)}</h2><p class="case">${p.case} FR</p>\n${rows}</section>`;
}).join('\n');
fs.writeFileSync(path.join(OUT, 'compare.html'), `<!DOCTYPE html>
<html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Шаг 4.6б — расстояния, до / после</title>
<style>
body { margin: 0; padding: 24px; font: 15px/1.45 -apple-system, system-ui, sans-serif; color: #1a1a1a; background: #f4f4f2; }
h1 { font-size: 22px; margin: 0 0 4px; } h2 { font-size: 18px; margin: 0 0 2px; } h3 { font-size: 14px; margin: 16px 0 6px; color: #555; }
h3 em { font-style: normal; color: #6b6b6b; font-weight: 400; }
section { background: #fff; border-radius: 12px; padding: 20px; margin: 20px 0; }
.case { margin: 0; color: #6b6b6b; font-size: 13px; }
.pair { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; align-items: start; }
figure { margin: 0; } img { display: block; max-width: 100%; height: auto; outline: 1px solid #ddd; }
figcaption { font-size: 13px; color: #333; margin-top: 4px; font-variant-numeric: tabular-nums; }
</style></head><body>
<h1>Шаг 4.6б — расстояния: до / после</h1>
<p>Слева как сейчас, справа предложение. Настоящие страницы Jane, Greenly, Motion (FR). «После» показано только в браузере, база не менялась. Под снимком — измеренное расстояние.</p>
${sections}
</body></html>
`);
console.error(`proposals ${P.length}, crops ${measures.length * 2}, not measured ${bad}`);
process.exit(bad ? 1 : 0);
