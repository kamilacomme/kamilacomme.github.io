// Cover (hero-reveal) QA on /cases/jane/ and /en/cases/jane/ (task 27, docs/case-format.md "hero-reveal").
// Usage: start `npm run test:serve`, then `node tests/case/hero-check.cjs [report.json]`.
// Env: BASE_URL (default http://127.0.0.1:8000), BROWSER=chromium|webkit (default chromium),
//      CHROME_PATH (chromium only; default macOS Google Chrome).
// Checks at 11 sizes: no horizontal scroll; tag rows (2; 3 on 600-1099px; 1 in a desktop window under 761px high); "+N" only when
// needed; the title size by width (40 in the desktop split column, 56 in the dock layout / 48 / 32); text beside the photo from
// 600px, photo 4:5 on a tablet and a phone, a phone column inside the 16px margins; no console errors. Then behaviour: "+N" opens
// everything, moves focus to the list and stays open after a resize; the Scroll cursor shows over the photo only (not over text,
// tags, or after a scroll) and a click scrolls to innerHeight - 160; no cursor for touch. Task 34 (2026-12-09): the cover geometry
// (12-column positions, 3:2 tablet photo, 56px desktop title) was removed from here: the cover is now the split column / 6 + 6 /
// one column of docs/case-format.md, checked by split-check.cjs.
const pw = require('playwright');
const fs = require('fs');
const BASE = process.env.BASE_URL || 'http://127.0.0.1:8000';
const BROWSER = process.env.BROWSER || 'chromium';
const SIZES = [[1920, 1080], [1440, 800], [1280, 720], [1194, 834], [1024, 768], [834, 1194], [768, 1024], [430, 932], [393, 852], [360, 740], [320, 640]];
const failures = [];
const rows = [];
const check = (ok, message) => { if (!ok) failures.push(message); };

const probe = () => {
  const r = el => el.getBoundingClientRect();
  const hero = document.querySelector('[data-kc-hero]');
  const chapter = hero.closest('.kc-case-chapter');
  const cs = getComputedStyle(chapter);
  const left = r(chapter).left + parseFloat(cs.paddingLeft);
  const inner = r(chapter).width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  const gap = parseFloat(getComputedStyle(hero).columnGap) || 24;
  const col = (inner - 11 * gap) / 12;
  const cols = el => { const b = r(el); return { start: (b.left - left) / (col + gap), span: (b.width + gap) / (col + gap), width: b.width }; };
  const title = hero.querySelector('.kc-case-title');
  const desc = hero.querySelector('.kc-case-hero-desc');
  const tags = hero.querySelector('[data-kc-tags]');
  const media = hero.querySelector('[data-kc-hero-media]');
  const text = hero.querySelector('.kc-case-hero-text');
  const shown = [...tags.children].filter(li => !li.hidden);
  const tops = new Set(shown.map(li => li.offsetTop));
  const more = tags.querySelector('.kc-case-tags-more button');
  const lh = el => parseFloat(getComputedStyle(el).lineHeight);
  return {
    layout: document.documentElement.getAttribute('data-kc-layout'),
    hscroll: document.documentElement.scrollWidth > innerWidth,
    titleSize: parseFloat(getComputedStyle(title).fontSize),
    titleLines: Math.round(r(title).height / lh(title)),
    tagRows: tops.size, more: more ? more.textContent : null, hiddenCount: [...tags.children].filter(li => li.hidden).length,
    tagCount: tags.querySelectorAll('li:not(.kc-case-tags-more)').length,
    tagsLeft: Math.round(r(tags).left - left),
    firstTagLeft: Math.round(r(shown[0]).left - r(tags).left),
    tagsGrid: cols(tags), titleGrid: cols(title), descGrid: cols(desc), mediaGrid: cols(media), textGrid: cols(text),
    descWidth: Math.round(r(desc).width), titleWidth: Math.round(r(title).width),
    // text-wrap must not leave a narrow column: the widest line of the description reaches most of its box
    descLines: Math.round(r(desc).height / lh(desc)),
    mediaH: Math.round(r(media).height), mediaW: Math.round(r(media).width), mediaLeft: Math.round(r(media).left), textRight: Math.round(r(text).right), textWidth: Math.round(r(text).width),
    textTop: Math.round(r(text).top), textBottom: Math.round(r(text).bottom), mediaTop: Math.round(r(media).top), mediaBottom: Math.round(r(media).bottom),
    nextTop: Math.round(r([...hero.closest('.kc-case-block').parentElement.children].find(el => el.classList.contains('kc-case-block') && el !== hero.closest('.kc-case-block'))).top),
    innerHeight,
  };
};
const near = (a, b, t = 0.05) => Math.abs(a - b) <= t;
const whole = (n, label, at) => check(near(n, Math.round(n), 0.06), `${at}: ${label} is ${n.toFixed(2)} columns, not a whole number`);

