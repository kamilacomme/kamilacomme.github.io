#!/usr/bin/env node
// The round cursor (step 4.7в; lab a74be87, scripts/case/hero.js): Jane, Greenly, Motion in FR and EN, on the local server :8000.
//   mouse 1440 × 900: one circle for the cover and one per card «Continuer»; over the cover it shows «Scroll» (both languages, as in the lab),
//   hides once the page is scrolled more than 40 px; a click on the cover scrolls to the height of the window − 160; over a card it shows
//   «Voir» / «View» and the loop of the card keeps playing; the circle is aria-hidden and takes no pointer events; the cover loop plays;
//   keyboard: Tab reaches a card link and Enter opens it, no circle shows; touch phone 390 and tablet 820: no circle at all;
//   «reduce motion»: the circle has no transition and the click scrolls at once.
//   node scripts/cases/tools/cursor-check.mjs [--shots <dir>]   exit 0 when every point passes, 1 with the names, 2 when the deadline passed.
import { chromium } from 'playwright';
const BASE = 'http://localhost:8000/';
const shots = process.argv.includes('--shots') ? process.argv[process.argv.indexOf('--shots') + 1] : '';
const DEADLINE = 240000, STEP = 15000;
const t0 = Date.now();
const kill = setTimeout(() => { console.log(`cursor-check: the whole deadline ${DEADLINE / 1000} s passed (done ${done} of ${total})`); process.exit(2); }, DEADLINE);
const tick = setInterval(() => console.log(`cursor-check: done ${done} of ${total}, ${Math.round((Date.now() - t0) / 1000)} s`), 30000);
const cases = ['jane', 'greenly', 'motion'], langs = { fr: ['', 'Scroll', 'Voir'], en: ['en/', 'Scroll', 'View'] };
const total = cases.length * 2 * 4;
let done = 0;
const bad = [];
const ok = (cond, what) => { if (!cond) bad.push(what); };
const b = await chromium.launch({ channel: 'chrome' });
const state = (p) => p.evaluate(() => [...document.querySelectorAll('.kc-cursor')].map((c) => ({ text: c.textContent, on: c.hasAttribute('data-on'), hidden: c.getAttribute('aria-hidden'), pe: getComputedStyle(c).pointerEvents, op: getComputedStyle(c).opacity, tr: getComputedStyle(c).transitionDuration, tl: c.style.translate })));
for (const id of cases) for (const [lang, [pre, scroll, view]] of Object.entries(langs)) {
  const url = BASE + pre + 'cases/' + id + '/', name = `${id} ${lang}`;
  // 1. mouse
  let ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  let p = await ctx.newPage(); p.setDefaultTimeout(STEP);
  await p.goto(url, { waitUntil: 'load' });
  await p.waitForFunction(() => document.querySelectorAll('.kc-cursor').length > 0, null, { timeout: STEP }).catch(() => {});
  let s = await state(p);
  ok(s.length === 4, `${name}: 4 circles (cover + 3 cards), found ${s.length}`);
  ok(s.every((c) => c.hidden === 'true' && c.pe === 'none'), `${name}: every circle aria-hidden and without pointer events`);
  ok(s[0] && s[0].text === scroll, `${name}: cover label «${scroll}», found «${s[0] && s[0].text}»`);
  ok(s.slice(1).every((c) => c.text === view), `${name}: card label «${view}»`);
  const box = await p.locator('.kc-cover-media').boundingBox();
  await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 4 });
  await p.waitForTimeout(200);
  s = await state(p);
  ok(s[0].on && s[0].op === '1', `${name}: the circle shows over the cover (on ${s[0].on}, opacity ${s[0].op})`);
  const [cx, cy] = (s[0].tl || '').split(' ').map(parseFloat);
  ok(Math.abs(cx - (box.x + box.width / 2)) < 1.5 && Math.abs(cy - (box.y + box.height / 2)) < 1.5, `${name}: the circle follows the pointer (${s[0].tl})`);
  ok(s[0].tr === '0.12s', `${name}: fade motion-cursor 120 ms, found ${s[0].tr}`);
  ok(s.slice(1).every((c) => !c.on), `${name}: card circles stay hidden over the cover`);
  if (shots && id === 'jane' && lang === 'fr') await p.screenshot({ path: `${shots}/cursor-cover-jane-fr-1440.png` });
  if (shots && id === 'motion' && lang === 'en') await p.screenshot({ path: `${shots}/cursor-cover-motion-en-1440.png` });
  const loop = await p.evaluate(() => { const v = document.querySelector('.kc-cover-loop'); return v ? { paused: v.paused, hidden: v.hidden } : null; });
  ok(!loop || (!loop.hidden), `${name}: the cover loop is not hidden by the circle`);
  // click on the cover scrolls to innerHeight − 160
  await p.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await p.waitForFunction(() => Math.abs(window.scrollY - (window.innerHeight - 160)) < 2, null, { timeout: STEP }).catch(() => {});
  const y = await p.evaluate(() => window.scrollY);
  ok(Math.abs(y - (900 - 160)) < 2, `${name}: a click on the cover scrolls to 740, found ${y}`);
  await p.waitForTimeout(150);
  s = await state(p);
  ok(!s[0].on, `${name}: the cover circle hides once the page is scrolled past 40 px`);
  done++;
  // 2. cards
  await p.locator('.kc-next').scrollIntoViewIfNeeded();
  await p.waitForTimeout(500);
  const card = p.locator('.kc-next-card').first();
  const cb = await card.boundingBox();
  await p.mouse.move(cb.x + cb.width / 2, cb.y + cb.height / 3, { steps: 4 });
  await p.waitForTimeout(200);
  s = await state(p);
  ok(s[1].on && s[1].op === '1', `${name}: the circle shows over the first card`);
  ok(!s[0].on, `${name}: the cover circle stays hidden at the cards`);
  await p.waitForFunction(() => { const v = document.querySelector('.kc-next-card video[data-card-loop]'); return !v || !v.paused; }, null, { timeout: STEP }).catch(() => {});
  const cl = await p.evaluate(() => { const v = document.querySelector('.kc-next-card video[data-card-loop]'); return v ? !v.paused : true; });
  ok(cl, `${name}: the loop of the card plays under the circle`);
  if (shots && id === 'greenly') await p.screenshot({ path: `${shots}/cursor-card-greenly-${lang}-1440.png` });
  await p.mouse.move(cb.x + cb.width / 2, cb.y - 200, { steps: 4 });
  await p.waitForTimeout(200);
  s = await state(p);
  ok(!s[1].on, `${name}: the card circle hides when the pointer leaves the card`);
  const href = await card.getAttribute('href');
  await Promise.all([p.waitForURL((u) => u.href !== url, { timeout: STEP }).catch(() => {}), p.mouse.click(cb.x + cb.width / 2, cb.y + cb.height / 3)]);
  ok(p.url() !== url, `${name}: a click on a card follows its link (${href})`);
  await ctx.close();
  done++;
  // 3. keyboard: focus a card link, Enter opens it, no circle shows
  ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  p = await ctx.newPage(); p.setDefaultTimeout(STEP);
  await p.goto(url, { waitUntil: 'load' });
  await p.locator('.kc-next-card').first().focus();
  s = await state(p);
  ok(s.every((c) => !c.on), `${name}: keyboard focus on a card shows no circle`);
  ok(await p.evaluate(() => document.activeElement && document.activeElement.matches('.kc-next-card')), `${name}: the card link takes the keyboard focus`);
  await Promise.all([p.waitForURL((u) => u.href !== url, { timeout: STEP }).catch(() => {}), p.keyboard.press('Enter')]);
  ok(p.url() !== url, `${name}: Enter on a card opens it`);
  await ctx.close();
  // 4. reduce motion: no transition, the click scrolls at once
  ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  p = await ctx.newPage(); p.setDefaultTimeout(STEP);
  await p.goto(url, { waitUntil: 'load' });
  await p.waitForFunction(() => document.querySelectorAll('.kc-cursor').length > 0, null, { timeout: STEP }).catch(() => {});
  const rb = await p.locator('.kc-cover-media').boundingBox();
  await p.mouse.move(rb.x + rb.width / 2, rb.y + rb.height / 2, { steps: 2 });
  s = await state(p);
  ok(s[0] && s[0].tr === '0s', `${name}: «reduce motion»: the circle has no transition (${s[0] && s[0].tr})`);
  await p.mouse.click(rb.x + rb.width / 2, rb.y + rb.height / 2);
  await p.waitForTimeout(60);
  const ry = await p.evaluate(() => window.scrollY);
  ok(Math.abs(ry - 740) < 2, `${name}: «reduce motion»: the click scrolls at once to 740, found ${ry}`);
  await ctx.close();
  done++;
  // 5. touch: phone 390 and tablet 820, no circle
  for (const [w, h] of [[390, 844], [820, 1180]]) {
    ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true });
    p = await ctx.newPage(); p.setDefaultTimeout(STEP);
    await p.goto(url, { waitUntil: 'load' });
    await p.waitForTimeout(300);
    const n = await p.evaluate(() => document.querySelectorAll('.kc-cursor').length);
    ok(n === 0, `${name}: touch ${w}: no circle, found ${n}`);
    await ctx.close();
  }
  done++;
}
await b.close();
clearTimeout(kill); clearInterval(tick);
console.log(`cursor-check: ${total} steps, ${bad.length} error(s), ${Math.round((Date.now() - t0) / 1000)} s`);
for (const x of bad) console.log('  ✗ ' + x);
process.exit(bad.length ? 1 : 0);
