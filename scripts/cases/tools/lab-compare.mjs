#!/usr/bin/env node
// Built page against the lab (a74be87), in a browser (Chrome through Playwright), with reduced motion.
//   node scripts/cases/tools/lab-compare.mjs [jane] [--widths 1440,1180t,390]
// For every text element the new base writes (titles of chapters, intros, texts, subheadings, callouts, quote, list items)
// and every element of the photo blocks (frames with their alt text, captions, logo frames, logos, swatches; step 4.3в):
//   1. text: the visible text equals the lab's (spaces of every kind counted as one space) — must be 0 differences;
//   2. typography: where the lab and the page put a non-breaking space differently (U+202F of the lab counts as U+00A0,
//      decision 11) — listed, not an error: the lab un-glues words by width at run time, the page does not (decision 13);
//   3. layout: font size, x, width, height, the line above a list item, and the distance to the element above when no block of the data stands between them
//      (blocks not in the base yet are skipped on the page) — within 1 px.
//   Hyphens: U+2011 and '-' count as one sign for 1; where they differ from the lab they are listed with the spaces (rule 17).
// Differences of layout that Kamila decided (docs/catalog-vs-lab.md) stand in scripts/cases/tools/lab-layout-deviations.json
// (number, case, kind of element, widths, property): such a difference is listed as recorded, not counted; an entry that
// no longer occurs is an error (stale), so the file cannot keep a difference that is gone.
// Needs the local server on :8000 (tests/runtime/server.mjs). Exit 0 when 1 and 3 are clean (recorded differences aside).
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { startLab } from './lab-server.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const { chromium } = createRequire(import.meta.url)(path.join(ROOT, 'node_modules', 'playwright'));
const args = process.argv.slice(2);
const wi = args.indexOf('--widths');
// A width with «t» is emulated with touch (pointer: coarse), like an iPad; 1180 and 1366 are checked with touch and with a mouse
// (Kamila 13-12, deviation 16: on 1080–1366 large text is 48 with touch, 56 with a mouse).
const WIDTHS = wi > -1 ? args[wi + 1].split(',') : ['1920', '1440', '1366t', '1180t', '1366', '1180', '744', '600', '390'];
const px = (tag) => Number(String(tag).replace(/t$/, ''));
const touchOf = (tag) => String(tag).endsWith('t');
const ids = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--widths');
const HOST = 'http://localhost:8000';
const LAB = (await startLab()).host;   // the lab with the old pages it patches (No 132)
const BLOCKS = new Set(fs.readdirSync(path.join(ROOT, 'base/blocks')));

