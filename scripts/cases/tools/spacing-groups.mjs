#!/usr/bin/env node
// Step 4.6б, point 3б (Kamila 15-12): every place of the base where a role of distance or padding stands, sorted into three groups,
// and two checks on every width. Reads only; changes nothing.
//   node scripts/cases/tools/spacing-groups.mjs [--json out.json] [--md out.md]
// Groups (words of Kamila):
//   inner  — padding of plates and windows, distance to the corner of a frame, row ↔ row and frame ↔ frame inside a block;
//   outer  — between blocks, chapters, the intro and the content, the end of the page;
//   rhythm — text → frame, title → text (a pair of one element: its title, its text, its frame, its caption).
// The navbar and the dock (chrome) float over the page: their paddings are listed as «interface», outside the checks.
// The group is given to a place (CSS rule × property of the built pages), not to a role: one role can stand in two groups
// (example: gap-block is the outer step between blocks, and inside the cards «Continuer» the card ↔ card distance).
// Checks on 390, 500, 630, 744, 1080 (the widths of the table of 4.6б; 1080 = every width from 1080):
//   1. the smallest outer distance is not smaller than the largest inner one (places where the rule is active on that width);
//   2. in the rhythm one relation has one number.
// Needs the local server on :8000 (tests/runtime/server.mjs). Exit 0 when every place is sorted (the checks only report:
// a failed check is shown to Kamila, not fixed here).
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const { chromium } = createRequire(import.meta.url)(path.join(ROOT, 'node_modules', 'playwright'));
const tokens = JSON.parse(fs.readFileSync(path.join(ROOT, 'base/tokens.json'), 'utf8'));
const HOST = 'http://localhost:8000';
const CASES = ['jane', 'greenly', 'motion'];
const WIDTHS = [390, 500, 630, 744, 1080];
const args = process.argv.slice(2);
const opt = (k) => (args.includes(k) ? args[args.indexOf(k) + 1] : null);
const ROLES = [...Object.keys(tokens.role.space), 'grid-gutter', 'grid-margin'];

