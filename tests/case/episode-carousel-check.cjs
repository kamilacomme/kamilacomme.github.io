// The row of AI episodes as a carousel on a desktop (task 7e, a trial; docs/case-format.md, "ai-episode").
// Usage: start `npm run test:serve`, then `node tests/case/episode-carousel-check.cjs` (BASE_URL, CHROME_PATH as in blocks-check).
// Desktop windows (profile desktop, from 1100px), FR and EN: the buttons under the row, a step to the next episode, the end
// of the row (the button is aria-disabled), Arrow / Home / End on the row, a horizontal trackpad wheel, a drag inside a photo moves
// only the before / after slider, the arrow keys on the slider do not move the row, no autoplay, the Prompt window opens from
// the third episode and closes with Escape. Tablet and phone: no buttons, no scrolling, no extra tab stop. The page
// without JavaScript still has every episode in reading order.
const { chromium } = require('playwright');
const BASE = process.env.BASE_URL || 'http://127.0.0.1:8000';
const CHROME = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const IPAD = 'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const failures = []; let assertions = 0;
const ok = (cond, msg) => { assertions++; if (!cond) failures.push(msg); };
const settle = p => p.waitForTimeout(500);
const state = p => p.evaluate(() => {
  const g = document.querySelector('.kc-case-episodes'), t = g.querySelector('.kc-case-episodes-grid');
  const items = [...t.children];
  return { x: Math.round(t.scrollLeft), max: t.scrollWidth - t.clientWidth, starts: items.map(i => i.offsetLeft), flex: getComputedStyle(t).display === 'flex', tab: t.getAttribute('tabindex'),
    hidden: g.querySelector('[data-kc-carousel-controls]').hidden, prevOff: g.querySelector('[data-kc-carousel-prev]').getAttribute('aria-disabled') === 'true', nextOff: g.querySelector('[data-kc-carousel-next]').getAttribute('aria-disabled') === 'true',
    status: g.querySelector('[data-kc-carousel-status]').textContent, count: items.length, sw: document.documentElement.scrollWidth - document.documentElement.clientWidth };
});
(async () => {
  const browser = await chromium.launch({ executablePath: CHROME });
  for (const lang of ['', '/en']) for (const [w, h] of [[1100, 800], [1280, 720], [1440, 812], [1920, 940], [3200, 1200]]) {
    const at = `${lang || '/fr'} ${w}x${h}`;
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
    const p = await ctx.newPage(); const errors = []; p.on('pageerror', e => errors.push(e.message));
    await p.goto(`${BASE}${lang}/cases/jane/`, { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready);
    await p.evaluate(() => document.querySelector('.kc-case-episodes').scrollIntoView({ block: 'center' })); await settle(p);
    let s = await state(p);
    ok(s.flex && !s.hidden && s.tab === '0' && s.count === 4, `${at}: the row is a scrolling carousel with buttons and a tab stop ${JSON.stringify({ flex: s.flex, hidden: s.hidden, tab: s.tab })}`);
    ok(s.prevOff && !s.nextOff && s.x === 0, `${at}: at the start the previous button is disabled`);
    ok(s.sw <= 0, `${at}: the page scrolls sideways (${s.sw}px)`);
    // The buttons stand under the row, at the right edge of the grid.
    const geo = await p.evaluate(() => { const g = document.querySelector('.kc-case-episodes'), c = g.querySelector('[data-kc-carousel-controls]').getBoundingClientRect(), t = g.querySelector('.kc-case-episodes-grid').getBoundingClientRect(), n = g.nextElementSibling.getBoundingClientRect(); return { cb: c.bottom, ct: c.top, tb: t.bottom, nt: n.top, cr: c.right, gr: g.getBoundingClientRect().right, ch: c.height }; });
    ok(geo.ct >= geo.tb && geo.cb <= geo.nt && Math.abs(geo.cr - geo.gr) <= 1 && geo.ch >= 44, `${at}: the buttons must stand under the row at the right edge, inside the space before the next block ${JSON.stringify(geo)}`);
    // No autoplay.
    await p.waitForTimeout(2500);
    ok((await state(p)).x === 0, `${at}: the row moved on its own`);
    // Next / previous.
    await p.click('.kc-case-episodes [data-kc-carousel-next]'); await settle(p);
    s = await state(p);
    ok(Math.abs(s.x - Math.min(s.starts[1], s.max)) <= 2, `${at}: next goes to the second episode (${s.x}, expected ${Math.min(s.starts[1], s.max)})`);
    ok(/2|3/.test(s.status) && s.status.length > 3, `${at}: the status is "${s.status}"`);
    await p.click('.kc-case-episodes [data-kc-carousel-prev]'); await settle(p);
    ok((await state(p)).x === 0, `${at}: previous returns to the start`);
    // The end of the row.
    for (let i = 0; i < 4 && !(await state(p)).nextOff; i++) { await p.click('.kc-case-episodes [data-kc-carousel-next]'); await settle(p); }
    s = await state(p);
    ok(s.nextOff && Math.abs(s.x - s.max) <= 1, `${at}: at the end the next button is disabled (${s.x} of ${s.max})`);
    // Keys on the row itself.
    await p.evaluate(() => document.querySelector('.kc-case-episodes-grid').scrollTo(0, 0)); await settle(p);
    await p.focus('.kc-case-episodes-grid');
    await p.keyboard.press('ArrowRight'); await settle(p);
    s = await state(p); ok(s.x > 0, `${at}: ArrowRight on the row`);
    await p.keyboard.press('End'); await settle(p); s = await state(p); ok(Math.abs(s.x - s.max) <= 1, `${at}: End`);
    await p.keyboard.press('Home'); await settle(p); ok((await state(p)).x === 0, `${at}: Home`);
    // The arrow keys on the slider move the slider, not the row.
    const before = await p.evaluate(() => { const r = document.querySelector('.kc-case-episodes input[type=range]'); r.focus({ preventScroll: true }); return +r.value; });
    await p.keyboard.press('ArrowRight'); await settle(p);
    const after = await p.evaluate(() => +document.querySelector('.kc-case-episodes input[type=range]').value);
    ok(after !== before && (await state(p)).x === 0, `${at}: ArrowRight on the slider (${before} -> ${after}) must not move the row`);
    // A horizontal wheel (a trackpad) scrolls the row.
    const box = await p.evaluate(() => { const b = document.querySelector('.kc-case-episodes-grid').getBoundingClientRect(); return { x: b.left + 40, y: b.top + 30 }; });
    await p.mouse.move(box.x, box.y); await p.mouse.wheel(500, 0); await settle(p);
    ok((await state(p)).x > 0, `${at}: a horizontal wheel scrolls the row`);
    await p.evaluate(() => document.querySelector('.kc-case-episodes-grid').scrollTo(0, 0)); await settle(p);
    // A drag inside a photo moves only the slider.
    const stage = await p.evaluate(() => { const b = document.querySelector('.kc-case-episodes [data-kc-compare-stage]').getBoundingClientRect(); return { x: b.left + b.width * 0.5, y: b.top + b.height * 0.5, w: b.width }; });
    const v0 = await p.evaluate(() => +document.querySelector('.kc-case-episodes input[type=range]').value);
    await p.mouse.move(stage.x, stage.y); await p.mouse.down(); await p.mouse.move(stage.x + stage.w * 0.3, stage.y, { steps: 8 }); await p.mouse.up(); await settle(p);
    const v1 = await p.evaluate(() => +document.querySelector('.kc-case-episodes input[type=range]').value);
    ok(v1 !== v0 && (await state(p)).x === 0, `${at}: a drag inside the photo moves the slider (${v0} -> ${v1}) and not the row`);
    // The Prompt window opens from the third episode.
    await p.evaluate(() => document.querySelector('.kc-case-episodes-grid').scrollTo(1e5, 0)); await settle(p);
    const third = await p.evaluate(() => { const rows = [...document.querySelectorAll('.kc-case-episodes [data-kc-drawer-open]')]; const r = rows[2]; r.scrollIntoView({ block: 'center', inline: 'nearest' }); return { n: rows.length }; });
    await settle(p);
    await p.evaluate(() => [...document.querySelectorAll('.kc-case-episodes [data-kc-drawer-open]')][2].click()); await settle(p);
    const dlg = await p.evaluate(() => { const d = document.querySelector('.kc-case-episodes dialog[open]'); return d ? d.querySelector('.kc-drawer-title')?.textContent.trim() : null; });
    ok(third.n === 4 && !!dlg && dlg.includes('Prompt'), `${at}: the Prompt window of the third episode opens (${dlg})`);
    await p.keyboard.press('Escape'); await settle(p);
    ok(!(await p.evaluate(() => !!document.querySelector('.kc-case-episodes dialog[open]'))), `${at}: Escape closes the Prompt window`);
    ok(!errors.length, `${at}: errors ${errors.join(' | ')}`);
    await ctx.close();
  }
  // Tablet and phone: nothing changes.
  for (const [w, h, touch] of [[834, 1112, true], [1180, 820, true], [393, 852, true]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: w < 700, userAgent: IPAD, reducedMotion: 'reduce' });
    const p = await ctx.newPage(); await p.goto(`${BASE}/cases/jane/`, { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready); await settle(p);
    const s = await state(p);
    ok(!s.flex && s.hidden && s.tab === null && s.max <= 1 && s.sw <= 0, `${w}x${h} touch: the episodes stay a grid without buttons or tab stop ${JSON.stringify({ flex: s.flex, hidden: s.hidden, tab: s.tab, max: s.max })}`);
    await ctx.close();
  }
  // Without JavaScript every episode is in the page, in reading order.
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 812 }, javaScriptEnabled: false });
    const p = await ctx.newPage(); await p.goto(`${BASE}/cases/jane/`, { waitUntil: 'load' });
    const info = await p.evaluate(() => ({ titles: [...document.querySelectorAll('.kc-case-episodes .kc-ai-title')].map(e => e.textContent.trim()), order: [...document.querySelectorAll('.kc-case-episodes .kc-ai')].map(e => Math.round(e.getBoundingClientRect().left)) }));
    // Without the script the profile is not set, so the stylesheet keeps the grid: row by row, left to right, all of it in the page.
    ok(info.titles.length === 4 && info.order[0] === info.order[2] && info.order[1] > info.order[0], `no JavaScript: ${JSON.stringify(info)}`);
    await ctx.close();
  }
  await browser.close();
  if (failures.length) { console.error(`episode-carousel-check: ${failures.length} failure(s)\n- ${failures.join('\n- ')}`); process.exit(1); }
  console.log(`episode-carousel-check: ok (${assertions} assertions)`);
})();
