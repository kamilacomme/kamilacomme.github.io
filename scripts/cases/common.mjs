// What every page has, the home page and the cases (Kamila 28-12, docs/catalog-vs-lab.md No 154): the navbar, the footer, the windows of the
// legal texts, Google Analytics (No 139). One folder each (base/nav/, base/footer/, base/legal/, base/analytics/), one record of texts each (content/cases-base/site.json, footer.json).
import fs from 'node:fs';
import path from 'node:path';
import { typeset } from './typography.mjs';
import { ROOT, homeDir, hrefOf } from './paths.mjs';
import * as navbar from '../../base/nav/render.mjs';
import * as foot from '../../base/footer/render.mjs';
import * as legal from '../../base/legal/render.mjs';

const BASE = path.join(ROOT, 'base');
const json = (...p) => JSON.parse(fs.readFileSync(path.join(ROOT, 'content', ...p), 'utf8'));
export const site = json('cases-base', 'site.json');
const data = json('cases-base', 'footer.json');
const sections = json('home', 'page.json').blocks;   // the navbar leads to the sections the home page has
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// a part of the base (base/parts/<name>/) asked for by a block or by the footer
export function partFiles(names, who) {
  return (names || []).map((n) => {
    const d = path.join(BASE, 'parts', n), pc = path.join(d, 'style.css'), pj = path.join(d, 'behavior.js');
    if (!fs.existsSync(pc)) throw new Error(`${who}: part ${n} has no style.css`);
    return { name: n, css: pc, js: fs.existsSync(pj) ? pj : null };
  });
}
export const commonParts = [...new Set([...navbar.parts, ...foot.parts, ...legal.parts])];
export const commonCss = [path.join(BASE, 'layout', 'text.css'), ...['nav', 'footer', 'legal'].map((n) => path.join(BASE, n, 'style.css'))];
export const commonJs = ['load', 'tools', 'nav', 'footer', 'analytics'].map((n) => path.join(BASE, n, 'behavior.js'));   // «load» and «tools» first: the others use them

for (const x of data.contacts) if (!fs.readFileSync(path.join(BASE, 'parts', 'tone', 'style.css'), 'utf8').includes(`.kc-tone-${x.color} `)) throw new Error(`footer.json: color «${x.color}» is not a pair of base/parts/tone/`);

// ctx: { lang, up: the way to the root, pair: the same page in the other language, onHome: this is the home page, plate: a white page }
export function commonHtml({ lang, up, pair, onHome = false, plate = false }) {
  const l = (o) => {
    const v = typeof o === 'string' ? o : o?.[lang];
    if (typeof v !== 'string') throw new Error(`text without ${lang}: ${JSON.stringify(o)}`);
    return v;
  };
  const ctx = { l, esc, t: typeset, lang, up, pair, sections, plate, home: onHome ? '' : `${up}${hrefOf(homeDir(lang))}` || './' };
  return { nav: navbar.nav(site, ctx), footer: foot.footer(data, ctx), windows: legal.windows(data, ctx) };
}
export function commonFiles(outDir) {
  fs.mkdirSync(path.join(outDir, 'media', 'footer'), { recursive: true });
  for (const [name, from] of Object.entries(foot.files)) fs.copyFileSync(path.join(ROOT, from), path.join(outDir, 'media', 'footer', name));
}