// ---- the places, sorted: [group, relation (words for Kamila), role, selector (exact), property (optional, by start)] ----
// The first entry that fits wins; an entry with role «*» fits any role. A place that fits no entry fails the run (exit 1),
// so a new block cannot slip past the table. «edge»: the edge of the page, listed with the outer but outside check 1.
const PLACES = [
  // outer: the flow of the page (flow.css: the build gives the lower block its class), the cover, the end of the page
  ['outer', 'блок → блок; вступление → первый блок', 'gap-block', '.kc-gap-block'],
  ['outer', 'обложка: описание → видео, видео → паспорт (шаг блока, П7)', 'gap-block', '.kc-cover-media'],
  ['outer', 'обложка: описание → видео, видео → паспорт (шаг блока, П7)', 'gap-block', '.kc-passport'],
  ['outer', 'перед блоком с заголовком или большим текстом', 'gap-section', '.kc-gap-section'],
  ['outer', 'глава → глава; последний блок → «Continuer»', 'gap-chapter', '.kc-gap-chapter'],
  ['outer', 'карточки «Continuer» → футер', 'gap-block', '.kc-next'],
  ['edge', 'поле страницы слева и справа', 'grid-margin', '.kc-grid'],
  ['edge', 'верх страницы: край окна → место под навбаром (88 / 96, № 151)', 'page-top', '.kc-case'],
  ['edge', 'верх обложки: место под навбаром + 24 → теги', 'gap-cover-tags', '.kc-cover'],
  // rhythm: a pair of one element
  ['rhythm', 'заголовок → текст', 'gap-title', '.kc-gap-title'],
  // its own relation (Kamila 16-12, decision 3 on 3б and 4.6в): the cover title → description has two steps, 24 from 630, 16 below (No 103)
  ['rhythm', 'название обложки → описание (две ступени)', 'gap-cover-title', '.kc-cover-desc'],
  // two relations, not one (Kamila 15-12, decision (3) on 3б): a group of plates → title 24; a small label (number of the chapter) → title 8
  ['rhythm', 'группа плашек (теги обложки) → название', 'gap-cover-tags', '.kc-cover-title'],
  ['rhythm', 'малая метка (номер главы) → название', 'gap-tight', '.kc-chapter-num'],
  ['rhythm', 'кадр → подпись', 'gap-tight', '.kc-caption'],
  ['rhythm', 'текст → кадр внутри блока', 'gap-stack', '.kc-anatomy-photo'],
  ['rhythm', 'текст → кадр внутри блока', 'gap-stack', '.kc-clip-tall'],
  ['rhythm', 'текст → кадр внутри блока', 'gap-stack', '.kc-episode', 'row-gap'],
  ['rhythm', 'текст → кадр внутри блока', 'gap-stack', '.kc-episode', 'column-gap'],   // `gap` of a column flex: the same 32
  ['rhythm', 'вкладки → эпизод', 'gap-stack', '.kc-episode', 'margin'],
  ['inner', 'таблица анатомии → строка «Prompt» (П2)', 'gap-list', '.kc-anatomy-rows', 'margin-bottom'],
  ['rhythm', 'заголовок / текст → список, таблица, сетка', 'gap-list', '.kc-gap-list'],
  ['rhythm', 'заголовок / текст → список, таблица, сетка', 'gap-list', '.kc-anatomy-rows'],
  ['rhythm', 'заголовок / текст → список, таблица, сетка', 'gap-list', '.kc-bars-list'],
  ['rhythm', 'заголовок / текст → список, таблица, сетка', 'gap-list', '.kc-figures-list'],
  ['rhythm', 'заголовок / текст → список, таблица, сетка', 'gap-list', '.kc-next-list', 'margin'],
  ['rhythm', 'заголовок / текст → список, таблица, сетка', 'gap-list', '.kc-table'],
  // gap-title side by side (horizontal) is not «title → text»: inner
  ['inner', 'рядом в строке: подпись ↔ «+», заголовок окна ↔ крестик, название ↔ значение, референс ↔ референс', 'gap-title', '.kc-action'],
  ['inner', 'рядом в строке: подпись ↔ «+», заголовок окна ↔ крестик, название ↔ значение, референс ↔ референс', 'gap-title', '.kc-drawer-head'],
  ['inner', 'рядом в строке: подпись ↔ «+», заголовок окна ↔ крестик, название ↔ значение, референс ↔ референс', 'gap-title', '.kc-anatomy-row'],
  ['inner', 'рядом в строке: подпись ↔ «+», заголовок окна ↔ крестик, название ↔ значение, референс ↔ референс', 'gap-title', '.kc-refs', 'gap'],   // row-gap and column-gap: references in a row

  // footer of every page (22-12, No 134)
  ['edge', 'футер: навбар 72 → фраза; последняя строка → край', 'gap-cover-tags', '.kc-footer-page'],
  ['edge', 'футер: последняя строка → край', 'gap-list', '.kc-footer-page', 'padding'],
  ['edge', 'футер: край окна слева и справа', 'inset-dock', '.kc-footer-page'],
  ['rhythm', 'заголовок → текст', 'gap-title', '*'],
  // inner: inside a block
  // Kamila 15-12, decision (1) on 3б: below 500 each cell of the pair of tall videos is a block with its own subheading,
  // so the 80 before it is the step before a titled block (outer), not a distance inside a block. Check 1 is not weakened.
  ['outer', 'перед ячейкой пары видео с подзаголовком (столбиком, ниже 500)', 'gap-section', '.kc-clips--inline'],
  ['inner', 'карточка ↔ карточка «Continuer»', 'gap-block', '.kc-next-list'],
  ['inner', 'колонка ↔ колонка таблицы пар столбиком (ниже 740)', 'gap-block', '.kc-columns'],
  ['inner', 'пункт ↔ пункт без линий; заметка ↔ заметка; заметки → строка «Prompt»', 'gap-list', '*'],
  ['inner', 'ряд ↔ ряд, кадр ↔ кадр, колонка ↔ колонка внутри блока (гаттер)', 'grid-gutter', '*'],
  ['inner', 'строка с линией: текст · линия · текст', 'gap-row', '*'],
  ['inner', 'тесная пара внутри элемента (тег ↔ тег, текст → линия, название → описание)', 'gap-tight', '*'],
  ['inner', 'трек: точка → название этапа', 'gap-track', '*'],
  ['inner', 'плашка от угла кадра', 'inset-plate', '*'],
  ['inner', 'поле серой плашки и окна', 'inset-panel', '*'],
  ['inner', 'поле шапки окна «Prompt» сверху и снизу', 'inset-drawer-y', '*'],
  ['inner', 'внутри мелкого элемента (плашка, тег, вкладка)', 'gap-inner', '*'],
  ['inner', 'внутри мелкого элемента (плашка, тег, вкладка)', 'gap-inner-x', '*'],
  ['inner', 'тег: край пилюли → слово по бокам (12, № 151)', 'inset-tag-x', '.kc-tag'],
];
const CHROME = /kc-nav|kc-dock|kc-sommaire|kc-pill|kc-lang|kc-hire|kc-skip/;   // navbar, dock, Sommaire

