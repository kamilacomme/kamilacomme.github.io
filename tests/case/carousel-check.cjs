// Carousel QA on the example page, /cases/example/ and /en/cases/example/ (docs/case-format.md, "Carousel").
// Usage: start `npm run test:serve`, then `node tests/case/carousel-check.cjs [report.json]`.
// Uses CHROME_PATH (default: macOS Google Chrome) and BASE_URL (default http://127.0.0.1:8000).
//
// Per screen (desktop, tablet landscape and portrait, phone; FR and EN):
// - geometry at rest: the first frame on the left grid line, frame width in columns (5 of 12 from a 50rem container,
//   8 of 12 at 30-50rem, 3 of 4 on a phone), one height for every frame, the next frame cut at the right grid line
//   with at least one column showing, the row running to the right edge of the screen, no page overflow;
//   small captions under the frames;
// - buttons: 44 x 44, the next button on the right grid line, aria-disabled at the edges, focus kept on the button,
//   one frame per press, the last frame stops on the right grid line;
// - keys on the row: Arrow Right / Left one frame, Home / End the ends; Tab order prev, next, row;
// - position for assistive technology: "Image N sur M" / "Image N of M";
// - motion: with prefers-reduced-motion a press is instant and the button has no transition; without it the step is
//   smooth (in motion after one frame, at its target after the token duration) and the buttons fade with the token;
// - desktop: the vertical wheel over the row scrolls the page, a sideways wheel scrolls the row, hover and focus
//   styles; touch screens: a tap on the buttons; without JavaScript the row still scrolls and the buttons are hidden.
const { chromium } = require('playwright');
const fs = require('fs');
const BASE = process.env.BASE_URL || 'http://127.0.0.1:8000';
const IPAD_UA = 'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const IPHONE_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const settle = p => p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
const CONTEXTS = [
  { name: 'desktop 1920', viewport: { width: 1920, height: 1080 } },
  { name: 'desktop 1440', viewport: { width: 1440, height: 900 } },
  { name: 'iPad landscape 1180', viewport: { width: 1180, height: 820 }, touch: true, ua: IPAD_UA },
  { name: 'iPad portrait 820', viewport: { width: 820, height: 1180 }, touch: true, ua: IPAD_UA },
  { name: 'tablet 768', viewport: { width: 768, height: 1024 }, touch: true, ua: IPAD_UA },
  { name: 'iPhone 393', viewport: { width: 393, height: 852 }, touch: true, mobile: true, ua: IPHONE_UA },
  { name: 'phone 360', viewport: { width: 360, height: 740 }, touch: true, mobile: true, ua: IPHONE_UA },
];
const STATUS = { fr: n => `Image ${n} sur 5`, en: n => `Image ${n} of 5` };
const NAMES = { fr: ['Image précédente', 'Image suivante'], en: ['Previous image', 'Next image'] };

