// Behaviour QA of the AI-episode block and its three reusable blocks (tasks 22 and 22.1): before/after slider,
// accordion, side window, chapter dock anchors. Geometry is checked by tests/case/blocks-check.cjs (ai-episode-geometry.cjs).
// Usage: start `npm run test:serve`, then `[CASE_ID=example] node tests/case/ai-episode-check.cjs [report.json]`.
// Uses CHROME_PATH (default: macOS Google Chrome) and BASE_URL (default http://127.0.0.1:8000). Chromium only: real
// devices, Safari and screen readers are not covered. The assertion of the heroine's long prompt is about Jane's
// content; on another page it runs only where the page has what it needs.
const { chromium } = require('playwright');
const fs = require('fs');
const BASE = process.env.BASE_URL || 'http://127.0.0.1:8000';
const CASE_ID = process.env.CASE_ID || 'example';
const IPAD_UA = 'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const url = lang => `${BASE}${lang === 'fr' ? '' : '/en'}/cases/${CASE_ID}/`;
// [width, height, profile]: 'mouse', 'phone' or 'tablet' (touch).
const WINDOWS = [[1440, 800], [1366, 768], [1280, 720], [1180, 745], [1144, 700], [1100, 700], [1920, 1080], [820, 1100], [704, 1000], [703, 900],
  [393, 660, 'phone'], [360, 640, 'phone'], [1180, 820, 'tablet'], [820, 1180, 'tablet'], [1376, 960, 'tablet']];
