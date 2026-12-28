#!/usr/bin/env node
// Pictures of the pages for social networks, 1200 × 630 (28-12, docs/catalog-vs-lab.md No 156): the built page, photographed in Chrome with
// base/social/style.css on top. Run by hand after a change of a cover, a title or the first screen (as case:images), then build the pages.
//   npm run case:social [-- home jane …]      writes content/media/social/<name>.jpg; the build copies them to media/social/
// The home page has one picture for both languages: there is only the name on it. A case has one for each language.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { ROOT, CASES, LANGS, homeDir, pageDir } from './paths.mjs';
import { SOCIAL, socialName } from './head.mjs';
import { pagesHandler } from '../../tests/runtime/pages-server.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');

setTimeout(() => { console.error('social: over the deadline of 90 s'); process.exit(2); }, 90000).unref();
const only = process.argv.slice(2), out = path.join(ROOT, 'content', 'media', 'social'), t0 = Date.now();
const jobs = [{ id: 'home', lang: 'fr', dir: homeDir('fr') }, ...CASES.flatMap((id) => LANGS.map((lang) => ({ id, lang, dir: pageDir(id, lang) })))].filter((j) => !only.length || only.includes(j.id));
const server = http.createServer(pagesHandler(ROOT)); await new Promise((r) => server.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
fs.mkdirSync(out, { recursive: true });
for (const j of jobs) {
  // half the size at a double density: the letters are large enough for the small preview of a messenger; the calm page: the drop always stands the same
  const p = await browser.newPage({ viewport: { width: SOCIAL.width / 2, height: SOCIAL.height / 2 }, deviceScaleFactor: 2, reducedMotion: 'reduce' }); p.setDefaultTimeout(15000);
  await p.goto(`http://127.0.0.1:${server.address().port}/${j.dir ? `${j.dir.split(path.sep).join('/')}/` : ''}`, { waitUntil: 'load' });
  await p.addStyleTag({ path: path.join(ROOT, 'base', 'social', 'style.css') });
  await p.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.querySelectorAll('.kc-cover img')].map((i) => i.decode().catch(() => {}))); dispatchEvent(new Event('resize')); });
  await p.waitForTimeout(j.id === 'home' ? 3500 : 400);
  const f = path.join(out, socialName(j.id, j.lang));
  await p.screenshot({ path: f, type: 'jpeg', quality: 86 }); await p.close();
  console.log(`social: ${path.relative(ROOT, f)} ${Math.round(fs.statSync(f).size / 1024)} KB, ${Math.round((Date.now() - t0) / 1000)} s`);
}
await browser.close(); server.close();
