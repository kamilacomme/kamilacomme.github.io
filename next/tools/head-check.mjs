#!/usr/bin/env node
// Lines of <head> of the case pages (step 4.9б, decision of Kamila 21-12): robots, og:locale, canonical, hreflang fr / en /
// x-default, theme-color, icons. Every page has each line exactly once with the right address; the pair FR ↔ EN names each
// other; the icon exists. The values are written here by hand on purpose, apart from build.mjs: they are the values of the old
// pages of the site.
//   node next/tools/head-check.mjs                 exit 1 with the list of what is missing or wrong
//   node next/tools/head-check.mjs --against main  also compares with the pages of a git branch (the old site, before the merge)
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const OUT = path.join(ROOT, 'next', 'out');
const args = process.argv.slice(2);
const branch = args.includes('--against') ? args[args.indexOf('--against') + 1] : null;
const errors = [];
const head = (html) => /<head>([\s\S]*?)<\/head>/.exec(html)[1];
const KEEP = /^<(meta name="(robots|theme-color)"|meta property="og:|link rel="(canonical|alternate|icon|apple-touch-icon)"|title>)/;
const lines = (html) => head(html).split('\n').map((l) => l.trim()).filter((l) => KEEP.test(l));
let pages = 0, checked = 0;
for (const id of ['jane', 'greenly', 'motion']) for (const lang of ['fr', 'en']) {
  const rel = `${lang === 'en' ? 'en/' : ''}cases/${id}/index.html`;
  const fr = `https://kamilacomme.github.io/cases/${id}/`, en = `https://kamilacomme.github.io/en/cases/${id}/`;
  const html = fs.readFileSync(path.join(OUT, rel), 'utf8');
  const have = lines(html);
  pages++;
  const want = [
    '<meta name="robots" content="index, follow">',
    `<meta property="og:locale" content="${lang === 'fr' ? 'fr_FR' : 'en_US'}">`,
    `<link rel="canonical" href="${lang === 'fr' ? fr : en}">`,
    `<link rel="alternate" hreflang="fr" href="${fr}">`,
    `<link rel="alternate" hreflang="en" href="${en}">`,
    `<link rel="alternate" hreflang="x-default" href="${fr}">`,
    '<meta name="theme-color" content="#ffffff">',
    '<link rel="icon" type="image/png" href="/assets/favicon.png">',
    '<link rel="apple-touch-icon" href="/assets/favicon.png">',
  ];
  for (const w of want) { checked++; const n = have.filter((l) => l === w).length; if (n !== 1) errors.push(`${rel}: ${n} times ${w}`); }
  for (const l of have) if (!want.includes(l) && !l.startsWith('<title>')) errors.push(`${rel}: unexpected line ${l}`);
  if (!html.startsWith(`<!DOCTYPE html>\n<html lang="${lang}">`)) errors.push(`${rel}: lang is not ${lang}`);
  if (branch) {
    const old = lines(execFileSync('git', ['show', `${branch}:${rel}`], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26 }));
    const plain = (l) => l.replace(/&nbsp;|\u00a0/g, ' ');
    for (const l of old) if (!have.some((h) => plain(h) === plain(l))) errors.push(`${rel}: the page of ${branch} has ${l}`);
    const added = have.filter((h) => !old.some((l) => plain(h) === plain(l)));
    console.log(`  ${rel}: ${old.length} lines of ${branch}, new lines: ${added.join(' ') || 'none'}`);
  }
}
if (!fs.existsSync(path.join(ROOT, 'assets/favicon.png'))) errors.push('assets/favicon.png is missing');
errors.forEach((e) => console.error('  ✗ ' + e));
console.log(`head-check: ${pages} pages, ${checked} lines checked, ${errors.length} errors`);
process.exit(errors.length ? 1 : 0);
