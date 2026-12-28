#!/usr/bin/env node
// The page 404 (28-12, docs/catalog-vs-lab.md No 157), on a server that answers as GitHub Pages: an address that does not exist, at the root and
// deep, FR and under /en/ in English, 1920 … 320 and a phone on its side. The code 404, the language, the texts of the data, nothing sideways,
// no file missing, every link of the site leads to a page, «Contact» leads to the contacts, a legal text opens. About 10 s; exit 1 on an error.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { ROOT } from '../paths.mjs';
import { pagesHandler } from '../../../tests/runtime/pages-server.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
setTimeout(() => { console.error('lost-check: over the deadline of 50 s'); process.exit(2); }, 50000).unref();
const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/cases-base/lost.json'), 'utf8'));
const server = http.createServer(pagesHandler(ROOT)); await new Promise((r) => server.listen(0, '127.0.0.1', r));
const origin = `http://127.0.0.1:${server.address().port}`, errors = [];
const browser = await chromium.launch({ channel: 'chrome' });
const flat = (s) => s.replace(/\s+/g, ' ').trim();
await Promise.all([['/rien', 'fr', 1440, 900], ['/en/a/b/c', 'en', 390, 844], ['/en/nothing', 'en', 834, 1194], ['/x/y', 'fr', 320, 640], ['/x/y/', 'fr', 844, 390], ['/en/cases/none/', 'en', 1920, 1080]].map(async ([at, lang, width, height]) => {
  const ok = (c, m) => { if (!c) errors.push(`${at} ${width}: ${m}`); };
  const p = await browser.newPage({ viewport: { width, height } }); p.setDefaultTimeout(15000);
  p.on('pageerror', (e) => ok(false, e.message)); p.on('response', (r) => { if (r.status() >= 400 && r.url() !== origin + at) ok(false, `${r.status()} ${r.url()}`); });
  ok((await p.goto(origin + at, { waitUntil: 'load' })).status() === 404, 'the code is not 404');
  const x = await p.evaluate(() => ({ lang: document.documentElement.lang, title: document.title, h1: document.querySelector('h1').innerText, over: document.documentElement.scrollWidth - document.documentElement.clientWidth, links: [...document.querySelectorAll('a[href^="/"]')].map((a) => a.pathname), ids: [...document.querySelectorAll('[id]')].map((e) => e.id) }));
  ok(x.lang === lang && x.title === data.title[lang], `language ${x.lang}, title «${x.title}»`);
  ok(flat(x.h1) === data.phrase.map((d) => `${d.text[lang]} ${d.accent[lang]}`).join(' '), `phrase «${flat(x.h1)}»`);
  ok(x.over <= 0, `${x.over} px beyond the window`); ok(new Set(x.ids).size === x.ids.length, 'an id stands twice');
  for (const l of new Set(x.links)) { ok((l.startsWith('/en/') === (lang === 'en')) || l === await p.locator('[data-lang]').evaluate((a) => a.pathname), `${l} is in the other language`); ok((await p.request.get(origin + l)).status() === 200, `${l} leads nowhere`); }
  await p.click('.kc-nav-contact');
  ok(await p.waitForFunction(() => document.querySelector('.kc-footer--falls') && [...document.querySelectorAll('.kc-contact')].every((e) => getComputedStyle(e).opacity === '1'), null, { timeout: 8000 }).then(() => true, () => false), '«Contact» does not show the contacts');
  await p.locator('[data-drawer]').first().click(); ok(await p.locator('dialog[open]').count() === 1, 'the legal text does not open');
  await p.close();
}));
await browser.close(); server.close();
errors.forEach((e) => console.log(`  ✗ ${e}`)); console.log(`lost-check: 6 addresses, ${errors.length} errors`); process.exit(errors.length ? 1 : 0);