// Expected elements from the data, in page order: per element, its kind and whether the element above is its neighbour in the data.
function expected(c, W) {
  const out = [];
  let lastWritten = true;     // was the previous block of the data written on the page?
  for (const ch of c.chapters) {
    const head = ch.blocks.findIndex((b) => b.type !== 'hero-reveal');
    const title = () => { out.push({ kind: 'chapter-title', adj: lastWritten && out.length > 0 }); lastWritten = true; };
    ch.blocks.forEach((b, i) => {
      if (i === head) title();
      if (!BLOCKS.has(b.type)) { lastWritten = false; return; }
      const first = { adj: lastWritten && out.length > 0 };
      const seq = (kinds) => kinds.forEach((kind, k) => out.push({ kind, ...(k ? { adj: true } : first) }));
      const cap = (x) => (x && x.caption ? ['caption'] : []);
      if (b.type === 'hero-reveal') {
        // tags stand in a row: no distance between them; the title is measured from the last tag (its row)
        b.tags.forEach((x, k) => out.push({ kind: 'cover-tag', adj: k ? false : first.adj }));
        ['cover-title', 'cover-desc', 'cover-media'].forEach((kind) => out.push({ kind, adj: true }));
        b.passport.forEach(() => out.push({ kind: 'passport-label', adj: true }, { kind: 'passport-value', adj: false }));   // label and value side by side from 500
      }
      else if (b.type === 'prompt-anatomy') {
        // text column, then the photo (from 1080 beside it: no distance) and its plate
        seq(['anatomy-title', 'anatomy-text']);
        b.rows.forEach(() => out.push({ kind: 'anatomy-name', adj: true }, { kind: 'anatomy-value', adj: false }));   // value beside its name from 500
        out.push({ kind: 'action', adj: true }, { kind: 'anatomy-photo', adj: false }, { kind: 'plate', adj: false });
      }
      else if (b.type === 'ai-episode') {
        // the group of episodes: once, at the first of them; the tabs stand in rows, then the visible episode (the first)
        if (i > 0 && ch.blocks[i - 1].type === 'ai-episode') return;
        const run = [];
        for (let k = i; k < ch.blocks.length && ch.blocks[k].type === 'ai-episode'; k++) run.push(ch.blocks[k]);
        run.forEach((x, k) => out.push({ kind: 'tab-num', adj: k ? false : first.adj }, { kind: 'tab-name', adj: false }));
        out.push({ kind: 'ep-label', adj: false }, { kind: 'ep-text', adj: true }, { kind: 'ep-label', adj: true }, { kind: 'ep-text', adj: true }, { kind: 'action', adj: false });
        out.push({ kind: 'before', adj: false }, { kind: 'tag', adj: false }, { kind: 'after', adj: false }, { kind: 'tag', adj: false });
      }
      else if (b.type === 'quote') out.push({ kind: 'quote-source', ...first }, { kind: 'quote-text', adj: true });
      else if (b.type === 'image-full') seq(['img', ...cap(b.image)]);
      else if (b.type === 'image-pair' && b.variant === 'slider') seq(['img', 'tag', 'img', 'tag', ...b.images.filter((im) => im.caption).map(() => 'caption')]);
      else if (b.type === 'image-pair') seq(b.images.flatMap((im) => ['img', ...cap(im)]));
      else if (b.type === 'image-row-3' || (b.type === 'sequence' && !b.images.some((im) => im.caption))) seq([...b.images.map(() => 'img'), ...cap(b)]);
      else if (b.type === 'logo-showcase') seq(b.images.flatMap((im) => ['logo-frame', 'logo', ...cap(im)]));
      else if (b.type === 'palette-swatches') seq(b.swatches.flatMap(() => ['swatch', 'swatch-role', 'caption']));
      else if (b.type === 'principles-list') b.items.forEach((it, k) => out.push({ kind: 'list-title', ...(k ? { adj: true } : first) }, { kind: 'list-text', adj: true }));
      // blocks of Greenly (step 4.5); every element after the first is checked against the one above it in the markup
      else if (b.type === 'sequence' && b.images.some((im) => im.caption)) seq(b.images.flatMap((im) => ['img', ...cap(im)]));
      else if (b.type === 'numbered-rows') seq(b.items.flatMap(() => ['row-title', 'row-text']));
      else if (b.type === 'title-table') seq(['table-title', ...b.rows.flatMap(() => ['table-name', 'table-value'])]);
      else if (b.type === 'two-columns') seq(b.groups.flatMap((g) => ['columns-label', ...g.items.flatMap(() => ['columns-title', 'columns-text'])]));
      else if (b.type === 'track') seq(b.stages.flatMap(() => ['stage-dot', 'stage-title', 'stage-text']));
      else if (b.type === 'stat-bars') seq(['stat-title', ...b.bars.flatMap(() => ['bar-label', 'bar-track', 'bar-value'])]);
      else if (b.type === 'stat-grid') seq(['stat-title', 'stat-text', ...b.items.flatMap(() => ['figure-value', 'figure-label'])]);
      else if (b.type === 'code-box') seq(['code', ...cap(b)]);
      // block video (step 4.6): the frame of a link; per tall video its title, text and frame; per loop its frame and caption
      else if (b.type === 'video' && b.variant === 'link') seq(['video-frame']);
      else if (b.type === 'video' && b.variant === 'inline') b.items.forEach((it, k) => out.push({ kind: 'clip-title', adj: k ? px(W) < 500 : first.adj }, { kind: 'clip-text', adj: true }, { kind: 'tall-frame', adj: true }));   // tall-frame: its own kind, so a record about it (No 82) excuses no other video
      else if (b.type === 'video' && b.variant === 'loop') b.items.forEach((it, k) => out.push({ kind: 'video-frame', adj: k ? px(W) < 500 : first.adj }, ...(it.caption ? [{ kind: 'caption', adj: true }] : [])));
      else out.push({ kind: b.type, ...first });
      lastWritten = true;
    });
    if (head < 0) title();   // a chapter with the cover only (Motion): the title comes from the data of the chapter, as in the build
    if (ch === c.chapters[0]) lastWritten = false;   // the lab still has its menu block (chapter-menu) after the first chapter; ours left the data at step 4.9в: that distance stays not compared, as before
  }
  // cards «Continuer à explorer» (step 4.3е): the title, then per visible card its picture, name and description;
  // three cards from 1080, two below (the lab: from 1100; no width of the run lies between); one per row below 500
  if ((c.next || []).length) {
    out.push({ kind: 'next-title', adj: lastWritten });
    c.next.slice(0, px(W) >= 1080 ? 3 : 2).forEach((x, k) => out.push({ kind: 'next-media', adj: k === 0 || px(W) < 500 }, { kind: 'next-name', adj: true }, { kind: 'next-desc', adj: true }));
  }
  return out;
}