const probe = () => {
  const root = document.querySelector('[data-kc-carousel]');
  const track = root.querySelector('[data-kc-carousel-track]');
  const items = [...track.querySelectorAll('[data-kc-carousel-item]')];
  const prev = root.querySelector('[data-kc-carousel-prev]'), next = root.querySelector('[data-kc-carousel-next]');
  const r = el => { const b = el.getBoundingClientRect(); return { left: b.left, right: b.right, top: b.top, bottom: b.bottom, width: b.width, height: b.height }; };
  const block = r(root);
  const n = block.width < 480 ? 4 : 12, g = n === 4 ? 16 : 24;
  const col = (block.width - (n - 1) * g) / n;
  return {
    n, g, col, block, track: r(track), innerWidth, docOverflow: document.documentElement.scrollWidth - innerWidth,
    frames: items.map(i => r(i.querySelector('.kc-case-frame'))),
    captions: items.map(i => { const c = i.querySelector('figcaption'); return c ? { top: c.getBoundingClientRect().top, size: parseFloat(getComputedStyle(c).fontSize) } : null; }),
    offsets: items.map(i => i.offsetLeft), scrollLeft: track.scrollLeft, max: track.scrollWidth - track.clientWidth,
    controlsHidden: root.querySelector('[data-kc-carousel-controls]').hidden,
    prev: { ...r(prev), disabled: prev.getAttribute('aria-disabled') === 'true', label: prev.getAttribute('aria-label') },
    next: { ...r(next), disabled: next.getAttribute('aria-disabled') === 'true', label: next.getAttribute('aria-label') },
    status: root.querySelector('[data-kc-carousel-status]').textContent,
    active: document.activeElement === prev ? 'prev' : document.activeElement === next ? 'next' : document.activeElement === track ? 'track' : document.activeElement?.tagName,
  };
};

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
  const failures = [], rows = [];
  const near = (a, e, tol = 1) => Math.abs(a - e) <= tol;
  for (const c of CONTEXTS) {
    for (const lang of ['fr', 'en']) {
      for (const reduced of [true, false]) {
        const where = `${lang} ${c.name}${reduced ? ' reduced-motion' : ''}`;
        const fail = msg => failures.push(`${where}: ${msg}`);
        const ctx = await b.newContext({ viewport: c.viewport, hasTouch: !!c.touch, isMobile: !!c.mobile, userAgent: c.ua, reducedMotion: reduced ? 'reduce' : 'no-preference' });
        const p = await ctx.newPage();
        await p.goto(`${BASE}${lang === 'en' ? '/en' : ''}/cases/example/`, { waitUntil: 'load' });
        await p.evaluate(() => document.fonts.ready);
        await p.evaluate(() => document.querySelector('[data-kc-carousel]').scrollIntoView({ block: 'center' }));
        await settle(p);
        const statusAt = async () => { await p.waitForTimeout(400); return (await p.evaluate(probe)).status; };
        let m = await p.evaluate(probe);
        rows.push({ where, n: m.n, col: +m.col.toFixed(1), frame: +m.frames[0].width.toFixed(1), height: +m.frames[0].height.toFixed(1) });

        // Geometry at rest.
        const cols = m.n === 4 ? 3 : m.block.width >= 800 ? 5 : 8;
        const expected = cols * m.col + (cols - 1) * m.g;
        if (!near(m.frames[0].left, m.block.left)) fail(`first frame at ${m.frames[0].left.toFixed(1)}, grid line ${m.block.left.toFixed(1)}`);
        m.frames.forEach((f, i) => { if (!near(f.width, expected)) fail(`frame ${i + 1} is ${f.width.toFixed(1)}px, expected ${cols} columns = ${expected.toFixed(1)}px`); });
        if (new Set(m.frames.map(f => Math.round(f.height))).size > 1) fail(`frames of different heights: ${m.frames.map(f => f.height.toFixed(1)).join(', ')}`);
        const cut = m.frames.find(f => f.right > m.block.right + 1);
        if (!cut || cut.left >= m.block.right) fail('no frame is cut at the right grid line');
        else if (m.block.right - cut.left < m.col - 1) fail(`the cut frame shows ${(m.block.right - cut.left).toFixed(1)}px inside the grid, less than one column (${m.col.toFixed(1)}px)`);
        if (!near(m.track.right, m.innerWidth)) fail(`the row ends at ${m.track.right.toFixed(1)}, not at the screen edge ${m.innerWidth}`);
        if (m.docOverflow > 0) fail(`page overflows sideways by ${m.docOverflow}px`);
        m.captions.forEach((cap, i) => { if (!cap || cap.top < m.frames[i].bottom || cap.size !== 14) fail(`caption ${i + 1} not a 14px caption under its frame`); });

        // Buttons.
        if (m.controlsHidden) { fail('buttons are hidden'); await ctx.close(); continue; }
        for (const k of ['prev', 'next']) if (m[k].width < 44 || m[k].height < 44) fail(`${k} button is ${m[k].width}x${m[k].height}`);
        if (!near(m.next.right, m.block.right)) fail(`next button ends at ${m.next.right.toFixed(1)}, grid line ${m.block.right.toFixed(1)}`);
        if (m.next.bottom > m.frames[0].top) fail('buttons are not above the row');
        if (m.prev.label !== NAMES[lang][0] || m.next.label !== NAMES[lang][1]) fail(`button names ${m.prev.label} / ${m.next.label}`);
        if (!m.prev.disabled || m.next.disabled) fail('at the start: prev must be aria-disabled, next enabled');

        const press = async sel => (c.touch ? p.tap(sel) : p.click(sel));
        await press('[data-kc-carousel-next]');
        if (reduced) {
          const now = await p.evaluate(probe);
          if (!near(now.scrollLeft, m.offsets[1])) fail(`reduced motion: the step is not instant (scrollLeft ${now.scrollLeft} right after the press, target ${m.offsets[1]})`);
        } else {
          await p.waitForTimeout(60);
          const mid = await p.evaluate(probe);
          if (!(mid.scrollLeft > 1 && mid.scrollLeft < m.offsets[1] - 1)) fail(`the step is not smooth (scrollLeft ${mid.scrollLeft} after 60ms, target ${m.offsets[1]})`);
        }
        if ((await statusAt()) !== STATUS[lang](2)) fail(`position after one step: "${(await p.evaluate(probe)).status}"`);
        m = await p.evaluate(probe);
        if (!near(m.scrollLeft, m.offsets[1])) fail(`one press moved to ${m.scrollLeft}, not to frame 2 at ${m.offsets[1]}`);
        if (!c.touch && m.active !== 'next') fail(`focus moved to ${m.active} after a press`);
        if (m.prev.disabled) fail('prev still aria-disabled after a step');
        for (let i = 0; i < 8 && !m.next.disabled; i++) { await press('[data-kc-carousel-next]'); await p.waitForTimeout(reduced ? 200 : 450); m = await p.evaluate(probe); }
        if (!m.next.disabled) fail('next never becomes aria-disabled');
        if (!near(m.scrollLeft, m.max)) fail(`end: scrollLeft ${m.scrollLeft}, max ${m.max}`);
        if (!near(m.frames.at(-1).right, m.block.right)) fail(`end: last frame ends at ${m.frames.at(-1).right.toFixed(1)}, grid line ${m.block.right.toFixed(1)}`);
        if (!c.touch && m.active !== 'next') fail(`focus left the aria-disabled next button (${m.active})`);
        // A real press on the aria-disabled button (Playwright's locator click refuses aria-disabled elements).
        const before = m.scrollLeft, cx = (m.next.left + m.next.right) / 2, cy = (m.next.top + m.next.bottom) / 2;
        if (c.touch) await p.touchscreen.tap(cx, cy); else await p.mouse.click(cx, cy);
        await p.waitForTimeout(300);
        if (!near((await p.evaluate(probe)).scrollLeft, before)) fail('an aria-disabled button still moves the row');

        // Keys on the row and Tab order (keyboard screens).
        if (!c.touch) {
          await p.focus('[data-kc-carousel-prev]');
          await p.keyboard.press('Tab'); if ((await p.evaluate(probe)).active !== 'next') fail('Tab from prev does not reach next');
          await p.keyboard.press('Tab'); if ((await p.evaluate(probe)).active !== 'track') fail('Tab from next does not reach the row');
          const wait = () => p.waitForTimeout(reduced ? 200 : 450);
          await p.keyboard.press('Home'); await wait(); m = await p.evaluate(probe);
          if (m.scrollLeft > 1 || !m.prev.disabled) fail(`Home: scrollLeft ${m.scrollLeft}`);
          await p.keyboard.press('ArrowRight'); await wait(); m = await p.evaluate(probe);
          if (!near(m.scrollLeft, m.offsets[1])) fail(`ArrowRight: scrollLeft ${m.scrollLeft}, frame 2 at ${m.offsets[1]}`);
          await p.keyboard.press('End'); await wait(); m = await p.evaluate(probe);
          if (!near(m.scrollLeft, m.max) || !m.next.disabled) fail(`End: scrollLeft ${m.scrollLeft}, max ${m.max}`);
          await p.keyboard.press('ArrowLeft'); await wait(); m = await p.evaluate(probe);
          const back = [...m.offsets].reverse().find(o => o < m.max - 1);
          if (!near(m.scrollLeft, back)) fail(`ArrowLeft from the end: scrollLeft ${m.scrollLeft}, expected ${back}`);
          if (m.active !== 'track') fail('keys moved the focus off the row');
          const ring = await p.evaluate(() => getComputedStyle(document.activeElement).outlineStyle);
          if (ring === 'none') fail('no focus ring on the row');

          // Mouse wheel: vertical scrolls the page, sideways scrolls the row.
          await p.keyboard.press('Home'); await wait();
          m = await p.evaluate(probe);
          await p.mouse.move(m.frames[0].left + 20, (m.frames[0].top + m.frames[0].bottom) / 2); // centre: the sticky chapter menu may cover the top
          const y0 = await p.evaluate(() => scrollY);
          await p.mouse.wheel(0, 200); await p.waitForTimeout(300);
          const after = await p.evaluate(probe);
          if ((await p.evaluate(() => scrollY)) <= y0) fail('the vertical wheel over the row does not scroll the page');
          if (after.scrollLeft > 1) fail('the vertical wheel moved the row');
          await p.evaluate(() => document.querySelector('[data-kc-carousel]').scrollIntoView({ block: 'center' }));
          m = await p.evaluate(probe);
          await p.mouse.move(m.frames[0].left + 20, (m.frames[0].top + m.frames[0].bottom) / 2); // centre: the sticky chapter menu may cover the top
          // More than half a frame, so snap settles on the next frame rather than back on the first.
          await p.mouse.wheel(Math.round(m.frames[0].width * 0.75), 0); await p.waitForTimeout(700);
          if ((await p.evaluate(probe)).scrollLeft < 1) fail('a sideways wheel does not scroll the row');

          // Button states (colours from tokens) and motion token.
          await p.keyboard.press('Home'); await p.focus('[data-kc-carousel-track]'); await p.keyboard.press('Home'); await wait();
          const style = sel => p.evaluate(s => { const cs = getComputedStyle(document.querySelector(s)); return { bg: cs.backgroundColor, color: cs.color, outline: `${cs.outlineStyle} ${cs.outlineWidth} ${cs.outlineColor}`, transition: cs.transitionDuration }; }, sel);
          const rest = await style('[data-kc-carousel-next]');
          if (rest.bg !== 'rgb(246, 244, 246)' || rest.color !== 'rgb(34, 32, 34)') fail(`rest state ${rest.bg} / ${rest.color}`);
          // Reduced motion: no transition (the site-wide rule in base-and-accessibility.css sets 0.001ms).
          const durations = rest.transition.split(',').map(s => parseFloat(s));
          if (reduced ? durations.some(d => d > 0.001) : rest.transition !== '0.24s, 0.24s') fail(`transition ${rest.transition}`);
          await p.waitForTimeout(300); // let the state change of the buttons finish
          const off = await style('[data-kc-carousel-prev]');
          if (off.color !== 'rgb(189, 183, 189)') fail(`aria-disabled arrow colour ${off.color}`);
          await p.hover('[data-kc-carousel-next]'); await p.waitForTimeout(400);
          const hover = await style('[data-kc-carousel-next]');
          if (hover.bg !== 'rgb(92, 87, 92)' || hover.color !== 'rgb(255, 255, 255)') fail(`hover state ${hover.bg} / ${hover.color}`);
          await p.mouse.move(2, 2);
          await p.focus('[data-kc-carousel-prev]'); await p.keyboard.press('Tab'); await p.waitForTimeout(300);
          const focus = await style('[data-kc-carousel-next]');
          if (!focus.outline.startsWith('solid 2px rgb(253, 180, 245)')) fail(`focus ring ${focus.outline}`);
        }
        await ctx.close();
      }
    }
  }
  // Without JavaScript: the row scrolls and the buttons stay hidden.
  {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false });
    const p = await ctx.newPage();
    await p.goto(`${BASE}/cases/example/`, { waitUntil: 'load' });
    const nojs = await p.evaluate(() => { const t = document.querySelector('[data-kc-carousel-track]'); return { hidden: document.querySelector('[data-kc-carousel-controls]').hidden, scrolls: t.scrollWidth > t.clientWidth, tab: t.tabIndex }; });
    if (!nojs.hidden || !nojs.scrolls || nojs.tab !== 0) failures.push(`no JavaScript: ${JSON.stringify(nojs)}`);
    await ctx.close();
  }
  await b.close();
  if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify({ failures, rows }, null, 2) + '\n');
  console.log(`carousel: ${rows.length} runs (${CONTEXTS.length} screens, FR+EN, with and without reduced motion) + no-JS, ${failures.length} failure(s)`);
  rows.filter(r => !r.where.includes('reduced')).filter((r, i, a) => a.findIndex(x => x.where.split(' ').slice(1).join(' ') === r.where.split(' ').slice(1).join(' ')) === i)
    .forEach(r => console.log(`  ${r.where.replace(/^\w+ /, '')}: ${r.n} columns of ${r.col}px, frame ${r.frame} x ${r.height}px`));
  failures.forEach(f => console.log('FAIL', f));
  process.exit(failures.length ? 1 : 0);
})();
