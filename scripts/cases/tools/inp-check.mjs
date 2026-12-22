#!/usr/bin/env node
// Response to the hand (step 4.4, plan section 4, point 3; step 4.8: three cases, motion on): INP measured by the browser's own
// event timing (PerformanceObserver «event», every interaction with an interactionId; INP = the slowest one, as there are fewer
// than 50). Controls, where the page has them: the episode tabs, the slider «before / after» (drag), the buttons «Prompt complet»
// and «Prompt» (open, Esc), the dock tab (open and close the Sommaire), the navbar (Tab into its links with the keyboard; on the computer
// also a tap on the pill) and the play of a tall video (Motion, Space on the focused video). Phone: 390 × 844, touch, processor 4× slower (CDP); computer: 1440 × 900.
// 3 runs each, the median of the INP. Lab figures on this Mac, not data of real visitors. Target ≤ 200 ms.
// Every action must change the page (tab selected, window open, Sommaire open, slider moved, focus in the navbar, video playing),
// else exit 1.
// Usage: node scripts/cases/tools/inp-check.mjs [out.json] [--case jane,greenly,motion] [--lang fr,en] [--timeout 600] [--origin http://localhost:8003] [--cursor]
// --origin: the server (default http://localhost:8000; the server as GitHub Pages: npm run test:serve:pages, step 4.8б).
// --cursor (step 4.7в): only the cover and the cards «Continuer»: on the computer the pointer over the cover, a click on it (the round
// cursor «Scroll» scrolls to the window − 160 px), the pointer over a card; on the phone a tap on the cover (nothing happens, no circle).
// Every run also sums the layout shifts of the whole visit (CLS of the session, layout-shift without a recent input).
// Deadlines (rule of Kamila 16-12): the whole run --timeout seconds (default 600), each step 15 s, «done N of M» every 30 s.
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i > -1 ? args[i + 1] : d; };
const out = args[0] && !args[0].startsWith('--') ? args[0] : 'inp.json';
const CASES = opt('--case', 'jane,greenly,motion').split(',');
const LANGS = opt('--lang', 'fr').split(',');
const TOTAL = Number(opt('--timeout', 600)) * 1000;
const ORIGIN = opt('--origin', 'http://localhost:8000');
const CURSOR = args.includes('--cursor');
const STEP = 15000;
const median = (a) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
const PROFILES = [['phone', 390, 844, 4], ['computer', 1440, 900, 1]];
const plan = [];
for (const c of CASES) for (const l of LANGS) for (const pr of PROFILES) plan.push([c, l, pr]);
const started = Date.now(); let done = 0;
const tick = setInterval(() => console.log(`… done ${done} of ${plan.length * 3} runs, ${Math.round((Date.now() - started) / 1000)} s`), 30000);
const kill = setTimeout(() => { console.error(`inp-check: STOP, over the limit of ${TOTAL / 1000} s (done ${done} of ${plan.length * 3})`); process.exit(1); }, TOTAL);
const step = (pr, what) => Promise.race([pr, new Promise((_, no) => setTimeout(() => no(new Error(`step over 15 s: ${what}`)), STEP))]);

