// Geometry QA for all case blocks (hero-reveal … outcome-montage) on /cases/<id>/ and /en/cases/<id>/ (default jane).
// Usage: start `npm run test:serve`, then `[CASE_ID=example] node tests/case/blocks-check.cjs [report.json]`.
// Uses CHROME_PATH (default: macOS Google Chrome) and BASE_URL (default http://127.0.0.1:8000).
//
// Checks per width (320–1920, both languages): no horizontal overflow; hero under the Navbar, with the vertical frame
// on a phone (under 600px) and the horizontal one otherwise (the cover layout itself: tests/case/hero-check.cjs); every block follows its
// container (frames per line by container tier, see styles/case-blocks.css; a phone is ONE column; the exceptions are
// an image-pair or the first two frames of an image-row-3 marked mobile: "pair", and the palette swatches, two per line) and its cells are the same size
// (same height when the widths differ); every rendered image has loaded; the left and right edge of every frame
// and text column sit on the lines of the page grid (12 columns, margins 32, gutter 24; 4 columns, 16/16 under
// 500px: the same lines as the overlay of scripts/dev/grid-overlay.js), ±1px; SVG logos are not measured against
// a file width (they have none). Container test: the same page in a 340px-wide column on a 1440px screen must
// lay out like a phone, which proves the blocks follow their container and not the window.
// A text-image whose text and frame stand side by side: the text is not taller than the frame (1px; `--prove` shows the
// check catches a long text put in the page in the browser).
// The 4 + 8 text-image and label-columns have a pass of their own around their container steps (640px and 1080px).
// AI episodes (tests/case/ai-episode-geometry.cjs, tasks 22 and 22.1): layouts A, B, C on the grid lines (1px), one 3:4
// frame size, the text never taller than its frame side by side (in A, 4px to spare), text levels, spacing ladder and the
// three rules of the block (A excepted from rules 1 and 2); also on windows of their own, some as a touch iPad, with the
// expected layout (`--prove` covers a long text, a side field and, on Jane, a tight text in A).
// Carousel (tests/case/carousel-geometry.cjs, tasks 20 and 20.1): from 30rem one height, each frame H x its own
// proportions, nothing cropped, verticals at most 5 columns and horizontals 8 (7 and 11 in a portrait window), the whole
// block at most 80% of the window height (also on low windows: CAROUSEL_LOW); under 30rem one size between 3 of 4
// columns and the container minus 20px, within 80% above that floor; the first frame on the left grid line, the row to the
// right edge of the screen; when the row scrolls, buttons of 44px with the next one on the right grid line, shown with
// "next" enabled; when every frame fits, no buttons and the row exactly as wide as the grid (it may then pass 80%). Its frames to the right load when the row is scrolled (behavior: tests/case/carousel-check.cjs).
const { chromium } = require('playwright');
const { probeCarousels, checkCarousel } = require('./carousel-geometry.cjs');
const { probeEpisodes, checkEpisodes, layoutOf } = require('./ai-episode-geometry.cjs');
const fs = require('fs');
const BASE = process.env.BASE_URL || 'http://127.0.0.1:8000';
const CASE_ID = process.env.CASE_ID || 'example';
// Windows of task 22 for the AI episodes; the last two as a touch iPad.
// [width, height, touch, layout the first episode of a page with two or more must take (task 22.1)].
const EPISODE_WINDOWS = [[1440, 800, false, 'A'], [1280, 720, false, 'B'], [1180, 745], [1144, 700], [1100, 700], [820, 1100], [704, 1000], [703, 900], [393, 660], [360, 640], [320, 640], [1180, 820, true], [820, 1180, true],
  [1180, 745, true, 'B'], [1366, 768, false, 'B'], [1366, 950, true, 'B'], [1376, 960, true, 'B'], [1396, 800, false, 'B'], [1400, 800, false, 'A'], [1440, 810, false, 'A'], [1470, 830, false, 'A'], [1512, 860, false, 'A'], [1536, 760, false, 'A'], [1728, 1000, false, 'A'], [1920, 1080, false, 'A']];
const IPAD_UA = 'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const settle = p => p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
const SIZES = [[320, 640], [360, 740], [393, 852], [500, 900], [768, 1024], [1024, 768], [1440, 900], [1920, 1080]];
// Low (and portrait) windows for the carousel's 80% rule and column limits (only the carousel is checked there).
const CAROUSEL_LOW = [[1440, 800], [1280, 720], [1228, 695], [1440, 500], [720, 450], [844, 390], [820, 1100], [1024, 1300], [393, 660], [360, 640], [360, 560]];

