// Task 11 QA on /cases/jane/ and /en/cases/jane/ (docs/case-format.md "Task 11 blocks" and "The column never runs lower than its photo").
// Usage: start `npm run test:serve`, then `node tests/case/jane-task11-check.cjs [report.json]`.
// Env: BASE_URL (default http://127.0.0.1:8000), BROWSER=chromium|webkit (default chromium), CHROME_PATH (chromium only; default macOS Chrome),
//      SIZES="390x844,1440x812" to run fewer sizes.
//
// Sizes: 390 x 844, 834 x 1194, 1032 x 1376, 1194 x 834, 1280 x 720, 1440 x 812, 1920 x 940, 3200 x 1600, FR and EN. On each:
//   no console error or page error, no horizontal scroll, no text "THE VINE" in the text or the alt texts;
//   THE RULE: a column that stands beside a photo never runs lower than the bottom of the photo (the anatomy of a prompt and every AI episode
//     shown beside its photo); the row that opens the window of the prompt stands on the bottom line of the photo; stacked, every row stays;
//   the rows "name | text" and the passport: name 24px, text 16px, the text in the right half from column 5 of 8 (the right 6 of 12 in the
//     block), the name at the left line, read strictly from top to bottom without overlap; on a phone one under the other;
//   the plate of the challenge (surface, radius of the prompt box), the quotation with its source above it (Label 12, capitals, Ink, no
//     plate, no border, 16px gap), the English excerpt word for word;
//   keep exploring: three tag plates on the photo (offset 16, phone 8), the description under the name at the running size;
//   typography: no short article, preposition or conjunction at the end of a line, French punctuation (no ordinary space before : ; ? !,
//     none inside « »), no hyphens: auto, no lone last word in headings and leads, balanced / pretty wrapping where the browser has it;
//   no block of a chapter overlaps the one before it.
const pw = require('playwright');
const fs = require('fs');
const BASE = process.env.BASE_URL || 'http://127.0.0.1:8000';
const BROWSER = process.env.BROWSER || 'chromium';
const SIZES = (process.env.SIZES || '390x844,834x1194,1032x1376,1194x834,1280x720,1440x812,1920x940,3200x1600').split(',').map(s => s.split('x').map(Number));
const failures = [];
const check = (ok, message) => { if (!ok) failures.push(message); };
const near = (a, b, t = 1.5) => Math.abs(a - b) <= t;
const url = lang => `${BASE}${lang === 'fr' ? '' : '/en'}/cases/jane/`;

async function launch() {
  if (BROWSER === 'webkit') return pw.webkit.launch();
  return pw.chromium.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
}

