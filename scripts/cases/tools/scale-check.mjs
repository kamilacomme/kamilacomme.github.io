#!/usr/bin/env node
// One system for the home page and the cases (Kamila 28-12 and 29-12, docs/catalog-vs-lab.md No 151–153): the same role takes one number.
//   node scripts/cases/tools/scale-check.mjs     exit 0 when all of this is true, 1 with the list
// 1. No two type roles write the same size: a role as large as another takes its size by name (var(--type-body-size)).
// 2. The roles of the home page only («home» of tokens.json) hold no margin, gutter, gap, text size, line height, weight, letter spacing,
//    typeface, text colour or page colour: the home page takes the shared ones. OWN lists what the cases do not have.
// 3. The CSS of the home page takes text from --type-* and from OWN only, and every text class of it is one shared role.
// Reads files only.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const T = JSON.parse(read('base/tokens.json'));
const OWN = { 'home-size-name': 'the name on the first screen', 'home-leading-name': 'its line, and the line of a contact plate', 'home-size-contact': 'a contact plate: large, on a phone as wide as the e-mail allows' };
const errors = [];

const seen = new Map();
for (const [name, t] of Object.entries(T.role.type)) {
  if (!JSON.stringify(t.size).includes('{size.')) continue;   // takes the size of another role
  const key = JSON.stringify(t.size);
  if (seen.has(key)) errors.push(`type roles ${seen.get(key)} and ${name} write the same size ${key}: one of them takes it by name`);
  else seen.set(key, name);
}
const shared = /^home-(ink|paper|text|margin|gutter|gap|edge|size|leading|weight|tracking|font)(-|$)/;
for (const name of Object.keys(T.home.role)) if (shared.test(name) && !(name in OWN)) errors.push(`home role ${name}: the home page takes the shared role`);
for (const name of Object.keys(OWN)) if (!T.home.role[name]) errors.push(`${name}: in OWN of scale-check, not in tokens.json`);

const walk = (d) => fs.readdirSync(path.join(ROOT, d), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${d}/${e.name}`) : [`${d}/${e.name}`]));
const files = walk('base/home').filter((f) => f.endsWith('.css') && !f.endsWith('tokens.css'));
let declarations = 0;
for (const f of files) for (const m of read(f).replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/(?:^|[;{\s])(font(?:-size|-family|-weight|-style)?|line-height|letter-spacing)\s*:\s*([^;}]+)/g)) {
  declarations++;
  const v = m[2].trim();
  if (/^(inherit|0)$/.test(v) || /^var\(--type-[a-z-]+\)$/.test(v) || Object.keys(OWN).some((n) => v === `var(--${n})`)) continue;
  errors.push(`${f}: ${m[1]}: ${v} is not a shared text role`);
}
const page = read('base/home/page.css');
for (const [cls, role] of [['gros', 'large'], ['moyen', 'medium'], ['petit', 'small']]) if (!page.includes(`.${cls} { font: var(--type-${role}); letter-spacing: var(--type-${role}-tracking); }`)) errors.push(`base/home/page.css: .${cls} is not the role ${role}`);

console.log(`scale-check: ${Object.keys(T.role.type).length} type roles, ${seen.size} of them write a size; ${Object.keys(T.home.role).length} roles of the home page only; ${declarations} text declarations in ${files.length} files of the home page`);
errors.forEach((e) => console.log('  ✗ ' + e));
console.log(`scale-check: ${errors.length} errors`);
process.exit(errors.length ? 1 : 0);