const probe = () => {
  const vis = el => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
  const rect = el => { const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, right: r.right, bottom: r.bottom }; };
  const hero = document.querySelector('.kc-case-hero-media');
  const heroImg = hero?.querySelector('img');
  const nav = document.querySelector('.kc-responsive-nav');
  const out = {
    overflow: document.documentElement.scrollWidth - window.innerWidth,
    profile: document.documentElement.dataset.kcProfile,
    portrait: window.matchMedia('(orientation: portrait)').matches,
    navBottom: nav.getBoundingClientRect().bottom,
    hero: hero && { ...rect(hero), src: heroImg?.currentSrc ?? '', loaded: !!heroImg && heroImg.complete && heroImg.naturalWidth > 0,
      fileW: +((heroImg?.currentSrc.match(/-(\d+)\.webp$/) || [])[1] || 0),
      largest: !!heroImg && (heroImg.currentSrc.endsWith((heroImg.srcset || '').split(',').pop().trim().split(' ')[0].split('/').pop()) || (heroImg.parentElement.tagName === 'PICTURE' && heroImg.currentSrc.endsWith((heroImg.parentElement.querySelector('source')?.srcset || '').split(',').pop().trim().split(' ')[0].split('/').pop()))) },
    h1: [...document.querySelectorAll('h1')].map(h => h.textContent.trim()),
    pairs: [], broken: [],
  };
  const cells = parent => [...parent.querySelectorAll(':scope > .kc-case-cell')].map(c => {
    const f = [...c.querySelectorAll('.kc-case-frame')].find(vis);
    return f ? rect(f) : null;
  });
  // Frames in the most crowded line of a row (cells sharing the same top).
  const lineCount = list => { const ys = list.filter(Boolean).map(c => Math.round(c.y)); return ys.length ? Math.max(...ys.map(y => ys.filter(v => Math.abs(v - y) < 2).length)) : 0; };
  out.clientWidth = document.documentElement.clientWidth;
  const chap = document.querySelector('.kc-case-chapter');
  out.margin = chap.getBoundingClientRect().left + parseFloat(getComputedStyle(chap).paddingLeft); // the chapter box is centred above 1584px of content (task 7)
  document.querySelectorAll('.kc-case-pair').forEach(el => { const c = cells(el); out.pairs.push({ container: el.parentElement.clientWidth, authored: el.hasAttribute('data-authored'), uneq: el.hasAttribute('data-uneq'), mobilePair: el.dataset.mobile === 'pair', perLine: lineCount(c), cells: c }); });
  out.fullFrames = [...document.querySelectorAll('.kc-case-full')].map(el => { const img = el.querySelector('img'); const c = (img?.srcset || '').split(',').pop().trim().split(' ')[0]; return { fit: el.dataset.fit, w: el.querySelector('.kc-case-frame').getBoundingClientRect().width, largestW: +((c.match(/-(\d+)\.webp$/) || [])[1] || 0), src: img?.currentSrc ?? '' }; });
  document.querySelectorAll('.kc-case-block img').forEach(img => {
    if (!vis(img) || !img.closest('.kc-case-frame, .kc-compare-layer, .kc-case-hero-media')) return;
    if (img.closest('.kc-case-hero-media')) return;
    // File width from the name (-<width>.webp); "largest" = the biggest file the page offers for this image.
    const src = img.currentSrc || img.src;
    if (/\.svg(\?|$)/.test(src)) return; // vector art has no file width: no stretch rule applies
    const fileW = +((src.match(/-(\d+)\.webp$/) || [])[1] || 0);
    const candidates = (img.srcset || '').split(',').map(c => c.trim().split(' ')[0]).filter(Boolean);
    const largestW = +((candidates.at(-1) || '').match(/-(\d+)\.webp$/) || [])[1] || fileW;
    // A before/after frame crops its photo to 3:4 (cover): a photo wider than that is drawn wider than the frame.
    const box = img.getBoundingClientRect();
    const rendered = img.closest('.kc-compare-layer') && img.naturalHeight ? Math.max(box.width, box.height * img.naturalWidth / img.naturalHeight) : box.width;
    out.broken.push({ src, ok: img.complete && img.naturalWidth > 0, fileW, largestW, sketch: /-sketch-/.test(src), largest: !candidates.length || src.endsWith(candidates.at(-1).split('/').pop()), rendered });
  });
  // Remaining blocks: grid columns and cell sizes, measured on the page.
  const blockOf = el => el.closest('.kc-case-block').clientWidth;
  const sizes = el => [...el.querySelectorAll(':scope > .kc-case-cell, :scope > .kc-case-swatch, :scope > .kc-case-logo')].map(c => {
    // An art-directed cell holds a wide and a narrow frame; only the visible one is measured.
    const f = [...c.querySelectorAll('.kc-case-frame, .kc-case-swatch-chip, .kc-case-logo-frame')].find(vis);
    return f ? rect(f) : null;
  });
  out.grids = [];
  for (const [sel, kind] of [['.kc-case-trio', 'trio'], ['.kc-case-rowgrid', 'rowgrid'], ['.kc-case-logos', 'logos'], ['.kc-case-swatches', 'swatches'], ['.kc-case-principle', 'principle'], ['.kc-case-split', 'split']]) {
    document.querySelectorAll(sel).forEach(el => { const cells = kind === 'principle' || kind === 'split' ? [] : sizes(el); out.grids.push({ kind, n: +el.dataset.n || cells.length, mobilePair: el.dataset.mobile === 'pair', twoByTwo: el.matches('.kc-case-block--sequence .kc-case-rowgrid[data-n="4"]'), container: blockOf(el), authored: el.hasAttribute('data-authored'), uneq: el.hasAttribute('data-uneq'), cells, perLine: lineCount(cells) }); });
  }
  // A frame must never be wider than its cell (an explicit height next to a fixed aspect ratio would push it out).
  out.frameOverflow = [...document.querySelectorAll('.kc-case-cols .kc-case-cell')].filter(vis).flatMap(cell => {
    const f = [...cell.querySelectorAll('.kc-case-frame')].find(vis);
    if (!f) return [];
    const c = cell.getBoundingClientRect().width, w = f.getBoundingClientRect().width;
    return w > c + 1.5 ? [{ block: cell.closest('.kc-case-block').dataset.kcBlock, cell: Math.round(c), frame: Math.round(w) }] : [];
  });
  // Every frame and text column placed on the column grid: its box edges against the grid lines.
  out.items = [...document.querySelectorAll('.kc-case-cols > :not(.kc-case-cols)')].filter(vis).map(el => {
    const b = el.getBoundingClientRect();
    return { block: el.closest('.kc-case-block').dataset.kcBlock, // numbered-rows (task 29) is the other documented exception to "phone = one column": the number in column 1, the title and the text in columns 2-4 (tests/case/conclusions-check.cjs measures it).
    twoByTwo: !!el.closest('.kc-case-block--sequence .kc-case-rowgrid[data-n="4"]'), mobilePair: !!el.closest('.kc-case-pair[data-mobile]') || !!el.closest('.kc-case-nrows:not([data-layout])') || el.matches('.kc-case-trio[data-mobile] > :nth-child(-n + 2), .kc-case-swatch'), cls: String(el.className).split(' ')[0].replace('kc-case-', ''), left: b.left, right: b.right, capped: getComputedStyle(el).getPropertyValue('--cap').trim() !== '' };
  });
  out.splits = [...document.querySelectorAll('.kc-case-split')].map(el => {
    const copy = el.querySelector('.kc-case-copy').getBoundingClientRect(), fig = el.querySelector('.kc-case-cell').getBoundingClientRect();
    // Height of the text: from the top of the copy to the lowest line (a trimmed last line may end under the copy box).
    const frame = [...el.querySelectorAll('.kc-case-frame')].find(vis);
    const lines = [...el.querySelectorAll('.kc-case-copy p')].flatMap(par => { const rg = document.createRange(); rg.selectNodeContents(par); return [...rg.getClientRects()]; });
    const textBottom = Math.max(copy.bottom, ...lines.map(q => q.bottom));
    return { block: el.closest('.kc-case-block').dataset.kcBlock, side: el.dataset.side, container: blockOf(el), imageLeftOfText: fig.x < copy.x - 1, stacked: Math.abs(fig.x - copy.x) < 2,
      textH: textBottom - copy.top, frameH: frame ? frame.getBoundingClientRect().height : null };
  });
  out.full = [...document.querySelectorAll('.kc-case-full')].map(el => ({ orient: el.dataset.orient, w: el.querySelector('.kc-case-frame').getBoundingClientRect().width, container: blockOf(el), centered: Math.abs((el.querySelector('.kc-case-frame').getBoundingClientRect().left - el.getBoundingClientRect().left) - (el.getBoundingClientRect().right - el.querySelector('.kc-case-frame').getBoundingClientRect().right)) < 2 }));
  const intro = document.querySelector('.kc-case-intro');
  out.introPx = intro ? parseFloat(getComputedStyle(intro).fontSize) : null;
  return out;
};

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
  const failures = [], rows = [];
  const fail = (w, m) => failures.push(`${w}: ${m}`);
  const sameSize = (where, label, cells) => {
    const k = cells.filter(Boolean);
    if (k.length > 1 && k.some(c => Math.abs(c.w - k[0].w) > 1.5 || Math.abs(c.h - k[0].h) > 1.5)) fail(where, `${label}: cells differ (${k.map(c => `${c.w.toFixed(0)}×${c.h.toFixed(0)}`).join(', ')})`);
  };
  const load = async (page, url) => {
    await page.goto(url, { waitUntil: 'load' }); await page.evaluate(() => document.fonts.ready);
    // Lazy images load when scrolled to: walk the page once, then wait for them.
    const h = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < h; y += 500) { await page.evaluate(v => window.scrollTo(0, v), y); await page.waitForTimeout(40); }
    // A carousel's frames to the right load when the row is scrolled: scroll each row to its end and back.
    await page.evaluate(async () => {
      for (const t of document.querySelectorAll('[data-kc-carousel-track]')) {
        t.scrollIntoView({ block: 'center' });
        for (const item of t.querySelectorAll('[data-kc-carousel-item]')) { t.scrollLeft = item.offsetLeft; await new Promise(r => setTimeout(r, 60)); }
      }
      await new Promise(r => setTimeout(r, 200));
      for (const t of document.querySelectorAll('[data-kc-carousel-track]')) t.scrollLeft = 0;
    });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForFunction(() => [...document.querySelectorAll('img')].filter(i => i.getClientRects().length).every(i => i.complete), null, { timeout: 15000 }).catch(() => {});
    await settle(page);
  };
  // Task 19 (Kamila, 2026-11-30): a text beside its frame is never taller than the frame (1px tolerance). Measured in
  // the browser, not estimated from the number of characters. Nothing is cut or shortened: the fix is in the content.
  const tallText = (where, m) => {
    for (const sp of m.splits) if (!sp.stacked && sp.frameH !== null && sp.textH > sp.frameH + 1) fail(where, `${CASE_ID} ${sp.block}: text-image text ${sp.textH.toFixed(1)}px is taller than its frame ${sp.frameH.toFixed(1)}px`);
  };
  // In the container test the column is narrower than the screen: the row runs into that column's own margin.
  const carouselNotes = [];
  const checkCarousels = (where, m, opts = {}) => {
    for (const c of m.carousels) {
      const r = checkCarousel(c, msg => fail(where, `carousel: ${msg}`), opts);
      r.notes.forEach(n => carouselNotes.push(`${where}: ${n}`));
    }
  };
  // The 4 + 8 text-image and label-columns (task 18) change by container at 640px and 1080px. Their own pass at the
  // widths around those steps, in addition to the checks above (which stay as they are): the columns each part takes,
  // the side of the image, the reading order, one row or its own line for the label, and nothing overlapping.
  // --prove: show that tallText catches a violation. A long text is put into a copy of the page in the browser (never in
  // the site content); the check must report it, or this run fails.
  if (process.argv.includes('--prove')) {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); const p = await ctx.newPage();
    await load(p, `${BASE}/cases/${CASE_ID}/`);
    const had = await p.evaluate(() => { const copy = document.querySelector('.kc-case-split .kc-case-copy'); if (!copy) return false; copy.innerHTML = Array.from({ length: 12 }, () => '<p class="kc-case-text">Texte de contrôle très long pour vérifier que la hauteur du texte dépasse celle du cadre voisin.</p>').join(''); return true; });
    await settle(p);
    const before = failures.length;
    if (had) tallText('prove fr 1440x900 (long text put in the browser)', await p.evaluate(probe));
    const caught = failures.splice(before);
    // The AI episodes (task 22): a text taller than its frame (layouts A and B) and a side field (a narrow, centred
    // episode), each put into a copy of the page in the browser, must be reported.
    const episodeProofs = [];
    for (const [w, h, name, expect, break_] of [
      [1440, 900, 'A long text', /is taller than its frame/, () => { document.querySelector('.kc-ai [data-kc-acc-panel]').innerHTML = Array.from({ length: 14 }, () => '<p class="kc-case-text">Texte de contrôle très long pour vérifier que la hauteur du texte dépasse celle de la photo voisine.</p>').join(''); }],
      [820, 1100, 'B long text', /is taller than its frame/, () => { document.querySelector('.kc-ai [data-kc-acc-panel]').innerHTML = Array.from({ length: 14 }, () => '<p class="kc-case-text">Texte de contrôle très long pour vérifier que la hauteur du texte dépasse celle de la photo voisine.</p>').join(''); }],
      [1920, 1080, 'A side field', /rule 3/, () => { document.querySelector('.kc-case-episodes').style.cssText = 'padding-inline:20px'; }],
      // Two per row only: a text left with 2px to spare in its frame. A page with one episode has no such row.
      ...(CASE_ID === 'jane' ? [[1440, 900, 'A tight text', /to spare/, () => { const ai = document.querySelectorAll('.kc-ai')[2], panel = [...ai.querySelectorAll('[data-kc-acc-panel]')].at(-1), row = ai.querySelector('[data-kc-drawer-open]'); panel.style.paddingBottom = `${row.getBoundingClientRect().top - panel.getBoundingClientRect().bottom - 18}px`; }]] : []),
      [820, 1100, 'B side field', /rule 3/, () => { for (const el of document.querySelectorAll('.kc-ai')) el.style.cssText = 'padding-inline:60px'; for (const el of document.querySelectorAll('.kc-case-episodes')) el.style.paddingInline = '60px'; }],
      [393, 660, 'C side field', /rule 3/, () => { for (const el of document.querySelectorAll('.kc-ai')) el.style.cssText = 'max-width:260px;margin-inline:auto'; }],
    ]) {
      const c2 = await b.newContext({ viewport: { width: w, height: h } }); const p2 = await c2.newPage();
      await load(p2, `${BASE}/cases/${CASE_ID}/`);
      if (!(await p2.locator('.kc-ai').count())) { await c2.close(); break; }
      const clean = []; checkEpisodes(await p2.evaluate(probeEpisodes), msg => clean.push(msg));
      await p2.evaluate(break_); await settle(p2);
      const found = []; checkEpisodes(await p2.evaluate(probeEpisodes), msg => found.push(msg));
      const hit = found.filter(msg => expect.test(msg));
      episodeProofs.push({ name, ok: !clean.length && hit.length > 0, text: `${w}x${h} ${name}: ${clean.length ? `the page already fails (${clean[0]})` : hit[0] ?? 'NOT caught'}` });
      await c2.close();
    }
    await b.close();
    console.log(had ? (caught.length ? `prove: caught\n${caught.join('\n')}` : 'prove: NOT caught') : 'prove: no text-image on this page');
    episodeProofs.forEach(x => console.log(`prove (episodes) ${x.ok ? 'caught' : 'FAILED'}: ${x.text}`));
    // A page without a text-image (Jane) proves only the episode checks.
    const splitOk = had ? caught.length > 0 : episodeProofs.length > 0;
    process.exit(splitOk && episodeProofs.every(x => x.ok) ? 0 : 1);
  }
  const COLUMN_SIZES = [320, 393, 500, 600, 703, 704, 768, 863, 864, 1024, 1129, 1130, 1143, 1144, 1180, 1280, 1440, 1920];
  let columnBlocks = 0;
  for (const lang of ['fr', 'en']) {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); const p = await ctx.newPage();
    await p.goto(`${BASE}${lang === 'fr' ? '' : '/en'}/cases/${CASE_ID}/`, { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready);
    for (const w of COLUMN_SIZES) {
      await p.setViewportSize({ width: w, height: 900 }); await p.waitForTimeout(150); await settle(p);
      const found = await p.evaluate(() => {
        const box = el => { const r = el.getBoundingClientRect(); return { x: r.left, y: r.top, right: r.right, bottom: r.bottom, w: r.width }; };
        const grid = el => { const s = getComputedStyle(el); return { ...box(el), n: s.gridTemplateColumns.split(' ').length, g: parseFloat(s.columnGap) }; };
        return [
          ...[...document.querySelectorAll('.kc-case-split[data-cols="4-8"]')].map(el => ({ kind: '4-8', side: el.dataset.side, align: el.dataset.align || null, grid: grid(el),
            parts: [el.querySelector('.kc-case-copy'), el.querySelector('.kc-case-cell')].map(box) })),
          ...[...document.querySelectorAll('.kc-case-labelcols')].map(el => ({ kind: 'labelcols', grid: grid(el), tags: [...el.children].map(c => c.dataset.col || c.tagName),
            parts: [...el.children].map(box) })),
        ];
      });
      for (const f of found) {
        columnBlocks++;
        const c = f.grid.w, where = `${lang} ${w}px ${f.kind} in ${c.toFixed(0)}px`;
        const col = (c - (f.grid.n - 1) * f.grid.g) / f.grid.n;
        const span = k => k * col + (k - 1) * f.grid.g;
        const full = f.grid.n;
        const want = f.kind === '4-8' ? (c >= 1080 ? [4, 8] : c >= 640 ? [6, 6] : [full, full])
          : (c >= 1080 ? [4, 4, 4] : c >= 640 ? [12, 6, 6] : [full, full, full]);
        if (c < 480 && full !== 4) fail(where, `a phone has 4 columns, found ${full}`);
        f.parts.forEach((q, i) => { if (Math.abs(q.w - span(want[i])) > 1) fail(where, `part ${i + 1} is ${q.w.toFixed(1)}px, expected ${want[i]} columns (${span(want[i]).toFixed(1)}px)`); });
        f.parts.forEach((q, i) => { if (q.x < f.grid.x - 1 || q.right > f.grid.right + 1) fail(where, `part ${i + 1} leaves the block`); });
        f.parts.forEach((q, i) => f.parts.slice(i + 1).forEach((r, j) => { if (q.x < r.right - .5 && r.x < q.right - .5 && q.y < r.bottom - .5 && r.y < q.bottom - .5) fail(where, `parts ${i + 1} and ${i + j + 2} overlap`); }));
        const sameRow = (q, r) => Math.abs(q.y - r.y) < 2;
        if (f.kind === '4-8') {
          const [text, image] = f.parts;
          if (c < 640) { if (!(image.y >= text.bottom - .5)) fail(where, 'stacked: the image must come under the text'); }
          else {
            // Side by side: tops on one line; with "align": "end" (task 19) the text stands lower, so it must lie within the
            // height of the frame instead (its top not above the frame top, its bottom not below the frame bottom).
            const within = text.y >= image.y - .5 && text.bottom <= image.bottom + 1;
            if (f.align === 'end' ? !within : !sameRow(text, image)) fail(where, f.align === 'end' ? `align end: the text (${text.y.toFixed(1)}–${text.bottom.toFixed(1)}) is not within the height of the frame (${image.y.toFixed(1)}–${image.bottom.toFixed(1)})` : 'text and image are not side by side'); if ((f.side === 'left') !== (image.x < text.x)) fail(where, `image on the wrong side (data-side ${f.side})`); }
        } else {
          if (f.tags.join() !== 'H3,left,right') fail(where, `source order ${f.tags.join()}`);
          const [label, left, right] = f.parts;
          if (c >= 1080) { if (!(sameRow(label, left) && sameRow(left, right) && label.x < left.x && left.x < right.x)) fail(where, 'label, left and right are not one row in this order'); }
          else if (c >= 640) { if (!(left.y >= label.bottom - .5 && sameRow(left, right) && left.x < right.x)) fail(where, 'the label needs its own line over the two columns'); }
          else if (!(left.y >= label.bottom - .5 && right.y >= left.bottom - .5)) fail(where, 'label, left and right do not stack in this order');
        }
      }
      const overflow = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (overflow > 0) fail(`${lang} ${w}px`, `overflow ${overflow}px`);
      await p.evaluate(() => window.scrollTo(0, 0)); await settle(p);
      checkEpisodes(await p.evaluate(probeEpisodes), msg => fail(`${lang} ${w}x900`, `ai-episode ${msg}`));
    }
    await ctx.close();
  }
  for (const lang of ['fr', 'en']) {
    const url = `${BASE}${lang === 'fr' ? '' : '/en'}/cases/${CASE_ID}/`;
    for (const [w, h] of SIZES) {
      const where = `${lang} ${w}x${h}`;
      const ctx = await b.newContext({ viewport: { width: w, height: h } }); const p = await ctx.newPage();
      await load(p, url);
      const m = await p.evaluate(probe); m.carousels = await p.evaluate(probeCarousels); m.episodes = await p.evaluate(probeEpisodes); rows.push({ lang, w, h, ...m });
      checkEpisodes(m.episodes, msg => fail(where, `ai-episode ${msg}`));
      if (m.overflow > 0) fail(where, `overflow ${m.overflow}px`);
      if (!m.hero) fail(where, 'no hero'); else {
        if (m.hero.y < m.navBottom - 0.5) fail(where, `hero top ${m.hero.y} under the Navbar (${m.navBottom})`);
        // Task 27: the cover no longer fills the first screen (text column + photo; its size is checked by tests/case/hero-check.cjs).
        if (!m.hero.loaded) fail(where, 'hero image not loaded');
        // Art direction (task 13 item 4, 2026-12-04): the vertical 4:5 frame under 1100px (phone, tablet), the horizontal one from 1100.
        if ((m.clientWidth < 1100) !== /vertical/.test(m.hero.src)) fail(where, `hero frame ${m.hero.src.split('/').pop()} does not match a ${m.clientWidth < 1100 ? 'narrow (vertical)' : 'wide (horizontal)'} window`);
      }
      if (m.h1.length !== 1 || !m.h1[0]) fail(where, `h1 ${JSON.stringify(m.h1)}`);
      // Frames per line by container tier (styles/case-blocks.css); an authored `span` sets its own widths from 480px,
      // so only the default layouts are counted there. Under 480px (a phone, 4 columns) everything is ONE column
      // whatever the span; the one exception is an image-pair marked mobile: "pair" (two frames, 2 columns each).
      const perRowFor = n => (n <= 4 ? n : n <= 6 ? 3 : 4);
      const rowLine = (n, c) => (c < 480 ? 1 : c < 800 ? (n === 1 ? 1 : 2) : perRowFor(n));
      for (const pr of m.pairs) {
        if (pr.container < 480) {
          const want = pr.mobilePair ? 2 : 1;
          if (pr.perLine !== want) fail(where, `pair in ${pr.container}px has ${pr.perLine} per line, expected ${want}${pr.mobilePair ? ' (mobile: pair)' : ''}`);
          if (pr.mobilePair) sameSize(where, `mobile pair ${pr.container}px`, pr.cells);
          continue;
        }
        if (pr.authored) {
          const k = pr.cells.filter(Boolean);
          if (pr.perLine > 1 && (pr.uneq ? k.some(v => Math.abs(v.h - k[0].h) > 1.5) : false)) fail(where, `pair ${pr.container}px: frames of unequal widths differ in height`);
          if (pr.perLine > 1 && !pr.uneq) sameSize(where, `pair ${pr.container}px`, pr.cells);
          continue;
        }
        const want = pr.container >= 480 ? 2 : 1;
        if (pr.perLine !== want) fail(where, `pair in ${pr.container}px has ${pr.perLine} per line, expected ${want}`);
        if (pr.perLine === 2) sameSize(where, `pair ${pr.container}px`, pr.cells);
      }
      for (const g of m.grids) {
        const c = g.container;
        if (g.perLine > 4) fail(where, `${g.kind} has more than four frames in a line`);
        // A phone is one column, with two exceptions of 2026-12-01 (Kamila): the swatches stand two per line, and a
        // row of three marked mobile: "pair" keeps its first two frames side by side (the third takes the full width).
        const phoneLine = g.kind === 'swatches' || g.mobilePair || g.twoByTwo ? 2 : 1;
        // (principles and splits are not counted by cells: perLine is 0 for them, as before.)
        if (c < 480 && g.cells.length && g.perLine !== phoneLine) fail(where, `${g.kind} (${g.n}) in ${c}px has ${g.perLine} per line, expected ${phoneLine} on a phone`);
        if (g.mobilePair && c < 480) { sameSize(where, `${g.kind} mobile pair ${c}px`, g.cells.slice(0, 2)); continue; }
        // Task 13 items 1 and 14 (Kamila 2026-12-04): the four frames of a sequence stand two by two under 30rem; the frames of one row have ONE height and
        // their own widths (no crop), so the cells are not alike in size, only in height per row.
        if (g.twoByTwo && c < 480) { if (g.authored) continue; /* authored spans (the example page on purpose): no shared height, only the line count above */ const rows = new Map(); for (const cell of g.cells.filter(Boolean)) { const key = Math.round(cell.y ?? 0); (rows.get(key) || rows.set(key, []).get(key)).push(cell); } if (g.cells.some(cell => cell && cell.y === undefined)) { /* no row positions in the probe: only the line count is checked above */ } else for (const line of rows.values()) if (line.some(cell => Math.abs(cell.h - line[0].h) > 1.5)) fail(where, `${g.kind} ${c}px two by two: the frames of a row have different heights`); continue; }
        if (!g.authored || c < 480) {
          // Three logos never leave one alone: one column under 640px, one row from there (tasks 13 and 14).
          const logoLine = g.n === 3 ? (c >= 640 ? 3 : 1) : rowLine(g.n, c);
          const want = { trio: c >= 640 ? 3 : 1, rowgrid: rowLine(g.n, c), logos: logoLine, swatches: c >= 640 ? 4 : c >= 480 ? 3 : 2 }[g.kind];
          if (want && g.perLine !== want) fail(where, `${g.kind} (${g.n}) in ${c}px has ${g.perLine} per line, expected ${want}`);
        }
        if (g.cells.length && g.perLine > 1) {
          if (g.uneq) { const k = g.cells.filter(Boolean); if (k.some(v => Math.abs(v.h - k[0].h) > 1.5)) fail(where, `${g.kind} ${c}px: frames of unequal widths differ in height`); }
          else if (g.authored) {
            // Authored spans: rows are packed by the spans, each row has its own size (a row of verticals next to a row of horizontals).
            const lines = new Map();
            for (const cell of g.cells.filter(Boolean)) { const key = [...lines.keys()].find(y => Math.abs(y - cell.y) < 2) ?? cell.y; lines.set(key, [...(lines.get(key) ?? []), cell]); }
            for (const line of lines.values()) sameSize(where, `${g.kind} ${c}px row`, line);
          } else sameSize(where, `${g.kind} ${c}px`, g.cells);
        }
        if (['logos', 'swatches'].includes(g.kind)) sameSize(where, `${g.kind} ${c}px`, g.cells);
      }
      for (const o of m.frameOverflow) fail(where, `${o.block}: a frame is ${o.frame}px wide in a ${o.cell}px cell`);
      tallText(where, m);
      for (const sp of m.splits) {
        if (sp.container >= 640 ? sp.stacked : !sp.stacked) fail(where, `split in ${sp.container}px is ${sp.stacked ? 'stacked' : 'side by side'}`);
        if (!sp.stacked && (sp.side === 'left') !== sp.imageLeftOfText) fail(where, `split image is on the wrong side (data-side ${sp.side})`);
      }
      // Quality rules: never drawn wider than 1.15x the largest file (SVG excluded); full width only for photographs
      // whose largest file is 1600px or more. (Widths of drawings and supporting frames are the layout rules of
      // `npm run case:layout-check`, a report, not a failure here.)
      for (const i of m.broken) {
        if (i.ok && i.rendered > i.largestW * 1.15 + 1) fail(where, `${i.src.split('/').pop()} drawn ${i.rendered.toFixed(0)}px wide, over 1.15x its ${i.largestW}px file`);
      }
      for (const f of m.fullFrames) {
        if (f.fit === 'full' && f.largestW < 1600) fail(where, `full-width image ${f.src.split('/').pop()} has a ${f.largestW}px file (needs 1600px)`);
      }
      // Grid edges: left edge of every frame and text column on a column start; right edge on a column end unless the
      // frame is held back by the 1.15x rule (then it stays pinned to its left line). The lines are those of the page
      // (its margin is the page gutter) and, up to 1440px, those of the overlay of scripts/dev/grid-overlay.js (margins
      // 32 or 16): above 1440px the page margin grows with the scene scale (34.5px at 1920) while the overlay keeps
      // 32. Skipped at 500px: tablet profile with a 12-column overlay but 4-column blocks (container under 480px).
      if (w !== 500) {
        const spec = m.clientWidth < 500 ? { n: 4, m: 16, g: 16 } : { n: 12, m: 32, g: 24 };
        if (w <= 1440 && Math.abs(m.margin - spec.m) > 0.5) fail(where, `page margin ${m.margin}px differs from the grid overlay margin ${spec.m}px`);
        spec.m = m.margin;
        const col = (m.clientWidth - 2 * spec.m - (spec.n - 1) * spec.g) / spec.n;
        const starts = Array.from({ length: spec.n }, (_, k) => spec.m + k * (col + spec.g));
        const ends = starts.map(x => x + col);
        const near = (v, list) => list.some(x => Math.abs(v - x) <= 1);
        for (const it of m.items) {
          if (!near(it.left, starts)) fail(where, `${it.block} ${it.cls}: left edge ${it.left.toFixed(1)}px is not on a grid line`);
          if (!it.capped && !near(it.right, ends)) fail(where, `${it.block} ${it.cls}: right edge ${it.right.toFixed(1)}px is not on a grid line`);
          // A phone: every frame and text column runs from the left page margin to the right one (16px), except the
          // two frames of an explicit mobile: "pair" (a frame held back by the 1.15x rule stays on the left margin).
          if (m.clientWidth < 500 && !it.mobilePair && !it.twoByTwo) {
            if (Math.abs(it.left - m.margin) > 1) fail(where, `${it.block} ${it.cls}: left edge ${it.left.toFixed(1)}px is not the page margin (${m.margin}px)`);
            if (!it.capped && Math.abs(it.right - (m.clientWidth - m.margin)) > 1) fail(where, `${it.block} ${it.cls}: right edge ${it.right.toFixed(1)}px is not the page margin (${m.clientWidth - m.margin}px)`);
          }
        }
      }
      checkCarousels(where, m);
      if (m.introPx !== null && m.introPx !== 16) fail(where, `chapter text is ${m.introPx}px, expected 16`);
      for (const i of m.broken) {
        if (!i.ok) fail(where, `image not loaded ${i.src}`);
        // The browser picked a file too small for its cell although a larger one exists: the sizes hint is wrong.
        else if (!i.largest && i.rendered > i.fileW * 1.15) fail(where, `${i.src.split('/').pop()} drawn ${i.rendered.toFixed(0)}px wide from a ${i.fileW}px file`);
      }
      await ctx.close();
    }
    // Container test: a 340px column on a 1440px screen behaves like a phone.
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); const p = await ctx.newPage();
    await load(p, url);
    const wide = await p.evaluate(probe); wide.carousels = await p.evaluate(probeCarousels);
    await p.addStyleTag({ content: '.kc-case-chapter{max-width:340px}' }); await settle(p);
    const narrow = await p.evaluate(probe); narrow.carousels = await p.evaluate(probeCarousels);
    const where = `${lang} 1440 screen, 340px column`;
    // The wide page must show the wide layouts of every block kind it has; in the 340px column the same blocks must
    // lay out as in a phone (4 columns): pairs and splits stacked. Block kinds a page does not
    // have are not required (Jane has no text-image; the example page has every block).
    if (wide.pairs.some(x => !x.authored && x.perLine !== 2)) fail(where, 'the full-width page does not show two-column pairs');
    if (wide.grids.some(g => g.kind === 'trio' && !g.authored) && !wide.grids.some(g => g.kind === 'trio' && g.perLine === 3)) fail(where, 'the full-width page does not show a three-column row');
    if (wide.splits.length && !wide.splits.some(x => !x.stacked)) fail(where, 'the full-width page does not show a side-by-side split');
    if (!narrow.pairs.every(x => x.perLine === (x.mobilePair ? 2 : 1))) fail(where, 'pairs in a 340px column are not one column (two only for mobile: pair)');
    // In the narrow column the AI episodes take layout C: the text under the frame (Problem and Method stand open on every screen since task 10).
    const stacked = await p.evaluate(probeEpisodes);
    if (stacked.some(c => c.episodes.some(e => e.copy.y < e.frame.bottom - .5 || e.frame.w > c.wrap + 1))) fail(where, 'ai-episode in a 340px column did not stack into layout C');
    if (!narrow.splits.every(x => x.stacked)) fail(where, 'split did not follow the 340px column');
    for (const g of narrow.grids) {
      if (g.container >= 480) continue;
      const phoneLine = g.kind === 'swatches' || g.mobilePair || g.twoByTwo ? 2 : 1;
      if (g.cells.length && g.perLine !== phoneLine) fail(where, `${g.kind} (${g.n}) in the 340px column has ${g.perLine} per line, expected ${phoneLine}`);
    }
    checkCarousels(where, narrow, { screenEdge: false });
    // Phone carousel (task 20.1) in the 340px column of a 900px-high window: the 80% limit does not bind, so the frame is
    // the column minus 20px.
    if (narrow.carousels.some(c => Math.abs(c.frames[0].w - (c.block.w - 20)) > 1)) fail(where, 'carousel in the 340px column is not the column minus 20px');
    rows.push({ lang, container: '340px column on 1440', pairs: narrow.pairs.map(x => x.perLine), grids: narrow.grids.map(g => `${g.kind}:${g.perLine}`) });
    await ctx.close();
  }
  // The windows of the AI episodes, some as a touch iPad.
  for (const lang of ['fr', 'en']) for (const [w, h, touch, layout] of EPISODE_WINDOWS) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, ...(touch ? { hasTouch: true, isMobile: true, userAgent: IPAD_UA } : {}) }); const p = await ctx.newPage();
    await load(p, `${BASE}${lang === 'fr' ? '' : '/en'}/cases/${CASE_ID}/`);
    const where = `${lang} ${w}x${h}${touch ? ' touch' : ''}`;
    const measured = await p.evaluate(probeEpisodes);
    checkEpisodes(measured, msg => fail(where, `ai-episode ${msg}`));
    // Task 7e: on a desktop (profile desktop, window from 1100px) the episodes are one row (layout R), whatever the old A / B window said.
    for (const m of measured) if (layout && m.episodes.length > 1 && layoutOf(m, 0) !== (m.profile === 'desktop' && w >= 1100 ? 'R' : layout)) fail(where, `ai-episode layout ${layoutOf(m, 0)} (group ${m.wrap.toFixed(1)}px), expected ${m.profile === 'desktop' && w >= 1100 ? 'R' : layout}`);
    const overflow = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (overflow > 0) fail(where, `overflow ${overflow}px`);
    await ctx.close();
  }
  // Low windows: the carousel only (its 80% rule and geometry).
  for (const lang of ['fr', 'en']) for (const [w, h] of CAROUSEL_LOW) {
    const ctx = await b.newContext({ viewport: { width: w, height: h } }); const p = await ctx.newPage();
    await load(p, `${BASE}${lang === 'fr' ? '' : '/en'}/cases/${CASE_ID}/`);
    checkCarousels(`${lang} ${w}x${h}`, { carousels: await p.evaluate(probeCarousels) });
    await ctx.close();
  }
  await b.close();
  // Source-limited frames: drawn wider than the largest file we have (never upscaled on disk), at 1x density.
  const soft = {};
  rows.filter(r => r.hero && r.hero.largest && r.hero.w > r.hero.fileW * 1.05).forEach(r => {
    const k = `${r.hero.src.split('/').pop()} (hero)`; soft[k] = Math.max(soft[k] ?? 0, +(r.hero.w / r.hero.fileW).toFixed(2));
  });
  rows.filter(r => r.broken).forEach(r => r.broken.filter(i => i.largest && i.rendered > i.fileW * 1.05).forEach(i => {
    const k = i.src.split('/').pop(); soft[k] = Math.max(soft[k] ?? 0, +(i.rendered / i.fileW).toFixed(2));
  }));
  const maxUp = Math.max(1, ...Object.values(soft));
  const summary = { viewports: SIZES.length * 2, lowCarouselWindows: CAROUSEL_LOW.length * 2, episodeWindows: EPISODE_WINDOWS.length * 2, containerTests: 2, columnBlockMeasures: columnBlocks, failures, carouselNotes, sourceLimitedFrames: soft, maxRenderedOverNatural: maxUp };
  if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify({ summary, rows }, null, 2) + '\n');
  console.log(`case blocks (${CASE_ID}): ${summary.viewports} viewports + ${summary.containerTests} container tests (FR+EN) + ${summary.lowCarouselWindows} low carousel windows + ${summary.episodeWindows} AI-episode windows + ${columnBlocks} column-block measures, ${failures.length} failure(s); ${Object.keys(soft).length} frame(s) drawn wider than their source file at 1x density, at most ${maxUp}× (soft on a wide screen, listed in the report)`);
  carouselNotes.forEach(n => console.log('NOTE carousel edge', n));
  failures.forEach(f => console.log('FAIL', f));
  process.exit(failures.length ? 1 : 0);
})();
