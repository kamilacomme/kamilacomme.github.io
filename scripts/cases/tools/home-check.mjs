#!/usr/bin/env node
// The new home page by itself, without the mock (28-12, docs/catalog-vs-lab.md No 149).
//   node scripts/cases/tools/home-check.mjs [--only static,sideways,keys,motion,calm]
// static: without scripts every text, project, stage and contact is on the page, FR and EN; the anchors, the language switch, the links lead somewhere.
// sideways: nothing goes beyond the window at 1920, 1440, 834, 390, 320 and a phone on its side (844×390).
// keys: Tab reaches every link and button, the contacts included; the legal windows open and close from the keyboard and give the focus back.
// motion: the drop is drawn and moves, the profession changes, the videos of the projects play, the rows open, the folders gather, the plates fall, the pause stops it all.
// calm («reduce motion»): the same page stands still, the videos are not asked for.
// Its own server and browser; about a minute. Exit 1 on any error, 2 past the deadline of 170 s.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { ROOT, LANGS, homeDir, hrefOf } from '../paths.mjs';
import { pagesHandler } from '../../../tests/runtime/pages-server.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');

const args = process.argv.slice(2), only = args.includes('--only') ? args[args.indexOf('--only') + 1].split(',') : null;
const t0 = Date.now(), errors = [], say = (s) => console.log(`home-check: ${s}`);
const ok = (cond, what) => { if (!cond) { errors.push(what); console.log(`  ✗ ${what}`); } return cond; };
setTimeout(() => { console.error('home-check: over the deadline of 170 s'); process.exit(2); }, 170000).unref();
const tick = setInterval(() => say(`${Math.round((Date.now() - t0) / 1000)} s, errors ${errors.length}`), 30000);
const server = http.createServer(pagesHandler(ROOT)); await new Promise((r) => server.listen(0, '127.0.0.1', r));
const origin = `http://127.0.0.1:${server.address().port}`, url = (lang) => `${origin}/${hrefOf(homeDir(lang))}`;
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
const json = (...p) => JSON.parse(fs.readFileSync(path.join(ROOT, 'content', ...p), 'utf8'));
const data = { ...Object.fromEntries(['page', 'projets', 'apropos'].map((n) => [n, json('home', `${n}.json`)])), nav: json('cases-base', 'site.json').nav, contacts: json('cases-base', 'footer.json') };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function until(p, fn, arg, ms = 9000) { try { await p.waitForFunction(fn, arg, { timeout: ms, polling: 100 }); return true; } catch { return false; } }
async function open(lang, o = {}) {
  const [w, h] = o.size || [1440, 900];
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: o.calm ? 'reduce' : 'no-preference', javaScriptEnabled: o.js !== false, hasTouch: !!o.touch, isMobile: !!o.touch });
  const p = await ctx.newPage(); p.setDefaultTimeout(15000); p.asked = []; p.broken = [];
  p.on('request', (r) => p.asked.push(r.url())); p.on('pageerror', (e) => p.broken.push(e.message));
  p.on('response', (r) => { if (r.status() >= 400) p.broken.push(`${r.status()} ${r.url()}`); });
  await p.goto(url(lang), { waitUntil: 'load' });
  return p;
}
const end = async (p, who) => { ok(!p.broken.length, `${who}: ${p.broken.join('; ')}`); await p.context().close(); };