const browser = await chromium.launch({ channel: 'chrome' });
const places = new Map();   // key -> { selector, prop, role, media, cases:Set, active:{w:bool}, px:{w:n}, n:{w:n} }
try {
  for (const w of WIDTHS) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    for (const id of CASES) {
      await page.goto(`${HOST}/cases/${id}/`, { waitUntil: 'load' });
      const got = await page.evaluate((roles) => {
        // A place counts on this width only when the browser really gives an element of the rule that number on that side
        // (the rule is active and not overridden): the computed longhand equals the role. Shorthands are split by position.
        const SH = {
          margin: ['margin-top', 'margin-right', 'margin-bottom', 'margin-left'], padding: ['padding-top', 'padding-right', 'padding-bottom', 'padding-left'],
          inset: ['top', 'right', 'bottom', 'left'], 'margin-block': ['margin-top', 'margin-bottom'], 'margin-inline': ['margin-left', 'margin-right'],
          'padding-block': ['padding-top', 'padding-bottom'], 'padding-inline': ['padding-left', 'padding-right'],
          'inset-block': ['top', 'bottom'], 'inset-inline': ['left', 'right'], gap: ['row-gap', 'column-gap'],
          'margin-block-start': ['margin-top'], 'margin-block-end': ['margin-bottom'], 'margin-inline-start': ['margin-left'], 'margin-inline-end': ['margin-right'],
          'padding-block-start': ['padding-top'], 'padding-block-end': ['padding-bottom'], 'padding-inline-start': ['padding-left'], 'padding-inline-end': ['padding-right'],
          'inset-block-start': ['top'], 'inset-block-end': ['bottom'], 'inset-inline-start': ['left'], 'inset-inline-end': ['right'],
        };
        const split = (v) => { const out = []; let d = 0, cur = ''; for (const ch of v.trim()) { if (ch === '(') d++; if (ch === ')') d--; if (ch === ' ' && !d) { if (cur) out.push(cur); cur = ''; } else cur += ch; } if (cur) out.push(cur); return out; };
        const sides = (prop, v) => {
          const t = split(v), L = SH[prop];
          if (!L) return [[prop, v]];
          if (L.length === 1) return [[L[0], v]];
          if (L.length === 2) return [[L[0], t[0]], [L[1], t[1] ?? t[0]]];
          const [a, b = a, c = a, d = b] = t; return [[L[0], a], [L[1], b], [L[2], c], [L[3], d]];
        };
        const out = [];
        const val = (r) => { const p = document.createElement('div'); p.style.width = `var(--${r})`; document.body.append(p); const v = p.getBoundingClientRect().width; p.remove(); return v; };
        const px = Object.fromEntries(roles.map((r) => [r, val(r)]));
        const visit = (rules, media) => {
          for (const r of rules) {
            if (r instanceof CSSMediaRule) { visit(r.cssRules, [media, r.conditionText].filter(Boolean).join(' and ')); continue; }
            if (r instanceof CSSSupportsRule) { visit(r.cssRules, media); continue; }
            if (!(r instanceof CSSStyleRule)) continue;
            const decls = r.style.cssText.split(/;(?![^(]*\))/).map((x) => x.trim()).filter(Boolean);
            for (const dcl of decls) {
              const i = dcl.indexOf(':'), prop = dcl.slice(0, i).trim(), v = dcl.slice(i + 1).trim();
              for (const role of roles) {
                if (!v.includes(`var(--${role})`)) continue;
                let els = []; try { els = [...document.querySelectorAll(r.selectorText.replace(/::?(before|after|marker|placeholder|backdrop)/g, ''))]; } catch {}
                for (const [lh, tok] of sides(prop, v)) {
                  if (tok !== `var(--${role})`) continue;           // a calc() or another role on this side: not this distance
                  const on = els.filter((e) => Math.abs(parseFloat(getComputedStyle(e)[lh.replace(/-([a-z])/g, (m, c) => c.toUpperCase())]) - px[role]) < 0.5).length;
                  out.push({ selector: r.selectorText, prop: lh, role, media, active: on > 0, n: on, px: px[role] });
                }
              }
            }
          }
        };
        for (const s of document.styleSheets) visit(s.cssRules, '');
        return out;
      }, ROLES);
      for (const g of got) {
        // shorthand props expand to longhands: keep the shorthand family (margin-top → margin-top; padding-left → padding-inline)
        const key = `${g.selector}|${g.prop}|${g.role}|${g.media}`;
        const p = places.get(key) || { selector: g.selector, prop: g.prop, role: g.role, media: g.media, cases: new Set(), active: {}, px: {}, n: {} };
        p.cases.add(id);
        p.active[w] = (p.active[w] || false) || (g.active && g.n > 0);
        p.px[w] = g.px;
        p.n[w] = Math.max(p.n[w] || 0, g.active ? g.n : 0);
        places.set(key, p);
      }
    }
    await ctx.close();
  }
} finally { await browser.close(); }

