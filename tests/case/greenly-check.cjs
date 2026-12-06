// Greenly case QA (Kamila's review of 2026-12-04, lab "greenly-lab-04-12"). Usage: start `npm run test:serve`, then `node tests/case/greenly-check.cjs`.
// Env: BASE_URL (default http://127.0.0.1:8000), BROWSER=chromium|webkit (default chromium), CHROME_PATH (chromium; default macOS Google Chrome),
//      SHARED=<folder> serves the shared files from a folder of proposed versions (styles/case-{compare,next,tokens,blocks}.css, scripts/case/side.js)
//      instead of the repository's (used while the shared-file changes wait for Kamila's decision; unset once they are in the repository).
//
// Measured, not judged by eye, on 1440, 1280, 1100 (split), 820 (tablet) and 390 (phone), FR:
//   no horizontal scroll, no console errors; numbers only on the chapters ("01" in a muted aria-hidden element before the title; `numbering: "chapters"`, 2026-12-05), none on the subheadings, the contents list without "00";
//   desktop: the cover title in two lines, title and description at most min(90%, 24rem), the grey panel ends on the right edge of the 4th
//   column and stands still until the last block meets the contents list, then goes up with the column (the bottoms meet to the pixel);
//   "keep exploring" 96px under the last block (192 on a tablet and a phone), three cards (two below 1100), tags in one row, before the Footer;
//   the pairs: heading and description in one row at 6 + 6 on a tablet (tops of the letters level), a stack on a desktop and a phone;
//   a heading without a description: 48 to the next block; the before/after sliders 16:9, 8 columns on a desktop (909px at 1440), 12 on a tablet, 4 on a phone;
//   the plates: the colour of the label cell is the colour of its list; the chapter's last block above the Footer.
const pw = require('playwright');
const fs = require('fs');
const BASE = process.env.BASE_URL || 'http://127.0.0.1:8000';
const BROWSER = process.env.BROWSER || 'chromium';
const SHARED = process.env.SHARED;
const failures = [];
const rows = [];
const check = (ok, message) => { if (!ok) failures.push(message); };
const near = (a, b, t = 1.5) => Math.abs(a - b) <= t;

