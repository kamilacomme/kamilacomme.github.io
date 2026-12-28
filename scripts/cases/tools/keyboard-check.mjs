#!/usr/bin/env node
// Keyboard on the whole Jane page (step 4.3ж): the order of Tab, the focus ring on every stop, the navbar first (as in the lab)
// and shown when it gets the focus; the tab of the dock right after the navbar, shown when it gets the focus, Enter opens
// the Sommaire, Esc closes it with the focus back, and hidden for the mouse without the focus (step 4.4, No 60); the window «Prompt» opened by Enter, Tab kept inside it, closed by Esc with the focus back.
// Usage: node scripts/cases/tools/keyboard-check.mjs     (the server of tests/runtime/server.mjs on :8000)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
// No step may wait for ever (step 4.4б: one run under load stood still for 2 h with no output): the whole check has a deadline;
// past it, it says at which step it stood and exits 1. A time limit, not a retry.
let step = 'start';
const deadline = setTimeout(() => { console.log(`  ✗ deadline 120 s passed, the check stood at: ${step}`); console.log('keyboard: stopped by the deadline'); process.exit(1); }, 120000);
const b = await chromium.launch({ channel: 'chrome' });
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('  ✗ ' + m); } };
// An explicit wait for a state of the page instead of a fixed pause (step 4.8b, decision of Kamila 20-12): under load the scroll
// event can reach the page later than 300 ms. Waits at most 2 s; past it the check goes on and its own assertion reports the state.
const until = (p, fn, arg, ms = 2000) => p.waitForFunction(fn, arg, { timeout: ms, polling: 'raf' }).then(() => true, () => false);
const navHidden = () => document.querySelector('.kc-nav').getBoundingClientRect().bottom <= 0;
for (const [W, H, lang] of [[1440, 900, 'fr'], [390, 844, 'en']]) {
  const p = await (await b.newContext({ viewport: { width: W, height: H }, reducedMotion: 'reduce' })).newPage();
  step = `${W} ${lang}: open the page`;
  await p.goto(`http://localhost:8000/${lang === 'en' ? 'en/' : ''}cases/jane/`, { waitUntil: 'networkidle' });
  step = `${W} ${lang}: Tab through the page`;
  // Tab through the whole page: every stop, its ring, its place
  const stops = [];
  for (let i = 0; i < 120; i++) {
    await p.keyboard.press('Tab');
    const s = await p.evaluate(() => {
      const a = document.activeElement; if (!a || a === document.body) return null;
      const c = getComputedStyle(a), r = a.getBoundingClientRect();
      const ring = a.classList.contains('kc-compare-range') ? getComputedStyle(a.closest('.kc-compare').querySelector('.kc-compare-handle')) : c;
      const label = (a.getAttribute('aria-label') || a.textContent || a.value || '').replace(/\s+/g, ' ').trim().slice(0, 40);
      const dock = a.closest('.kc-dock');
      return { cls: a.className.baseVal ?? a.className, tag: a.tagName, label, shown: dock ? getComputedStyle(dock).opacity === '1' : true, ring: `${ring.outlineStyle} ${ring.outlineWidth}`, visible: r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight, y: r.top + scrollY, navHidden: document.querySelector('.kc-nav').getBoundingClientRect().bottom <= 0, inNav: !!a.closest('.kc-nav') };
    });
    if (!s) break;
    if (stops.length && stops[0].cls === s.cls && stops[0].label === s.label && stops.length > 3) break;   // wrapped round
    stops.push(s);
  }
  console.log(`${W} ${lang}: ${stops.length} Tab stops`);
  stops.forEach((s, i) => console.log(`   ${String(i + 1).padStart(2)} ${s.tag.toLowerCase()}.${String(s.cls).split(' ')[0]} «${s.label}» ring ${s.ring}${s.visible ? '' : ' NOT IN VIEW'}${s.inNav && s.navHidden ? ' NAV HIDDEN' : ''}`));
  ok(stops.length >= 8, `${W}: page has Tab stops`);
  ok(stops[0].inNav, `${W}: the first Tab stop is the navbar, as in the lab (first: ${stops[0].cls})`);
  ok(stops.every((s) => s.ring === 'solid 2px'), `${W}: every stop has the ring 2 px solid: ${stops.filter((s) => s.ring !== 'solid 2px').map((s) => s.cls).join(', ')}`);
  ok(stops.filter((s) => /kc-contact/.test(s.cls)).length === 4, `${W}: Tab reaches the four contacts of the footer`);
  ok(stops.every((s) => s.visible), `${W}: every stop is on the screen when focused: ${stops.filter((s) => !s.visible).map((s) => s.cls).join(', ')}`);
  ok(stops.filter((s) => s.inNav).every((s) => !s.navHidden), `${W}: nav shown when Tab reaches it`);
  // dock (No 60): its tab is a Tab stop right after the navbar, and the dock shows when the tab has the focus
  const di = stops.findIndex((s) => /kc-dock-tab/.test(s.cls)), lastNav = stops.map((s) => s.inNav).lastIndexOf(true);
  ok(di >= 0 && di === lastNav + 1, `${W}: the tab of the dock is the Tab stop right after the navbar (at ${di + 1}, navbar ends at ${lastNav + 1})`);
  ok(di >= 0 && stops[di].shown && stops[di].visible, `${W}: the dock shows when its tab gets the focus`);
  // order follows the page from top to bottom, apart from the nav (first) and the dock (fixed)
  const flow = stops.filter((s) => !s.inNav && !/kc-dock|kc-sommaire/.test(s.cls));
  ok(flow.every((s, i) => i === 0 || s.y >= flow[i - 1].y - 2), `${W}: Tab order goes down the page`);
  step = `${W} ${lang}: navbar back by the focus`;
  // nav comes back by Tab after scrolling down (Shift+Tab from the first stop of the page goes to the nav)
  // (step 4.8b) the navbar is first hidden by a scroll down, then a link of it that is on the screen gets the focus; before, at 390
  // the first link of the navbar is not shown, its focus did nothing, and the item passed only by the scroll up from the end of the page
  await p.evaluate(() => scrollTo(0, innerHeight * 4)); await until(p, (y) => Math.abs(scrollY - y) < 2 && document.querySelector('.kc-nav').getBoundingClientRect().bottom > 0, await p.evaluate(() => innerHeight * 4));
  await p.evaluate(() => scrollBy(0, 400));
  ok(await until(p, navHidden), `${W}: the navbar hides on a scroll down (before the focus)`);
  await p.evaluate(() => [...document.querySelectorAll('.kc-nav a')].find((a) => a.offsetParent).focus());
  ok(await until(p, () => document.querySelector('.kc-nav').getBoundingClientRect().bottom > 0), `${W}: nav comes back when a link in it gets the focus`);
  // the navbar stays while a link in it has the keyboard focus, even when the page scrolls after it (step 4.4б: the scroll event
  // that came after the focus hid it; found as the one red run of 4.3ж)
  step = `${W} ${lang}: navbar stays with the focus while the page scrolls`;
  await p.evaluate(() => { document.activeElement.blur(); scrollTo(0, 0); }); await until(p, () => scrollY === 0 && document.querySelector('.kc-nav').getBoundingClientRect().bottom > 0 && !document.querySelector('.kc-dock').hasAttribute('data-visible'));
  await p.keyboard.press('Tab');
  // (step 4.8b) the scroll counts as handled when the dock has come (the same scroll event shows it), not after 300 ms
  const inNav = await p.evaluate(() => { const inNav = !!document.activeElement.closest('.kc-nav'); scrollTo(0, innerHeight * 3); return inNav; });
  await until(p, () => document.querySelector('.kc-dock').hasAttribute('data-visible'));
  const stays = { inNav, hidden: await p.evaluate(navHidden) };
  ok(stays.inNav && !stays.hidden, `${W}: the navbar does not hide while a link in it has the keyboard focus and the page scrolls ${JSON.stringify(stays)}`);
  step = `${W} ${lang}: dock from the keyboard`;
  // dock from the keyboard: at the top of the page (dock hidden) the tab gets the focus, Enter opens the Sommaire on the current
  // chapter, Esc closes it and gives the focus back to the tab; without the focus the hidden dock is transparent and not clickable
  await p.evaluate(() => { document.activeElement.blur(); scrollTo(0, 0); }); await until(p, () => scrollY === 0 && !document.querySelector('.kc-dock').hasAttribute('data-visible'));
  const mouse = await p.evaluate(() => { const d = document.querySelector('.kc-dock'), t = d.querySelector('.kc-dock-tab'); return { opacity: getComputedStyle(d).opacity, events: getComputedStyle(t).pointerEvents, visible: d.hasAttribute('data-visible') }; });
  ok(!mouse.visible && mouse.opacity === '0' && mouse.events === 'none', `${W}: at the top, without the focus, the dock stays hidden and not clickable as before ${JSON.stringify(mouse)}`);
  await p.evaluate(() => document.querySelector('.kc-dock-tab').focus()); await p.waitForTimeout(300);
  await p.keyboard.press('Enter'); await p.waitForTimeout(300);
  const som = await p.evaluate(() => ({ opacity: getComputedStyle(document.querySelector('.kc-dock')).opacity, open: !document.getElementById('kc-sommaire').hidden, act: document.activeElement.className }));
  ok(som.opacity === '1' && som.open && /kc-sommaire-link/.test(som.act), `${W}: Enter on the tab opens the Sommaire, focus on a chapter ${JSON.stringify(som)}`);
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  const back = await p.evaluate(() => ({ open: !document.getElementById('kc-sommaire').hidden, tab: document.activeElement.classList.contains('kc-dock-tab') }));
  ok(!back.open && back.tab, `${W}: Esc closes the Sommaire, focus back on the tab ${JSON.stringify(back)}`);
  step = `${W} ${lang}: window «Prompt»`;
  // window «Prompt»: open by Enter, focus inside, Esc closes it, focus back on its row
  const row = await p.evaluate(() => { const r = document.querySelector('.kc-anatomy [data-drawer]'); r.scrollIntoView({ block: 'center' }); r.focus(); return r.getAttribute('data-drawer'); });
  await p.keyboard.press('Enter'); await p.waitForTimeout(300);
  const opened = await p.evaluate((id) => ({ open: document.getElementById(id).open, inside: document.getElementById(id).contains(document.activeElement), act: document.activeElement.className }), row);
  ok(opened.open && opened.inside, `${W}: Enter opens the window «Prompt», focus inside (${opened.act})`);
  let outside = [];
  for (let i = 0; i < 6; i++) { await p.keyboard.press('Tab'); const o = await p.evaluate((id) => { const a = document.activeElement; return a && a !== document.body && !document.getElementById(id).contains(a) ? a.className : null; }, row); if (o) outside.push(o); }
  ok(!outside.length, `${W}: Tab never leaves the open window for the page (${outside.join(', ')})`);
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  const closed = await p.evaluate((id) => ({ open: document.getElementById(id).open, back: document.activeElement.getAttribute('data-drawer') === id }), row);
  ok(!closed.open && closed.back, `${W}: Esc closes the window, focus back on its row ${JSON.stringify(closed)}`);
  await p.context().close();
}
step = 'close the browser';
await b.close();
clearTimeout(deadline);
console.log(`keyboard: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