// Photo blocks (step 4.3в): every frame, caption, logo frame, logo (its drawn box) and swatch, in the order of the page.
const LAB_PHOTO = [':is(.kc-case-block--image-full, .kc-case-block--image-pair, .kc-case-block--image-row-3, .kc-case-block--sequence) :is(img, .kc-case-caption)',
  '.kc-case-logo-frame', '.kc-case-logo-art img', '.kc-case-logo .kc-case-caption', '.kc-case-swatch-chip', '.kc-case-swatch-role', '.kc-case-swatch-name'].join(', ');
const NEW_PHOTO = '.kc-frame:not(.kc-cover-media .kc-frame, .kc-anatomy .kc-frame, .kc-episode .kc-frame, .kc-next .kc-frame, .kc-clip-frame .kc-frame), .kc-caption, .kc-logo-frame, .kc-logo-art, .kc-swatch-chip, .kc-swatch-role';
// The cover (step 4.3г): tags, title (both lines), description, the frame of the loop, the passport.
const LAB_COVER = '.kc-case-tags li, .kc-case-hero .kc-case-title, .kc-case-hero-desc, .kc-case-hero-media, .kc-lab-meta dt, .kc-lab-meta dd';
const NEW_COVER = '.kc-cover-tag, .kc-cover-title, .kc-cover-desc, .kc-cover-media, .kc-passport-label, .kc-passport-value';
// anatomy and episodes (step 4.3г). In the lab the photo of the anatomy comes before its text in the markup: grab() moves it
// (and its plate) after the row «Prompt complet», as in our markup (text first).
const LAB_AI = '.kc-case-anat .kc-case-frame, .kc-case-frame-plate, .kc-case-anat-title, .kc-case-anat .kc-case-text, .kc-case-anat-name, .kc-case-anat-value, .kc-case-anat .kc-drawer-row > span:first-child, .kc-case-ai-tab-num, .kc-case-ai-tab > span:not(.kc-case-ai-tab-num), .kc-case-ai .kc-compare-layer img, .kc-compare-tag, .kc-case-ai .kc-acc-head, .kc-case-ai .kc-acc-panel .kc-case-text, .kc-case-ai .kc-drawer-row > span:first-child';
const NEW_AI = '.kc-anatomy-title, .kc-anatomy-text, .kc-anatomy-name, .kc-anatomy-value, .kc-anatomy .kc-action > span, .kc-anatomy-photo, .kc-plate, .kc-episode-num, .kc-episode-name, .kc-compare-layer .kc-frame, .kc-compare-tag, .kc-episode-label, .kc-episode-text, .kc-episode .kc-action > span';
const LAB_NEXT = '.kc-case-next-title, .kc-case-next-media, .kc-case-next-name, .kc-case-next-desc';
const NEW_NEXT = '.kc-next-title, .kc-next-media, .kc-next-name, .kc-next-desc';
// Greenly (step 4.5): lead, numbered rows, process cards, track, code, table, two columns, bars and figures; the caption of a code box
const LAB_GREENLY = '.kc-case-lead, .kc-case-nrow .kc-case-item-title, .kc-case-nrow .kc-case-text, .kc-case-card .kc-case-item-title, .kc-case-card .kc-case-text, .kc-case-stage-dot, .kc-case-stage .kc-case-item-title, .kc-case-stage .kc-case-text, .kc-case-code-pre code, .kc-case-block--code-box .kc-case-caption, .kc-case-ttable-title, .kc-case-table-name, .kc-case-table-value, .kc-case-group-label, .kc-case-compare-row .kc-case-item-title, .kc-case-compare-row .kc-case-text, .kc-case-stat-title, .kc-case-stat-desc, .kc-case-bar-label, .kc-case-bar-track, .kc-case-bar-value, .kc-case-figure-value, .kc-case-figure-label';
const NEW_GREENLY = '.kc-lead, .kc-rows-title, .kc-rows-text, .kc-stage-dot, .kc-stage-title, .kc-stage-text, .kc-code-text code, .kc-table-title, .kc-table-name, .kc-table-value, .kc-columns-label, .kc-columns-title, .kc-columns-text, .kc-bars-title, .kc-figures-title, .kc-figures-text, .kc-bar-label, .kc-bar-track, .kc-bar-value, .kc-figure-value, .kc-figure-label';
// Motion (step 4.6): the frames of the videos, the titles and texts of the tall pair, the captions of the loops
const LAB_VIDEO = '.kc-video-frame, .kc-vcell .kc-case-text, .kc-video .kc-case-caption';
const NEW_VIDEO = '.kc-clip-frame, .kc-clip-title, .kc-clip-text';
const LAB_SEL = LAB_VIDEO + ', ' + LAB_GREENLY + ', ' + LAB_NEXT + ', ' + LAB_AI + ', ' + LAB_COVER + ', .kc-case-chapter-title, .kc-case-intro, .kc-case-text6 .kc-case-text, .kc-case-subhead, .kc-case-callout, .kc-case-quote-source, .kc-case-quote-text p, .kc-case-principle-title, .kc-case-principle .kc-case-text, ' + LAB_PHOTO;
const NEW_SEL = NEW_VIDEO + ', ' + NEW_GREENLY + ', ' + NEW_NEXT + ', ' + NEW_AI + ', ' + NEW_COVER + ', .kc-chapter-title, .kc-intro, .kc-text, .kc-subheading, .kc-callout, .kc-quote-source, .kc-quote-text p, .kc-list-title, .kc-list-text, ' + NEW_PHOTO;