// ---- sort ----
const unsorted = [];
for (const p of places.values()) {
  if (CHROME.test(p.selector)) { p.group = 'interface'; p.relation = 'навбар, док, Sommaire'; continue; }
  const hit = PLACES.find(([, , role, sel, prop]) => role === p.role && (sel === '*' || sel === p.selector) && (!prop || p.prop.startsWith(prop) || p.prop.endsWith(prop)));
  if (!hit) { unsorted.push(p); continue; }
  [p.group, p.relation] = hit;
}
// one row per (group, relation, role, prop family): the longhands of one declaration count once
const fam = (prop) => prop.replace(/-(top|bottom|left|right|block-start|block-end|inline-start|inline-end)$/, '').replace(/^(row|column)-gap$/, 'gap');
const rows = new Map();
for (const p of places.values()) {
  if (!p.group) continue;
  const k = `${p.group}|${p.relation}|${p.role}|${p.selector}|${fam(p.prop)}`;
  const r = rows.get(k) || { group: p.group, relation: p.relation, role: p.role, selector: p.selector, prop: fam(p.prop), px: {}, active: {}, cases: new Set() };
  for (const w of WIDTHS) { if (p.active[w]) { r.active[w] = true; r.px[w] = p.px[w]; } }
  p.cases.forEach((c) => r.cases.add(c));
  rows.set(k, r);
}
const list = [...rows.values()].filter((r) => WIDTHS.some((w) => r.active[w]));