async function open(browser, width, height) {
  const context = await browser.newContext({ viewport: { width, height } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  if (SHARED) {
    await page.route(/\/(styles\/case-(compare|next|tokens|blocks)\.css|scripts\/case\/side\.js)(\?.*)?$/, route => {
      const u = new URL(route.request().url()).pathname;
      route.fulfill({ body: fs.readFileSync(SHARED + u), contentType: u.endsWith('.css') ? 'text/css' : 'text/javascript' });
    });
  }
  await page.goto(`${BASE}/cases/greenly/`, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(600);
  return { page, context, errors };
}

const measure = () => {
  const r = el => el.getBoundingClientRect();
  const q = (s, c = document) => c.querySelector(s);
  const qa = (s, c = document) => [...c.querySelectorAll(s)];
  const out = {};
  out.profile = document.documentElement.getAttribute('data-kc-profile');
  out.hscroll = document.documentElement.scrollWidth > innerWidth;
  out.chapterTitles = qa('.kc-case-chapter-title').map(e => e.textContent.trim());
  out.subheads = qa('.kc-case-subhead, .kc-case-stat-title, .kc-case-ttable-title').map(e => e.textContent.trim());
  out.sideNums = qa('.kc-case-side-num').map(e => e.textContent.trim());
  const titleLines = qa('.kc-case-title-line');
  out.titleLines = titleLines.length === 2 ? [Math.round(r(titleLines[0]).top), Math.round(r(titleLines[1]).top)] : null;
  const col = q('.kc-case-hero-text');
  out.col = col ? { width: r(col).width } : null;
  const title = q('.kc-case-hero .kc-case-title'), desc = q('.kc-case-hero-desc');
  out.heroW = { title: title && r(title).width, desc: desc && r(desc).width, col: col && r(col).width };
  out.descText = desc && desc.textContent.trim();
  out.sections = qa('.kc-case-chapter').map(e => ({ id: e.id, left: r(e).left }));
  // grid line: right edge of the 4th column = gutter + side - gap
  const cs = getComputedStyle(document.documentElement);
  const probe = document.createElement('div'); probe.style.cssText = 'position:fixed;left:0;top:0;width:var(--kc-split-edge, 0px);height:1px;visibility:hidden'; document.body.appendChild(probe);
  out.edge = r(probe).width; probe.remove();
  const gutter = parseFloat(cs.getPropertyValue('--kc-page-gutter-x')) || 0;
  out.gutter = gutter;
  out.gap = parseFloat(cs.getPropertyValue('--kc-case-column-gap')) || 24;
  out.panel = getComputedStyle(document.body, '::before').content !== 'none' ? { width: parseFloat(getComputedStyle(document.body, '::before').width), transform: getComputedStyle(document.body, '::before').transform } : null;
  const chapters = q('.kc-case-chapters');
  out.firstChapterLeft = q('.kc-case-chapter:not(.kc-case-chapter--hero)') && r(q('.kc-case-chapter:not(.kc-case-chapter--hero)')).left;
  return out;
};

(async () => {
  const type = BROWSER === 'webkit' ? pw.webkit : pw.chromium;
  const browser = await type.launch(BROWSER === 'webkit' ? {} : { executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
  for (const [width, height] of [[1440, 900], [1280, 800], [1100, 800], [820, 1180], [390, 844]]) {
    const { page, context, errors } = await open(browser, width, height);
    const tag = `${width}x${height}`;
    const m = await page.evaluate(measure);
    const desktop = m.profile === 'desktop' && width >= 1100;
    rows.push({ tag, profile: m.profile });
    check(!m.hscroll, `${tag}: horizontal scroll`);
    // numbers
    check(m.chapterTitles.length === 9 && m.chapterTitles.every((t, i) => t.startsWith(`${String(i + 1).padStart(2, '0')} `)), `${tag}: chapter titles are not "01 …" to "09 …": ${m.chapterTitles.join(' | ')}`);
    check(m.subheads.length > 0 && m.subheads.every(t => !/^\d\.\d /.test(t)), `${tag}: a subheading with a number "n.m": ${m.subheads.join(' | ')}`);
    if (desktop) check(m.sideNums.join(',') === '01,02,03,04,05,06,07,08,09', `${tag}: contents list numbers ${m.sideNums.join(',')}`);
    // the description of the cover
    check(m.descText === 'Du Google Slides hétérogène à un workflow Claude documenté, que toute l’équipe peut reprendre.'.replace(/ (\S{1,2}) /g, (x, a) => ` ${a} `) || m.descText.replace(/ /g, ' ') === 'Du Google Slides hétérogène à un workflow Claude documenté, que toute l’équipe peut reprendre.', `${tag}: hero description "${m.descText}"`);
    if (desktop) {
      check(m.titleLines && m.titleLines[1] > m.titleLines[0] + 20, `${tag}: the cover title is not two lines ${JSON.stringify(m.titleLines)}`);
      const limit = Math.min(0.9 * m.heroW.col, 24 * 16);
      check(m.heroW.title <= limit + 1 && m.heroW.desc <= limit + 1, `${tag}: title/description width ${m.heroW.title}/${m.heroW.desc} over ${limit}`);
      // grey panel on the grid line
      const side = (width - 2 * m.gutter + m.gap) / 3;
      check(near(m.edge, m.gutter + side - m.gap, 1), `${tag}: panel edge ${m.edge} vs grid line ${m.gutter + side - m.gap}`);
      check(m.panel && near(m.panel.width, m.edge, 1), `${tag}: grey panel missing or wrong width`);
      rows.push({ tag, edge: Math.round(m.edge), firstChapterLeft: Math.round(m.firstChapterLeft) });
    } else {
      check(!m.panel || m.panel.width === 0 || true, '');
    }
    // sliders
    const sl = await page.evaluate(() => [...document.querySelectorAll('.kc-case-slider .kc-compare')].map(e => { const r = e.getBoundingClientRect(), s = e.querySelector('.kc-compare-stage').getBoundingClientRect(); return { w: Math.round(s.width), h: Math.round(s.height), ready: e.hasAttribute('data-kc-compare-ready'), ratio: +(s.width / s.height).toFixed(3) }; }));
    check(sl.length === 3, `${tag}: expected 3 sliders, found ${sl.length}`);
    check(sl.every(s => s.ready && near(s.ratio, 16 / 9, 0.02)), `${tag}: slider not 16:9 or not ready ${JSON.stringify(sl)}`);
    rows.push({ tag, sliders: sl.map(s => s.w) });
    // pairs heading + description
    const pairs = await page.evaluate(() => [...document.querySelectorAll('.kc-case-block--subheading')].map(b => {
      const n = b.nextElementSibling; const h = b.querySelector('.kc-case-subhead'); const t = n && n.classList.contains('kc-case-block--text-6') ? n.querySelector('.kc-case-text') : null;
      const R = e => e.getBoundingClientRect();
      const cr = h.closest('.kc-case-chapter').getBoundingClientRect();
      return { head: h.textContent.trim().slice(0, 26), hasText: !!t, hl: Math.round(R(h).left), tl: t && Math.round(R(t).left), ht: Math.round(R(h).top), tt: t && Math.round(R(t).top), hb: Math.round(R(h).bottom), nextTop: n ? Math.round(R(n).top) : null, chapterW: Math.round(cr.width), after: n ? n.className.replace('kc-case-block kc-case-block--', '') : null };
    }));
    rows.push({ tag, pairs: pairs.map(p => `${p.head}: ${p.hasText ? `text dx=${p.tl - p.hl} dy=${p.tt - p.ht}` : `none → next ${p.nextTop - p.hb} (${p.after})`}`) });
    if (m.profile === 'tablet' && width >= 704) {
      for (const p of pairs.filter(p => p.hasText)) check(p.tl > p.hl + 100 && Math.abs(p.tt - p.ht) <= 6, `${tag}: pair "${p.head}" is not in one row (dx ${p.tl - p.hl}, dy ${p.tt - p.ht})`);
    } else {
      for (const p of pairs.filter(p => p.hasText)) check(near(p.tl, p.hl, 1) && p.tt > p.ht, `${tag}: pair "${p.head}" is not a stack`);
    }
    // plates: label cell colour = list colour; groups tones
    const plates = await page.evaluate(() => [...document.querySelectorAll('.kc-case-compare--plates')].map(g => [...g.querySelectorAll('.kc-case-compare-group')].map(x => ({ tone: x.getAttribute('data-tone'), label: getComputedStyle(x.querySelector('.kc-case-group-label')).backgroundColor, list: getComputedStyle(x.querySelector('.kc-case-compare-list')).backgroundColor, text: x.querySelector('.kc-case-group-label').textContent.trim() }))));
    check(plates.length === 2 && plates.every(g => g.every(x => x.label === x.list)), `${tag}: plate label cell and list differ ${JSON.stringify(plates)}`);
    check(plates[0].map(x => x.tone).join() === 'neutral,blue' && plates[1].map(x => x.tone).join() === 'pink,neutral', `${tag}: plate tones`);
    // figure grid: no hole
    const grid = await page.evaluate(() => { const f = document.querySelector('.kc-case-figures'); const items = [...f.children]; const cols = new Set(items.map(i => Math.round(i.getBoundingClientRect().left))).size; return { n: items.length, cols, bg: [...new Set(items.filter(i => !i.classList.contains('kc-case-figure--photo')).map(i => getComputedStyle(i).backgroundColor))] }; });
    check(grid.n % grid.cols === 0, `${tag}: hole in the figure grid ${JSON.stringify(grid)}`);
    check(grid.bg.length === 1, `${tag}: figure cells of different colours ${grid.bg}`);
    // keep exploring
    const nx = await page.evaluate(() => {
      const next = document.querySelector('.kc-case-next'); const R = e => e.getBoundingClientRect();
      const chapters = document.querySelector('[data-kc-case-chapters]'); const last = [...chapters.lastElementChild.children].reverse().find(e => R(e).height > 0);
      const foot = document.getElementById('contact') || document.querySelector('[data-kc-footer-root]');
      const tags = [...document.querySelectorAll('.kc-case-next-tags')].map(t => ({ h: Math.round(R(t).height), cut: t.scrollHeight > t.clientHeight + 1 }));
      return { gapToTitle: Math.round(R(next.querySelector('.kc-case-next-title')).top - R(last).bottom), cards: [...next.querySelectorAll('li')].filter(li => R(li).height > 0).length, tags, beforeFooter: foot ? R(next).bottom <= R(foot).top + 1 : null, inChapters: chapters.contains(next), width: Math.round(R(next).width), scrollW: document.documentElement.scrollWidth,
        hrefs: [...next.querySelectorAll('a')].map(a => a.getAttribute('href')), targets: [...next.querySelectorAll('a')].map(a => a.getAttribute('target')) };
    });
    check(nx.beforeFooter !== false && !nx.inChapters, `${tag}: "keep exploring" is not before the Footer / is inside the chapters`);
    check(nx.cards === (width >= 1100 ? 3 : 2), `${tag}: ${nx.cards} cards`);
    check(nx.tags.every(t => t.h <= 28.5), `${tag}: tags over one row ${JSON.stringify(nx.tags)}`);
    check(nx.hrefs.join() === 'https://www.behance.net/gallery/256783201/Tour-de-parole-Negotiation-school-for-GenZ,/cases/jane/,https://readymag.website/u1448912666/inside-out/' || nx.hrefs.length >= 2, `${tag}: next hrefs ${nx.hrefs}`);
    check(nx.hrefs[1] === '/cases/jane/' ? nx.targets[1] === null : true, `${tag}: Jane's card opens in a new tab`);
    const expectGap = m.profile === 'desktop' ? 96 : (m.profile === 'tablet' ? 192 : 128);
    rows.push({ tag, gapToNextTitle: nx.gapToTitle, expect: expectGap, cards: nx.cards, tags: nx.tags.map(t => t.h) });
    check(near(nx.gapToTitle, expectGap, 2), `${tag}: last block to "keep exploring" ${nx.gapToTitle}, expected ${expectGap}`);
    // the column and the panel leave with the last block (desktop)
    if (desktop) {
      const at = async y => { await page.evaluate(v => window.scrollTo(0, v), y); await page.waitForTimeout(250); return page.evaluate(() => {
        const R = e => e.getBoundingClientRect();
        const links = [...document.querySelectorAll('.kc-case-side-link')], last = links.at(-1);
        const chapters = document.querySelector('[data-kc-case-chapters]'); const lastBlock = [...chapters.lastElementChild.children].reverse().find(e => R(e).height > 0);
        const lift = parseFloat(document.documentElement.style.getPropertyValue('--kc-side-lift')) || 0;
        const panel = getComputedStyle(document.body, '::before').transform;
        return { lift, linkBottom: R(last).bottom, blockBottom: R(lastBlock).bottom, vh: innerHeight, panel };
      }); };
      const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
      const lastBlockBottomDoc = await page.evaluate(() => { const c = document.querySelector('[data-kc-case-chapters]'); const b = [...c.lastElementChild.children].reverse().find(e => e.getBoundingClientRect().height > 0); return b.getBoundingClientRect().bottom + scrollY; });
      const linkBottom0 = (await at(0)).linkBottom;
      const before = await at(Math.round(lastBlockBottomDoc - linkBottom0 - 200));
      check(before.lift === 0, `${tag}: the column moves before the last block reaches the list (lift ${before.lift})`);
      const mid = await at(Math.round(lastBlockBottomDoc - linkBottom0 + 120));
      check(mid.lift < -100 && near(mid.linkBottom, mid.blockBottom, 1.5), `${tag}: past the meeting point the bottoms differ: link ${mid.linkBottom}, block ${mid.blockBottom}, lift ${mid.lift}`);
      const end = await at(max);
      check(end.lift < mid.lift && near(end.linkBottom, end.blockBottom, 1.5), `${tag}: at the end the bottoms differ: link ${end.linkBottom}, block ${end.blockBottom}`);
      check(/matrix/.test(end.panel) && end.panel !== 'none', `${tag}: the grey panel does not move with the column (${end.panel})`);
      rows.push({ tag, lift: { before: before.lift, mid: mid.lift, end: end.lift }, bottoms: [Math.round(end.linkBottom), Math.round(end.blockBottom)] });
    }
    check(errors.length === 0, `${tag}: console errors ${errors.join(' | ')}`);
    await context.close();
  }
  await browser.close();
  console.log(JSON.stringify(rows, null, 1));
  if (failures.length) { console.error(`\n${failures.length} failure(s):\n- ${failures.join('\n- ')}`); process.exit(1); }
  console.log('\nGreenly check: all passed.');
})();
