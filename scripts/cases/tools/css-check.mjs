#!/usr/bin/env node
// Check of the new base (plan, section 6, line __tokens, parts a and b):
//   1. tokens.css equals a fresh build of tokens.json;
//   2. no !important in any CSS of the base and the tokens page (tokens.css included);
//   3. in every CSS of the base except tokens.css: no number and no colour; numbers and colours live only in tokens.css.
//      Allowed: a bare 0, numbers inside var(--name) names. Colour keywords allowed: transparent, currentColor, inherit;
//   4. blocks and layout (base/blocks, base/layout) use roles only, never primitives (--p-*);
//   5. no style= attribute and no <style> element in the HTML of the new pages;
//   6. no Google Fonts in the new pages, every url() of a CSS file exists (own woff2).
// Exit code 0 when clean, 1 with the list of errors.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {buildCss, buildHomeCss, loadTokens} from './build-tokens.mjs';
import {ROOT, PAGE_DIRS, HOME_FILES} from '../paths.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = ROOT;
const tokensCss = path.join(repo, 'base', 'tokens.css');
const homeCss = path.join(repo, 'base', 'home', 'tokens.css');   // the roles of the home page only (No 148), built from the same tokens.json

const walk = (dir, ext) => fs.readdirSync(dir, {withFileTypes: true}).flatMap((e) => {
  const p = path.join(dir, e.name);
  if (e.isDirectory()) return walk(p, ext);
  return p.endsWith(ext) ? [p] : [];
});

// All CSS named colours (CSS Color 4), to catch "color: black".
const NAMED = new Set(('aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow grey honeydew hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue slateblue slategray slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen').split(' '));

const errors = [];
const rel = (p) => path.relative(repo, p);
const lineOf = (text, index) => text.slice(0, index).split('\n').length;

// 1. tokens.css is a fresh build.
let tokensOk = true;
try {
  if (fs.readFileSync(tokensCss, 'utf8') !== buildCss(loadTokens())) { tokensOk = false; errors.push(`${rel(tokensCss)}: differs from a fresh build of tokens.json (edited by hand?)`); }
  if (fs.readFileSync(homeCss, 'utf8') !== buildHomeCss(loadTokens())) { tokensOk = false; errors.push(`${rel(homeCss)}: differs from a fresh build of tokens.json (edited by hand?)`); }
} catch (e) { tokensOk = false; errors.push(String(e.message || e)); }

// The new pages only: the base, the tokens page and the built pages (the old site has its own stylesheets until step 4.9в). Built pages: their CSS is a copy of the base with breakpoints filled in (checked by case:build:check);
// their HTML is checked below too (no style=, no <style>, no Google Fonts).
const OWN = ['base', path.join('docs', 'showcase')].map((d) => path.join(repo, d));
const cssFiles = OWN.flatMap((d) => walk(d, '.css'));
let declarations = 0;
for (const file of cssFiles) {
  const raw = fs.readFileSync(file, 'utf8');
  // Comments are blanked (same length) so that line numbers stay right.
  const text = raw.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '));
  // 2. !important everywhere.
  for (const m of text.matchAll(/!\s*important/gi)) errors.push(`${rel(file)}:${lineOf(text, m.index)}: !important`);
  if (file === tokensCss || file === homeCss) continue;
  const roleOnly = /[\\/]base[\\/](blocks|layout|home)[\\/]/.test(file);
  // 3. Values of declarations and preludes of at-rules (@media 500px is a number too).
  const parts = [];
  for (const m of text.matchAll(/@[a-z-]+([^{;]*)/gi)) parts.push({kind: 'at-rule', value: m[1], index: m.index});
  for (const m of text.matchAll(/(?:^|[{;])\s*(--[\w-]+|[a-z-]+)\s*:([^;{}]*)/gim)) {
    declarations++;
    if (m[1].startsWith('--')) errors.push(`${rel(file)}:${lineOf(text, m.index)}: custom property ${m[1]} defined outside tokens.css`);
    parts.push({kind: m[1], value: m[2], index: m.index + m[0].indexOf(m[2])});
  }
  for (const {kind, value, index} of parts) {
    const where = `${rel(file)}:${lineOf(text, index)}`;
    const clean = value.replace(/var\(\s*--[\w-]+/g, 'var(');           // names of variables may hold digits
    for (const n of clean.matchAll(/(?<![\w-])-?(?:\d+\.?\d*|\.\d+)(%|[a-z]+)?/gi)) {
      if (n[0] === '0') continue;
      errors.push(`${where}: number "${n[0]}" in ${kind} (take it from tokens.css)`);
    }
    for (const c of clean.matchAll(/#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(/gi)) errors.push(`${where}: colour "${c[0]}" in ${kind} (take it from tokens.css)`);
    for (const w of clean.matchAll(/(?<![\w-])[a-z]+(?![\w-])/gi)) if (NAMED.has(w[0].toLowerCase())) errors.push(`${where}: colour "${w[0]}" in ${kind} (take it from tokens.css)`);
    // 4. Roles only in blocks and layout.
    if (roleOnly) for (const p of value.matchAll(/var\(\s*(--p-[\w-]+)/g)) errors.push(`${where}: primitive ${p[1]} in a block or the layout (use a role)`);
  }
}

// 5. HTML of the new pages: no style= and no <style>.
const htmlFiles = [...[...OWN, ...PAGE_DIRS.map((d) => path.join(repo, d))].flatMap((d) => walk(d, '.html')), ...HOME_FILES.filter((f) => f.endsWith('.html')).map((f) => path.join(repo, f))];
for (const file of htmlFiles) {
  const text = fs.readFileSync(file, 'utf8');
  for (const m of text.matchAll(/<[a-z][^>]*\sstyle\s*=/gi)) errors.push(`${rel(file)}:${lineOf(text, m.index)}: style= in the markup`);
  for (const m of text.matchAll(/<style[\s>]/gi)) errors.push(`${rel(file)}:${lineOf(text, m.index)}: <style> element in the markup`);
}

// 6. Own fonts only: no Google, every url() of a CSS file exists.
for (const file of [...cssFiles, ...htmlFiles]) {
  const text = fs.readFileSync(file, 'utf8');
  for (const m of text.matchAll(/fonts\.(?:googleapis|gstatic)\.com/g)) errors.push(`${rel(file)}:${lineOf(text, m.index)}: Google Fonts (use the own woff2 of base/fonts)`);
  if (file.endsWith('.css')) for (const m of text.matchAll(/url\(\s*["']?([^"')]+)/g)) {
    if (!/^(data:|https?:)/.test(m[1]) && !fs.existsSync(path.resolve(path.dirname(file), m[1]))) errors.push(`${rel(file)}:${lineOf(text, m.index)}: missing file ${m[1]}`);
  }
}

console.log(`css-check: ${cssFiles.length} CSS files (${declarations} declarations outside tokens.css), ${htmlFiles.length} HTML files, tokens.css ${tokensOk ? 'matches tokens.json' : 'DIFFERS'}`);
if (errors.length) {
  for (const e of errors) console.error(`  ✗ ${e}`);
  console.error(`css-check: ${errors.length} error(s)`);
  process.exit(1);
}
console.log('css-check: 0 errors');