async function grab(page, frameUrlIsLab, sel) {
  const f = frameUrlIsLab ? page.frames().find((x) => x.url() === 'about:srcdoc') : page.mainFrame();
  return f.evaluate((sel) => [...document.querySelectorAll(sel)].filter((e) => e.getClientRects().length && !e.closest('[hidden]')).map((e) => {
    // the text a reader sees: the copy inside <noscript> (images below the first screen, step 4.4б) is shown only without scripts
    const seen = (n) => [...n.childNodes].map((c) => c.nodeName === 'NOSCRIPT' ? '' : c.nodeType === 3 ? c.data : seen(c)).join('');
    let r = e.getBoundingClientRect();
    const s = getComputedStyle(e);
    const item = e.closest('.kc-case-principle, .kc-case-card, .kc-list-item');      // a line above a list item (border-top), as in the lab's __lines
    if (e.tagName === 'IMG' && s.objectFit === 'contain' && e.naturalWidth) {   // a logo: the box it is drawn in
      const k = Math.min(r.width / e.naturalWidth, r.height / e.naturalHeight), w = e.naturalWidth * k, h = e.naturalHeight * k;
      r = { left: r.left + (r.width - w) / 2, top: r.top + (r.height - h) / 2, width: w, height: h };
    }
    const video = /video-frame|clip-frame/.test(e.className);     // a video: its frame is measured, its text (alt of a poster) is not
    const media = video || e.tagName === 'IMG' || /chip|logo-frame|hero-media|cover-media|next-media|kc-case-frame(?![-\w])|anatomy-photo|stage-dot|bar-track/.test(e.className.baseVal ?? e.className);
    return { text: video ? '' : e.tagName === 'IMG' ? e.alt.replace(/'/g, '’') : /hero-media|cover-media|next-media|kc-case-frame(?![-\w])|anatomy-photo/.test(e.className) ? (e.querySelector('img') || {}).alt?.replace(/'/g, '’') ?? '' : seen(e) || getComputedStyle(e, '::before').content.replace(/^"|"$/g, '').replace(/^none$/, ''), x: r.left, y: r.top + scrollY, w: r.width, h: r.height, line: !!item && parseFloat(getComputedStyle(item).borderTopWidth) > 0, size: media ? 0 : parseFloat(s.fontSize), anat: !!e.closest('.kc-case-anat > .kc-case-cell'), barValue: e.classList.contains('kc-bar-value'), epMedia: !!e.closest('.kc-case-ai .kc-ai-media') };
  }), sel).then((list) => {
    // a bar: in our markup its figure comes before the bar (read with the label), in the lab after it: compare in the lab's order
    for (let k = 0; k < list.length - 1; k++) if (list[k].barValue) { [list[k], list[k + 1]] = [list[k + 1], list[k]]; k++; }
    const at = list.findIndex((x) => x.anat);
    if (at < 0) return list;
    const photo = list.filter((x) => x.anat), rest = list.filter((x) => !x.anat);
    const row = rest.findIndex((x, k) => k >= at && /^(Prompt complet|Full prompt)$/.test(x.text.trim()));
    rest.splice(row + 1, 0, ...photo);
    // the frames of an episode: in the lab before its text, in ours after it (one order, Kamila 14-12, No 37)
    const em = rest.filter((x) => x.epMedia);
    if (!em.length) return rest;
    const others = rest.filter((x) => !x.epMedia), at2 = rest.findIndex((x) => x.epMedia);
    const prow = others.findIndex((x, k) => k >= at2 && /^Prompt$/.test(x.text.trim()));
    others.splice(prow + 1, 0, ...em);
    return others;
  });
}

