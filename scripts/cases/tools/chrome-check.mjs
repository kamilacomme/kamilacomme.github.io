// Navbar and dock of the case pages (step 4.3д; the navbar of every page since No 154): one rule of the navbar for every page (No 161: no plate at the top, away on the way down, back on its white plate on the way up and from the footer, the name and «Contact» never move), hide / show on scroll, dock after the first screen, number of the chapter,
// Sommaire from 01, Esc / click outside / scroll close it, keyboard focus, jump from the Sommaire, «Contact» to the footer, the links to the home page,
// language link with the chapter and the place inside it, the plate inside the window with 40 to tap, no transition with «reduce motion». Needs tests/runtime/server.mjs on :8000.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch({ channel: 'chrome' });
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('  ✗ ' + m); } };
// An explicit wait for a state of the page instead of a fixed pause after a scroll (step 4.8b, decision of Kamila 20-12): under load
// the scroll event can reach the page later than the pause. Waits at most `ms`; past it the check goes on and its own assertion reports.
const until = (p, fn, arg, ms = 2000) => p.waitForFunction(fn, arg, { timeout: ms, polling: 'raf' }).then(() => true, () => false);
// the navbar as it is seen: its plate, the colour of its letters, the edges of the name and of «Contact»
const LOOK = () => { const n = document.querySelector('.kc-nav'), c = getComputedStyle(n), x = (s) => n.querySelector(s).getBoundingClientRect(); return { bg: c.backgroundColor, ink: c.color, shadow: c.boxShadow !== 'none', left: x('.kc-nav-name').left, right: x('.kc-nav-contact').right, plate: [n.getBoundingClientRect().left, n.getBoundingClientRect().right] }; };
const NONE = 'rgba(0, 0, 0, 0)', WHITE = 'rgb(255, 255, 255)', INK = 'rgb(34, 32, 34)';
const still = (p) => p.evaluate(() => Promise.all(document.querySelector('.kc-nav').getAnimations({ subtree: true }).map((a) => a.finished.catch(() => {}))));
const shown = () => { const r = document.querySelector('.kc-nav').getBoundingClientRect(); return r.top > 0; };
async function navRule(p, who, ink) {
  await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await until(p, () => scrollY === 0); await until(p, shown); await still(p);
  const top = await p.evaluate(LOOK), m = await p.evaluate(() => { const v = getComputedStyle(document.documentElement).getPropertyValue('--grid-margin'); const d = document.createElement('div'); d.style.width = v; document.body.append(d); const w = d.offsetWidth; d.remove(); return w; });
  ok(top.bg === NONE && !top.shadow && top.ink === ink, `${who}: top: the navbar has no plate and no shadow, letters ${ink} (${JSON.stringify(top)})`);
  if (p.viewportSize().width < 1632) ok(Math.abs(top.left - m) < 1 && Math.abs(p.viewportSize().width - top.right - m) < 1, `${who}: the name and «Contact» stand on the edges of the grid (${top.left}, ${top.right}, margin ${m})`);
  for (const [from, way] of [[2000, 'the page'], [1e7, 'the footer']]) {
    await p.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), from);
    ok(await until(p, () => document.querySelector('.kc-nav').getBoundingClientRect().bottom <= 0), `${who}: down to ${way}: the navbar goes away`);
    await p.evaluate(() => scrollBy({ top: -120, behavior: 'instant' }));
    ok(await until(p, shown), `${who}: up from ${way}: the navbar comes back`); await still(p);
    const up = await p.evaluate(LOOK), side = p.viewportSize().width < 500 ? 12 : 24;
    ok(up.bg === WHITE && up.shadow && up.ink === INK, `${who}: up from ${way}: a white plate with a shadow (${JSON.stringify(up)})`);
    ok(Math.abs(up.left - top.left) < .5 && Math.abs(up.right - top.right) < .5, `${who}: the name and «Contact» moved with the plate: ${top.left}…${top.right} → ${up.left}…${up.right}`);
    ok(Math.abs(up.left - up.plate[0] - side) < .5 && Math.abs(up.plate[1] - up.right - 12) < .5, `${who}: the plate is ${side} wider than the name and 12 wider than «Contact» (${JSON.stringify(up)})`);
  }
}
for (const [W, H, lang] of [[1440, 900, 'fr'], [744, 1133, 'en'], [390, 844, 'fr'], [1180, 820, 'fr']]) {
  const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: W === 1180 });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  const url = `http://localhost:8000/${lang === 'en' ? 'en/' : ''}cases/jane/`;
  await p.goto(url, { waitUntil: 'networkidle' });
  const st = () => p.evaluate(() => ({ hid: document.querySelector('.kc-nav').getBoundingClientRect().bottom <= 0, navVis: getComputedStyle(document.querySelector('.kc-nav')).visibility, dock: document.querySelector('.kc-dock').hasAttribute('data-visible'), num: document.querySelector('.kc-dock-num').textContent, open: !document.querySelector('.kc-sommaire').hidden, exp: document.querySelector('.kc-dock-tab').getAttribute('aria-expanded'), active: document.activeElement.className, y: scrollY, prog: getComputedStyle(document.querySelector('.kc-dock-read')).transform }));
  let s = await st();
  const to = await p.evaluate(() => [...document.querySelectorAll('.kc-nav a:not([data-lang])')].map((a) => a.href.replace(location.origin, '')));
  const home = lang === 'en' ? '/en/' : '/';
  ok(to.join() === [home, home + '#projets', home + '#apropos', url.replace('http://localhost:8000', '') + '#contact'].join(), `${W}: links of the navbar: ${to}`);
  ok(!s.hid && s.navVis === 'visible' && !s.dock, `${W}: top: nav shown, dock hidden ${JSON.stringify(s)}`);
  await p.mouse.wheel(0, 1500); await until(p, () => document.querySelector('.kc-nav').getBoundingClientRect().bottom <= 0 && document.querySelector('.kc-dock').hasAttribute('data-visible')); s = await st();
  ok(s.hid && s.dock, `${W}: after scroll down: nav hidden, dock shown ${JSON.stringify(s)}`);
  await until(p, () => document.querySelector('.kc-nav').getBoundingClientRect().bottom <= 0); s = await st(); ok(await p.evaluate(() => document.querySelector('.kc-nav').getBoundingClientRect().bottom <= 0), `${W}: hidden nav is above the window`);
  await p.mouse.wheel(0, -200); await until(p, () => document.querySelector('.kc-nav').getBoundingClientRect().bottom > 0); s = await st();
  ok(!s.hid, `${W}: scroll up: nav back`);
  // jump to chapter 05 by scrolling
  await p.evaluate(() => { const s = document.querySelectorAll('.kc-chapter')[5]; scrollTo(0, s.getBoundingClientRect().top + scrollY + 10); });
  const want = await p.evaluate(() => [...document.querySelectorAll('.kc-sommaire-link')].find((a) => document.getElementById(a.hash.slice(1)) === document.querySelectorAll('.kc-chapter')[5])?.querySelector('.kc-sommaire-num').textContent);
  await until(p, (n) => document.querySelector('.kc-dock-num').textContent === n, want); s = await st();
  ok(s.num === want, `${W}: tab shows chapter of the screen: ${s.num} vs ${want}`);
  ok(s.prog !== 'none' && s.prog !== 'matrix(1, 0, 0, 1, 0, 0)', `${W}: line shows read part ${s.prog}`);
  await p.click('.kc-dock-tab'); await p.waitForTimeout(300); s = await st();
  ok(s.open && s.exp === 'true', `${W}: tab opens Sommaire`);
  const first = await p.evaluate(() => document.querySelector('.kc-sommaire-num').textContent);
  ok(first === '01', `${W}: Sommaire starts at 01 (${first})`);
  const cur = await p.evaluate(() => document.querySelector('.kc-sommaire-link[aria-current]')?.querySelector('.kc-sommaire-num').textContent);
  ok(cur === s.num, `${W}: current chapter marked in Sommaire`);
  await p.keyboard.press('Escape'); await p.waitForTimeout(200); s = await st();
  ok(!s.open && s.active.includes('kc-dock-tab'), `${W}: Esc closes, focus back on tab ${s.active}`);
  await p.keyboard.press('Enter'); await p.waitForTimeout(200); s = await st();
  ok(s.open && s.active.includes('kc-sommaire-link'), `${W}: keyboard opens and focuses current chapter ${s.active}`);
  await p.keyboard.press('Escape');
  await p.click('.kc-dock-tab'); await p.waitForTimeout(200);
  await p.mouse.click(W / 2, H / 3); await p.waitForTimeout(200); s = await st();
  ok(!s.open, `${W}: click outside closes`);
  await p.click('.kc-dock-tab'); await p.waitForTimeout(200);
  // (step 4.8b) the jump is over when chapter 03 stands at the top and the page has not moved between two frames (smooth scroll), at most 5 s
  await p.click('.kc-sommaire-link >> nth=2');
  await until(p, () => { const a = document.querySelectorAll('.kc-sommaire-link')[2], still = window.kcCheckY === scrollY; window.kcCheckY = scrollY; return still && Math.abs(document.getElementById(a.hash.slice(1)).getBoundingClientRect().top) <= 2 && document.querySelector('.kc-dock-num').textContent === '03'; }, undefined, 5000);
  s = await st();
  const top = await p.evaluate(() => { const a = document.querySelectorAll('.kc-sommaire-link')[2]; return Math.round(document.getElementById(a.hash.slice(1)).getBoundingClientRect().top); });
  const clear = await p.evaluate(() => { const a = document.querySelectorAll('.kc-sommaire-link')[2]; return document.getElementById(a.hash.slice(1)).firstElementChild.getBoundingClientRect().top >= document.querySelector('.kc-nav').getBoundingClientRect().bottom; });
  ok(!s.open && Math.abs(top) <= 2 && s.num === '03' && clear, `${W}: Sommaire link jumps to 03, the navbar does not cover its first line (top ${top}, num ${s.num}, hid ${s.hid})`);
  // the open Sommaire closes on a scroll of more than 40
  await p.click('.kc-dock-tab'); await p.waitForTimeout(200); await p.mouse.wheel(0, 120); await until(p, () => document.querySelector('.kc-sommaire').hidden); s = await st();
  ok(!s.open, `${W}: scroll closes Sommaire`);
  // nav: focus from the keyboard shows it (No 161: only that one). A real Tab first: the browser then counts the next focus as one from the keyboard,
  // not as one after the click on the dock above
  await p.keyboard.press('Tab');
  await p.evaluate(() => [...document.querySelectorAll('.kc-nav a')].find((a) => a.offsetParent).focus()); await until(p, () => document.querySelector('.kc-nav').getBoundingClientRect().bottom > 0); s = await st();
  ok(!s.hid, `${W}: focus in nav shows it`);
  // language link: the address of the pair page alone, the place travels apart (No 154)
  const href = await p.evaluate(() => { const a = document.querySelector('[data-lang]'); a.addEventListener('click', (e) => e.preventDefault(), { once: true }); a.click(); return a.getAttribute('href'); });
  ok(!href.includes('#') && (lang === 'fr' ? /en\/cases\/jane\/$/ : /8000\/cases\/jane\/$/).test(new URL(href, p.url()).href), `${W}: language link to pair page: ${href}`);
  // the other language opens at the same place of the same chapter (No 154)
  const place = () => p.evaluate(() => { const c = [...document.querySelector('main').children].find((x) => { const r = x.getBoundingClientRect(); return r.top < innerHeight / 2 && r.bottom > innerHeight / 2; }), r = c.getBoundingClientRect(); return [c.id, (innerHeight / 2 - r.top) / r.height]; });
  const from = await place(); await p.evaluate(() => { document.querySelector('[data-lang]').click(); }); await p.waitForURL((u) => u.pathname.startsWith('/en/') === (lang === 'fr')); await p.waitForTimeout(700); const there = await place();
  ok(from[0] === there[0] && Math.abs(from[1] - there[1]) < .05, `${W}: the other language opens at another place: ${from} → ${there}`);
  await p.goBack(); await p.waitForTimeout(500);
  // pill inside the window, nothing overflows
  const over = await p.evaluate(() => { const r = document.querySelector('.kc-nav').getBoundingClientRect(); const kids = [...document.querySelectorAll('.kc-nav a')].filter((a) => a.offsetParent).map((a) => a.getBoundingClientRect()); return r.left >= 0 && r.right <= innerWidth && kids.every((k) => k.left >= r.left - 0.5 && k.right <= r.right + 0.5 && k.height >= 40) && kids.every((k, i) => i === 0 || k.left >= kids[i - 1].right - 0.5); });
  ok(over, `${W}: the plate in the window, links inside, no overlap, tap 40`);
  // the dock goes once the cards «Continuer» come 80 px into the window, as in the lab (step 4.3е, No 49); back above them
  const nextTop = await p.evaluate(() => document.querySelector('[data-next]').getBoundingClientRect().top + scrollY);
  await p.evaluate((y) => scrollTo(0, y - innerHeight + 120), nextTop); await until(p, () => !document.querySelector('.kc-dock').hasAttribute('data-visible')); s = await st();
  ok(!s.dock, `${W}: dock hidden at «Continuer» ${JSON.stringify(s)}`);
  await p.evaluate((y) => scrollTo(0, y - innerHeight - 200), nextTop); await until(p, () => document.querySelector('.kc-dock').hasAttribute('data-visible')); s = await st();
  ok(s.dock, `${W}: dock back above «Continuer»`);
  // cards: 3 from 1080, 2 below; keyboard focus on a card draws the ring of the base (2 px solid, offset 2)
  const cards = await p.evaluate(() => [...document.querySelectorAll('.kc-next-card')].filter((a) => a.offsetParent).length);
  ok(cards === (W >= 1080 ? 3 : 2), `${W}: ${cards} cards «Continuer»`);
  await p.evaluate(() => document.querySelector('.kc-next-card').scrollIntoView());
  await p.evaluate(() => { const a = document.querySelectorAll('.kc-next-card'); a[0].focus(); a[0].blur(); });
  await p.keyboard.press('Tab'); await p.keyboard.press('Shift+Tab');
  const ring = await p.evaluate(() => { const a = document.activeElement, c = getComputedStyle(a); return `${a.className} ${c.outlineStyle} ${c.outlineWidth} ${c.outlineOffset} ${c.outlineColor}`; });
  ok(/kc-next-card solid 2px 2px rgb\(34, 32, 34\)/.test(ring), `${W}: focus ring on a card: ${ring}`);
  // «Contact» leads to the footer of this page, the contacts are seen
  await p.evaluate(() => scrollTo(0, 0)); await until(p, () => scrollY === 0 && document.querySelector('.kc-nav').getBoundingClientRect().top > 0);
  await p.click('.kc-nav-contact');
  const seen = await until(p, () => { const f = document.querySelector('.kc-footer').getBoundingClientRect(); return Math.abs(f.bottom - innerHeight) < 3 && [...document.querySelectorAll('.kc-contact')].every((e) => { const r = e.getBoundingClientRect(); return getComputedStyle(e).opacity === '1' && r.top > 0 && r.bottom < innerHeight; }); }, undefined, 9000);
  ok(seen, `${W}: «Contact» does not lead to the contacts of the footer`);
  ok(!errs.length, `${W}: page errors ${errs.join('|')}`);
  await ctx.close();
}
// the rule of the navbar: every page, computer and phone
for (const [page, ink] of [['', WHITE], ['cases/jane/', INK], ['cases/greenly/', INK], ['cases/motion/', INK]]) for (const [W, H] of [[1440, 900], [390, 844]]) {
  const ctx = await b.newContext({ viewport: { width: W, height: H } }), p = await ctx.newPage();
  await p.goto(`http://localhost:8000/${page}`, { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready);
  await navRule(p, `${page || 'home'} ${W}`, ink); await ctx.close();
}
// reduced motion: no transition
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }); const p = await ctx.newPage();
await p.goto('http://localhost:8000/cases/jane/', { waitUntil: 'networkidle' });
const tr = await p.evaluate(() => [getComputedStyle(document.querySelector('.kc-nav')).transitionDuration, getComputedStyle(document.querySelector('.kc-dock')).transitionDuration]);
ok(tr.every((t) => /^0s(, 0s)*$/.test(t)), 'reduced motion: no transition ' + tr);
console.log(`navbar and dock: ${pass} passed, ${fail} failed`);
await b.close(); process.exit(fail ? 1 : 0);
