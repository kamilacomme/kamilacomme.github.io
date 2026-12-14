#!/usr/bin/env node
// Keyboard on the whole Jane page (step 4.3ж): the order of Tab, the focus ring on every stop, the navbar first (as in the lab)
// and shown when it gets the focus, the window «Prompt» opened by Enter, Tab kept inside it, closed by Esc with the focus back.
// Usage: node next/tools/keyboard-check.mjs     (the server of tests/runtime/server.mjs on :8000)
import { createRequire } from 'node:module';
const { chromium } = createRequire('/Users/admin/kamilacomme.github.io/')('playwright');
const b = await chromium.launch({ channel: 'chrome' });
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('  ✗ ' + m); } };
for (const [W, H, lang] of [[1440, 900, 'fr'], [390, 844, 'en']]) {
  const p = await (await b.newContext({ viewport: { width: W, height: H }, reducedMotion: 'reduce' })).newPage();
  await p.goto(`http://localhost:8000/next/out/${lang === 'en' ? 'en/' : ''}cases/jane/`, { waitUntil: 'networkidle' });
  // Tab through the whole page: every stop, its ring, its place
  const stops = [];
  for (let i = 0; i < 120; i++) {
    await p.keyboard.press('Tab');
    const s = await p.evaluate(() => {
      const a = document.activeElement; if (!a || a === document.body) return null;
      const c = getComputedStyle(a), r = a.getBoundingClientRect();
      const ring = a.classList.contains('kc-compare-range') ? getComputedStyle(a.closest('.kc-compare').querySelector('.kc-compare-handle')) : c;
      const label = (a.getAttribute('aria-label') || a.textContent || a.value || '').replace(/\s+/g, ' ').trim().slice(0, 40);
      return { cls: a.className.baseVal ?? a.className, tag: a.tagName, label, ring: `${ring.outlineStyle} ${ring.outlineWidth}`, visible: r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight, y: r.top + scrollY, navHidden: document.documentElement.hasAttribute('data-nav-hidden'), inNav: !!a.closest('.kc-nav') };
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
  ok(stops.every((s) => s.visible), `${W}: every stop is on the screen when focused: ${stops.filter((s) => !s.visible).map((s) => s.cls).join(', ')}`);
  ok(stops.filter((s) => s.inNav).every((s) => !s.navHidden), `${W}: nav shown when Tab reaches it`);
  // order follows the page from top to bottom, apart from the nav (first) and the dock (fixed)
  const flow = stops.filter((s) => !s.inNav && !/kc-dock|kc-sommaire/.test(s.cls));
  ok(flow.every((s, i) => i === 0 || s.y >= flow[i - 1].y - 2), `${W}: Tab order goes down the page`);
  // nav comes back by Tab after scrolling down (Shift+Tab from the first stop of the page goes to the nav)
  await p.evaluate(() => scrollTo(0, innerHeight * 4)); await p.waitForTimeout(300);
  await p.evaluate(() => document.querySelector('.kc-nav a').focus()); await p.waitForTimeout(200);
  ok(!(await p.evaluate(() => document.documentElement.hasAttribute('data-nav-hidden'))), `${W}: nav comes back when a link in it gets the focus`);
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
await b.close();
console.log(`keyboard: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
