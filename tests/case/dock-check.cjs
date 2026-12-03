// Chapter dock QA on the example page, /cases/example/ and /en/cases/example/ (layout "dock"; CASE=<id> for another case in that layout; task 28, docs/case-format.md "Chapter dock").
// Usage: start `npm run test:serve`, then `node tests/case/dock-check.cjs [report.json]`.
// Env: BASE_URL (default http://127.0.0.1:8000), BROWSER=chromium|webkit (default chromium),
//      CHROME_PATH (chromium only; default macOS Google Chrome).
// At 11 sizes plus the column borders (1279, 1280, 767, 768, 600, 599), FR and EN: no horizontal scroll; the dock is hidden
// (and not focusable) on the first screen and in the Footer; shown from 45% of the window height; 58px high, 24px above the
// bottom edge; its width is whole page-grid columns (4 from 1280, 6 from 768, 8 from 600, the full width under 600, +-1px) and
// does not change with the title; "Me recruter" only from 600; the Navbar leaves with the dock and returns in the Footer;
// the current chapter follows the scroll. Then behaviour: the list (Escape, click outside, scroll, choice), the reading
// progress, the language link with the chapter anchor, the Navbar setting (hide / keep / down), the optional projects row
// in both states, keyboard, touch, and no console errors.
const pw = require('playwright');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const BASE = process.env.BASE_URL || 'http://127.0.0.1:8000';
const BROWSER = process.env.BROWSER || 'chromium';
// The dock belongs to layout "dock" (content/cases.json, `layout`); Jane is "split" on a desktop, so the dock is checked on the example page, which is kept on "dock" (task 8).
const CASE = process.env.CASE || 'example';
const SIZES = [[1920, 1080], [1440, 800], [1280, 720], [1194, 834], [1024, 768], [834, 1194], [768, 1024], [430, 932], [393, 852], [360, 740], [320, 640],
  [1279, 720], [767, 900], [600, 900], [599, 900]];
const failures = [];
const rows = [];
const check = (ok, message) => { if (!ok) failures.push(message); };
const near = (a, b, t = 1) => Math.abs(a - b) <= t;
const settle = p => p.waitForTimeout(350);
// A smooth scroll ends when the position stays the same for a while (WebKit is slower than Chromium).
const scrollSettled = async p => { let last = -1, still = 0; for (let i = 0; i < 100 && still < 4; i++) { await p.waitForTimeout(100); const y = await p.evaluate(() => scrollY); still = y === last ? still + 1 : 0; last = y; } };

const geometry = () => {
  const r = el => el.getBoundingClientRect();
  const chapter = document.querySelector('.kc-case-chapter');
  const cs = getComputedStyle(chapter);
  const left = r(chapter).left + parseFloat(cs.paddingLeft);
  const inner = r(chapter).width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  const gap = 24;
  const col = (inner - 11 * gap) / 12;
  const bar = r(document.querySelector('.kc-case-dock-bar'));
  const dock = document.querySelector('[data-kc-dock]');
  const nav = document.querySelector('.kc-responsive-nav');
  const hire = document.querySelector('.kc-case-dock-hire');
  const name = document.querySelector('[data-kc-dock-name]');
  return {
    hscroll: document.documentElement.scrollWidth > innerWidth,
    visibility: getComputedStyle(dock).visibility, opacity: getComputedStyle(dock).opacity,
    left: bar.left, width: bar.width, height: bar.height, bottomGap: innerHeight - bar.bottom,
    start: (bar.left - left) / (col + gap), span: (bar.width + gap) / (col + gap), inner, pageLeft: left,
    hireShown: getComputedStyle(hire).display !== 'none', navHidden: document.documentElement.hasAttribute('data-kc-nav-hidden'),
    navVisibility: getComputedStyle(nav).visibility, navTop: r(nav).top,
    num: document.querySelector('[data-kc-dock-num]').textContent, title: name.textContent,
    current: document.querySelector('[data-kc-dock-link][aria-current]')?.getAttribute('data-kc-dock-link') ?? null,
  };
};

