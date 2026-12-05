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
    pairs.push({ kind: 'anatomy', beside, wide: r(anat).width >= 960, frameBottom: r(frame).bottom, colBottom: colBottom(col), buttonBottom: button && shown(button) ? r(button).bottom : null,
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
    chapter: ul.closest('[data-kc-chapter]').dataset.kcChapter, hero: !!ul.closest('.kc-case-chapter--hero'), left: r(ul).left, width: r(ul).width,
    rows: [...ul.children].map(li => { const t = li.querySelector('.kc-case-principle-title'), x = li.querySelector('.kc-case-text'); return { closing: li.classList.contains('kc-case-principle--closing'), tl: r(t).left, xl: r(x).left, xr: r(x).right, ts: parseFloat(cs(t).fontSize), xs: parseFloat(cs(x).fontSize), xTop: r(x).top, tTop: r(t).top, tBottom: r(t).bottom, top: r(li).top + scrollY, bottom: r(li).bottom + scrollY }; }),
  }));

  // --- The plate and the quotation
  const callout = document.querySelector('.kc-case-callout'), prompt = document.querySelector('.kc-ai-prompt');
  const color = (prop, kind = 'color') => { const d = document.createElement('div'); d.style[kind] = `var(${prop})`; document.body.append(d); const v = cs(d)[kind]; d.remove(); return v; };
  out.callout = { bg: cs(callout).backgroundColor, wantBg: color('--surface-muted', 'backgroundColor'), radius: cs(callout).borderTopLeftRadius, wantRadius: cs(prompt).borderTopLeftRadius };
  const q = document.querySelector('.kc-case-quote'), src = q.querySelector('.kc-case-quote-source'), qt = q.querySelector('.kc-case-quote-text > p');
  out.quote = { size: parseFloat(cs(src).fontSize), tt: cs(src).textTransform, color: cs(src).color, ink: color('--text-default'), bg: cs(src).backgroundColor, border: [cs(src).borderTopWidth, cs(src).borderRightWidth, cs(src).borderBottomWidth, cs(src).borderLeftWidth].join(), shadow: cs(src).boxShadow, pad: cs(src).padding,
    gap: r(qt).top - r(src).bottom, above: r(src).bottom <= r(qt).top, text: qt.textContent.replace(/ /g, ' '), lang: qt.closest('[lang]').getAttribute('lang'), qsize: parseFloat(cs(qt).fontSize) };

  // --- Task 12: the quotation is a lead, the plate lies on the photo, the logos stand in one row, the caption of the four photos is as wide as their row
  const lead0 = document.querySelector('.kc-case-block--lead .kc-case-lead');
  out.lead = { size: parseFloat(cs(lead0).fontSize), weight: cs(lead0).fontWeight, style: cs(lead0).fontStyle, width: r(lead0).width, left: r(lead0).left, wrap: cs(lead0).textWrap, words: lead0.querySelectorAll('.kc-case-lead-word').length };
  out.qlead = { size: parseFloat(cs(qt).fontSize), weight: cs(qt).fontWeight, style: cs(qt).fontStyle, width: r(qt).width, left: r(qt).left, wrap: cs(qt).textWrap, words: qt.querySelectorAll('.kc-case-lead-word').length, isLead: qt.classList.contains('kc-case-lead') && qt.hasAttribute('data-kc-lead') };
  const plate = document.querySelector('[data-kc-anat] .kc-case-frame-plate'), tag = document.querySelector('.kc-case-next-tag'), aframe = document.querySelector('[data-kc-anat] .kc-case-frame');
  const look = el => { const c = cs(el); return [c.backgroundColor, c.borderTopLeftRadius, c.fontSize, c.textTransform, c.color, c.letterSpacing, c.paddingTop, c.paddingLeft, c.fontFamily].join('|'); };
  out.plate = { text: plate.textContent.replace(/\u00a0/g, ' '), dx: r(plate).left - r(aframe).left, dy: r(plate).top - r(aframe).top, same: look(plate) === look(tag), shared: plate.classList.contains('kc-case-plate') && tag.classList.contains('kc-case-plate'), caption: !!document.querySelector('[data-kc-anat] figcaption'), inside: r(plate).right <= r(aframe).right && r(plate).bottom <= r(aframe).bottom };
  const logos = document.querySelector('.kc-case-logos');
  out.logos = { n: logos.children.length, tops: [...new Set([...logos.children].map(f => Math.round(r(f).top)))].length, caps: [...logos.querySelectorAll('figcaption')].map(c => c.textContent), width: r(logos).width, blocks: document.querySelectorAll('.kc-case-logos').length };
  const seq = document.querySelector('.kc-case-rowgrid'), seqCap = seq.parentElement.querySelector('.kc-case-caption');
  out.seq = { rowW: r(seq).width, capW: r(seqCap).width, capLeft: r(seqCap).left, rowLeft: r(seq).left, n: seq.querySelectorAll('figure').length };
  const light = [...document.querySelectorAll('.kc-case-full figcaption')].find(c => /Portail|portal/i.test(c.textContent));
  out.lightCap = light && { w: r(light).width, fig: r(light.closest('figure')).width };

  // --- Keep exploring
  out.next = [...document.querySelectorAll('.kc-case-next-card')].filter(c => c.offsetParent !== null).map(c => {
    const media = c.querySelector('.kc-case-next-media'), tags = [...c.querySelectorAll('.kc-case-next-tag')], name = c.querySelector('.kc-case-next-name'), desc = c.querySelector('.kc-case-next-desc');
    return { n: tags.length, dx: r(tags[0]).left - r(media).left, dy: r(tags[0]).top - r(media).top, size: parseFloat(cs(tags[0]).fontSize), bg: cs(tags[0]).backgroundColor, radius: cs(tags[0]).borderTopLeftRadius, tt: cs(tags[0]).textTransform, inside: tags.every(t => r(t).right <= r(media).right && r(t).bottom <= r(media).bottom),
      descSize: parseFloat(cs(desc).fontSize), descBelow: r(desc).top >= r(name).bottom - 1 && r(name).top >= r(media).bottom - 1, oldLine: [...c.querySelectorAll('.kc-case-next-tags')].some(t => !media.contains(t)) };
  });

  // --- Typography
  const SHORT = new Set(['le', 'la', 'les', 'un', 'une', 'des', 'de', 'du', 'à', 'au', 'aux', 'en', 'et', 'ou', 'ni', 'y', 'a', 'an', 'the', 'of', 'to', 'in', 'on', 'at', 'and', 'or', 'is', 'as', 'by', 'ta', 'ton', 'sa', 'son', 'ses', 'ce', 'que', 'qui', 'sur', 'par', 'pour', 'dans', 'avec', 'for', 'with', 'but']);
  const UNITS = new Set(['mm', 'cm', 'km', 'kg', 'k', '°']); // a unit tied to its number is not a short word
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
        // A word that closes a sentence ('...owns it.') is not a preposition left hanging.
        if (!/[.!?…:;]$/.test(t.word) && !UNITS.has(w) && (SHORT.has(w) || (w.length <= 2 && /^\p{L}+$/u.test(w)))) hanging.push(`${t.word} | ${next.word} in "${el.textContent.trim().slice(0, 50)}"`);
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
    for (let i = 1; i < kids.length; i++) if (r(kids[i]).top < r(kids[i - 1]).bottom - 0.5 && r(kids[i]).left < r(kids[i - 1]).right - 1 && r(kids[i]).right > r(kids[i - 1]).left + 1) out.overlaps.push(`${ch.dataset.kcChapter}: ${kids[i - 1].dataset.kcBlock || kids[i - 1].tagName} / ${kids[i].dataset.kcBlock || kids[i].tagName}`);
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
    const off0 = ph => (ph ? 8 : 16);
    check(errors.length === 0, `${at}: console errors ${JSON.stringify(errors.slice(0, 3))}`);
    check(m.scrollW <= m.W, `${at}: horizontal scroll (${m.scrollW} > ${m.W})`);
    check(!m.vine, `${at}: "THE VINE" is still in the text or an alt`);
    // The rule
    check(m.pairs.some(x => x.kind === 'anatomy') && m.pairs.some(x => x.kind === 'episode'), `${at}: no anatomy or episode pair found ${JSON.stringify(m.pairs.map(x => x.kind))}`);
    for (const pair of m.pairs) {
      if (pair.beside) {
        check(pair.colBottom <= pair.frameBottom + 1, `${at}: ${pair.kind}: the column runs to ${pair.colBottom.toFixed(1)}, below the photo bottom ${pair.frameBottom.toFixed(1)}`);
        // Below a 60rem block the column stands on the photo's bottom line; from 60rem it keeps its own height (task 13, item 18): no hole under the table.
        if (pair.kind === 'anatomy') check(pair.buttonBottom !== null && (pair.wide ? pair.buttonBottom <= pair.frameBottom + 1 : near(pair.buttonBottom, pair.frameBottom, 1.5)), `${at}: anatomy: the window row ends at ${pair.buttonBottom}, the photo at ${pair.frameBottom}`);
      } else if (pair.kind === 'anatomy') {
        check(pair.inPanel === 0 && pair.inTable === 6, `${at}: anatomy stacked: ${pair.inTable} rows in the table, ${pair.inPanel} moved (6, 0)`);
      }
    }
    // Rows
    check(m.lists.length === 4 && m.lists.map(l => l.rows.length).join() === '5,3,4,6', `${at}: lists ${m.lists.map(l => `${l.chapter}:${l.rows.length}`)}`);
    for (const l of m.lists) {
      for (const row of l.rows) {
        // The cover's list under 40rem (item 2): the label in capitals, 12px, above the value; the closing item (item 19): a subheading (32 / 24 / 20, hierarchy of 2026-12-05) and the running text on a desktop; the other titles are item titles (20 / 20 / 16).
        const subTitle = m.profile === 'mobile' ? 20 : m.profile === 'tablet' ? 24 : 32;
        const itemTitle = m.profile === 'mobile' ? 16 : m.profile === 'tablet' ? 20 : 20; // open item 20 / 20 / 16 (task 3, 2026-12-05)
        const wantTs = row.closing ? subTitle : (l.hero && l.width < 640 ? 12 : itemTitle);
        const wantXs = row.closing && m.profile === 'desktop' ? 20 : 16; // the closing text of the split layout is lead text: one token, 20 at every width (task 3)
        check(row.ts === wantTs && row.xs === wantXs, `${at}: ${l.chapter} sizes ${row.ts}/${row.xs} (${wantTs}/${wantXs})`);
        check(near(row.tl, l.left, 1.5), `${at}: ${l.chapter} name at ${row.tl}, block ${l.left}`);
        if (row.closing) check(near(row.xl, row.tl, 1.5) && row.xTop >= row.tBottom - 1, `${at}: the closing item is not title over text over the whole width`);
        else if (l.width >= 640) check(near(row.xl, l.left + (l.width + 24) / 2, 2) && near(row.xTop, row.tTop, 6), `${at}: ${l.chapter} text at ${row.xl}, expected the right half from ${(l.left + (l.width + 24) / 2).toFixed(1)}`);
        else check(near(row.xl, row.tl, 1.5) && row.xTop >= row.tBottom - 1, `${at}: ${l.chapter} narrow rows are not one under the other`);
        check(row.xr <= l.left + l.width + 1, `${at}: ${l.chapter} text runs past the block`);
      }
      check(l.rows.every((row, i) => i === 0 || row.top >= l.rows[i - 1].bottom - 1), `${at}: ${l.chapter} rows overlap or are out of order`);
    }
    check(m.callout.bg === m.callout.wantBg && m.callout.radius === m.callout.wantRadius, `${at}: the plate ${JSON.stringify(m.callout)}`);
    const q = m.quote;
    check(q.size === 12 && q.tt === 'uppercase' && q.color === q.ink && q.bg === 'rgba(0, 0, 0, 0)' && q.border === '0px,0px,0px,0px' && q.shadow === 'none' && q.pad === '0px' && near(q.gap, 16, 1.5) && q.above, `${at}: the source of the quotation ${JSON.stringify(q)}`);
    check(q.lang === 'en' && q.text === 'Make the physical compression subtle but unmistakable. The soft leather yields only at the two rock-contact zones.', `${at}: the quotation ${JSON.stringify([q.lang, q.text])}`);
    // Task 12: the quotation is the opening statement over again: same size, weight, width and words; no italic; pretty, not balanced.
    check(m.qlead.isLead && m.qlead.size === m.lead.size && m.qlead.weight === m.lead.weight && m.qlead.style === 'normal' && near(m.qlead.width, m.lead.width, 1.5) && near(m.qlead.left, m.lead.left, 1.5), `${at}: the quotation is not the lead ${JSON.stringify([m.qlead, m.lead])}`);
    check(m.qlead.words > 10 && m.lead.words > 10 && (!m.wrap.pretty || (m.qlead.wrap === 'pretty' && m.lead.wrap === 'pretty')), `${at}: lead wrap ${m.lead.wrap} / ${m.qlead.wrap}`);
    // The opening statement fills the whole right part (8 columns) of a desktop: its box is as wide as the chapters.
    check(m.profile !== 'desktop' || near(m.lead.width, m.lists[0].width, 1.5), `${at}: the lead is ${m.lead.width.toFixed(1)}px wide, the 8 columns ${m.lists[0].width.toFixed(1)}`);
    // The plate on the photo (the same class as the tags of the cards), no caption under it
    check(m.plate.shared && m.plate.same && m.plate.inside && !m.plate.caption && near(m.plate.dx, off0(phone), 1) && near(m.plate.dy, off0(phone), 1) && /^C · L.ombre découpée$|^C · Shadow cut$/.test(m.plate.text), `${at}: the plate on the photo ${JSON.stringify(m.plate)}`);
    // The logos: three in one row with captions (a row from a 40rem block, one under another below it)
    check(m.logos.blocks === 1 && m.logos.n === 3 && m.logos.caps.length === 3 && (m.logos.width >= 640 ? m.logos.tops === 1 : m.logos.tops === 3), `${at}: logos ${JSON.stringify(m.logos)}`);
    check(m.seq.n === 4 && near(m.seq.capW, m.seq.rowW, 2) && near(m.seq.capLeft, m.seq.rowLeft, 1.5) && m.lightCap && near(m.lightCap.w, m.lightCap.fig, 2), `${at}: the caption under the four photos ${JSON.stringify([m.seq, m.lightCap])}`);
    // Keep exploring
    const off = phone ? 8 : 16, run = 16; // task 13: the description of a card is Body 16 on every width
    check(m.next.length === (m.W >= 1100 && m.profile !== 'mobile' ? 3 : 2) && m.next.every(c => c.n >= 2 && near(c.dx, off, 1) && near(c.dy, off, 1) && c.size === 12 && c.bg === 'rgb(255, 255, 255)' && c.radius === '4px' && c.tt === 'uppercase' && c.inside && c.descSize === run && c.descBelow && !c.oldLine), `${at}: keep exploring ${JSON.stringify(m.next)} (offset ${off}, description ${run}px)`);
    // Typography
    check(m.hanging.length === 0, `${at}: short words at the end of a line: ${m.hanging.slice(0, 4).join(' || ')}`);
    check(m.widows.length === 0, `${at}: a lone word on the last line: ${m.widows.slice(0, 3).join(' || ')}`);
    check(m.punctuation.length === 0, `${at}: French punctuation with an ordinary space: ${m.punctuation.slice(0, 3).join(' || ')}`);
    check(m.hyphens.length === 0, `${at}: hyphens: auto on ${m.hyphens.slice(0, 3)}`);
    if (m.wrap.balance) check(m.wrap.title === 'balance', `${at}: title wrap ${m.wrap.title}`);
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
