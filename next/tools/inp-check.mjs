#!/usr/bin/env node
// Response to the hand (step 4.4, plan section 4, point 3): INP measured by the browser's own event timing
// (PerformanceObserver «event», every interaction with an interactionId; INP = the slowest one, as there are fewer than 50).
// Controls: the 4 episode tabs, the dock tab (open and close the Sommaire), the slider «before / after» (drag), the buttons
// «Prompt complet» and «Prompt» (open, Esc). Phone: 390 × 844, touch, processor 4× slower (CDP); computer: 1440 × 900.
// 3 runs each, FR and EN, the median of the INP. Lab figures on this Mac, not data of real visitors. Target ≤ 200 ms.
// Usage: node next/tools/inp-check.mjs [out.json] [route-prefix]   (the server of tests/runtime/server.mjs on :8000)
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const out = process.argv[2] || 'inp.json';
const PAGES = { 'new FR': '/next/out/cases/jane/', 'new EN': '/next/out/en/cases/jane/' };
const median = (a) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
const b = await chromium.launch({ channel: 'chrome' });
const results = []; let fail = 0;
for (const [name, route] of Object.entries(PAGES)) for (const [profile, W, H, slow] of [['phone', 390, 844, 4], ['computer', 1440, 900, 1]]) {
  const runs = [];
  for (let run = 1; run <= 3; run++) {
    const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: profile === 'phone', isMobile: profile === 'phone', deviceScaleFactor: profile === 'phone' ? 3 : 2 });
    const p = await ctx.newPage();
    const cdp = await ctx.newCDPSession(p);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: slow });
    await p.goto('http://localhost:8000' + route, { waitUntil: 'networkidle' });
    await p.evaluate(() => {
      window.__ev = [];
      new PerformanceObserver((l) => { for (const e of l.getEntries()) if (e.interactionId) window.__ev.push({ id: e.interactionId, name: e.name, d: e.duration, t: e.startTime, target: e.target ? (e.target.className?.baseVal ?? e.target.className) : '' }); })
        .observe({ type: 'event', durationThreshold: 16, buffered: true });
    });
    const marks = [];   // [label, time before]
    const acted = { 'episode tab': [0, 0], ...(profile === 'phone' ? { 'before/after': [0, 0] } : {}), Prompt: [0, 0], dock: [0, 0] };   // [done, worked]: each action must change the page
    const did = (k, okk) => { acted[k][0]++; if (okk) acted[k][1]++; };
    const mark = async (label) => marks.push([label, await p.evaluate(() => performance.now())]);
    const center = async (sel, i = 0) => p.evaluate(({ sel, i }) => { const e = document.querySelectorAll(sel)[i]; if (!e) return null; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width } : null; }, { sel, i });
    const tap = async (pt) => { if (profile === 'phone') await p.touchscreen.tap(pt.x, pt.y); else await p.mouse.click(pt.x, pt.y); };
    // episode tabs
    const nTabs = await p.evaluate(() => document.querySelectorAll('.kc-episode-tab').length);
    for (const i of [1, 2, 3, 0]) { if (i >= nTabs) continue; const c = await center('.kc-episode-tab', i); await p.waitForTimeout(300); if (c) { await mark('episode tab'); await tap(await center('.kc-episode-tab', i)); await p.waitForTimeout(400); did('episode tab', await p.evaluate((i) => document.querySelectorAll('.kc-episode-tab')[i].getAttribute('aria-selected') === 'true', i)); } }
    // before / after slider: drag the handle (pointer), only where the page has a slider (phone)
    const cmp = await p.evaluate(() => { const r = document.querySelector('.kc-compare-range'); return !!r && getComputedStyle(r).display !== 'none' && r.getBoundingClientRect().width > 0; });   // the slider exists below 1080; wider, the two pictures stand side by side
    if (cmp) { await p.waitForTimeout(300); const c = await center('.kc-compare'); const v0 = await p.evaluate(() => document.querySelector('.kc-compare-range')?.value); await mark('before/after'); await p.mouse.move(c.x, c.y); await p.mouse.down(); for (let k = 1; k <= 6; k++) await p.mouse.move(c.x - c.w * 0.05 * k, c.y, { steps: 2 }); await p.mouse.up(); await p.waitForTimeout(400); did('before/after', v0 !== await p.evaluate(() => document.querySelector('.kc-compare-range')?.value)); }
    // «Prompt complet» / «Full prompt» and «Prompt»: open, then Esc
    const nAct = await p.evaluate(() => document.querySelectorAll('.kc-action').length);
    for (let i = 0; i < nAct; i++) { const c = await center('.kc-action', i); if (!c) continue; await p.waitForTimeout(300); await mark('Prompt'); await tap(await center('.kc-action', i)); await p.waitForTimeout(500); did('Prompt', await p.evaluate(() => !!document.querySelector('dialog[open]'))); await mark('Prompt'); await p.keyboard.press('Escape'); await p.waitForTimeout(500); }
    // dock: half the page down, open and close the Sommaire
    await p.evaluate(() => scrollTo(0, document.documentElement.scrollHeight / 2)); await p.waitForTimeout(600);
    const tab = await p.evaluate(() => { const r = document.querySelector('.kc-dock-tab').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
    await mark('dock'); await tap(tab); await p.waitForTimeout(400); did('dock', await p.evaluate(() => !document.getElementById('kc-sommaire').hidden)); await mark('dock'); await tap(tab); await p.waitForTimeout(600);
    const ev = await p.evaluate(() => window.__ev);
    const by = new Map();
    for (const e of ev) { const m = [...marks].reverse().find(([, t]) => t <= e.t + 1); const k = e.id; const cur = by.get(k); if (!cur || e.d > cur.d) by.set(k, { d: e.d, name: e.name, label: m ? m[0] : '?', target: e.target }); }
    const inter = [...by.values()];
    const worst = {}; for (const x of inter) worst[x.label] = Math.max(worst[x.label] || 0, x.d);
    const inp = inter.length ? Math.max(...inter.map((x) => x.d)) : 0;
    const missed = Object.entries(acted).filter(([, [d, w]]) => !d || d !== w).map(([k, [d, w]]) => `${k} ${w}/${d}`);
    runs.push({ inp, slowerThan16ms: inter.length, worst, acted, missed });
    console.log(`${name} ${profile} run ${run}: INP ${Math.round(inp)} ms; ${Object.entries(acted).map(([k, [d, w]]) => `${k} ${w}/${d}`).join(', ')} actions worked; ${inter.length} interactions slower than 16 ms (faster ones the browser does not record); slowest per control ${JSON.stringify(Object.fromEntries(Object.entries(worst).map(([k, v]) => [k, Math.round(v)])))}`);
    await ctx.close();
  }
  const med = median(runs.map((r) => r.inp));
  if (med > 200 || runs.some((r) => r.missed.length)) { fail++; console.log(`  ✗ ${name} ${profile}: ${med > 200 ? 'INP over 200 ms' : 'actions that did not work: ' + runs.map((r) => r.missed.join(', ')).join(' | ')}`); }
  results.push({ page: name, profile, medianInp: med, runs });
}
await b.close();
fs.writeFileSync(out, JSON.stringify({ tool: 'Event Timing in Chrome (Playwright)', note: 'lab figures, not data of real visitors', results }, null, 1));
for (const r of results) console.log(`${r.page} ${r.profile}: median INP ${Math.round(r.medianInp)} ms (target ≤ 200)`);
process.exit(fail ? 1 : 0);
