// Carousel QA on the example page, /cases/example/ and /en/cases/example/ (docs/case-format.md, "Carousel").
// Usage: start `npm run test:serve`, then `node tests/case/carousel-check.cjs [report.json]`; `--prove` shows that the 80%
// rule catches a carousel made too high in the browser, on a desktop and on a phone (the site files are not touched).
// Uses CHROME_PATH (default: macOS Google Chrome) and BASE_URL (default http://127.0.0.1:8000).
//
// Per screen (desktop, tablet landscape and portrait, phone; FR and EN):
// - geometry at rest (tests/case/carousel-geometry.cjs, task 20): from 30rem one height, each frame H x its own
//   proportions, nothing cropped, verticals at most 5 columns and horizontals 8 (7 and 11 in a portrait window, task
//   20.1), the whole block at most 80% of the window height; on a phone one size between 3 of 4 columns and the
//   container minus 20px, within 80% above that floor; the first frame on the left grid line, the row running to the right edge
//   of the screen, no page overflow; small captions under the frames; when the row scrolls the buttons are shown and
//   "next" is enabled (how much of the next frame shows is reported, not failed);
// - resize: a step, then a lower window (Chrome) and an iPad turned: sizes follow, the row stays on its frame, buttons work;
// - buttons: 44 x 44, the next button on the right grid line, aria-disabled at the edges, focus kept on the button,
//   one frame per press, the last frame stops on the right grid line;
// - keys on the row: Arrow Right / Left one frame, Home / End the ends; Tab order prev, next, row;
// - position for assistive technology: "Image N sur M" / "Image N of M" (N = the first whole frame, also at the end);
// - motion: with prefers-reduced-motion a press is instant and the button has no transition; without it the step is
//   smooth (in motion after one frame, at its target after the token duration) and the buttons fade with the token;
// - desktop: the vertical wheel over the row scrolls the page, a sideways wheel scrolls the row, hover and focus
//   styles; touch screens: a tap on the buttons; without JavaScript the row still scrolls and the buttons are hidden.
const { chromium } = require('playwright');
const { probeCarousels, checkCarousel } = require('./carousel-geometry.cjs');
const fs = require('fs');
const BASE = process.env.BASE_URL || 'http://127.0.0.1:8000';
const IPAD_UA = 'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const IPHONE_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const settle = p => p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
const CONTEXTS = [
  { name: 'desktop 1920', viewport: { width: 1920, height: 1080 } },
  { name: 'desktop 1440', viewport: { width: 1440, height: 900 } },
  { name: 'desktop 1440x800', viewport: { width: 1440, height: 800 } },
  { name: 'desktop 1280x720', viewport: { width: 1280, height: 720 } },
  { name: 'low 1440x500', viewport: { width: 1440, height: 500 } },
  { name: 'zoom 200% 720x450', viewport: { width: 720, height: 450 } },
  { name: 'iPad landscape 1180', viewport: { width: 1180, height: 820 }, touch: true, ua: IPAD_UA },
  { name: 'iPad portrait 820', viewport: { width: 820, height: 1180 }, touch: true, ua: IPAD_UA },
  { name: 'iPad portrait 820x1100', viewport: { width: 820, height: 1100 }, touch: true, ua: IPAD_UA },
  { name: 'tablet 768', viewport: { width: 768, height: 1024 }, touch: true, ua: IPAD_UA },
  { name: 'phone landscape 844x390', viewport: { width: 844, height: 390 }, touch: true, mobile: true, ua: IPHONE_UA },
  { name: 'iPhone 393', viewport: { width: 393, height: 852 }, touch: true, mobile: true, ua: IPHONE_UA },
  { name: 'phone 360', viewport: { width: 360, height: 740 }, touch: true, mobile: true, ua: IPHONE_UA },
  { name: 'iPhone 393x660', viewport: { width: 393, height: 660 }, touch: true, mobile: true, ua: IPHONE_UA },
  { name: 'phone 360x560', viewport: { width: 360, height: 560 }, touch: true, mobile: true, ua: IPHONE_UA },
];
const STATUS = { fr: n => `Image ${n} sur 5`, en: n => `Image ${n} of 5` };
const NAMES = { fr: ['Image précédente', 'Image suivante'], en: ['Previous image', 'Next image'] };