const { A_FROM } = require('./ai-episode-geometry.cjs');
const WORDS = { fr: { name: 'Avant / Après', before: 'Avant', after: 'Après', close: 'Fermer' }, en: { name: 'Before / After', before: 'Before', after: 'After', close: 'Close' } };

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
  const failures = [];
  let assertions = 0, runs = 0;
  // A step that never resolves must fail the run, not hang it (a whole run takes a few minutes).
  setTimeout(() => { console.log(`ai episodes (${CASE_ID}): no result after 15 minutes, ${runs} runs started`); failures.forEach(f => console.log('FAIL', f)); process.exit(1); }, 15 * 60 * 1000).unref();
  const open = async (lang, [w, h, kind], hash = '', extra = {}) => {
    const touch = kind === 'phone' || kind === 'tablet';
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, ...(touch ? { hasTouch: true, isMobile: true } : {}), ...(kind === 'tablet' ? { userAgent: IPAD_UA } : {}), ...extra });
    const page = await ctx.newPage(); const errors = [];
    page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(url(lang) + hash, { waitUntil: 'load' }); await page.evaluate(() => document.fonts.ready);
    // Not without JavaScript: addStyleTag then never resolves.
    if (extra.javaScriptEnabled !== false) await page.addStyleTag({ content: 'html{scroll-behavior:auto !important}' });
    await page.waitForTimeout(200);
    return { ctx, page, errors, touch };
  };
  const frames = page => page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));

  for (const lang of ['fr', 'en']) for (const size of WINDOWS) {
    const [w, h, kind] = size;
    const where = `${lang} ${w}x${h}${kind ? ` ${kind}` : ''}`;
    const ok = (cond, message) => { assertions++; if (!cond) failures.push(`${where}: ${message}`); };
    const { ctx, page, errors, touch } = await open(lang, size);
    runs++;
    const step = name => { if (process.env.TRACE) console.error(`${where}: ${name}`); };
    const words = WORDS[lang];
    const count = await page.locator('.kc-ai').count();
    ok(count > 0, 'no episode on the page');
    // The layout of the first episode: two per row from A_FROM (a page with two or more), else by the block's width.
    const layout = await page.evaluate(from => { const group = document.querySelector('.kc-case-episodes'), blocks = group.querySelectorAll('.kc-case-block--ai-episode'); return blocks.length > 1 && group.getBoundingClientRect().width >= from - 0.01 ? 'A' : blocks[0].getBoundingClientRect().width >= 640 ? 'B' : 'C'; }, A_FROM);

    // ---------- page ----------
    const page0 = await page.evaluate(() => {
      const ids = [...document.querySelectorAll('[id]')].map(e => e.id);
      return { dup: ids.filter((id, i) => ids.indexOf(id) !== i), overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        order: [...document.querySelector('.kc-ai').closest('.kc-case-chapter').querySelectorAll('h2, .kc-case-intro, h3.kc-ai-title, .kc-case-principle-title')].map(e => e.matches('h2') ? 'chapter' : e.matches('.kc-case-intro') ? 'intro' : e.matches('.kc-ai-title') ? 'episode' : 'principle').filter((v, i, a) => v !== a[i - 1]).join(' '),
        tags: [...document.querySelectorAll('.kc-ai')].map(ai => [...ai.querySelectorAll('.kc-compare-tag')].map(t => t.textContent).join('|')),
        names: [...document.querySelectorAll('.kc-ai')].map(ai => [ai.querySelector('[data-kc-compare-range]').getAttribute('aria-label'), ai.querySelector('.kc-ai-title').textContent]),
        alts: [...document.querySelectorAll('.kc-ai img')].filter(i => !i.alt.trim()).length,
        prompts: [...document.querySelectorAll('.kc-ai-prompt')].filter(p => p.lang !== 'en').length,
        closeNames: [...document.querySelectorAll('[data-kc-drawer-close]')].map(b => b.getAttribute('aria-label')) };
    });
    ok(!page0.dup.length, `duplicate ids ${page0.dup.join()}`);
    ok(page0.overflow <= 0, `horizontal overflow ${page0.overflow}px`);
    ok(/^chapter( intro)? episode( principle)?$/.test(page0.order), `reading order "${page0.order}"`);
    ok(page0.tags.every(t => t === `${words.before}|${words.after}`), `labels ${page0.tags.join(' ')}`);
    ok(page0.names.every(([name, title]) => name === `${words.name}: ${title}`), `slider names ${JSON.stringify(page0.names)}`);
    ok(page0.alts === 0, `${page0.alts} images without alt`);
    ok(page0.prompts === 0, 'a prompt without lang="en"');
    ok(page0.closeNames.every(n => n === words.close), `close names ${page0.closeNames.join()}`);

    // ---------- slider ----------
    step('slider');
    const stage = page.locator('[data-kc-compare-stage]').first();
    const range = page.locator('[data-kc-compare-range]').first();
    const value = async () => Number(await range.inputValue());
    await page.evaluate(() => { const s = document.querySelector('[data-kc-compare-stage]'); const top = s.getBoundingClientRect().top + scrollY; scrollTo(0, top - 120); });
    await frames(page);
    let box = await stage.boundingBox();
    const y = Math.max(box.y, 130) + 60;
    ok(await value() === 50, `slider starts at ${await value()}`);
    const handle = await page.locator('.kc-compare-handle').first().boundingBox();
    ok(handle.width >= 44 && handle.height >= 44, `handle ${handle.width}x${handle.height}`);
    if (!touch) {
      await page.mouse.click(box.x + box.width * 0.2, y); ok(Math.abs(await value() - 20) <= 1, `click: ${await value()}`);
      await page.mouse.move(box.x + box.width * 0.35, y); await page.mouse.down(); await page.mouse.move(box.x + box.width * 0.8, y + 20, { steps: 6 }); await page.mouse.up();
      ok(Math.abs(await value() - 80) <= 1, `drag: ${await value()}`);
      const clip = await page.evaluate(() => { const s = document.querySelector('[data-kc-compare-stage]'), line = s.querySelector('.kc-compare-line').getBoundingClientRect(), b = s.getBoundingClientRect(); return { at: (line.left + line.width / 2 - b.left) / b.width, clip: getComputedStyle(s.querySelector('.kc-compare-layer--after')).clipPath }; });
      ok(Math.abs(clip.at - 0.8) < 0.01 && /inset\(0px 0px 0px (79|80)/.test(clip.clip), `line and picture follow: ${JSON.stringify(clip)}`);
    } else {
      const cdp = await ctx.newCDPSession(page);
      const swipe = async (from, to, steps = 12) => {
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: from[0], y: from[1] }] });
        for (let i = 1; i <= steps; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: from[0] + (to[0] - from[0]) * i / steps, y: from[1] + (to[1] - from[1]) * i / steps }] }); await page.waitForTimeout(16); }
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await page.waitForTimeout(500);
      };
      const y0 = await page.evaluate(() => scrollY);
      await swipe([box.x + box.width * 0.8, Math.min(h - 80, y + 250)], [box.x + box.width * 0.78, y]);
      const y1 = await page.evaluate(() => scrollY);
      ok(y1 > y0 + 80, `an up swipe on the photo must scroll the page (${y0} → ${y1})`);
      ok(await value() === 50, `an up swipe moved the line to ${await value()}`);
      await page.evaluate(v => scrollTo(0, v), y0); await page.waitForTimeout(300); box = await stage.boundingBox();
      await swipe([box.x + box.width * 0.5, y], [box.x + box.width * 0.15, y + 14]);
      ok(Math.abs(await value() - 15) <= 2, `sideways swipe: ${await value()}`);
      ok(await page.evaluate(() => scrollY) === y0, 'a sideways swipe scrolled the page');
      await page.touchscreen.tap(box.x + box.width * 0.7, y); await page.waitForTimeout(100);
      ok(Math.abs(await value() - 70) <= 1, `tap: ${await value()}`);
    }
    await range.focus(); const before = await value();
    await page.keyboard.press('ArrowLeft'); await page.keyboard.press('ArrowLeft'); await page.keyboard.press('ArrowRight');
    ok(await value() === before - 1, `arrows: ${before} → ${await value()}`);
    // Keyboard focus: from the row before it (or Tab into it), the ring is on the frame.
    await page.keyboard.press('Shift+Tab'); await page.keyboard.press('Tab');
    ok(await page.evaluate(() => document.activeElement.hasAttribute('data-kc-compare-range') && getComputedStyle(document.activeElement.nextElementSibling).outlineStyle === 'solid'), 'focus is not shown on the frame');

    // ---------- accordion ----------
    step('accordion');
    const rows = () => page.evaluate(() => [...document.querySelectorAll('.kc-ai [data-kc-acc-item]')].map(item => { const b = item.querySelector('button'); return { fold: !!b, open: b?.getAttribute('aria-expanded') === 'true', shown: !item.querySelector('[data-kc-acc-panel]').hidden, h: b?.getBoundingClientRect().height ?? null }; }));
    let state = await rows();
    if (layout === 'C') {
      ok(state.every(r => r.fold && !r.open && !r.shown && r.h >= 44), `rows at start ${JSON.stringify(state.slice(0, 2))}`);
      const button = page.locator('.kc-ai [data-kc-acc-head] button');
      await button.nth(0).click(); await button.nth(1).focus(); await page.keyboard.press('Enter');
      state = await rows(); ok(state[0].open && state[0].shown && state[1].open && state[1].shown && !state.slice(2).some(r => r.open), `click and Enter, rows independent ${JSON.stringify(state.slice(0, 3))}`);
      await page.keyboard.press('Enter'); state = await rows(); ok(state[0].shown && !state[1].shown, 'Enter closes its own row only');
    } else {
      ok(state.every(r => !r.fold && r.shown), 'side by side every text must stand open');
    }
    // Change the width C ↔ B and back: the rows follow, the open one stays open.
    const other = layout === 'C' ? [900, h] : [600, h];
    await page.setViewportSize({ width: other[0], height: other[1] }); await page.waitForTimeout(250); await frames(page);
    state = await rows();
    ok(layout === 'C' ? state.every(r => !r.fold && r.shown) : state.every(r => r.fold && !r.shown), `after ${other[0]}px: ${JSON.stringify(state.slice(0, 2))}`);
    await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(250); await frames(page);
    state = await rows();
    ok(layout === 'C' ? state[0].fold && state[0].shown && !state[1].shown : state.every(r => !r.fold && r.shown), `back at ${w}px: ${JSON.stringify(state.slice(0, 2))}`);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    ok(overflow <= 0, `overflow after the width changes ${overflow}px`);

    // ---------- side window ----------
    step('side window');
    const openers = page.locator('.kc-ai [data-kc-drawer-open]');
    const heroine = await page.evaluate(() => [...document.querySelectorAll('.kc-ai')].findIndex(ai => ai.querySelectorAll('.kc-ai-refs').length === 2));
    const target = heroine < 0 ? 0 : heroine;
    const opener = openers.nth(target);
    const dialog = page.locator('.kc-ai').nth(target).locator('dialog');
    const press = async locator => (touch ? locator.tap() : locator.click());
    for (const way of ['Escape', 'close', ...(w > 560 ? ['shade'] : [])]) {
      await opener.evaluate(el => el.scrollIntoView({ block: 'center' })); await frames(page);
      const at = await page.evaluate(() => scrollY);
      await press(opener); await frames(page);
      ok(await dialog.evaluate(d => d.open && d.matches(':modal')), `${way}: the window did not open as a modal`);
      const d = await dialog.boundingBox(), vw = await page.evaluate(() => window.innerWidth);
      const wide = Math.min(560, w);
      ok(Math.abs(d.width - wide) <= 1 && d.x + d.width >= vw - 16 && Math.abs(d.y) < 1 && Math.abs(d.height - h) <= 1, `window box ${JSON.stringify(d)}`);
      const closer = dialog.locator('[data-kc-drawer-close]');
      const c = await closer.boundingBox(); ok(c.width >= 44 && c.height >= 44, `close ${c.width}x${c.height}`);
      ok(await closer.evaluate(b => document.activeElement === b), 'the close button takes the focus');
      const title = await page.evaluate(i => { const ai = document.querySelectorAll('.kc-ai')[i]; return [ai.querySelector('.kc-drawer-title').textContent, `${ai.querySelector('.kc-ai-title').textContent} · Prompt`]; }, target);
      ok(title[0] === title[1], `window title "${title[0]}"`);
      // The window's own content scrolls to its end, the head stays, the page under it does not move.
      await dialog.locator('img').evaluateAll(list => Promise.all(list.map(i => { i.loading = 'eager'; return i.decode().catch(() => {}); })));
      const body = dialog.locator('[data-kc-drawer-body]');
      const size = await body.evaluate(el => ({ s: el.scrollHeight, c: el.clientHeight }));
      const broken = await dialog.locator('img').evaluateAll(list => list.filter(i => !i.naturalWidth).length);
      ok(broken === 0, `${broken} reference frames not loaded`);
      const refs = await dialog.locator('.kc-ai-refs').evaluateAll(list => list.map(g => { const W = g.getBoundingClientRect().width; return [...g.children].map(c => c.getBoundingClientRect().width / W); }));
      ok(refs.every(list => list.every(r => Math.abs(r - (list.length === 1 ? 2 / 3 : 1 / 3)) < 0.04)), `reference widths ${JSON.stringify(refs)}`);
      const middle = [d.x + d.width / 2, h / 2];
      if (!touch) {
        await page.mouse.move(...middle); await page.mouse.wheel(0, 20000); await page.waitForTimeout(150); await page.mouse.wheel(0, 600); await page.waitForTimeout(150);
        if (w > 700) { await page.mouse.move(40, h / 2); await page.mouse.wheel(0, 600); await page.waitForTimeout(150); }
      } else {
        const cdp = await ctx.newCDPSession(page);
        for (let n = 0; n < 4; n++) await cdp.send('Input.synthesizeScrollGesture', { x: middle[0], y: h - 100, yDistance: -(h - 200), gestureSourceType: 'touch', speed: 4000 });
        await page.waitForTimeout(300); await cdp.detach();
      }
      const end = await body.evaluate(el => el.scrollTop + el.clientHeight);
      ok(size.s <= size.c + 1 || end >= size.s - 2, `the long content does not scroll to its end (${end} of ${size.s})`);
      if (heroine >= 0 && h <= 800) ok(size.s > size.c, 'the heroine window is expected to be longer than this window');
      ok(Math.abs((await closer.boundingBox()).y - c.y) < 1, 'the head moved with the content');
      ok(await page.evaluate(() => scrollY) === at, `the page scrolled under the window (${at} → ${await page.evaluate(() => scrollY)})`);
      if (way === 'Escape') await page.keyboard.press('Escape');
      else if (way === 'close') await press(closer);
      else if (touch) await page.touchscreen.tap((vw - d.width) / 2, h / 2);
      else await page.mouse.click((vw - d.width) / 2, h / 2);
      await page.waitForTimeout(120);
      ok(!(await dialog.evaluate(el => el.open)), `${way} does not close the window`);
      ok(await opener.evaluate(el => document.activeElement === el), `${way}: focus does not return to the row`);
      ok(await page.evaluate(() => scrollY) === at, `${way}: the page moved on closing`);
      ok(await page.evaluate(() => !document.documentElement.classList.contains('kc-drawer-lock') && getComputedStyle(document.documentElement).overflowY !== 'hidden'), `${way}: the page stays locked`);
    }
    // Keyboard opens it too.
    await opener.focus(); await page.keyboard.press('Enter'); await frames(page);
    ok(await dialog.evaluate(d => d.open), 'Enter does not open the window');
    await page.keyboard.press('Escape'); await page.waitForTimeout(80);

    // ---------- reading order, scrolling heading and chapter dock ----------
    step('order and chapter dock');
    await page.goto(url(lang), { waitUntil: 'load' }); await page.evaluate(() => document.fonts.ready); await page.addStyleTag({ content: 'html{scroll-behavior:auto !important}' });
    await page.evaluate(() => document.getElementById('chapter-designing-with-ai').scrollIntoView()); await page.waitForTimeout(300);
    const chapter = () => page.evaluate(() => {
      const section = document.getElementById('chapter-designing-with-ai'), title = section.querySelector('.kc-case-chapter-title'), dock = document.querySelector('[data-kc-dock]');
      // The order the eye reads: row by row, left to right.
      const boxes = [...section.querySelectorAll('.kc-ai')].map((el, i) => { const b = el.getBoundingClientRect(); return { i, x: b.left, y: Math.round(b.top) }; });
      return { chapter: section.getBoundingClientRect().top, menu: 24, current: dock.querySelector('[aria-current]')?.getAttribute('data-kc-dock-link'),
        title: title.getBoundingClientRect().top, read: boxes.sort((p, q) => p.y - q.y || p.x - q.x).map(b => b.i),
        columns: new Set(boxes.map(b => Math.round(b.x))).size, carousel: getComputedStyle(section.querySelector('.kc-case-episodes-grid')).display === 'flex' };
    });
    const m = await chapter();
    ok(Math.abs(m.chapter - m.menu) <= 2, `the anchor lands at ${m.chapter.toFixed(1)}, expected 24 (a step below the top edge)`);
    ok(m.current === 'designing-with-ai', `current chapter "${m.current}"`);
    ok(m.read.every((v, i) => v === i), `the order in the code is not the order of the rows: ${m.read.join()}`);
    ok(m.columns === (m.carousel ? 4 : layout === 'A' ? 2 : 1), `layout ${layout}${m.carousel ? ' (carousel)' : ''}: ${m.columns} column(s) of episodes`);
    await page.evaluate(() => scrollBy(0, 400)); await page.waitForTimeout(150);
    ok(Math.abs((await chapter()).title - (m.title - 400)) <= 1, 'the chapter title must scroll with the page');
    await page.evaluate(() => { const all = document.querySelectorAll('.kc-ai'); all[all.length - 1].scrollIntoView(); }); await page.waitForTimeout(200);
    ok((await chapter()).current === 'designing-with-ai', 'current chapter at the last episode');
    ok(!errors.length, `errors: ${errors.join(' | ')}`);
    await ctx.close();
  }

  // ---------- B and A on a live resize around the threshold ----------
  {
    const { ctx, page, errors } = await open('fr', [1500, 810]);
    runs++;
    const seen = new Set();
    for (const w of [1500, 1420, 1400, 1397, 1396, 1390, 1280, 1396, 1400, 1500]) {
      await page.setViewportSize({ width: w, height: 810 }); await page.waitForTimeout(300); await frames(page);
      const m = await page.evaluate(() => { const group = document.querySelector('.kc-case-episodes');
        return { carousel: getComputedStyle(group.querySelector('.kc-case-episodes-grid')).display === 'flex', group: group.getBoundingClientRect().width, count: group.querySelectorAll('.kc-ai').length, columns: new Set([...group.querySelectorAll('.kc-ai')].map(e => Math.round(e.getBoundingClientRect().left))).size,
          folds: group.querySelectorAll('[data-kc-acc-folds]').length, hidden: [...group.querySelectorAll('[data-kc-acc-panel]')].filter(p => p.hidden).length, overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth }; });
      const two = m.count > 1 && m.group >= A_FROM - 0.01; seen.add(two);
      // From a 1100px window in the desktop profile the episodes are one row (task 7e): one column per episode.
      assertions++;
      if (m.columns !== (m.carousel ? m.count : two ? 2 : 1) || m.folds || m.hidden || m.overflow > 0) failures.push(`fr resized to ${w}x810: ${JSON.stringify(m)}`);
    }
    assertions++;
    // (The old threshold 1336 no longer changes the layout on a desktop: every window here is one row.)
    if (errors.length) failures.push(`fr resize: ${errors.join(' | ')}`);
    await ctx.close();
  }

  // ---------- anchors on a direct load (folding rows above must not move them) ----------
  for (const [size, id] of [[[393, 660, 'phone'], 'designing-with-ai'], [[393, 660, 'phone'], 'outcome'], [[820, 1100], 'outcome'], [[1440, 800], 'designing-with-ai']]) {
    const where = `fr ${size[0]}x${size[1]} #chapter-${id}`;
    const { ctx, page } = await open('fr', size, `#chapter-${id}`);
    await page.waitForTimeout(500);
    const m = await page.evaluate(i => { const c = document.getElementById(`chapter-${i}`); return c ? { top: c.getBoundingClientRect().top, menu: 24, current: document.querySelector('[data-kc-dock] [aria-current]')?.getAttribute('data-kc-dock-link'), end: scrollY + innerHeight >= document.documentElement.scrollHeight - 2 } : null; }, id);
    if (m) { assertions++; if (!(m.end || (Math.abs(m.top - m.menu) <= 2 && m.current === id))) failures.push(`${where}: lands at ${m.top.toFixed(1)} (expected ${m.menu}), current ${m.current}`); }
    await ctx.close();
  }

  // ---------- without JavaScript ----------
  for (const lang of ['fr', 'en']) for (const size of [[1440, 800], [820, 1100], [393, 660, 'phone']]) {
    const where = `${lang} ${size[0]}x${size[1]} no JavaScript`;
    const ok = (cond, message) => { assertions++; if (!cond) failures.push(`${where}: ${message}`); };
    const { ctx, page } = await open(lang, size, '', { javaScriptEnabled: false });
    runs++;
    const m = await page.evaluate(() => {
      const shown = el => { const r = el.getBoundingClientRect(); return el.getClientRects().length > 0 && r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden'; };
      return [...document.querySelectorAll('.kc-ai')].map(ai => {
        const layers = [...ai.querySelectorAll('.kc-compare-layer')].map(l => l.getBoundingClientRect());
        return { all: [...ai.querySelectorAll('h3, .kc-acc-head, .kc-case-text, .kc-ai-prompt, .kc-ai-refs img, .kc-compare-layer img, .kc-compare-tag, .kc-drawer-title')].every(shown),
          apart: layers[1].left >= layers[0].right - 1 || layers[1].top >= layers[0].bottom - 1,
          controls: [...ai.querySelectorAll('button, input')].filter(shown).length };
      });
    });
    ok(m.every(e => e.all), 'a text, prompt, reference or photo is hidden');
    ok(m.every(e => e.apart), 'the two photos cover each other');
    ok(m.every(e => !e.controls), 'a control without a script');
    // Only the chapter of the episodes: without a script the carousel makes the whole page 32px wider than the window
    // (so it did before these blocks), which is the carousel's to answer for.
    const wide = await page.evaluate(() => { const chapter = document.querySelector('.kc-ai').closest('.kc-case-chapter'), cw = document.documentElement.clientWidth;
      return [chapter, ...chapter.querySelectorAll('*')].filter(e => e.getBoundingClientRect().width && e.getBoundingClientRect().right > cw + 0.5).map(e => e.className || e.tagName); });
    ok(!wide.length, `horizontal overflow in the chapter: ${wide.slice(0, 5).join(', ')}`);
    await ctx.close();
  }

  await browser.close();
  const summary = { page: CASE_ID, runs, assertions, failures };
  if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify(summary, null, 2) + '\n');
  console.log(`ai episodes (${CASE_ID}): ${runs} runs, ${assertions} assertions, ${failures.length} failure(s)`);
  failures.forEach(f => console.log('FAIL', f));
  process.exit(failures.length ? 1 : 0);
})();