// Runs in the page: every measure of one load.
const measure = () => {
  const r = el => el.getBoundingClientRect();
  const cs = el => getComputedStyle(el);
  const root = document.documentElement;
  const shown = el => !!el && r(el).width > 0 && r(el).height > 0 && cs(el).visibility !== 'hidden';
  const out = { profile: root.dataset.kcProfile, W: root.clientWidth, scrollW: root.scrollWidth };

  // --- THE VINE
  const text = document.body.innerText + [...document.querySelectorAll('img')].map(i => i.alt).join(' ') + document.title;
  out.vine = /the\s*vine/i.test(text);

  // --- The rule: a column beside a photo never runs lower than the photo.
  const pairs = [];
  const colBottom = col => Math.max(...[...col.children].filter(e => cs(e).position !== 'absolute' && shown(e)).map(e => r(e).bottom));
  for (const anat of document.querySelectorAll('[data-kc-anat]')) {
    const frame = anat.querySelector('.kc-case-frame'), col = anat.querySelector('[data-kc-anat-col]'), button = col.querySelector('.kc-drawer-row');
    const beside = r(col).left >= r(frame).right - 1;
    pairs.push({ kind: 'anatomy', beside, frameBottom: r(frame).bottom, colBottom: colBottom(col), buttonBottom: button && shown(button) ? r(button).bottom : null,
      inTable: col.querySelectorAll('[data-kc-anat-rows] [data-kc-anat-row]').length, inPanel: anat.querySelectorAll('[data-kc-anat-extra] [data-kc-anat-row]').length });
  }
  for (const ep of document.querySelectorAll('.kc-ai')) {
    const media = ep.querySelector('.kc-compare-stage, .kc-compare'), copy = ep.querySelector('.kc-ai-copy');
    if (!shown(media) || !shown(copy)) continue;
    const beside = r(copy).left >= r(media).right - 1;
    pairs.push({ kind: 'episode', beside, frameBottom: r(media).bottom, colBottom: colBottom(copy) });
  }
  for (const split of document.querySelectorAll('.kc-case-split')) {
    const media = split.querySelector('.kc-case-frame'), copy = split.querySelector('.kc-case-copy');
    if (!shown(media) || !shown(copy)) continue;
    pairs.push({ kind: 'text-image', beside: r(copy).left >= r(media).right - 1 || r(media).left >= r(copy).right - 1, frameBottom: r(media).bottom, colBottom: colBottom(copy) });
  }
  out.pairs = pairs;

  // --- Rows "name | text" and the passport
  out.lists = [...document.querySelectorAll('.kc-case-principles')].map(ul => ({
    chapter: ul.closest('[data-kc-chapter]').dataset.kcChapter, left: r(ul).left, width: r(ul).width,
    rows: [...ul.children].map(li => { const t = li.querySelector('.kc-case-principle-title'), x = li.querySelector('.kc-case-text'); return { tl: r(t).left, xl: r(x).left, xr: r(x).right, ts: parseFloat(cs(t).fontSize), xs: parseFloat(cs(x).fontSize), xTop: r(x).top, tTop: r(t).top, tBottom: r(t).bottom, top: r(li).top + scrollY, bottom: r(li).bottom + scrollY }; }),
  }));

  // --- The plate and the quotation
  const callout = document.querySelector('.kc-case-callout'), prompt = document.querySelector('.kc-ai-prompt');
  const color = (prop, kind = 'color') => { const d = document.createElement('div'); d.style[kind] = `var(${prop})`; document.body.append(d); const v = cs(d)[kind]; d.remove(); return v; };
  out.callout = { bg: cs(callout).backgroundColor, wantBg: color('--surface-muted', 'backgroundColor'), radius: cs(callout).borderTopLeftRadius, wantRadius: cs(prompt).borderTopLeftRadius };
  const q = document.querySelector('.kc-case-quote'), src = q.querySelector('.kc-case-quote-source'), qt = q.querySelector('.kc-case-quote-text > p');
  out.quote = { size: parseFloat(cs(src).fontSize), tt: cs(src).textTransform, color: cs(src).color, ink: color('--text-default'), bg: cs(src).backgroundColor, border: [cs(src).borderTopWidth, cs(src).borderRightWidth, cs(src).borderBottomWidth, cs(src).borderLeftWidth].join(), shadow: cs(src).boxShadow, pad: cs(src).padding,
    gap: r(qt).top - r(src).bottom, above: r(src).bottom <= r(qt).top, text: qt.textContent.replace(/ /g, ' '), lang: qt.closest('[lang]').getAttribute('lang'), qsize: parseFloat(cs(qt).fontSize) };

  // --- Keep exploring
  out.next = [...document.querySelectorAll('.kc-case-next-card')].map(c => {
    const media = c.querySelector('.kc-case-next-media'), tags = [...c.querySelectorAll('.kc-case-next-tag')], name = c.querySelector('.kc-case-next-name'), desc = c.querySelector('.kc-case-next-desc');
    return { n: tags.length, dx: r(tags[0]).left - r(media).left, dy: r(tags[0]).top - r(media).top, size: parseFloat(cs(tags[0]).fontSize), bg: cs(tags[0]).backgroundColor, radius: cs(tags[0]).borderTopLeftRadius, tt: cs(tags[0]).textTransform, inside: tags.every(t => r(t).right <= r(media).right && r(t).bottom <= r(media).bottom),
      descSize: parseFloat(cs(desc).fontSize), descBelow: r(desc).top >= r(name).bottom - 1 && r(name).top >= r(media).bottom - 1, oldLine: [...c.querySelectorAll('.kc-case-next-tags')].some(t => !media.contains(t)) };
  });

  // --- Typography
  const SHORT = new Set(['le', 'la', 'les', 'un', 'une', 'des', 'de', 'du', 'à', 'au', 'aux', 'en', 'et', 'ou', 'ni', 'y', 'a', 'an', 'the', 'of', 'to', 'in', 'on', 'at', 'and', 'or', 'is', 'as', 'by', 'ta', 'ton', 'sa', 'son', 'ses', 'ce', 'que', 'qui', 'sur', 'par', 'pour', 'dans', 'avec', 'for', 'with', 'but']);
  const hanging = [], widows = [], punctuation = [], hyphens = [];
  const textEls = [...document.querySelectorAll('.kc-case p, .kc-case h1, .kc-case h2, .kc-case h3, .kc-case h4, .kc-case dt, .kc-case dd, .kc-case figcaption, .kc-case li, .kc-case-lead')]
    .filter(el => shown(el) && !el.closest('dialog') && !el.closest('[lang="en"]:not(html)') && !el.closest('.kc-case-side-nav') && !el.closest('.kc-case-footer, footer'));
  for (const el of textEls) {
    if (el.children.length && !el.matches('.kc-case-lead, .kc-case-callout, .kc-case-principle-title, h1, h2, h3, h4')) { /* nested markup: only own text nodes */ }
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const tokens = [];
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (n.parentElement.closest('[lang="en"]:not(html)')) continue;
      const re = /[^ \n\t]+/g; let m;
      while ((m = re.exec(n.data))) {
        const range = document.createRange(); range.setStart(n, m.index); range.setEnd(n, m.index + m[0].length);
        const rects = range.getClientRects(); if (!rects.length) continue;
        tokens.push({ word: m[0], top: Math.round(rects[0].top), bottom: rects[rects.length - 1].bottom, lastTop: Math.round(rects[rects.length - 1].top) });
      }
    }
    for (let i = 0; i < tokens.length - 1; i++) {
      const t = tokens[i], next = tokens[i + 1];
      if (next.top > t.lastTop + 4) {
        const w = t.word.toLowerCase().replace(/^[«“(‘’'"]+|[.,;:!?»”)‘’'"]+$/g, '');
        if (SHORT.has(w) || (w.length <= 2 && /^\p{L}+$/u.test(w))) hanging.push(`${t.word} | ${next.word} in "${el.textContent.trim().slice(0, 50)}"`);
      }
    }
    if (el.matches('.kc-case-lead, h1, h2, h3, h4, .kc-case-quote-text p') && tokens.length > 3) {
      const lastTop = tokens.at(-1).lastTop; const last = tokens.filter(t => Math.abs(t.top - lastTop) <= 4);
      const firstTop = tokens[0].top;
      const wordsOnLast = last.reduce((n, t) => n + t.word.split(/[\s ]+/).filter(Boolean).length, 0);
      if (lastTop > firstTop + 4 && wordsOnLast < 2) widows.push(`"${el.textContent.trim().slice(0, 60)}" ends on "${last.map(t => t.word).join(' ')}"`);
    }
    if (cs(el).hyphens === 'auto') hyphens.push(el.className || el.tagName);
  }
  // French punctuation: no ordinary space before : ; ? ! and none inside « » (text nodes outside the English prompts).
  if (root.lang === 'fr') {
    const walker = document.createTreeWalker(document.querySelector('main'), NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (n.parentElement.closest('[lang="en"]:not(html), script, style, pre, dialog')) continue;
      if (/ [:;?!]|« | »/.test(n.data)) punctuation.push(n.data.trim().slice(0, 60));
    }
  }
  out.hanging = hanging; out.widows = widows; out.punctuation = punctuation; out.hyphens = hyphens;
  out.wrap = { balance: CSS.supports('text-wrap', 'balance'), pretty: CSS.supports('text-wrap', 'pretty'),
    lead: cs(document.querySelector('.kc-case-lead')).textWrap, title: cs(document.querySelector('.kc-case-chapter-title:not(.kc-case-visually-hidden)')).textWrap, text: cs(document.querySelector('.kc-case-intro')).textWrap };

  // --- No block overlaps the one before it
  out.overlaps = [];
  for (const ch of document.querySelectorAll('.kc-case-chapter')) {
    const kids = [...ch.children].filter(e => cs(e).position !== 'absolute' && r(e).height > 0);
    for (let i = 1; i < kids.length; i++) if (r(kids[i]).top < r(kids[i - 1]).bottom - 0.5) out.overlaps.push(`${ch.dataset.kcChapter}: ${kids[i - 1].dataset.kcBlock || kids[i - 1].tagName} / ${kids[i].dataset.kcBlock || kids[i].tagName}`);
  }
  return out;
};

async function page(browser, lang, w, h, errors) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: w < 1100, reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  p.on('pageerror', e => errors.push(String(e)));
  await p.goto(url(lang), { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  // Bring every lazy image in, then settle.
  const total = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < total; y += 500) { await p.evaluate(v => window.scrollTo(0, v), y); await p.waitForTimeout(40); }
  await p.waitForFunction(() => [...document.images].every(i => i.complete), null, { timeout: 15000 }).catch(() => {});
  await p.evaluate(() => window.scrollTo(0, 0));
  await p.waitForTimeout(500);
  return { ctx, p };
}

(async () => {
  const browser = await launch();
  const report = [];
  for (const lang of ['fr', 'en']) for (const [w, h] of SIZES) {
    const at = `${BROWSER} ${lang} ${w}x${h}`;
    const errors = [];
    const { ctx, p } = await page(browser, lang, w, h, errors);
    const m = await p.evaluate(measure);
    report.push({ at, ...m });
    const phone = m.profile === 'mobile';
    check(errors.length === 0, `${at}: console errors ${JSON.stringify(errors.slice(0, 3))}`);
    check(m.scrollW <= m.W, `${at}: horizontal scroll (${m.scrollW} > ${m.W})`);
    check(!m.vine, `${at}: "THE VINE" is still in the text or an alt`);
    // The rule
    check(m.pairs.some(x => x.kind === 'anatomy') && m.pairs.some(x => x.kind === 'episode'), `${at}: no anatomy or episode pair found ${JSON.stringify(m.pairs.map(x => x.kind))}`);
    for (const pair of m.pairs) {
      if (pair.beside) {
        check(pair.colBottom <= pair.frameBottom + 1, `${at}: ${pair.kind}: the column runs to ${pair.colBottom.toFixed(1)}, below the photo bottom ${pair.frameBottom.toFixed(1)}`);
        if (pair.kind === 'anatomy') check(pair.buttonBottom !== null && near(pair.buttonBottom, pair.frameBottom, 1.5), `${at}: anatomy: the window row ends at ${pair.buttonBottom}, the photo at ${pair.frameBottom}`);
      } else if (pair.kind === 'anatomy') {
        check(pair.inPanel === 0 && pair.inTable === 6, `${at}: anatomy stacked: ${pair.inTable} rows in the table, ${pair.inPanel} moved (6, 0)`);
      }
    }
    // Rows
    check(m.lists.length === 4 && m.lists.map(l => l.rows.length).join() === '5,3,4,6', `${at}: lists ${m.lists.map(l => `${l.chapter}:${l.rows.length}`)}`);
    for (const l of m.lists) {
      for (const row of l.rows) {
        check(row.ts === 24 && row.xs === 16, `${at}: ${l.chapter} sizes ${row.ts}/${row.xs} (24/16)`);
        check(near(row.tl, l.left, 1.5), `${at}: ${l.chapter} name at ${row.tl}, block ${l.left}`);
        if (l.width >= 640) check(near(row.xl, l.left + (l.width + 24) / 2, 2) && near(row.xTop, row.tTop, 6), `${at}: ${l.chapter} text at ${row.xl}, expected the right half from ${(l.left + (l.width + 24) / 2).toFixed(1)}`);
        else check(near(row.xl, row.tl, 1.5) && row.xTop >= row.tBottom - 1, `${at}: ${l.chapter} narrow rows are not one under the other`);
        check(row.xr <= l.left + l.width + 1, `${at}: ${l.chapter} text runs past the block`);
      }
      check(l.rows.every((row, i) => i === 0 || row.top >= l.rows[i - 1].bottom - 1), `${at}: ${l.chapter} rows overlap or are out of order`);
    }
    check(m.callout.bg === m.callout.wantBg && m.callout.radius === m.callout.wantRadius, `${at}: the plate ${JSON.stringify(m.callout)}`);
    const q = m.quote;
    check(q.size === 12 && q.tt === 'uppercase' && q.color === q.ink && q.bg === 'rgba(0, 0, 0, 0)' && q.border === '0px,0px,0px,0px' && q.shadow === 'none' && q.pad === '0px' && near(q.gap, 16, 1.5) && q.above, `${at}: the source of the quotation ${JSON.stringify(q)}`);
    check(q.lang === 'en' && q.text === 'Make the physical compression subtle but unmistakable. The soft leather yields only at the two rock-contact zones.' && q.qsize === ({ desktop: 40, tablet: 32, mobile: 24 })[m.profile], `${at}: the quotation ${JSON.stringify([q.lang, q.qsize, m.profile])}`);
    // Keep exploring
    const off = phone ? 8 : 16, run = w >= 1600 ? 24 : 20;
    check(m.next.length === 2 && m.next.every(c => c.n === 3 && near(c.dx, off, 1) && near(c.dy, off, 1) && c.size === 12 && c.bg === 'rgb(255, 255, 255)' && c.radius === '4px' && c.tt === 'uppercase' && c.inside && c.descSize === run && c.descBelow && !c.oldLine), `${at}: keep exploring ${JSON.stringify(m.next)} (offset ${off}, description ${run}px)`);
    // Typography
    check(m.hanging.length === 0, `${at}: short words at the end of a line: ${m.hanging.slice(0, 4).join(' || ')}`);
    check(m.widows.length === 0, `${at}: a lone word on the last line: ${m.widows.slice(0, 3).join(' || ')}`);
    check(m.punctuation.length === 0, `${at}: French punctuation with an ordinary space: ${m.punctuation.slice(0, 3).join(' || ')}`);
    check(m.hyphens.length === 0, `${at}: hyphens: auto on ${m.hyphens.slice(0, 3)}`);
    if (m.wrap.balance) check(m.wrap.lead === 'balance' && m.wrap.title === 'balance', `${at}: lead / title wrap ${m.wrap.lead} / ${m.wrap.title}`);
    if (m.wrap.pretty) check(m.wrap.text === 'pretty', `${at}: text wrap ${m.wrap.text}`);
    check(m.overlaps.length === 0, `${at}: blocks overlap: ${m.overlaps.slice(0, 3).join('; ')}`);
    await ctx.close();
    console.log(`${at}: ${failures.filter(f => f.startsWith(at)).length} failure(s)`);
  }
  await browser.close();
  if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify(report, null, 1));
  if (failures.length) { console.log(`\n${failures.length} failure(s):\n- ${failures.join('\n- ')}`); process.exit(1); }
  console.log('\nOK: task 11 checks passed.');
})();