const probe = () => {
  const root = document.querySelector('.kc-case-carousel[data-kc-carousel]');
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
  const failures = [], rows = [], notes = [];
  // --prove: the 80% rule must catch a carousel made too high (100svh instead of 80svh, put in the browser only).
  if (process.argv.includes('--prove')) {
    const high = [];
    for (const [name, opts] of [['desktop 1440x800', { viewport: { width: 1440, height: 800 } }],
      ['phone 393x660', { viewport: { width: 393, height: 660 }, hasTouch: true, isMobile: true, userAgent: IPHONE_UA }]]) {
      const ctx = await b.newContext(opts); const p = await ctx.newPage();
      await p.goto(`${BASE}/cases/example/`, { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready);
      await p.addStyleTag({ content: '.kc-case-carousel.kc-case-carousel { --car-vh: 100svh; }' });
      await p.evaluate(() => document.querySelector('.kc-case-carousel[data-kc-carousel]').scrollIntoView({ block: 'center' })); await settle(p);
      const caught = [];
      checkCarousel((await p.evaluate(probeCarousels))[0], msg => caught.push(msg));
      await ctx.close();
      const hit = caught.filter(msg => msg.includes('(at most 80%'));
      console.log(`${name}: ${hit.length ? `caught\n  ${hit.join('\n  ')}` : `NOT caught${caught.length ? `\n  ${caught.join('\n  ')}` : ''}`}`);
      high.push(hit.length > 0);
    }
    await b.close();
    console.log(high.every(Boolean) ? 'prove: caught on both' : 'prove: NOT caught');
    process.exit(high.every(Boolean) ? 0 : 1);
  }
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
        await p.evaluate(() => document.querySelector('.kc-case-carousel[data-kc-carousel]').scrollIntoView({ block: 'center' }));
        await settle(p);
        const statusAt = async () => { await p.waitForTimeout(400); return (await p.evaluate(probe)).status; };
        let m = await p.evaluate(probe);
        // Geometry at rest (shared with blocks-check).
        const geo = checkCarousel((await p.evaluate(probeCarousels))[0], fail);
        geo.notes.forEach(note => notes.push(`${where}: ${note}`));
        rows.push({ where, n: m.n, col: +m.col.toFixed(1), height: +geo.H.toFixed(1), widths: geo.widths.map(w => +w.toFixed(1)), share: geo.share === null ? null : +(geo.share * 100).toFixed(1), edge: geo.edge });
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
        // One step goes to the start of frame 2, or to the end of a row that is only a little wider than the grid.
        const second = Math.min(m.offsets[1], m.max);
        await press('[data-kc-carousel-next]');
        if (reduced) {
          const now = await p.evaluate(probe);
          if (!near(now.scrollLeft, second)) fail(`reduced motion: the step is not instant (scrollLeft ${now.scrollLeft} right after the press, target ${second})`);
        } else {
          await p.waitForTimeout(60);
          const mid = await p.evaluate(probe);
          if (!(mid.scrollLeft > 1 && mid.scrollLeft < second - 1)) fail(`the step is not smooth (scrollLeft ${mid.scrollLeft} after 60ms, target ${second})`);
        }
        if ((await statusAt()) !== STATUS[lang](2)) fail(`position after one step: "${(await p.evaluate(probe)).status}"`);
        m = await p.evaluate(probe);
        if (!near(m.scrollLeft, second)) fail(`one press moved to ${m.scrollLeft}, not to frame 2 at ${second}`);
        if (!c.touch && m.active !== 'next') fail(`focus moved to ${m.active} after a press`);
        if (m.prev.disabled) fail('prev still aria-disabled after a step');
        for (let i = 0; i < 8 && !m.next.disabled; i++) { await press('[data-kc-carousel-next]'); await p.waitForTimeout(reduced ? 200 : 450); m = await p.evaluate(probe); }
        if (!m.next.disabled) fail('next never becomes aria-disabled');
        if (!near(m.scrollLeft, m.max)) fail(`end: scrollLeft ${m.scrollLeft}, max ${m.max}`);
        if (!near(m.frames.at(-1).right, m.block.right)) fail(`end: last frame ends at ${m.frames.at(-1).right.toFixed(1)}, grid line ${m.block.right.toFixed(1)}`);
        // At the end the position names the first whole frame (its left edge inside the row).
        const firstWhole = m.frames.findIndex(f => f.left >= m.block.left - 1) + 1;
        if ((await statusAt()) !== STATUS[lang](firstWhole)) fail(`end: position "${(await p.evaluate(probe)).status}", the first whole frame is ${firstWhole}`);
        // Every frame was reached: the steps went through each frame start that the row can show at its left edge.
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
          if (!near(m.scrollLeft, second)) fail(`ArrowRight: scrollLeft ${m.scrollLeft}, frame 2 at ${second}`);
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
          await p.evaluate(() => document.querySelector('.kc-case-carousel[data-kc-carousel]').scrollIntoView({ block: 'center' }));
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
  // Resize: a lower window in Chrome and an iPad turned. The sizes follow the window, the row stays on the frame it showed
  // (no jump), the geometry holds and the buttons still step.
  for (const [name, from, to, touch] of [['Chrome 1440x900 -> 1440x700', [1440, 900], [1440, 700], false], ['Chrome 1280x720 -> 1280x1000', [1280, 720], [1280, 1000], false],
    ['iPad 1180x820 -> 820x1180', [1180, 820], [820, 1180], true], ['iPad 820x1180 -> 1180x820', [820, 1180], [1180, 820], true],
    ['iPad 820x1100 -> 1100x820', [820, 1100], [1100, 820], true], ['phone 393x852 -> 393x660', [393, 852], [393, 660], 'phone']]) {
    const where = `resize ${name}`, fail = msg => failures.push(`${where}: ${msg}`);
    const ctx = await b.newContext({ viewport: { width: from[0], height: from[1] }, hasTouch: !!touch, isMobile: touch === 'phone', userAgent: touch === 'phone' ? IPHONE_UA : touch ? IPAD_UA : undefined, reducedMotion: 'reduce' });
    const p = await ctx.newPage();
    await p.goto(`${BASE}/cases/example/`, { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready);
    await p.evaluate(() => document.querySelector('.kc-case-carousel[data-kc-carousel]').scrollIntoView({ block: 'center' })); await settle(p);
    await (touch ? p.tap('[data-kc-carousel-next]') : p.click('[data-kc-carousel-next]')); await p.waitForTimeout(300);
    const H0 = (await p.evaluate(probeCarousels))[0].frames[0].h;
    await p.setViewportSize({ width: to[0], height: to[1] }); await p.waitForTimeout(600); await settle(p);
    const c = (await p.evaluate(probeCarousels))[0];
    const m = await p.evaluate(probe);
    checkCarousel(c, fail, { atStart: false });
    if (Math.abs(c.frames[0].h - H0) < 1 && from[1] !== to[1]) fail(`the frame height did not follow the window (${H0.toFixed(1)}px before and after)`);
    if (!near(m.scrollLeft, Math.min(m.offsets[1], m.max))) fail(`the row moved off frame 2: scrollLeft ${m.scrollLeft}, frame 2 starts at ${m.offsets[1]}`);
    await (touch ? p.tap('[data-kc-carousel-next]') : p.click('[data-kc-carousel-next]')); await p.waitForTimeout(300);
    const after = await p.evaluate(probe);
    if (!near(after.scrollLeft, Math.min(after.offsets[2], after.max))) fail(`next after the resize went to ${after.scrollLeft}, frame 3 at ${after.offsets[2]}`);
    rows.push({ where, heightBefore: +H0.toFixed(1), heightAfter: +c.frames[0].h.toFixed(1), scrollLeft: m.scrollLeft, frame2: m.offsets[1] });
    await ctx.close();
  }
  // Without JavaScript: the row scrolls and the buttons stay hidden.
  {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false });
    const p = await ctx.newPage();
    await p.goto(`${BASE}/cases/example/`, { waitUntil: 'load' });
    const nojs = await p.evaluate(() => { const t = document.querySelector('[data-kc-carousel-track]'); return { hidden: document.querySelector('[data-kc-carousel-controls]').hidden, scrolls: t.scrollWidth > t.clientWidth, tab: t.tabIndex,
      sizes: [...t.querySelectorAll('.kc-case-frame')].map(f => { const r = f.getBoundingClientRect(); return [+r.width.toFixed(2), +r.height.toFixed(2)]; }) }; });
    if (!nojs.hidden || !nojs.scrolls || nojs.tab !== 0) failures.push(`no JavaScript: ${JSON.stringify(nojs)}`);
    // The sizes are CSS only: the same rules hold without the script. (The page itself is laid out differently without
    // JavaScript: the shared responsive profile sets the page gutters, so the grid is wider; that is not the carousel's.)
    checkCarousel((await p.evaluate(probeCarousels))[0], msg => failures.push(`no JavaScript: ${msg}`), { screenEdge: false, buttons: false });
    rows.push({ where: 'no JavaScript 1440x900', sizes: nojs.sizes });
    await ctx.close();
  }
  await b.close();
  const out = process.argv.slice(2).find(a => !a.startsWith('--'));
  if (out) fs.writeFileSync(out, JSON.stringify({ failures, notes, rows }, null, 2) + '\n');
  console.log(`carousel: ${CONTEXTS.length * 4} runs (${CONTEXTS.length} screens, FR+EN, with and without reduced motion) + 6 resizes + no-JS, ${failures.length} failure(s), ${notes.length} edge note(s)`);
  rows.filter(r => r.widths && !r.where.includes('reduced'))
    .forEach(r => console.log(`  ${r.where}: column ${r.col}px, H ${r.height}px, widths ${r.widths.join(' / ')}${r.share === null ? '' : `, ${r.share}% of the window`}`));
  rows.filter(r => r.where.startsWith('resize')).forEach(r => console.log(`  ${r.where}: H ${r.heightBefore} -> ${r.heightAfter}px, row at ${r.scrollLeft} (frame 2 at ${r.frame2})`));
  notes.forEach(n => console.log('NOTE edge', n));
  failures.forEach(f => console.log('FAIL', f));
  process.exit(failures.length ? 1 : 0);
})();