(async () => {
  const type = pw[BROWSER];
  const browser = await type.launch(BROWSER === 'chromium' ? { executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' } : {});
  const render = await import(pathToFileURL(path.join(__dirname, '../../scripts/content/case-render.mjs')).href);
  const data = JSON.parse(fs.readFileSync(path.join(__dirname, `../../content/cases/${CASE}.json`), 'utf8'));

  for (const lang of ['fr', 'en']) {
    for (const [w, h] of SIZES) {
      const at = `${BROWSER} ${lang} ${w}x${h}`;
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
      const page = await ctx.newPage();
      const errors = [];
      page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
      page.on('pageerror', e => errors.push(String(e)));
      await page.goto(`${BASE}${lang === 'fr' ? '' : '/en'}/cases/${CASE}/`, { waitUntil: 'load' });
      await page.evaluate(() => document.fonts.ready);
      await settle(page);

      // First screen: hidden, not focusable, Navbar on top.
      let g = await page.evaluate(geometry);
      check(!g.hscroll, `${at}: horizontal scroll`);
      check(g.visibility === 'hidden', `${at}: the dock is not hidden on the first screen (${g.visibility})`);
      check(!g.navHidden && g.navVisibility === 'visible', `${at}: the Navbar is not on top on the first screen`);
      await page.focus('[data-kc-dock-open]').catch(() => {});
      check(await page.evaluate(() => document.activeElement !== document.querySelector('[data-kc-dock-open]')), `${at}: the hidden dock took the focus`);

      // The threshold: 45% of the window height.
      await page.evaluate(v => scrollTo(0, v), Math.round(h * 0.44)); await settle(page);
      check((await page.evaluate(geometry)).visibility === 'hidden', `${at}: the dock shows before 45%`);
      await page.evaluate(v => scrollTo(0, v), Math.round(h * 0.46) + 1); await settle(page);
      check((await page.evaluate(geometry)).visibility === 'visible', `${at}: the dock is not shown after 45%`);

      // Mid page: geometry.
      await page.evaluate(() => scrollTo(0, Math.round(document.documentElement.scrollHeight * 0.3))); await settle(page);
      g = await page.evaluate(geometry);
      rows.push({ at, ...g });
      check(g.visibility === 'visible' && g.opacity === '1', `${at}: the dock is not shown mid page`);
      check(near(g.height, 58), `${at}: the dock is ${g.height}px high, not 58`);
      check(near(g.bottomGap, 24), `${at}: the dock is ${g.bottomGap}px above the bottom edge, not 24`);
      const [start, span] = w >= 1280 ? [4, 4] : w >= 768 ? [3, 6] : w >= 600 ? [2, 8] : [0, 12];
      if (w >= 600) check(near(g.start, start, 0.05) && near(g.span, span, 0.05), `${at}: the dock is columns ${g.start.toFixed(2)}+${g.span.toFixed(2)}, expected ${start}+${span}`);
      else check(near(g.left, g.pageLeft) && near(g.width, g.inner), `${at}: on a phone the dock does not run from margin to margin`);
      check(g.hireShown === (w >= 600), `${at}: "Me recruter" is ${g.hireShown ? 'shown' : 'hidden'} at ${w}px`);
      check(g.navHidden && g.navVisibility === 'hidden', `${at}: the Navbar did not leave with the dock`);
      check(/^\d\d$/.test(g.num) && g.title.length > 0, `${at}: the dock shows no chapter (${g.num} ${g.title})`);

      // The width never follows the title.
      const widths = await page.evaluate(() => {
        const bar = document.querySelector('.kc-case-dock-bar'), name = document.querySelector('[data-kc-dock-name]');
        const out = [];
        for (const t of ['A', 'Résultat et enseignements, un titre bien trop long pour tenir dans le dock, jusqu’au bout']) { name.textContent = t; out.push(bar.getBoundingClientRect().width); }
        return out;
      });
      check(near(widths[0], widths[1], 0.5) && near(widths[0], g.width, 0.5), `${at}: the dock width follows the title (${widths.join(' / ')})`);
      // The chevron after the title: 16px, visible, not squeezed or cut, whatever the title.
      const arrows = await page.evaluate(() => {
        const bar = document.querySelector('.kc-case-dock-bar'), btn = document.querySelector('[data-kc-dock-open]'), name = document.querySelector('[data-kc-dock-name]'), a = btn.querySelector('.kc-case-dock-arrow'), lang = document.querySelector('.kc-case-dock-lang');
        const out = { present: !!a, hidden: a?.getAttribute('aria-hidden'), path: a?.querySelector('path')?.getAttribute('d'), stroke: a && getComputedStyle(a).stroke, w: a && a.getBoundingClientRect().width, h: a && a.getBoundingClientRect().height, opacity: a && getComputedStyle(a).opacity, flex: a && getComputedStyle(a).flexShrink, focusable: a?.getAttribute('focusable'), tag: a?.tagName.toLowerCase(), insideButton: !!a?.closest('button'), rows: [] };
        for (const t of ['Résultat et enseignements', 'Résultat et enseignements, un titre bien trop long pour tenir dans le dock, jusqu’au bout']) {
          name.textContent = t; const r = a.getBoundingClientRect(), b = btn.getBoundingClientRect(), n = name.getBoundingClientRect();
          out.rows.push({ w: r.width, inside: r.right <= b.right + 0.5 && r.left >= n.right - 0.5 && r.right <= lang.getBoundingClientRect().left, truncated: name.scrollWidth > name.clientWidth });
        }
        return out;
      });
      check(arrows.present && arrows.hidden === 'true' && arrows.tag === 'svg' && arrows.path === 'M3.5 10.5 8 6l4.5 4.5' && near(arrows.w, 16, 0.01) && near(arrows.h, 16, 0.01) && near(parseFloat(arrows.opacity), 0.75, 0.01) && arrows.flex === '0' && arrows.insideButton, `${at}: the chevron is missing or wrong (${JSON.stringify({ ...arrows, rows: undefined })})`);
      check(arrows.rows.every(r => r.inside && near(r.w, 16, 0.01)) && near(arrows.rows[0].w, arrows.rows[1].w, 0.01), `${at}: the chevron is squeezed or cut (${JSON.stringify(arrows.rows)})`);
      check(arrows.rows[1].truncated, `${at}: a very long title is not cut with an ellipsis`);
      await page.evaluate(() => window.dispatchEvent(new Event('scroll'))); await settle(page);

      // Footer: top within 80px of the bottom edge -> no dock; the Navbar is back once the Footer reaches the top.
      for (const [offset, shouldShow] of [[60, true], [100, false], [h - 40, false]]) {
        await page.evaluate(o => { const f = document.querySelector('[data-kc-footer-root]'); scrollTo(0, scrollY + f.getBoundingClientRect().top - (innerHeight - o)); }, offset);
        await settle(page);
        const f = await page.evaluate(`(() => ({ top: document.querySelector('[data-kc-footer-root]').getBoundingClientRect().top, ...(${geometry})() }))()`);
        // A page with "keep exploring" (task 9): that block stands above the Footer, so the dock is hidden here already (it hides when the
        // block's top comes within 80px of the bottom edge) while the Navbar stays away until the Footer comes.
        const hasNext = await page.evaluate(() => !!document.querySelector('[data-kc-next]'));
        const dockShould = shouldShow && !hasNext;
        check((f.visibility === 'visible') === dockShould, `${at}: footer top ${Math.round(f.top)} (window ${h}): dock ${f.visibility}, expected ${dockShould ? 'visible' : 'hidden'}`);
        // The Navbar returns when the Footer reaches the top of the window (task 9; before, it stood on the last chapter or the cards).
        const navH = await page.evaluate(() => document.querySelector('.kc-responsive-nav').offsetHeight);
        check(f.navHidden === (f.top > navH), `${at}: footer top ${Math.round(f.top)}: the Navbar is ${f.navHidden ? 'away' : 'on top'}, expected ${f.top > navH ? 'away' : 'on top'}`);
      }
      await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await settle(page);
      g = await page.evaluate(geometry);
      check(g.visibility === 'hidden' && !g.navHidden, `${at}: at the very end the dock must be hidden and the Navbar back`);

      // Current chapter: the last one whose top is at most 200px from the top.
      const ids = await page.evaluate(() => [...document.querySelectorAll('[data-kc-dock-link]')].map(a => a.getAttribute('data-kc-dock-link')));
      for (const k of [1, ids.length - 1]) {
        for (const [line, expect] of [[150, ids[k]], [260, ids[k - 1]]]) {
          await page.evaluate(([id, l]) => { const s = document.getElementById('chapter-' + id); scrollTo(0, scrollY + s.getBoundingClientRect().top - l); }, [ids[k], line]);
          await settle(page);
          const cur = await page.evaluate(() => document.querySelector('[data-kc-dock-link][aria-current]')?.getAttribute('data-kc-dock-link'));
          check(cur === expect, `${at}: chapter ${k + 1} top at ${line}px: current is ${cur}, expected ${expect}`);
        }
      }
      check(errors.length === 0, `${at}: console errors: ${errors.join(' | ')}`);
      await ctx.close();
    }
  }

  // ---------- Behaviour (FR 1440x800 unless noted) ----------
  const open = async (lang = '', viewport = { width: 1440, height: 800 }, extra = {}) => {
    const ctx = await browser.newContext({ viewport, ...extra });
    const page = await ctx.newPage();
    const errors = [];
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', e => errors.push(String(e)));
    await page.goto(`${BASE}${lang}/cases/${CASE}/`, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() => scrollTo(0, 3000)); await settle(page);
    return { ctx, page, errors };
  };
  const listOpen = page => page.evaluate(() => !document.querySelector('[data-kc-dock-sheet]').hidden);

  {
    const at = `${BROWSER} list`;
    const { ctx, page, errors } = await open('', { width: 1440, height: 800 }, { reducedMotion: 'reduce' });
    check(!(await listOpen(page)), `${at}: the list is open at the start`);
    await page.click('[data-kc-dock-open]'); await settle(page);
    const o = await page.evaluate(() => { const s = document.querySelector('[data-kc-dock-sheet]').getBoundingClientRect(), b = document.querySelector('.kc-case-dock-bar').getBoundingClientRect(); return { open: !document.querySelector('[data-kc-dock-sheet]').hidden, expanded: document.querySelector('[data-kc-dock-open]').getAttribute('aria-expanded'), controls: document.querySelector('[data-kc-dock-open]').getAttribute('aria-controls'), sheetW: s.width, barW: b.width, sheetBottom: s.bottom, barTop: b.top, sheetH: s.height, rows: document.querySelectorAll('.kc-case-dock-link').length, title: document.querySelector('.kc-case-dock-title').textContent, rowH: document.querySelector('.kc-case-dock-link').getBoundingClientRect().height }; });
    check(o.open && o.expanded === 'true' && o.controls === 'kc-case-dock-sheet', `${at}: the button does not open the list (${JSON.stringify(o)})`);
    const turned = await page.evaluate(() => getComputedStyle(document.querySelector('.kc-case-dock-arrow')).transform);
    check(turned === 'matrix(-1, 0, 0, -1, 0, 0)', `${at}: the chevron does not turn over while the list is open (${turned})`);
    check(near(o.sheetW, o.barW), `${at}: the list is ${o.sheetW}px wide, the dock ${o.barW}`);
    check(o.sheetBottom <= o.barTop, `${at}: the list is not above the dock`);
    check(o.sheetH <= 800 - 160 + 1, `${at}: the list is ${o.sheetH}px high, more than the window minus 160`);
    check(o.rows >= 2 && near(o.rowH, 44, 0.5), `${at}: rows ${o.rows}, ${o.rowH}px high`);
    check(await page.evaluate(() => !!document.querySelector('.kc-case-dock-link[aria-current]')), `${at}: no current chapter in the list`);
    await page.keyboard.press('Escape'); await settle(page);
    check(await page.evaluate(() => getComputedStyle(document.querySelector('.kc-case-dock-arrow')).transform) === 'none', `${at}: the chevron does not turn back when the list closes`);
    check(!(await listOpen(page)) && await page.evaluate(() => document.activeElement === document.querySelector('[data-kc-dock-open]')), `${at}: Escape does not close the list and return the focus to the chapter button`);
    await page.click('[data-kc-dock-open]'); await page.mouse.click(40, 300); await settle(page);
    check(!(await listOpen(page)), `${at}: a click outside does not close the list`);
    await page.click('[data-kc-dock-open]'); await page.mouse.wheel(0, 300); await settle(page);
    check(!(await listOpen(page)), `${at}: a scroll of 300px does not close the list`);
    // A choice closes the list and scrolls to the chapter, a step below the top edge.
    await page.click('[data-kc-dock-open]');
    const target = await page.evaluate(() => document.querySelectorAll('[data-kc-dock-link]')[2].getAttribute('data-kc-dock-link'));
    await page.click('.kc-case-dock-link >> nth=2'); await settle(page);
    const top = await page.evaluate(id => document.getElementById('chapter-' + id).getBoundingClientRect().top, target);
    check(!(await listOpen(page)), `${at}: a choice does not close the list`);
    check(near(top, 24, 2), `${at}: the chosen chapter stands ${top}px from the top, expected 24`);
    // Progress.
    const p = await page.evaluate(() => ({ v: parseFloat(getComputedStyle(document.querySelector('.kc-case-dock-progress')).getPropertyValue('--kc-dock-progress')), y: scrollY, max: document.documentElement.scrollHeight - innerHeight }));
    check(near(p.v, p.y / p.max, 0.01), `${at}: progress ${p.v} for ${p.y}/${p.max}`);
    check(errors.length === 0, `${at}: console errors ${errors.join(' | ')}`);
    await ctx.close();
  }

  // Smooth scroll (no reduced motion) and the keyboard.
  {
    const at = `${BROWSER} keyboard`;
    const { ctx, page } = await open('', { width: 1440, height: 800 });
    await page.focus('[data-kc-dock-open]'); await page.keyboard.press('Enter'); await settle(page);
    check(await listOpen(page), `${at}: Enter does not open the list`);
    check(await page.evaluate(() => document.activeElement?.matches('.kc-case-dock-link[aria-current]')), `${at}: the focus does not go to the current chapter`);
    await page.keyboard.press('Tab'); await page.keyboard.press('Enter');
    await scrollSettled(page);
    check(!(await listOpen(page)), `${at}: choosing a chapter with the keyboard does not close the list`);
    const topNow = await page.evaluate(() => { const a = document.querySelector('.kc-case-dock-link[aria-current]'); return document.getElementById(a.getAttribute('href').slice(1)).getBoundingClientRect().top; });
    check(topNow >= 0 && topNow <= 230, `${at}: after a smooth scroll the chapter is ${topNow}px from the top`);
    await page.focus('[data-kc-dock-open]'); await page.keyboard.press('Enter'); await page.keyboard.press('Tab'); await page.keyboard.press('Shift+Tab'); await page.keyboard.press('Escape');
    check(!(await listOpen(page)), `${at}: Escape does not close the list`);
    // Tab out of an open list closes it.
    await page.focus('[data-kc-dock-open]'); await page.keyboard.press('Enter');
    for (let i = 0; i < 12; i++) await page.keyboard.press('Tab');
    check(!(await listOpen(page)), `${at}: the list stays open when the focus leaves the dock`);
    await ctx.close();
  }

  // Links shared with the page: language (with the chapter anchor) and "Me recruter".
  for (const [lang, other] of [['', '/en'], ['/en', '']]) {
    const at = `${BROWSER} links ${lang || '/fr'}`;
    const { ctx, page } = await open(lang, { width: 1440, height: 800 }, { reducedMotion: 'reduce' });
    const l = await page.evaluate(() => ({
      href: document.querySelector('.kc-case-dock-lang').getAttribute('href'), label: document.querySelector('.kc-case-dock-lang').getAttribute('aria-label'), text: document.querySelector('.kc-case-dock-lang').textContent.trim(),
      hasAttr: document.querySelector('.kc-case-dock-lang').hasAttribute('data-kc-language-switch') && document.querySelector('.kc-case-dock-lang').hasAttribute('data-kc-switch-to'),
      hire: document.querySelector('.kc-case-dock-hire').getAttribute('href'), navHire: document.querySelector('[data-kc-nav-hire]').getAttribute('href'),
      hireLabel: document.querySelector('.kc-case-dock-hire').getAttribute('aria-label'), navHireLabel: document.querySelector('[data-kc-nav-hire]').getAttribute('aria-label'), hireText: document.querySelector('.kc-case-dock-hire').textContent,
      lang: document.querySelector('.kc-case-dock-lang').getBoundingClientRect(), hireBox: document.querySelector('.kc-case-dock-hire').getBoundingClientRect(),
      cur: document.querySelector('[data-kc-dock-link][aria-current]').getAttribute('data-kc-dock-link'),
    }));
    check(l.hasAttr && l.href === `${other}/cases/${CASE}/`, `${at}: the language link is ${l.href}`);
    l.label = l.label.replace(/[\u00a0\u202f]/g, ' '); // French typography puts no-break spaces before ":" and "—"
    check(l.label === (lang === '' ? 'FR — Langue actuelle : français. Passer en anglais.' : 'EN — Current language: English. Switch to French.') && l.text === (lang === '' ? 'FR' : 'EN'), `${at}: language label "${l.label}" / text "${l.text}"`);
    check(l.hire === l.navHire && l.hireLabel === l.navHireLabel, `${at}: "Me recruter" does not match the Navbar's link`);
    check(l.hireText === (lang === '' ? 'Me recruter' : 'Hire me'), `${at}: hire text "${l.hireText}"`);
    check(near(l.lang.width, 44) && near(l.lang.height, 44) && near(l.hireBox.height, 44), `${at}: controls are not 44px (${l.lang.width}x${l.lang.height}, ${l.hireBox.height})`);
    await Promise.all([page.waitForURL(u => u.pathname === `${other}/cases/${CASE}/`, { timeout: 8000 }), page.click('.kc-case-dock-lang')]);
    check(page.url().endsWith(`${other}/cases/${CASE}/#chapter-${l.cur}`), `${at}: after the language switch the URL is ${page.url()}, expected the anchor #chapter-${l.cur}`);
    await settle(page);
    const t = await page.evaluate(id => document.getElementById('chapter-' + id).getBoundingClientRect().top, l.cur);
    check(t >= -2 && t < 200, `${at}: the paired page does not open on the chapter (top ${t})`);
    await ctx.close();
  }

  // Navbar setting: hide / keep / down.
  {
    const at = `${BROWSER} navMode`;
    const { ctx, page } = await open('', { width: 1440, height: 800 }, { reducedMotion: 'reduce' });
    const state = () => page.evaluate(() => ({ hidden: document.documentElement.hasAttribute('data-kc-nav-hidden'), dock: getComputedStyle(document.querySelector('[data-kc-dock]')).visibility }));
    await page.evaluate(() => document.querySelector('[data-kc-dock]').setAttribute('data-nav-mode', 'keep')); await page.mouse.wheel(0, 200); await settle(page);
    let s = await state(); check(!s.hidden && s.dock === 'visible', `${at}: keep: the Navbar must stay on top (${JSON.stringify(s)})`);
    await page.evaluate(() => document.querySelector('[data-kc-dock]').setAttribute('data-nav-mode', 'down')); await page.mouse.wheel(0, 300); await settle(page);
    s = await state(); check(s.hidden, `${at}: down: the Navbar must leave while scrolling down`);
    await page.mouse.wheel(0, -300); await settle(page);
    s = await state(); check(!s.hidden, `${at}: down: the Navbar must return while scrolling up`);
    await page.evaluate(() => document.querySelector('[data-kc-dock]').setAttribute('data-nav-mode', 'hide')); await page.mouse.wheel(0, 10); await settle(page);
    s = await state(); check(s.hidden, `${at}: hide: the Navbar must leave while the dock is shown`);
    await ctx.close();
  }

  // The optional projects row: off in the page, on in a rendered copy.
  {
    const at = `${BROWSER} projects row`;
    const { ctx, page } = await open('', { width: 1440, height: 800 }, { reducedMotion: 'reduce' });
    check(await page.evaluate(() => !document.querySelector('.kc-case-dock-more') && !document.querySelector('[data-kc-dock-top]')), `${at}: with the flag off the row must not be in the HTML`);
    const html = id => render.renderCaseContent(data, id, { escapeText: s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'), escapeAttribute: s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;'), manifest: {},
      dock: { projectsLink: true, projectsHref: { fr: '/projets/', en: '/en/projects/' }, navMode: 'hide', hire: { href: 'mailto:x@example.com', label: 'x' }, lang: { href: `/en/cases/${CASE}/`, label: 'x', text: 'EN' } } }).html;
    const row = (html('fr').match(/<div class="kc-case-dock-more">[\s\S]*?<\/div>/) || [])[0];
    check(!!row && row.includes('href="/projets/"') && row.includes('Tous les projets') && row.includes('Retour en haut'), `${at}: the rendered row is missing or wrong`);
    const rowEn = (html('en').match(/<div class="kc-case-dock-more">[\s\S]*?<\/div>/) || [])[0];
    check(!!rowEn && rowEn.includes('href="/en/projects/"') && rowEn.includes('All projects') && rowEn.includes('Back to top'), `${at}: the rendered English row is missing or wrong`);
    await page.evaluate(r => document.querySelector('.kc-case-dock-sheet').insertAdjacentHTML('beforeend', r), row);
    await page.click('[data-kc-dock-open]'); await settle(page);
    const m = await page.evaluate(() => { const a = [...document.querySelectorAll('.kc-case-dock-more a')].map(e => e.getBoundingClientRect()); const l = a[0], r = a[1]; const sheet = document.querySelector('.kc-case-dock-sheet').getBoundingClientRect(); return { n: a.length, h: a.map(x => x.height), leftIsLeft: l && l.left < r.left, inside: a.every(x => x.left >= sheet.left && x.right <= sheet.right) }; });
    check(m.n === 2 && m.h.every(x => x >= 44) && m.leftIsLeft && m.inside, `${at}: the row is not two 44px links, left and right (${JSON.stringify(m)})`);
    await page.click('[data-kc-dock-top]'); await page.waitForTimeout(500);
    check(!(await listOpen(page)) && (await page.evaluate(() => scrollY)) <= 2, `${at}: "Retour en haut" does not close the list and scroll to the top`);
    await ctx.close();
  }

  // Touch: tap opens the list, no hover needed.
  {
    const at = `${BROWSER} touch`;
    const { ctx, page } = await open('', { width: 393, height: 852 }, { hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
    await page.tap('[data-kc-dock-open]'); await settle(page);
    check(await listOpen(page), `${at}: a tap does not open the list`);
    await page.tap('.kc-case-dock-link >> nth=1'); await settle(page);
    check(!(await listOpen(page)), `${at}: a tap on a chapter does not close the list`);
    await ctx.close();
  }

  await browser.close();
  const out = process.argv[2];
  if (out) fs.writeFileSync(out, JSON.stringify({ browser: BROWSER, rows, failures }, null, 1));
  console.log(failures.length ? `FAILED ${failures.length}:\n- ${failures.join('\n- ')}` : `OK: dock checks passed (${BROWSER}, ${rows.length} pages and the behaviour checks)`);
  process.exit(failures.length ? 1 : 0);
})();
