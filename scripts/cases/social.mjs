#!/usr/bin/env node
// Pictures of the pages for social networks, 1200 × 630 (Kamila 29-12, docs/catalog-vs-lab.md No 168). Run by hand after a change of a cover
// or of the first screen (as case:images), then build the pages.
//   npm run case:social [-- home jane …]      writes content/media/social/<name>.jpg; the build copies them to media/social/
// The home page: its whole first screen as a laptop shows it (a window of 1440 × 756, then made smaller), without the button of the pause,
// one for each language. Only here the drop says «brand et web designer» (meta.social of content/home/page.json): the site keeps its professions.
// A case: the photo of its cover over the whole picture, no text, one for both languages.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import sharp from 'sharp';
import { ROOT, CASES, LANGS, homeDir, hrefOf } from './paths.mjs';
import { SOCIAL, socialName } from './head.mjs';
import { COVER, DEFAULT_FOCUS, cut, frameOf } from './media.mjs';
import { pagesHandler } from '../../tests/runtime/pages-server.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');

setTimeout(() => { console.error('social: over the deadline of 90 s'); process.exit(2); }, 90000).unref();
const only = process.argv.slice(2), want = (id) => !only.length || only.includes(id), out = path.join(ROOT, 'content', 'media', 'social');
const read = (...p) => JSON.parse(fs.readFileSync(path.join(ROOT, 'content', ...p), 'utf8'));
const save = async (img, name) => {
  const info = await img.resize(SOCIAL.width, SOCIAL.height).jpeg({ quality: 88, mozjpeg: true }).toFile(path.join(out, name));
  console.log(`social: content/media/social/${name} ${Math.round(info.size / 1024)} KB`);
};
fs.mkdirSync(out, { recursive: true });

for (const id of CASES.filter(want)) {
  const c = read('cases', `${id}.json`), sources = read('cases', `${id}.sources.json`), { images } = read('media', id, 'images.json');
  const name = c.chapters.flatMap((ch) => ch.blocks).find((b) => b.type === 'hero-reveal').image.art.horizontal;
  const key = [`${name}-c${Math.round(COVER.phone * 1000)}`, name].find((k) => images[k]);   // the frame of the cover, as the page shows it
  const file = path.join(ROOT, 'content', 'media', id, `${key}-${images[key].widths.at(-1)}.webp`), { width, height } = await sharp(file).metadata();
  // cut from the bottom only: the same rule for every cover, so nothing written along the lower edge is left cut in half
  await save(sharp(file).extract(cut(width, height, SOCIAL.width / SOCIAL.height, { ...(frameOf(sources, name).focus || DEFAULT_FOCUS), y: 0 })), socialName(id));
}

if (want('home')) {
  const role = read('home', 'page.json').meta.social, W = 1440;
  const server = http.createServer(pagesHandler(ROOT)); await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const browser = await chromium.launch({ channel: 'chrome' });
  for (const lang of LANGS) {
    // the calm page: the drop always stands the same
    const p = await browser.newPage({ viewport: { width: W, height: W * SOCIAL.height / SOCIAL.width }, deviceScaleFactor: 2, reducedMotion: 'reduce' }); p.setDefaultTimeout(15000);
    await p.goto(`http://127.0.0.1:${server.address().port}/${hrefOf(homeDir(lang))}`, { waitUntil: 'load' });
    await p.evaluate(async () => { await document.fonts.ready; }); await p.waitForTimeout(3500);
    await p.evaluate((t) => { document.querySelector('.b-hero .role span').textContent = t; document.querySelector('.b-hero .pause').style.visibility = 'hidden'; }, role[lang]);
    await save(sharp(await p.screenshot({ type: 'png' })), socialName('home', lang)); await p.close();
  }
  await browser.close(); server.close();
}
