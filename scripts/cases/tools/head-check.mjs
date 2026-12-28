#!/usr/bin/env node
// Lines of <head> of the home page and the cases, sitemap.xml and robots.txt (step 4.9б; for social networks and the home page 28-12, No 155).
// Every page has each line exactly once with the right address and nothing else; the pair FR ↔ EN names each other; the description of a
// case is the description seen on its cover; every picture named exists. The addresses are written here by hand on purpose, apart from head.mjs.
//   node scripts/cases/tools/head-check.mjs     exit 1 with the list of what is missing or wrong
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { ROOT } from '../paths.mjs';
const require = createRequire(import.meta.url), { parse } = require('parse5'), sharp = require('sharp');

const SITE = 'https://kamilacomme.github.io/';
const HOME = { fr: 'home/', en: 'en/home/' }, HOME_ROBOTS = 'noindex';
const errors = [], err = (m) => errors.push(m);
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const all = (n) => [n, ...(n.childNodes || []).flatMap(all)];
const at = (n) => Object.fromEntries((n.attrs || []).map((a) => [a.name, a.value]));
const text = (n) => all(n).filter((x) => x.nodeName === '#text').map((x) => x.value).join('').replace(/\s+/g, ' ').trim();
const plain = (s) => s.replace(/\s+/g, ' ').replace(/\u2011/g, '-').replace(/'/g, '’').trim();
const pages = [{ fr: HOME.fr, en: HOME.en, robots: HOME_ROBOTS, theme: '#4b0f1d' }, ...['jane', 'greenly', 'motion'].map((id) => ({ fr: `cases/${id}/`, en: `en/cases/${id}/`, robots: 'index, follow', theme: '#ffffff', cover: true }))];
let checked = 0;
for (const p of pages) for (const lang of ['fr', 'en']) {
  const rel = `${p[lang]}index.html`, nodes = all(parse(read(rel))), have = nodes.map((n) => ({ tag: n.tagName, ...at(n) }));
  const one = (what, list, want) => { checked++; if (list.length !== 1 || (want !== undefined && list[0] !== want)) err(`${rel}: ${what}: ${JSON.stringify(list)}, not once «${want ?? 'any'}»`); return list[0]; };
  const meta = (k, want) => one(k, have.filter((x) => x.tag === 'meta' && (x.name === k || x.property === k)).map((x) => x.content), want);
  const link = (what, test, want) => one(what, have.filter((x) => x.tag === 'link' && test(x)).map((x) => x.href), want);
  const title = one('title', nodes.filter((n) => n.tagName === 'title').map(text));
  const description = meta('description');
  if (!title || title.length > 65) err(`${rel}: the title is ${title?.length} characters long`);
  if (!description || description.length > 165) err(`${rel}: the description is ${description?.length} characters long`);
  if (p.cover) { const seen = nodes.filter((n) => at(n).class === 'kc-cover-desc').map(text)[0]; if (plain(seen) !== plain(description)) err(`${rel}: the description is not the one of the cover: «${description}» / «${seen}»`); }
  meta('robots', p.robots); meta('theme-color', p.theme);
  link('canonical', (x) => x.rel === 'canonical', SITE + p[lang]);
  for (const [k, v] of [['fr', p.fr], ['en', p.en], ['x-default', p.fr]]) link(`hreflang ${k}`, (x) => x.rel === 'alternate' && x.hreflang === k, SITE + v);
  meta('og:type', 'website'); meta('og:site_name', 'Kamila Comme'); meta('og:locale', lang === 'fr' ? 'fr_FR' : 'en_US');
  meta('og:title', title); meta('og:description', description); meta('og:url', SITE + p[lang]);
  const pic = meta('og:image', `${SITE}media/social/${p.cover ? `${p.fr.split('/')[1]}-${lang}` : 'home'}.jpg`).replace(SITE, '');
  meta('og:image:width', '1200'); meta('og:image:height', '630'); meta('og:image:alt', title); meta('twitter:card', 'summary_large_image');
  const size = await sharp(path.join(ROOT, pic)).metadata(); if (size.width !== 1200 || size.height !== 630) err(`${pic}: ${size.width} × ${size.height}`);
  for (const r of ['icon', 'apple-touch-icon']) link(r, (x) => x.rel === r, '/assets/favicon.png');
  if (!read(rel).startsWith(`<!DOCTYPE html>\n<html lang="${lang}">`)) err(`${rel}: lang is not ${lang}`);
}
if (!fs.existsSync(path.join(ROOT, 'assets/favicon.png'))) err('assets/favicon.png is missing');
const map = [...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]), want = pages.flatMap((p) => [p.fr, p.en]).map((x) => SITE + x);
if (map.join() !== want.join()) err(`sitemap.xml: ${map.join(' ')}`);
if (read('robots.txt') !== `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`) err('robots.txt: not the expected text');
errors.forEach((e) => console.error('  ✗ ' + e));
console.log(`head-check: ${pages.length * 2} pages, ${checked} lines checked, ${errors.length} errors`);
process.exit(errors.length ? 1 : 0);