// Lazy images load when scrolled to: scroll the page through, wait for every image, back to the top.
// Step 4.6б: the wait has a limit (15 s an image). Before, an image that never loaded left the run waiting for ever
// (twice on 390 after 600, 15-12); now such an image is returned and the run counts it as a difference.
async function loadAll(f) {
  return f.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight / 2) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 20)); }
    const stuck = await Promise.all([...document.images].filter((i) => i.getClientRects().length).map((i) => i.complete ? null
      : new Promise((r) => { i.onload = i.onerror = () => r(null); setTimeout(() => r(i.complete ? null : (i.currentSrc || i.src).slice(-60)), 15000); })));
    scrollTo(0, 0);
    return stuck.filter(Boolean);
  });
}
const nz = (s) => s.replace(/[\s\u00a0\u202f]+/g, ' ').replace(/\u2011/g, '-').trim();
const nb = (s) => s.replace(/\u202f/g, '\u00a0').replace(/[^\S\u00a0]+/g, ' ').trim();
const DEV = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/cases/tools/lab-layout-deviations.json'), 'utf8')).entries;
const devSeen = new Map();       // entry index -> widths where it occurred
// An entry may name the elements it is about (match: beginnings of their text, for an image its alt text in the language).
const recorded = (id, lang, W, kind, prop, text = '') => {
  const k = DEV.findIndex((d) => (d.cases || [d.case]).includes(id) && d.langs.includes(lang) && d.widths.includes(W) && d.kinds.includes(kind) && d.props.includes(prop)
    && (!d.match || d.match.some((m) => nz(text).startsWith(m))));
  if (k < 0) return null;
  if (!devSeen.has(k)) devSeen.set(k, new Set());
  devSeen.get(k).add(`${lang} ${W}`);
  return DEV[k].n;
};
let bad = 0, recTotal = 0;
const browser = await chromium.launch({ channel: 'chrome' });
for (const id of ids.length ? ids : ['jane']) {
  const data = JSON.parse(fs.readFileSync(path.join(ROOT, `content/cases/${id}.json`), 'utf8'));
  for (const lang of ['fr', 'en']) {
    const typo = new Map();
    for (const W of WIDTHS) {
      const exp = expected(data, W);
      const ctx = await browser.newContext({ viewport: { width: px(W), height: px(W) < 500 ? 844 : 900 }, reducedMotion: 'reduce', hasTouch: touchOf(W) });
      const p = await ctx.newPage();
      await p.goto(`${LAB}/artifacts/responsive-lab/?device&case=${id}&lang=${lang}`, { waitUntil: 'networkidle' });
      await p.waitForTimeout(2600);
      const stuckLab = await loadAll(p.frames().find((x) => x.url() === 'about:srcdoc'));
      const lab = await grab(p, true, LAB_SEL);
      const q = await ctx.newPage();
      await q.goto(`${HOST}/${lang === 'fr' ? '' : 'en/'}cases/${id}/`, { waitUntil: 'networkidle' });
      await q.evaluate(() => document.fonts.ready);
      const stuckPage = await loadAll(q.mainFrame());
      const ours = await grab(q, false, NEW_SEL);
      await ctx.close();
      const errs = [], rec = [];
      for (const [who, list] of [['lab', stuckLab], ['page', stuckPage]]) for (const src of list) errs.push(`${who}: image did not load in 15 s: …${src}`);
      if (process.env.LC_DUMP) for (let i = 0; i < Math.max(lab.length, ours.length); i++) console.log(`${i}\t${exp[i] ? exp[i].kind : '?'}\t${lab[i] ? nz(lab[i].text).slice(0, 30) : '-'}\t${ours[i] ? nz(ours[i].text).slice(0, 30) : '-'}`);
      if (ours.length !== exp.length) errs.push(`page has ${ours.length} elements, the data expects ${exp.length}`);
      if (lab.length !== ours.length) errs.push(`lab has ${lab.length} elements, page ${ours.length}`);
      const n = Math.min(lab.length, ours.length);
      let checkedGaps = 0;
      for (let i = 0; i < n; i++) {
        const a = lab[i], b = ours[i], k = exp[i] ? exp[i].kind : '?';
        if (nz(a.text) !== nz(b.text) && recorded(id, lang, W, k, 'text', b.text)) { rec.push(`#${i} ${k}: text lab «${nz(a.text).slice(0, 40)}» / page «${nz(b.text).slice(0, 40)}»  (recorded, No ${recorded(id, lang, W, k, 'text', b.text)})`); continue; }
        if (nz(a.text) !== nz(b.text)) { errs.push(`#${i} ${k}: text differs\n      lab : ${nz(a.text).slice(0, 110)}\n      page: ${nz(b.text).slice(0, 110)}`); continue; }
        if (nb(a.text) !== nb(b.text)) {
          const wa = nb(a.text).split(' '), wb = nb(b.text).split(' ');
          const key = `${k}: lab «${wa.filter((x) => !wb.includes(x)).join(' | ')}» / page «${wb.filter((x) => !wa.includes(x)).join(' | ')}»`;
          if (!typo.has(key)) typo.set(key, []);
          typo.get(key).push(W);
        }
        for (const [prop, va, vb] of [['size', a.size, b.size], ['x', a.x, b.x], ['width', a.w, b.w], ['height', a.h, b.h]]) if (Math.abs(va - vb) > 1) {
          const msg = `#${i} ${k} «${nz(b.text).slice(0, 30)}»: ${prop} lab ${va.toFixed(1)} / page ${vb.toFixed(1)}`;
          const n = recorded(id, lang, W, k, prop, b.text);
          if (n) rec.push(`${msg}  (recorded, No ${n})`); else errs.push(msg);
        }
        if (k === 'list-title' && a.line !== b.line) {
          const msg = `#${i} ${k} «${nz(b.text).slice(0, 30)}»: line above the item lab ${a.line ? 'yes' : 'no'} / page ${b.line ? 'yes' : 'no'}`;
          const n = recorded(id, lang, W, k, 'line');
          if (n) rec.push(`${msg}  (recorded, No ${n})`); else errs.push(msg);
        }
        if (i > 0 && exp[i] && exp[i].adj) {
          checkedGaps++;
          const ga = a.y - (lab[i - 1].y + lab[i - 1].h), gb = b.y - (ours[i - 1].y + ours[i - 1].h);
          if (Math.abs(ga - gb) > 1) {
            const msg = `#${i} ${k} «${nz(b.text).slice(0, 30)}»: distance to the element above lab ${ga.toFixed(1)} / page ${gb.toFixed(1)}`;
            const n = recorded(id, lang, W, k, 'distance', b.text);
            if (n) rec.push(`${msg}  (recorded, No ${n})`); else errs.push(msg);
          }
        }
      }
      bad += errs.length;
      recTotal += rec.length;
      console.log(`${id} ${lang} ${px(W)}${touchOf(W) ? ' touch' : ' mouse'}: ${n} elements, ${checkedGaps} distances checked, ${errs.length} differences, ${rec.length} recorded`);
      errs.forEach((e) => console.log('   ✗ ' + e));
      rec.forEach((e) => console.log('   · ' + e));
    }
    console.log(`${id} ${lang}: non-breaking spaces placed differently from the lab (listed, not an error): ${typo.size}`);
    for (const [k, w] of typo) console.log(`   · ${k}  [${w.length === WIDTHS.length ? 'all widths' : w.join(', ')}]`);
  }
}
await browser.close();
// a recorded difference that did not occur on any width of its case is stale (only for the cases and widths of this run)
const runIds = ids.length ? ids : ['jane'];
DEV.forEach((d, k) => {
  if (!(d.cases || [d.case]).some((c) => runIds.includes(c)) || !d.widths.some((w) => WIDTHS.includes(w))) return;
  if (!devSeen.has(k)) { bad++; console.log(`   ✗ stale: lab-layout-deviations.json No ${d.n} (${(d.cases || [d.case]).join('+')}, ${d.kinds.join('/')}, ${d.props.join('/')}) no longer occurs`); }
});
console.log(`recorded differences (decided by Kamila, docs/catalog-vs-lab.md): ${recTotal}`);
console.log(bad ? `DIFFERENCES: ${bad}` : 'OK: text and layout equal to the lab, apart from the recorded differences');
process.exit(bad ? 1 : 0);
