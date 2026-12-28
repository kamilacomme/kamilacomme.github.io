#!/usr/bin/env node
// The new pages do not depend on the files of the old site (Kamila 14-12, step 4.3ж).
// 1. Every file a built page names (src, srcset, poster, href, data-* of a video, url() in CSS, a path in the script) resolves
//    inside what the build writes (cases/<id>/, en/cases/<id>/, media/, base/fonts/); a path to any other file (assets/, content/,
//    styles/, scripts/ of the old site) is an error, except the shared icon.
//    Links to pages (a path without a file extension, such as «/#projets» or «../greenly/») are listed, not errors.
// 2. The data of the new base (content/**/*.json) names no file of the old site («assets/…», «content/…»).
// Usage: node scripts/cases/tools/old-site-check.mjs        exit 1 when a dependency is found
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, PAGE_DIRS, HOME_FILES } from '../paths.mjs';

const NEW = [...PAGE_DIRS, 'media', path.join('base', 'fonts')].map((d) => path.join(ROOT, d) + path.sep), HOME = new Set(HOME_FILES.map((f) => path.join(ROOT, f)));   // what the new pages may name
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
// files of the root of the site the new pages share with the home page on purpose (step 4.9б): they must exist
const SHARED = new Set(['/assets/favicon.png']);
let bad = 0, files = 0, refs = 0;
const pages = new Set();
const err = (m) => { bad++; console.log('  ✗ ' + m); };

for (const f of [...PAGE_DIRS.flatMap((d) => walk(path.join(ROOT, d))), ...HOME].filter((x) => /\.(html|css|js)$/.test(x))) {
  files++;
  const t = fs.readFileSync(f, 'utf8');
  const found = [];
  for (const m of t.matchAll(/\b(?:src|href|poster|data-[a-z0-9-]+)="([^"]*)"/g)) found.push(m[1]);
  for (const m of t.matchAll(/\b(?:data-)?srcset="([^"]*)"/g)) if (!m[1].startsWith('data:')) for (const part of m[1].split(',')) found.push(part.trim().split(/\s+/)[0]);   // a placeholder (data:, step 4.4б) names no file
  for (const m of t.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)) found.push(m[1]);
  for (const m of t.matchAll(/["'`]((?:\.\.?\/|\/)[^"'`\s]*\.(?:webp|png|jpe?g|gif|svg|mp4|webm|woff2?|css|js|json))["'`]/g)) found.push(m[1]);
  for (const u of found) {
    if (!u || /^(#|https?:|mailto:|tel:|data:|blob:|javascript:|\(|\{)/.test(u) || /\s/.test(u)) continue;
    const clean = u.split('#')[0].split('?')[0];
    if (!clean) continue;
    const isFile = /\.[a-z0-9]{2,5}$/i.test(clean);
    if (!isFile) { if (u.includes('/')) pages.add(u); continue; }
    refs++;
    if (SHARED.has(clean)) { if (!fs.existsSync(path.join(ROOT, clean))) err(`${path.relative(ROOT, f)}: «${u}» is missing`); continue; }
    const abs = clean.startsWith('/') ? path.join(ROOT, clean) : path.resolve(path.dirname(f), clean);
    const rel = path.relative(ROOT, abs);
    if (!HOME.has(abs) && !NEW.some((d) => abs.startsWith(d))) err(`${path.relative(ROOT, f)}: «${u}» → ${rel} is not a file of the new pages${/^(assets|content|styles|scripts|_ds)\//.test(rel) ? ' (a file of the old site)' : ''}`);
    else if (!fs.existsSync(abs)) err(`${path.relative(ROOT, f)}: «${u}» → ${rel} is missing`);
  }
}
// the data of the new base names no file of the old site
const DATA = [...PAGE_DIRS.filter((d) => d.startsWith('cases')).flatMap((d) => [`content/${d}.json`, `content/${d}.sources.json`]).map((f) => path.join(ROOT, f)), ...walk(path.join(ROOT, 'content', 'cases-base')), ...walk(path.join(ROOT, 'content', 'home')), ...walk(path.join(ROOT, 'content', 'media'))];
for (const f of DATA.filter((x) => x.endsWith('.json'))) {
  const walkJson = (o, at) => {
    if (typeof o === 'string') { if (/(^|\/)(assets|content)\/[^\s]*\.[a-z0-9]{2,5}$/i.test(o) || /^(assets|content)\//.test(o)) err(`${path.relative(ROOT, f)} ${at}: «${o}» is a file of the old site`); }
    else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) walkJson(v, `${at}.${k}`);
  };
  walkJson(JSON.parse(fs.readFileSync(f, 'utf8')), '');
}
console.log(`old-site-check: ${files} built files, ${refs} file references, ${pages.size} links to pages (${[...pages].sort().join(', ')})`);
console.log(bad ? `DEPENDENCIES ON THE OLD SITE OR MISSING FILES: ${bad}` : 'OK: every file the new pages name is theirs, the data names no file of the old site');
process.exit(bad ? 1 : 0);