const parts = {
  async static() {
    for (const lang of LANGS) {
      const p = await open(lang, { js: false }), text = await p.locator('body').evaluate((e) => [e.textContent, ...[...e.querySelectorAll('[aria-label]')].map((x) => x.ariaLabel)].join(' ').replace(/\s+/g, ' ')).catch(() => '');
      const flat = (s) => s.replace(/\s+/g, ' ').replace(/'/g, '’').replace(/\u2011/g, '-');   // the typesetting of the build: its spaces, apostrophes and hyphens
      // every pair FR / EN of the data that is seen on the page or read aloud (not the title of the tab, the pause, the professions of the drop: the script shows them); _…_ is the italic
      const all = data.contacts.contacts.map((x) => x.text); (function walk(o, key) {
        if (!o || typeof o !== 'object' || ['meta', 'pause', 'role', 'link', 'label'].includes(key)) return;
        if (typeof o[lang] === 'string') all.push(o[lang]); else for (const [k, v] of Object.entries(o)) walk(v, Array.isArray(o) ? '' : k);
      })(data, '');
      const lost = all.filter((s) => !flat(text).includes(flat(s).replaceAll('_', '')));
      ok(all.length > 30 && !lost.length, `${lang}: without scripts not on the page: ${lost.slice(0, 3).join(' | ')} (${lost.length} of ${all.length})`);
      const q = (s) => p.locator(s);
      ok(await q('html').getAttribute('lang') === lang, `${lang}: lang of the page`);
      ok(await q('meta[name=robots]').getAttribute('content') === 'index, follow', `${lang}: open to search engines`);
      for (const id of ['projets', 'apropos', 'contact']) ok(await q(`#${id}`).count() === 1, `${lang}: anchor #${id}`);
      ok(await q('.b-projets .card').count() === data.projets.projects.length, `${lang}: number of projects`);
      ok(await q('.kc-contact').count() === data.contacts.contacts.length, `${lang}: number of contacts`);
      ok(await q('.kc-contact').evaluateAll((e) => e.every((x) => { const r = x.getBoundingClientRect(), s = getComputedStyle(x); return r.width > 40 && s.opacity === '1'; })), `${lang}: the contacts are seen without scripts`);
      const hrefs = await p.locator('a[href]').evaluateAll((e) => e.map((a) => [a.getAttribute('href'), a.href]));
      ok(!hrefs.some(([h]) => h === '#' || !h), `${lang}: a link that leads nowhere`);
      for (const [h, full] of hrefs) {
        if (h.startsWith('#')) ok(h === '#top' || await p.locator(h).count() === 1, `${lang}: ${h} leads to nothing`);   // #top: the top of the page, by the HTML standard
        else if (full.startsWith(origin)) { const r = await p.request.get(full.split('#')[0]); ok(r.status() === 200, `${lang}: ${h} gives ${r.status()}`); if (h.includes('cases/')) ok(h.includes('en/cases/') === (lang === 'en'), `${lang}: ${h} is in the other language`); }
      }
      const other = lang === 'fr' ? 'en' : 'fr'; ok(hrefs.some(([, f]) => f.split('#')[0] === url(other)), `${lang}: no switch to ${other}`);
      await end(p, `${lang} without scripts`);
    }
  },
  async sideways() {
    const sizes = [[1920, 1080], [1440, 900], [834, 1194], [390, 844], [320, 640], [844, 390]];
    const one = async (lang, size, calm) => {
      const touch = size[0] < 1024, p = await open(lang, { size, touch, calm }), who = `${lang} ${size.join('×')}${calm ? ' calm' : ''}`;
      await p.waitForTimeout(400);
      const r = await p.evaluate(async () => {
        document.documentElement.style.scrollBehavior = 'auto'; const W = document.documentElement.clientWidth, H = innerHeight, out = new Set(); let wide = document.documentElement.scrollWidth;
        for (let y = 0; ; y += H * .8) {
          scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); wide = Math.max(wide, document.documentElement.scrollWidth);
          for (const e of document.querySelectorAll('.page :is(h1,h2,p,a,button,span,.pic,.feuille,.onglet)')) {
            if (e.closest('.kc-contacts, .lu, .shot') || !e.getClientRects().length) continue; const b = e.getBoundingClientRect(); if (b.bottom < 0 || b.top > H) continue;
            // the letters themselves (a box may hold an empty margin), and the whole box of what has a background or is pressed
            const box = e.matches('a, button, .pic, .feuille, .onglet, .kc-tag') ? [b] : [];
            if (!e.matches('.pic')) for (const n of e.childNodes) if (n.nodeType === 3 && n.data.trim()) { const t = document.createRange(); t.selectNodeContents(n); box.push(...t.getClientRects()); }
            for (const q of box) if (q.right > W + 1 || q.left < -1) out.add(`${e.className || e.tagName} «${e.textContent.trim().slice(0, 24)}» ${Math.round(q.left)}…${Math.round(q.right)}`);
          }
          if (y >= document.documentElement.scrollHeight - H) break;
        }
        return { W, wide, out: [...out] };
      });
      ok(r.wide <= r.W, `${who}: the page is ${r.wide} wide in a window of ${r.W}`);
      ok(!r.out.length, `${who}: beyond the window: ${r.out.slice(0, 4).join('; ')}`);
      // the plates at rest are inside the footer too
      const plates = await until(p, () => { const t = [...document.querySelectorAll('.kc-contact')]; return t.every((e) => e.getAnimations().every((a) => a.playState === 'finished') && getComputedStyle(e).opacity === '1'); });
      ok(plates, `${who}: the plates did not come to rest`);
      const off = await p.locator('.kc-contact').evaluateAll((e) => e.map((x) => { const b = x.getBoundingClientRect(), W = document.documentElement.clientWidth; return b.left < -1 || b.right > W + 1 ? `${x.textContent} ${Math.round(b.left)}…${Math.round(b.right)}` : ''; }).filter(Boolean));
      ok(!off.length, `${who}: plates beyond the window: ${off.join('; ')}`);
      await end(p, who);
    };
    const jobs = sizes.flatMap((s) => [['fr', s, false], ['en', s, true]]);
    await Promise.all([0, 1, 2].map(async () => { while (jobs.length) await one(...jobs.shift()); }));
  },
  async keys() {
    for (const [lang, size] of [['fr', [1440, 900]], ['en', [390, 844]]]) {
      const p = await open(lang, { size }), who = `keys ${lang} ${size[0]}`; await p.waitForTimeout(600);
      const want = await p.evaluate(() => { let n = 0; const l = [...document.querySelectorAll('.page :is(a[href],button)')].filter((e) => e.checkVisibility({ visibilityProperty: true })); l.forEach((e) => { e.dataset.n = n++; }); return n; });
      const got = new Set(); let ring = true;
      for (let i = 0; i < want + 6; i++) { await p.keyboard.press('Tab'); await p.waitForTimeout(40); const a = await p.evaluate(() => { const e = document.activeElement; return { n: e.dataset?.n, line: getComputedStyle(e).outlineStyle }; }); if (a.n === undefined) continue; got.add(a.n); if (a.line === 'none') ring = false; }
      const lost = await p.evaluate((g) => [...document.querySelectorAll('[data-n]')].filter((e) => !g.includes(e.dataset.n) && !e.hidden).map((e) => e.textContent.trim().slice(0, 30) || e.className), [...got]);
      ok(!lost.length, `${who}: Tab does not reach: ${lost.join(', ')}`); ok(ring, `${who}: an element in focus without a ring`);
      await p.locator('.kc-contact').first().focus(); await p.waitForTimeout(1200);
      ok(await until(p, () => { const r = document.querySelector('.kc-contact:focus')?.getBoundingClientRect(); return r && r.top >= 0 && r.bottom <= innerHeight && getComputedStyle(document.querySelector('.kc-contact')).opacity === '1'; }), `${who}: the contact in focus is not seen`);
      for (const b of await p.locator('.kc-footer [data-drawer]').all()) {
        const id = await b.getAttribute('data-drawer'); await b.focus(); await p.keyboard.press('Enter');
        ok(await p.locator(`dialog#${id}`).evaluate((d) => d.open && d.textContent.length > 300), `${who}: ${id} did not open`);
        await p.keyboard.press('Escape'); ok(await p.evaluate((x) => !document.getElementById(x).open && document.activeElement.dataset.drawer === x, id), `${who}: ${id} did not close or lost the focus`);
      }
      await end(p, who);
    }
  },
  async motion() {
    const p = await open('fr'), role = p.locator('.b-hero .role span');
    // the drop: the picture of its canvas changes from frame to frame; the profession follows the film
    const pic = () => p.locator('.b-hero').screenshot(); await p.waitForTimeout(3000); const a = await pic(), first = await role.textContent(); await p.waitForTimeout(500); const b = await pic();
    ok(!a.equals(b), 'motion: the drop does not move');
    ok(await until(p, (x) => document.querySelector('.b-hero .role span').textContent !== x, first, 20000), 'motion: the profession does not change');
    // pause: one button stops everything
    await p.locator('.b-hero .pause').click(); await p.waitForTimeout(900); const c = await pic(); await p.waitForTimeout(500); const d = await pic();
    ok(c.equals(d), 'motion: the pause does not stop the drop'); ok(await p.locator('.b-hero .pause').getAttribute('aria-pressed') === 'true', 'motion: aria-pressed of the pause'); await p.locator('.b-hero .pause').click();
    // projects: the row opens with the scroll, a video plays, then the next one
    const card = p.locator('.b-projets .card').first(); await p.mouse.move(2, 2);
    ok(await card.evaluate((e) => Number(getComputedStyle(e).getPropertyValue('--home-reveal')) < 1), 'motion: the first row is open before it is seen');
    await card.evaluate((e) => scrollTo({ top: e.getBoundingClientRect().top + scrollY - innerHeight * .25, behavior: 'instant' }));
    ok(await until(p, () => Number(getComputedStyle(document.querySelector('.b-projets .card')).getPropertyValue('--home-reveal')) > .99), 'motion: the first row does not open');
    const playing = () => [...document.querySelectorAll('.b-projets video')].findIndex((v) => !v.paused && v.currentTime > 0);
    ok(await until(p, () => [...document.querySelectorAll('.b-projets video')].some((v) => !v.paused && v.currentTime > .2)), 'motion: no video of a project plays');
    const n = await p.evaluate(playing); ok(await until(p, (x) => { const i = [...document.querySelectorAll('.b-projets video')].findIndex((v) => !v.paused && v.currentTime > 0); return i >= 0 && i !== x; }, n, 12000), 'motion: the relay of the videos stands still');
    ok(await p.evaluate(() => [...document.querySelectorAll('.b-projets video')].filter((v) => !v.paused).length) === 1, 'motion: more than one video plays');
    await p.locator('.b-projets .pause').click(); ok(await until(p, () => [...document.querySelectorAll('.b-projets video')].every((v) => v.paused)), 'motion: the pause does not stop the videos');
    // folders: all the tabs gather in one row
    const f = p.locator('.b-apropos .dossier'); await f.last().evaluate((e) => scrollTo({ top: e.getBoundingClientRect().top + scrollY, behavior: 'instant' })); await p.waitForTimeout(300);
    const tops = await f.evaluateAll((e) => e.map((x) => Math.round(x.getBoundingClientRect().top))); ok(tops.length === data.apropos.stages.length && Math.max(...tops) - Math.min(...tops) <= 1, `motion: the folders do not gather: ${tops}`);
    // footer: hidden until it opens, then the plates fall and lie at different angles
    ok(await p.locator('.kc-footer--waits').count() === 1, 'motion: the plates do not wait for the footer');
    await p.evaluate(() => scrollTo({ top: 1e7, behavior: 'instant' })); const at = () => p.locator('.kc-contact').evaluateAll((e) => e.map((x) => Math.round(x.getBoundingClientRect().top)));
    ok(await until(p, () => document.querySelector('.kc-footer').classList.contains('kc-footer--falls')), 'motion: the plates do not fall'); const up = await at();
    ok(await until(p, () => [...document.querySelectorAll('.kc-contact')].every((e) => e.getAnimations().every((x) => x.playState === 'finished'))), 'motion: the fall does not end'); const down = await at();
    ok(down.some((y, i) => y > up[i] + 50), `motion: the plates did not move: ${up} → ${down}`); ok(down.every((y) => y > 0 && y < 900), `motion: a plate lies beyond the window: ${down}`);
    await end(p, 'motion');
  },
  async calm() {
    const p = await open('en', { calm: true }); await p.waitForTimeout(3500);
    const pic = () => p.screenshot(), a = await pic(); await p.waitForTimeout(700); ok(a.equals(await pic()), 'calm: the first screen moves');
    ok(await p.locator('.pause:visible').count() === 0, 'calm: a pause button with nothing to pause');
    ok(await p.locator('.b-projets .card').evaluateAll((e) => e.every((x) => Number(getComputedStyle(x).getPropertyValue('--home-reveal')) === 1)), 'calm: the rows wait for the scroll');
    await p.locator('.b-projets .card').nth(1).scrollIntoViewIfNeeded(); await p.waitForTimeout(900); ok(await p.evaluate(() => [...document.querySelectorAll('video')].every((v) => v.paused)), 'calm: a video plays');
    ok(!p.asked.some((u) => /\/v-[^/]*\.mp4/.test(u)), 'calm: the videos of the projects are asked for');
    await p.evaluate(() => scrollTo(0, 1e7)); await p.waitForTimeout(300); const b = await pic(); await p.waitForTimeout(500); ok(b.equals(await pic()), 'calm: the footer moves');
    ok(await p.locator('.kc-contact').evaluateAll((e) => e.every((x) => getComputedStyle(x).opacity === '1' && !x.getAnimations().length)), 'calm: the contacts are not simply there'); ok(!p.asked.some((u) => u.includes('matter.js')), 'calm: the physics is loaded for nothing');
    await end(p, 'calm');
  },
};
for (const [name, fn] of Object.entries(parts)) {
  if (only && !only.includes(name)) continue; const t = Date.now(), was = errors.length;
  try { await fn(); } catch (e) { ok(false, `${name}: ${e.message.split('\n')[0]}`); }
  say(`${name}: ${errors.length - was} errors, ${Math.round((Date.now() - t) / 1000)} s`);
}
clearInterval(tick); await browser.close(); server.close();
say(`${errors.length} errors, ${Math.round((Date.now() - t0) / 1000)} s`);
process.exit(errors.length ? 1 : 0);