const b = await chromium.launch({ channel: 'chrome' });
const results = []; let fail = 0;
for (const [c, lang, [profile, W, H, slow]] of plan) {
  const name = `${c} ${lang}`, route = `/${lang === 'en' ? 'en/' : ''}cases/${c}/`;
  const runs = [];
  for (let run = 1; run <= 3; run++) {
    const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: profile === 'phone', isMobile: profile === 'phone', deviceScaleFactor: profile === 'phone' ? 3 : 2 });
    const p = await ctx.newPage();
    p.setDefaultTimeout(STEP);
    const acted = {};   // [done, worked]: each action must change the page
    const did = (k, okk) => { acted[k] ??= [0, 0]; acted[k][0]++; if (okk) acted[k][1]++; };
    const marks = [];
    try {
      const cdp = await ctx.newCDPSession(p);
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: slow });
      await p.addInitScript(() => { window.__cls = 0; new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true }); });
      await step(p.goto(ORIGIN + route, { waitUntil: 'load' }), 'load');
      await p.waitForTimeout(800);
      await p.evaluate(() => {
        window.__ev = [];
        new PerformanceObserver((l) => { for (const e of l.getEntries()) if (e.interactionId) window.__ev.push({ id: e.interactionId, name: e.name, d: e.duration, t: e.startTime }); })
          .observe({ type: 'event', durationThreshold: 16, buffered: true });
      });
      const mark = async (label) => marks.push([label, await p.evaluate(() => performance.now())]);
      const center = async (sel, i = 0) => p.evaluate(({ sel, i }) => { const e = document.querySelectorAll(sel)[i]; if (!e) return null; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width } : null; }, { sel, i });
      const tap = async (pt) => { if (profile === 'phone') await p.touchscreen.tap(pt.x, pt.y); else await p.mouse.click(pt.x, pt.y); };
      if (CURSOR) {
        const cov = await p.evaluate(() => { const r = document.querySelector('.kc-cover-media').getBoundingClientRect(); return { x: r.left + r.width / 2, y: Math.min(r.top + r.height / 2, innerHeight - 40) }; });
        if (profile === 'computer') {
          await p.mouse.move(cov.x, cov.y, { steps: 5 }); await p.waitForTimeout(300);
          const shown = await p.evaluate(() => document.querySelector('.kc-cursor')?.hasAttribute('data-on'));
          await mark('cover Scroll'); await p.mouse.click(cov.x, cov.y);
          let y = 0; for (let k = 0; k < 20 && Math.abs(y - (H - 160)) > 2; k++) { await p.waitForTimeout(150); y = await p.evaluate(() => scrollY); }
          did('cover Scroll', shown && Math.abs(y - (H - 160)) <= 2);
        } else {
          await mark('cover tap'); await tap(cov); await p.waitForTimeout(400);
          did('cover tap', await p.evaluate(() => !document.querySelector('.kc-cursor') && scrollY < 40));
        }
        const card = await center('.kc-next-card', 0); await p.waitForTimeout(600);
        const c2 = await center('.kc-next-card', 0);
        if (profile === 'computer') {
          await p.mouse.move(c2.x, c2.y - 40, { steps: 5 }); await p.waitForTimeout(300);
          did('card cursor', card && await p.evaluate(() => document.querySelectorAll('.kc-cursor')[1]?.hasAttribute('data-on')));
        } else did('card on screen', !!card);
        await p.waitForTimeout(600);
        throw Object.assign(new Error('cursor done'), { done: true });
      }
      // episode tabs (Jane)
      const nTabs = await p.evaluate(() => document.querySelectorAll('.kc-episode-tab').length);
      for (const i of [1, 2, 3, 0]) { if (i >= nTabs) continue; if (!await center('.kc-episode-tab', i)) continue; await p.waitForTimeout(400); await mark('episode tab'); await tap(await center('.kc-episode-tab', i)); await p.waitForTimeout(400); did('episode tab', await p.evaluate((i) => document.querySelectorAll('.kc-episode-tab')[i].getAttribute('aria-selected') === 'true', i)); }
      // before / after slider: drag the handle (pointer), only where the page shows a slider (below 1080 the two pictures stack into one)
      const nCmp = await p.evaluate(() => [...document.querySelectorAll('.kc-compare-range')].filter((r) => getComputedStyle(r).display !== 'none' && r.getBoundingClientRect().width > 0).length);
      for (let i = 0; i < Math.min(nCmp, 2); i++) {
        const c0 = await center('.kc-compare', i); if (!c0) continue;
        await p.waitForTimeout(400); const c1 = await center('.kc-compare', i);
        const v0 = await p.evaluate((i) => document.querySelectorAll('.kc-compare-range')[i]?.value, i);
        await mark('before/after'); await p.mouse.move(c1.x, c1.y); await p.mouse.down(); for (let k = 1; k <= 6; k++) await p.mouse.move(c1.x - c1.w * 0.05 * k, c1.y, { steps: 2 }); await p.mouse.up(); await p.waitForTimeout(400);
        did('before/after', v0 !== await p.evaluate((i) => document.querySelectorAll('.kc-compare-range')[i]?.value, i));
      }
      // «Prompt complet» / «Full prompt» and «Prompt»: open, then Esc
      const nAct = await p.evaluate(() => document.querySelectorAll('.kc-action').length);
      for (let i = 0; i < nAct; i++) { if (!await center('.kc-action', i)) continue; await p.waitForTimeout(400); await mark('Prompt'); await tap(await center('.kc-action', i)); await p.waitForTimeout(500); did('Prompt', await p.evaluate(() => !!document.querySelector('dialog[open]'))); await mark('Prompt'); await p.keyboard.press('Escape'); await p.waitForTimeout(500); }
      // play of a tall video (Motion: native controls, the file loads on play)
      const nTall = await p.evaluate(() => document.querySelectorAll('.kc-clip-tall video').length);
      for (let i = 0; i < Math.min(nTall, 2); i++) {
        if (!await center('.kc-clip-tall video', i)) continue; await p.waitForTimeout(600);
        await p.evaluate((i) => document.querySelectorAll('.kc-clip-tall video')[i].focus(), i);   // the native controls of Chrome take no synthetic tap in a headless browser; Space on the focused video is the same play
        await mark('video play'); await p.keyboard.press('Space');
        let playing = false; for (let k = 0; k < 20 && !playing; k++) { await p.waitForTimeout(150); playing = await p.evaluate((i) => !document.querySelectorAll('.kc-clip-tall video')[i].paused, i); }
        did('video play', playing);
        await p.evaluate((i) => document.querySelectorAll('.kc-clip-tall video')[i].pause(), i);
      }
      // dock: half the page down, open and close the Sommaire
      await p.evaluate(() => scrollTo(0, document.documentElement.scrollHeight / 2)); await p.waitForTimeout(800);
      const tab = await p.evaluate(() => { const r = document.querySelector('.kc-dock-tab').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
      await mark('dock'); await tap(tab); await p.waitForTimeout(400); did('dock', await p.evaluate(() => !document.getElementById('kc-sommaire').hidden)); await mark('dock'); await tap(tab); await p.waitForTimeout(600);
      // navbar: back to the top, a tap on the pill (not on a link), then Tab into its links with the keyboard
      await p.evaluate(() => { document.activeElement?.blur?.(); scrollTo(0, 0); }); await p.waitForTimeout(2000);   // the navbar comes back after the scroll settles (motion-scroll-settle 1.6 s)
      const pill = await p.evaluate(() => {   // a point of the pill that is not on a link (a link would leave the page)
        const r = document.querySelector('.kc-nav-pill').getBoundingClientRect(), y = r.top + r.height / 2;
        for (let x = r.left + 4; x < r.right - 4; x += 2) { const e = document.elementFromPoint(x, y); if (e && e.closest('.kc-nav-pill') && !e.closest('a')) return { x, y }; }
        return null;
      });
      const url = p.url();
      if (pill && profile === 'computer') { await mark('navbar'); await tap(pill); await p.waitForTimeout(400); }   // on the phone Chrome moves a tap near a link onto the link (touch adjustment) and the page would leave: Tab only
      if (profile === 'phone') await p.evaluate(() => { const s = document.createElement('span'); s.tabIndex = -1; s.dataset.inpStart = ''; document.body.prepend(s); s.focus({ preventScroll: true }); });   // Tab starts from the top of the page, not from the last control touched (on the computer the tap on the pill does that)
      await mark('navbar'); await p.keyboard.press('Tab'); await p.waitForTimeout(300);
      const inNav = await p.evaluate(() => !!document.activeElement?.closest('.kc-nav-pill'));
      if (!inNav) console.log(`  navbar: the first Tab went to ${await p.evaluate(() => document.activeElement.tagName + '.' + document.activeElement.className)}`);
      await p.evaluate(() => document.querySelector('[data-inp-start]')?.remove());
      for (let k = 0; k < 2; k++) { await mark('navbar'); await p.keyboard.press('Tab'); await p.waitForTimeout(300); }
      did('navbar', inNav && p.url() === url);
    } catch (e) { if (!e.done) { did('run', false); console.log(`${name} ${profile} run ${run}: ${e.message}`); } }
    const cls = await p.evaluate(() => window.__cls || 0).catch(() => -1);
    const ev = await p.evaluate(() => window.__ev || []).catch(() => []);
    const by = new Map();
    for (const e of ev) { const m = [...marks].reverse().find(([, t]) => t <= e.t + 1); const cur = by.get(e.id); if (!cur || e.d > cur.d) by.set(e.id, { d: e.d, name: e.name, label: m ? m[0] : '?' }); }
    const inter = [...by.values()];
    const worst = {}; for (const x of inter) worst[x.label] = Math.max(worst[x.label] || 0, x.d);
    const inp = inter.length ? Math.max(...inter.map((x) => x.d)) : 0;
    const missed = Object.entries(acted).filter(([, [d, w]]) => !d || d !== w).map(([k, [d, w]]) => `${k} ${w}/${d}`);
    runs.push({ inp, cls, slowerThan16ms: inter.length, worst, acted, missed });
    console.log(`${name} ${profile} run ${run}: INP ${Math.round(inp)} ms, CLS ${cls.toFixed(4)}; ${Object.entries(acted).map(([k, [d, w]]) => `${k} ${w}/${d}`).join(', ')} worked; ${inter.length} interactions slower than 16 ms (faster ones the browser does not record); slowest per control ${JSON.stringify(Object.fromEntries(Object.entries(worst).map(([k, v]) => [k, Math.round(v)])))}`);
    await ctx.close(); done++;
  }
  const med = median(runs.map((r) => r.inp)), medCls = median(runs.map((r) => r.cls));
  if (med > 200 || medCls > 0.1 || runs.some((r) => r.missed.length)) { fail++; console.log(`  ✗ ${name} ${profile}: ${med > 200 ? 'INP over 200 ms' : medCls > 0.1 ? 'CLS over 0.1' : 'actions that did not work: ' + runs.map((r) => r.missed.join(', ')).join(' | ')}`); }
  results.push({ case: c, lang, page: name, profile, medianInp: med, medianCls: medCls, runs });
}
await b.close(); clearInterval(tick); clearTimeout(kill);
fs.writeFileSync(out, JSON.stringify({ tool: 'Event Timing in Chrome (Playwright)', note: 'lab figures, not data of real visitors', seconds: Math.round((Date.now() - started) / 1000), results }, null, 1));
for (const r of results) console.log(`${r.page} ${r.profile}: median INP ${Math.round(r.medianInp)} ms (target ≤ 200), median CLS ${r.medianCls.toFixed(4)} (target ≤ 0.1)`);
process.exit(fail ? 1 : 0);