// ---- checks ----
const checks = [];
for (const w of WIDTHS) {
  const on = list.filter((r) => r.active[w]);
  const outer = on.filter((r) => r.group === 'outer');
  const inner = on.filter((r) => r.group === 'inner');
  const minO = Math.min(...outer.map((r) => r.px[w])), maxI = Math.max(...inner.map((r) => r.px[w]));
  const bad = inner.filter((r) => r.px[w] > minO);
  checks.push({ width: w, check: 'outer ≥ inner', ok: !bad.length, minOuter: minO, minOuterAt: outer.filter((r) => r.px[w] === minO).map((r) => `${r.role} ${r.selector}`),
    maxInner: maxI, maxInnerAt: inner.filter((r) => r.px[w] === maxI).map((r) => `${r.role} ${r.selector} ${r.prop}`), bad: bad.map((r) => `${r.role} ${r.px[w]} (${r.relation}; ${r.selector} ${r.prop})`) });
  const rel = {};
  for (const r of on.filter((r) => r.group === 'rhythm')) (rel[r.relation] ||= new Map()).set(r.px[w], [...(rel[r.relation].get(r.px[w]) || []), `${r.role} ${r.selector}`]);
  for (const [relation, m] of Object.entries(rel)) checks.push({ width: w, check: 'rhythm: one relation, one number', relation, ok: m.size === 1, numbers: Object.fromEntries(m) });
}

// ---- output ----
const G = { inner: 'внутренние', outer: 'внешние', edge: 'край страницы (вне проверки 1)', rhythm: 'ритм', interface: 'интерфейс (навбар, док; вне проверок)' };
const md = [];
for (const g of ['outer', 'edge', 'inner', 'rhythm', 'interface']) {
  md.push(`\n### ${G[g]}\n`, `| отношение | роль | ${WIDTHS.map((w) => (w === 1080 ? '1080+' : w)).join(' | ')} | где (правило CSS) | кейсы |`, `|---|---|${WIDTHS.map(() => '---:').join('|')}|---|---|`);
  const byRel = new Map();
  for (const r of list.filter((r) => r.group === g)) {
    const k = `${r.relation}|${r.role}|${WIDTHS.map((w) => (r.active[w] ? r.px[w] : '–')).join('/')}`;
    const x = byRel.get(k) || { ...r, where: [], cases: new Set() };
    x.where.push(`\`${r.selector}\` ${r.prop}`); r.cases.forEach((c) => x.cases.add(c)); byRel.set(k, x);
  }
  for (const x of [...byRel.values()].sort((a, b) => a.relation.localeCompare(b.relation, 'ru')))
    md.push(`| ${x.relation} | \`${x.role}\` | ${WIDTHS.map((w) => (x.active[w] ? x.px[w] : '–')).join(' | ')} | ${x.where.slice(0, 4).join('; ')}${x.where.length > 4 ? `; ещё ${x.where.length - 4}` : ''} | ${[...x.cases].join(', ')} |`);
}
md.push('\n### Проверки\n', '| ширина | проверка | итог | подробно |', '|---:|---|---|---|');
for (const c of checks) {
  if (c.check === 'outer ≥ inner') md.push(`| ${c.width} | внешнее ≥ внутреннего | ${c.ok ? 'да' : '**нет**'} | наименьшее внешнее ${c.minOuter} (${c.minOuterAt[0]}), наибольшее внутреннее ${c.maxInner} (${c.maxInnerAt.slice(0, 2).join('; ')})${c.ok ? '' : '; больше внешнего: ' + c.bad.join('; ')} |`);
  else md.push(`| ${c.width} | ритм: «${c.relation}» | ${c.ok ? 'одно число' : '**разные числа**'} | ${Object.entries(c.numbers).map(([px, w]) => `${px}: ${[...new Set(w)].slice(0, 3).join(', ')}`).join(' · ')} |`);
}
const text = md.join('\n') + '\n';
if (opt('--md')) fs.writeFileSync(opt('--md'), text); else process.stdout.write(text);
if (opt('--json')) fs.writeFileSync(opt('--json'), JSON.stringify({ places: list.map((r) => ({ ...r, cases: [...r.cases] })), checks }, null, 1));
const failed = checks.filter((c) => !c.ok);
console.error(`places ${list.length}, unsorted ${unsorted.length}${unsorted.length ? ': ' + unsorted.map((p) => `${p.role} ${p.selector}`).join('; ') : ''}; checks ${checks.length}, not passed ${failed.length}`);
process.exit(unsorted.length ? 1 : 0);