(async () => {
  const type = pw[BROWSER];
  const browser = await type.launch(BROWSER === 'chromium' ? { executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' } : {});
  for (const lang of ['fr', 'en']) {
    for (const [w, h] of SIZES) {
      const at = `${BROWSER} ${lang} ${w}x${h}`;
      const ctx = await browser.newContext({ viewport: { width: w, height: h } });
      const page = await ctx.newPage();
      const errors = [];
      page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
      page.on('pageerror', e => errors.push(String(e)));
      await page.goto(`${BASE}${lang === 'fr' ? '' : '/en'}/cases/jane/`, { waitUntil: 'load' });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(150);
      const p = await page.evaluate(probe);
      rows.push({ at, ...p });
      check(!p.hscroll, `${at}: horizontal scroll`);
      const maxRows = w >= 1100 ? (h < 761 ? 1 : 2) : w >= 600 ? 3 : 2;
      check(p.tagRows <= maxRows, `${at}: ${p.tagRows} tag rows before opening (at most ${maxRows})`);
      check((p.more === null) === (p.hiddenCount === 0), `${at}: "+N" (${p.more}) does not match the hidden tags (${p.hiddenCount})`);
      if (p.more) check(p.more === `+${p.hiddenCount}`, `${at}: "+N" says ${p.more}, ${p.hiddenCount} hidden`);
      check(p.firstTagLeft === 0, `${at}: the first tag is not at the left edge of its columns (${p.firstTagLeft})`);
      const expectTitle = w >= 1100 ? (p.layout === 'split' ? 40 : 56) : w >= 600 ? 48 : 32;
      check(p.titleSize === expectTitle, `${at}: title is ${p.titleSize}px, expected ${expectTitle}`);
      // Cover geometry is owned by tests/case/split-check.cjs (split column, 6 + 6 tablet, phone). Here only what the cover must keep
      // everywhere: text and photo side by side from 600px (text left of the photo, photo 4:5 on a tablet), one column below with a 4:5 photo.
      if (w >= 1100) {
        check(p.textRight <= p.mediaLeft + 1, `${at}: the text column overlaps the photo`);
        check(p.mediaW >= 400, `${at}: photo is only ${p.mediaW}px wide`);
      } else if (w >= 600) {
        check(p.textRight <= p.mediaLeft + 1, `${at}: the text overlaps the photo`);
        check(near(p.mediaW / p.mediaH, 0.8, 0.02), `${at}: tablet photo is not 4:5 (${(p.mediaW / p.mediaH).toFixed(2)})`);
      } else {
        check(near(p.mediaW, w - 32, 1) && near(p.textWidth, w - 32, 1), `${at}: phone text (${p.textWidth}) and photo (${p.mediaW}) do not use the width inside the 16px margins`);
        check(near(p.mediaW / p.mediaH, 0.8, 0.02), `${at}: phone photo is not 4:5 (${(p.mediaW / p.mediaH).toFixed(2)})`);
      }
      check(errors.length === 0, `${at}: console errors: ${errors.join(' | ')}`);

      if (p.more) {
        // "+N" opens everything, takes the button away, moves focus to the list and stays open after a resize.
        await page.click('.kc-case-tags-more button');
        const o = await page.evaluate(() => ({
          hidden: document.querySelectorAll('.kc-case-tags li[hidden]').length, button: !!document.querySelector('.kc-case-tags-more'),
          focus: document.activeElement === document.querySelector('[data-kc-tags]'), tab: document.querySelector('[data-kc-tags]').getAttribute('tabindex'),
        }));
        check(o.hidden === 0 && !o.button, `${at}: after "+N" every tag must show and the button must go`);
        check(o.focus && o.tab === '-1', `${at}: after "+N" focus is not on the tag list`);
        await page.setViewportSize({ width: w + 40, height: h });
        await page.waitForTimeout(150);
        const again = await page.evaluate(() => document.querySelectorAll('.kc-case-tags li[hidden]').length + document.querySelectorAll('.kc-case-tags-more').length);
        check(again === 0, `${at}: the opened list closed again after a resize`);
        await page.setViewportSize({ width: w, height: h });
      }
      await ctx.close();
    }
  }

  // Scroll cursor (mouse), FR 1440x800.
  {
    const at = `${BROWSER} cursor 1440x800`;
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 800 }, hasTouch: false });
    const page = await ctx.newPage();
    await page.goto(`${BASE}/cases/jane/`, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    const state = () => page.evaluate(() => { const c = [...document.querySelectorAll('.kc-case-cursor')].find(x => x.textContent === 'Scroll'); return c ? { on: c.hasAttribute('data-on'), opacity: getComputedStyle(c).opacity, size: [c.offsetWidth, c.offsetHeight], text: c.textContent, radius: getComputedStyle(c).borderRadius } : null; });
    const box = await page.locator('[data-kc-hero-media]').boundingBox();
    const text = await page.locator('.kc-case-hero-name').boundingBox();
    const tag = await page.locator('.kc-case-tags li').first().boundingBox();
    if (BROWSER === 'chromium' || BROWSER === 'webkit') {
      await page.mouse.move(box.x + 100, box.y + 100); await page.mouse.move(box.x + 120, box.y + 120);
      await page.waitForTimeout(250);
      let s = await state();
      check(s && s.on && s.opacity === '1' && s.size.join() === '80,80' && s.text === 'Scroll', `${at}: cursor not shown over the photo (${JSON.stringify(s)})`);
      const pos = await page.evaluate(() => { const b = [...document.querySelectorAll('.kc-case-cursor')].find(x => x.textContent === 'Scroll').getBoundingClientRect(); return [b.left, b.top]; });
      check(near(pos[0], box.x + 120 + 12, 1) && near(pos[1], box.y + 120 + 12, 1), `${at}: cursor is not 12px right and below the pointer (${pos})`);
      await page.mouse.move(text.x + 10, text.y + 10); await page.waitForTimeout(250);
      s = await state(); check(s && !s.on && s.opacity === '0', `${at}: cursor still shown over the text`);
      await page.mouse.move(tag.x + 5, tag.y + 5); await page.waitForTimeout(250);
      s = await state(); check(s && !s.on, `${at}: cursor still shown over a tag`);
      await page.mouse.move(box.x + 100, box.y + 100); await page.mouse.move(box.x + 140, box.y + 140);
      await page.mouse.click(box.x + 140, box.y + 140);
      await page.waitForFunction(() => scrollY > 500, null, { timeout: 4000 }).catch(() => {});
      await page.waitForTimeout(900);
      const y = await page.evaluate(() => scrollY);
      check(near(y, 800 - 160, 2), `${at}: click scrolled to ${y}, expected 640`);
      s = await state(); check(s && !s.on, `${at}: cursor still shown after the scroll`);
      await page.mouse.move(box.x + 100, box.y + 100 - 0);
      await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(200);
    }
    await ctx.close();
    // touch: no cursor element and no pointer cursor
    const tctx = await browser.newContext({ viewport: { width: 834, height: 1194 }, hasTouch: true, isMobile: true });
    const tp = await tctx.newPage();
    await tp.goto(`${BASE}/cases/jane/`, { waitUntil: 'load' });
    const has = await tp.evaluate(() => [...document.querySelectorAll('.kc-case-cursor')].some(x => x.textContent === 'Scroll'));
    check(!has, `${BROWSER} touch: the Scroll cursor exists on a touch device`);
    await tctx.close();
  }
  await browser.close();

  const out = process.argv[2];
  if (out) fs.writeFileSync(out, JSON.stringify({ browser: BROWSER, rows, failures }, null, 1));
  if (!process.env.QUIET) for (const r of rows) console.log(r.at, `tags ${r.tagRows} rows${r.more ? ' ' + r.more : ''} | title ${r.titleSize}px/${r.titleLines}l | photo ${r.mediaW}x${r.mediaH}`);
  console.log(failures.length ? `FAILED ${failures.length}:\n- ${failures.join('\n- ')}` : `OK: cover checks passed (${BROWSER}, ${rows.length} pages)`);
  process.exit(failures.length ? 1 : 0);
})();
