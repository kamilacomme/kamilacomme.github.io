#!/usr/bin/env node
// Documents against the code (step 4.9а, 21-12): DESIGN.md, next/base/catalog.md, docs/catalog-vs-lab.md, docs/rebuild-plan.md.
// Nothing in a document is checked by eye: every number and every token name is compared here with next/base/tokens.css,
// next/base/tokens.json, the blocks of next/base and the validator of the data.
//   node next/tools/docs-check.mjs            check, exit 0 when every document agrees with the code, 1 with the list
//   node next/tools/docs-check.mjs --write    rewrite the generated parts of DESIGN.md (between <!-- gen:… --> markers)
//   node next/tools/docs-check.mjs --json f   also write every comparison made to f (the report of step 4.9а)
// What it checks:
//   1. the generated parts of DESIGN.md (front matter and token tables) equal what tokens.css and tokens.json give now;
//   2. every token named in DESIGN.md and catalog.md exists (`--x`, `role`, `group.key` of tokens.json);
//   3. every number written right after a token name («`gap-block` 48 / 64») is a value of that token on some screen;
//   4. every file or folder of next/ named in DESIGN.md and catalog.md exists;
//   5. the table of blocks of catalog.md has exactly the types and variants of next/tools/case-json-check.mjs, the accents
//      exactly those of next/base/motion/accent.mjs, and every type used in the data is in it;
//   6. docs/catalog-vs-lab.md: numbers 1…N without a hole, a number used twice only as a continuation, every «№ N» it names exists;
//   7. docs/rebuild-plan.md: every commit hash in the table of statuses exists in git.
// Own deadline: 60 s for the whole run (it reads files only; no browser).
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const NEXT = path.resolve(here, '..');
const REPO = path.resolve(NEXT, '..');
const rd = (p) => fs.readFileSync(path.join(REPO, p), 'utf8');
const args = process.argv.slice(2);
const WRITE = args.includes('--write');
const JSON_OUT = args.includes('--json') ? args[args.indexOf('--json') + 1] : null;
setTimeout(() => { console.error('docs-check: deadline 60 s passed'); process.exit(2); }, 60000).unref();

const errors = [];
const log = { tokens: [], numbers: [], paths: [], blocks: [], vsLab: [], plan: [] };
const err = (where, msg) => errors.push(`${where}: ${msg}`);

// ---------- tokens.css: every variable, its value on every screen ----------
const tokensJson = JSON.parse(rd('next/base/tokens.json'));
const css = rd('next/base/tokens.css');
// the screens in the order of tokens.css: base, then every @media block, labelled by its query
const SCREENS = [{ key: 'base', label: 'base', query: '' }];
const decl = new Map();        // name → { base: raw, <screen>: raw }
{
  const stripped = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const root = /:root\s*\{([\s\S]*?)\n\}/.exec(stripped);
  for (const m of root[1].matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) decl.set(m[1], { base: m[2].trim() });
  for (const m of stripped.matchAll(/@media\s*([^{]+)\{\s*:root\s*\{([\s\S]*?)\}\s*\}/g)) {
    const query = m[1].trim();
    const min = /min-width:\s*(\d+)px/.exec(query)?.[1];
    const touch = /pointer:\s*coarse/.test(query);
    const key = touch ? 'touch' : 'w' + min;
    SCREENS.push({ key, label: touch ? '1080–1366 touch' : `≥${min}`, query, min: Number(min) });
    for (const d of m[2].matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) decl.get(d[1])[key] = d[2].trim();
  }
}
const resolve = (raw, depth = 0) => {
  if (depth > 8) return raw;
  return raw.replace(/var\((--[\w-]+)\)/g, (_, n) => (decl.has(n) ? resolve(decl.get(n).base, depth + 1) : `var(${n})`));
};
// value of a variable on a screen: the last declaration that applies (width screens cascade upwards; touch on top of ≥1080)
const valueAt = (name, screen) => {
  const d = decl.get(name);
  let v = d.base;
  for (const s of SCREENS.slice(1)) {
    if (s.key === 'touch') { if (screen === 'touch' && d.touch) v = d.touch; continue; }
    const target = screen === 'touch' ? 1080 : (SCREENS.find((x) => x.key === screen)?.min ?? 0);
    if (s.min <= target && d[s.key]) v = d[s.key];
  }
  return resolveDeep(v, screen);
};
const resolveDeep = (raw, screen, depth = 0) => (depth > 8 ? raw : raw.replace(/var\((--[\w-]+)\)/g, (_, n) => (decl.has(n) ? valueAt(n, screen) : `var(${n})`)));
// distinct values of a variable in screen order, with the screen where each starts
const steps = (name) => {
  const out = [];
  for (const s of SCREENS) {
    const v = valueAt(name, s.key);
    if (!out.length || out[out.length - 1].v !== v) out.push({ v, from: s.key, label: s.label });
  }
  return out;
};
const ROLES = [...decl.keys()].filter((n) => !n.startsWith('--p-'));
const PRIMS = [...decl.keys()].filter((n) => n.startsWith('--p-'));
const numbersOf = (v) => [...String(v).matchAll(/-?\d+(?:\.\d+)?/g)].map((m) => Number(m[0]));

// where a variable is taken: files of next/base (CSS var(), scripts by name), not tokens.css itself
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));
const baseFiles = walk(path.join(NEXT, 'base')).filter((f) => /\.(css|js|mjs)$/.test(f) && !f.endsWith('tokens.css'));
const usedIn = new Map(ROLES.concat(PRIMS).map((n) => [n, new Set()]));
for (const f of baseFiles) {
  const t = fs.readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const where = path.relative(path.join(NEXT, 'base'), f).replace(/\/(style\.css|behavior\.js|render\.mjs)$/, '').replace(/\.(css|js|mjs)$/, '');
  for (const m of t.matchAll(/(--[\w-]+)/g)) if (usedIn.has(m[1])) usedIn.get(m[1]).add(where);
}
// a role taken only through another role (--type-body-size through --type-body) counts as taken where that one is
for (let pass = 0; pass < 4; pass++) for (const [n, d] of decl) for (const raw of Object.values(d)) for (const m of raw.matchAll(/var\((--[\w-]+)\)/g)) for (const w of usedIn.get(n) || []) usedIn.get(m[1])?.add(w);

// ---------- 1. generated parts of DESIGN.md ----------
const SHOW = ['base', 'w500', 'w630', 'w740', 'w1000', 'w1080', 'touch'];
const short = (v) => v.replace(/^calc\((.*)\)$/, 'calc($1)');
const stepText = (name) => steps(name).map((s, i) => (i === 0 ? short(s.v) : `${short(s.v)} от ${s.label === '1080–1366 touch' ? '1080–1366 с касанием' : s.label.slice(1)}`)).join(' · ');
const primOf = (name) => { const m = /^var\((--p-[\w-]+)\)$/.exec(decl.get(name).base); return m ? m[1].slice(4) : ''; };
const md = (s) => String(s).replace(/\|/g, '\\|');
const where = (n) => [...(usedIn.get(n) || [])].map((w) => w.replace(/^blocks\//, '')).sort().join(', ') || '—';
const catAdded = JSON.parse(rd('next/tools/catalog-deviations.json')).added || {};
const table = (head, rows) => [`| ${head.join(' | ')} |`, `| ${head.map(() => '---').join(' | ')} |`, ...rows.map((r) => `| ${r.map(md).join(' | ')} |`)].join('\n');

const gen = {};
// palette: every colour primitive, the roles that take it
{
  const colourRoles = ROLES.filter((r) => /^var\(--p-color-/.test(decl.get(r).base) || Object.values(decl.get(r)).some((v) => /--p-color-/.test(v)));
  const rows = PRIMS.filter((p) => p.startsWith('--p-color-')).map((p) => {
    const name = p.slice('--p-color-'.length);
    const roles = colourRoles.filter((r) => Object.values(decl.get(r)).some((v) => v.includes(`var(${p})`)));
    return [`\`${name}\``, decl.get(p).base, name in catAdded ? 'добавлен базой' : 'каталог 12-12', roles.length ? roles.map((r) => `\`${r.slice(2)}\``).join(', ') : 'роли нет (остаётся в палитре, Камила 21-12)'];
  });
  gen.palette = table(['цвет', 'значение', 'откуда', 'роли, которые его берут'], rows);
  gen.colourRoles = table(['роль', 'цвет', 'значение', 'где используется'], colourRoles.map((r) => [`\`${r.slice(2)}\``, `\`${primOf(r).replace(/^color-/, '')}\``, valueAt(r, 'base'), where(r)]));
}
// type roles
{
  const roles = Object.keys(tokensJson.role.type);
  const sizeCell = (r, s) => valueAt(`--type-${r}-size`, s);
  const rows = roles.map((r) => {
    const p = (k) => (decl.has(`--type-${r}-${k}`) ? valueAt(`--type-${r}-${k}`, 'base') : '');
    const sizes = ['base', 'w630', 'w1080', 'touch'].map((s) => sizeCell(r, s));
    const lead = steps(`--type-${r}-leading`).map((s) => s.v).join(' / ');
    const fam = /Figtree/.test(p('family')) ? 'Figtree' : /Inter/.test(p('family')) ? 'Inter' : 'monospace';
    const own = new Set(['family', 'size', 'leading', 'weight', 'style', 'tracking', 'case'].map((k) => `--type-${r}-${k}`));
    const extra = [...decl.keys()].filter((n) => n.startsWith(`--type-${r}-`) && !own.has(n) && !roles.some((o) => o !== r && o.startsWith(r + '-') && (n === `--type-${o}` || n.startsWith(`--type-${o}-`)))).map((n) => `${n.slice(`--type-${r}-`.length)} ${valueAt(n, 'base')}`);
    return [`\`${r}\``, fam, ...sizes, lead, p('weight'), p('style'), p('tracking'), p('case'), extra.join('; ') || '—'];
  });
  gen.type = table(['роль', 'шрифт', '<630', '630–1079', '≥1080, мышь', '1080–1366, касание', 'высота строки', 'вес', 'начертание', 'трекинг', 'регистр', 'ещё'], rows);
}
// scale of spaces (primitives) and every role in px
{
  const sp = PRIMS.filter((p) => p.startsWith('--p-space-'));
  const pxRoles = ROLES.filter((r) => !r.startsWith('--type-'));
  gen.scale = table(['шаг', 'значение', 'роли, которые его берут'], sp.map((p) => [`\`space.${p.slice('--p-space-'.length)}\``, decl.get(p).base, pxRoles.filter((r) => Object.values(decl.get(r)).some((v) => v.includes(`var(${p})`))).map((r) => `\`${r.slice(2)}\``).join(', ') || '—']));
  const group = (prefixes) => ROLES.filter((r) => prefixes.some((x) => r.startsWith(x)));
  const rowsOf = (list) => list.map((r) => [`\`${r.slice(2)}\``, stepText(r), where(r)]);
  gen.space = table(['роль', 'значение (от узкого экрана к широкому)', 'где используется'], rowsOf(group(['--gap-', '--inset-', '--nav-space', '--nav-top'])));
  gen.grid = table(['роль', 'значение', 'где используется'], rowsOf(group(['--grid-'])));
  gen.media = table(['роль', 'значение', 'где используется'], rowsOf(group(['--media-'])));
  gen.lines = table(['роль', 'значение', 'где используется'], rowsOf(group(['--line-width', '--line-indicator-width', '--radius-', '--focus-width', '--focus-offset'])));
  gen.motion = table(['роль', 'значение', 'где используется'], rowsOf(group(['--motion-'])));
}
// breakpoints
{
  const b = tokensJson.breakpoints;
  gen.breakpoints = table(['имя', 'где', 'что меняется (из usage в tokens.json)'], Object.entries(b).filter(([k]) => k !== 'note').map(([k, v]) => [`\`${k}\``, v.value ? `${v.axis === 'height' ? 'высота окна ≤ ' : 'ширина ≥ '}${v.value}` : `ширина ${b[v.from].value}–${v.to}, касание (pointer: ${v.pointer})`, v.usage.split('. ')[0].replace(/\.$/, '')]));
}
// counts
{
  const n = (pre) => ROLES.filter((r) => r.startsWith(pre)).length;
  const np = (pre) => PRIMS.filter((r) => r.startsWith(pre)).length;
  gen.counts = `Таблицы ниже собирает скрипт \`node next/tools/docs-check.mjs --write\` из \`next/base/tokens.css\`; руками их не править. Сейчас ${PRIMS.length} примитивов (${np('--p-color-')} цветов, ${np('--p-space-')} шагов шкалы отступов, ${np('--p-motion-')} движения) и ${ROLES.length} переменных ролей (${Object.keys(tokensJson.role.type).length} ролей текста со своими подсвойствами, ${n('--gap-') + n('--inset-') + 4} расстояний и полей, вместе с гаттером и полем сетки, ${n('--grid-')} сетки, ${n('--media-')} медиа и размеров, ${n('--motion-')} движения).`;
}
// front matter: the roles as the design tools read them (DESIGN.md format), from tokens.css
{
  const y = ['---', 'name: Kamila Comme — case pages, new base', 'description: A neutral frame with one soft pink action; the work on the page carries the colour. Generated from next/base/tokens.css (node next/tools/docs-check.mjs --write).', 'colors:'];
  for (const r of ROLES.filter((r) => /^var\(--p-color-/.test(decl.get(r).base))) y.push(`  ${r.slice(2)}: "${valueAt(r, 'base')}"`);
  y.push('typography:');
  for (const r of Object.keys(tokensJson.role.type)) {
    y.push(`  ${r}:`);
    y.push(`    fontFamily: "${valueAt(`--type-${r}-family`, 'base').replace(/"/g, '')}"`);
    y.push(`    fontSize: "${valueAt(`--type-${r}-size`, 'w1080')}"`);
    y.push(`    fontWeight: ${valueAt(`--type-${r}-weight`, 'base')}`);
    y.push(`    lineHeight: ${/px$/.test(valueAt(`--type-${r}-leading`, 'w1080')) ? `"${valueAt(`--type-${r}-leading`, 'w1080')}"` : valueAt(`--type-${r}-leading`, 'w1080')}`);
    y.push(`    letterSpacing: "${valueAt(`--type-${r}-tracking`, 'base')}"`);
  }
  y.push('rounded:', `  case: "${valueAt('--radius-case', 'base')}"`, `  round: "${valueAt('--radius-round', 'base')}"`, 'spacing:');
  for (const p of PRIMS.filter((p) => p.startsWith('--p-space-'))) y.push(`  space-${p.slice('--p-space-'.length)}: "${decl.get(p).base}"`);
  y.push('---');
  gen.frontmatter = y.join('\n');
}

const designPath = path.join(REPO, 'DESIGN.md');
let design = fs.readFileSync(designPath, 'utf8');
const fmRe = /^---\n(?:[\s\S]*?\n)?---(?=\n)/;
const replaced = design.replace(fmRe, gen.frontmatter).replace(/<!-- gen:([a-zA-Z]+) -->[\s\S]*?<!-- \/gen -->/g, (all, k) => {
  if (!(k in gen)) { err('DESIGN.md', `unknown generated part «${k}»`); return all; }
  return `<!-- gen:${k} -->\n${gen[k]}\n<!-- /gen -->`;
});
for (const k of Object.keys(gen)) if (k !== 'frontmatter' && !design.includes(`<!-- gen:${k} -->`)) err('DESIGN.md', `generated part «${k}» missing`);
if (WRITE) { fs.writeFileSync(designPath, replaced); design = replaced; console.log('DESIGN.md: generated parts rewritten'); }
else if (replaced !== design) err('DESIGN.md', 'generated parts differ from tokens.css (run with --write)');
log.tokens.push(`generated parts: ${Object.keys(gen).length}, ${replaced === design ? 'equal to tokens.css' : 'DIFFERENT'}`);

// ---------- 2–4. names, numbers and paths in the written parts ----------
const written = (t) => t.replace(fmRe, '').replace(/<!-- gen:[a-zA-Z]+ -->[\s\S]*?<!-- \/gen -->/g, '');
const tjPath = (s) => { const [g, k] = s.split('.'); return tokensJson.primitive[g]?.[k] ? `--p-${g}-${k}` : null; };
const TOKEN_PREFIX = /^(gap|inset|nav|grid|media|motion|line|radius|focus|type|surface|text|bar|plate|backdrop|action)-[\w-]+$/;
const BLOCKS = new Set(fs.readdirSync(path.join(NEXT, 'base', 'blocks')));
const allowedWords = new Set(['line-subtle', 'line-active', 'line-callout', 'line-progress']); // roles named in prose as colours (they exist)
const removed = new Set(Object.keys(JSON.parse(rd('next/tools/catalog-deviations.json')).removed || {}));
// names of the checks (next/tools/<name>.mjs) and old block names (OLD_NAMES of case-json-check.mjs) are not tokens
const TOOLS = new Set(fs.readdirSync(path.join(NEXT, 'tools')).map((f) => f.replace(/\.(mjs|py|json)$/, '')));
const OLD = new Set(JSON.parse(/const OLD_NAMES = (\[[^\]]*\])/.exec(rd('next/tools/case-json-check.mjs'))[1].replace(/'/g, '"')));
function checkDoc(file) {
  const text = written(rd(file));
  let names = 0, nums = 0, paths = 0;
  for (const m of text.matchAll(/`([^`\n]+)`([^`\n]{0,60})/g)) {
    const code = m[1].trim();
    const after = m[2];
    let v = null;   // css variable the name stands for
    if (/^--[\w-]+$/.test(code)) v = code;
    else if (/^[a-z]+\.[a-z0-9-]+$/.test(code) && code.split('.')[0] in tokensJson.primitive) { v = tjPath(code); if (!v) { err(file, `\`${code}\`: no such primitive in tokens.json`); continue; } }
    else if (decl.has('--' + code) && !BLOCKS.has(code)) v = '--' + code;
    else if (TOKEN_PREFIX.test(code) && !BLOCKS.has(code) && !allowedWords.has(code) && !TOOLS.has(code) && !OLD.has(code)) {
      // a word that looks like a token but is not one: an error unless the sentence says it was removed or replaced
      const ctx = text.slice(Math.max(0, m.index - 80), m.index + m[0].length);
      if (removed.has(code) || /removed|merged|was |replaced|deleted|no longer|удал/.test(ctx)) { log.tokens.push(`${file}: \`${code}\` named as removed`); continue; }
      err(file, `\`${code}\`: looks like a token, not in tokens.css`); continue;
    }
    if (v) {
      if (!decl.has(v)) { err(file, `\`${code}\`: not in tokens.css`); continue; }
      names++;
      // numbers written right after the name: «`gap-block` 48 / 64», «`media-cursor` = `space.10`», «(16 below 500, 24 from 500)»
      const seg = /^\s*(?:=\s*)?\(?\s*(-?\d+(?:[.,]\d+)?\s*(?:px|ms|%|s\b)?(?:\s*(?:below|from|on|at|under|above)\s*[≤≥]?\d+(?:–\d+)?)?(?:\s*(?:\/|,|·|→)\s*-?\d+(?:[.,]\d+)?\s*(?:px|ms|%|s\b)?(?:\s*(?:below|from|on|at|under|above)\s*[≤≥]?\d+(?:–\d+)?)?)*)/.exec(after);
      if (seg) {
        const vals = steps(v).map((s) => s.v);
        const got = seg[1].replace(/(?:below|from|on|at|under|above)\s*[≤≥]?\d+(?:–\d+)?/g, '').match(/-?\d+(?:[.,]\d+)?/g) || [];
        const have = new Set(vals.flatMap((x) => numbersOf(x.replace(/ms$/, ''))).concat(vals.flatMap((x) => (/^(\d+)ms$/.test(x) ? [Number(x.slice(0, -2))] : []))));
        for (const g of got) {
          const n = Number(g.replace(',', '.'));
          nums++;
          const ok = have.has(n) || (/%$/.test(vals[0]) && have.has(n)) || (vals.some((x) => /turn$/.test(x)));
          log.numbers.push(`${file}: \`${code}\` ${n} → ${ok ? 'ok' : 'NOT a value'} (${vals.join(' · ')})`);
          if (!ok) err(file, `\`${code}\` ${n}: not a value of ${v} (${vals.join(' · ')})`);
        }
      }
      continue;
    }
    // files and folders of the repository named in the document (next/…, docs/…, tests/…)
    if (/^(next|docs|tests|scripts)\/[\w./<>*-]*$/.test(code) && !/[<>*]/.test(code)) {
      paths++;
      const p = code.replace(/\/$/, '');
      if (!fs.existsSync(path.join(REPO, p))) err(file, `\`${code}\`: no such file or folder`);
      log.paths.push(`${file}: ${code}`);
    }
  }
  log.tokens.push(`${file}: ${names} token names, ${nums} numbers after a name, ${paths} paths checked`);
}
checkDoc('DESIGN.md');
checkDoc('next/base/catalog.md');

// ---------- 5. blocks of catalog.md against the validator and the accents ----------
{
  const cj = rd('next/tools/case-json-check.mjs');
  const TYPES = Function(`return (${/const TYPES = (\{[\s\S]*?\n\});/.exec(cj)[1]})`)();
  const { ACCENTS } = await import(pathToFileURL(path.join(NEXT, 'base', 'motion', 'accent.mjs')).href);
  const cat = rd('next/base/catalog.md');
  const sec = /## Blocks\n([\s\S]*?)\n\n/.exec(cat)[1];
  const rows = sec.split('\n').filter((l) => /^\| `/.test(l)).map((l) => l.split('|').map((c) => c.trim()));
  const inCat = new Map(rows.map((c) => [c[1].replace(/`/g, ''), [...c[3].matchAll(/`([a-z-]+)`/g)].map((m) => m[1]).filter((x) => !/^(variant)$/.test(x))]));
  for (const t of Object.keys(TYPES)) if (!inCat.has(t)) err('next/base/catalog.md', `block type ${t} of case-json-check.mjs missing in the table of blocks`);
  for (const [t, vars] of inCat) {
    if (!(t in TYPES)) { err('next/base/catalog.md', `block type ${t} not known to case-json-check.mjs`); continue; }
    const want = TYPES[t].slice().sort().join(',');
    const got = [...new Set(vars.filter((v) => TYPES[t].includes(v) || /^[a-z]+$/.test(v)))].filter((v) => TYPES[t].includes(v)).sort().join(',');
    log.blocks.push(`${t}: variants catalogue [${got}] / validator [${want}]`);
    if (want !== got) err('next/base/catalog.md', `${t}: variants [${got}], validator [${want}]`);
  }
  // accents table
  const acc = /## Accents[^\n]*\n([\s\S]*?)\n\n/.exec(cat);
  if (!acc) err('next/base/catalog.md', 'section «Accents» missing');
  else {
    const arow = new Map(acc[1].split('\n').filter((l) => /^\| `/.test(l)).map((l) => { const c = l.split('|').map((x) => x.trim()); return [c[1].replace(/`/g, ''), [...c[2].matchAll(/`([a-z]+)`/g)].map((m) => m[1]).sort().join(',')]; }));
    for (const [t, words] of Object.entries(ACCENTS)) {
      log.blocks.push(`accent ${t}: catalogue [${arow.get(t) || ''}] / accent.mjs [${words.slice().sort().join(',')}]`);
      if (arow.get(t) !== words.slice().sort().join(',')) err('next/base/catalog.md', `accents of ${t}: [${arow.get(t) || ''}], accent.mjs [${words.join(',')}]`);
    }
    for (const t of arow.keys()) if (!(t in ACCENTS)) err('next/base/catalog.md', `accents: ${t} has none in accent.mjs`);
  }
  // types used in the data
  for (const id of ['jane', 'greenly', 'motion']) {
    const c = JSON.parse(rd(`next/content/cases/${id}.json`));
    const used = new Set(); JSON.stringify(c, (k, v) => { if (k === 'type' && typeof v === 'string') used.add(v); return v; });
    for (const t of used) if (!inCat.has(t)) err('next/base/catalog.md', `${id} uses ${t}, not in the table of blocks`);
    log.blocks.push(`${id}: ${used.size} types used, all in the table: ${[...used].every((t) => inCat.has(t))}`);
  }
  // a type of the table without a folder of the base must say so in the table
  for (const t of inCat.keys()) if (!BLOCKS.has(t)) {
    const row = rows.find((c) => c[1] === '`' + t + '`').join('|');
    if (!/not drawn|no folder/.test(row)) err('next/base/catalog.md', `${t}: no folder in next/base/blocks and the table does not say why`);
    log.blocks.push(`${t}: no folder in next/base/blocks (${/not drawn|no folder/.test(row) ? 'said in the table' : 'NOT said'})`);
  }
}

// ---------- 6. docs/catalog-vs-lab.md ----------
{
  const L = rd('docs/catalog-vs-lab.md').split('\n');
  const seen = new Map();
  L.forEach((l, i) => { const m = /^\|\s*(\d+)\s*\|/.exec(l); if (m) { const n = Number(m[1]); if (!seen.has(n)) seen.set(n, []); seen.get(n).push({ line: i + 1, text: l }); } });
  const max = Math.max(...seen.keys());
  const holes = []; for (let n = 1; n <= max; n++) if (!seen.has(n)) holes.push(n);
  if (holes.length) err('docs/catalog-vs-lab.md', `numbers missing: ${holes.join(', ')}`);
  for (const [n, rows] of seen) if (rows.length > 1) {
    const cont = rows.slice(1).every((r) => /продолжение|как обещано выше|continuation/.test(r.text));
    log.vsLab.push(`№ ${n} on lines ${rows.map((r) => r.line).join(', ')}: ${cont ? 'continuation' : 'NOT marked as continuation'}`);
    if (!cont) err('docs/catalog-vs-lab.md', `№ ${n} used ${rows.length} times, not marked as a continuation (lines ${rows.map((r) => r.line).join(', ')})`);
  }
  const all = L.join('\n');
  for (const m of all.matchAll(/№\s?(\d+)(?:\s?[–-]\s?(\d+))?/g)) {
    const a = Number(m[1]), b = Number(m[2] || m[1]);
    for (let n = a; n <= b; n++) if (!seen.has(n)) err('docs/catalog-vs-lab.md', `refers to № ${n}, which does not exist`);
  }
  // every table has a head and a separator (otherwise it is not drawn as a table), and no row has more cells than its head
  // (the extra cells are not shown); a row with fewer cells is drawn with empty cells at the end: listed, not an error
  let head = null, first = 0;
  L.forEach((l, i) => {
    if (!l.startsWith('|')) { head = null; return; }
    const cols = l.replace(/\\\|/g, '').split('|').length - 2;
    if (head === null) {
      head = cols; first = i + 1;
      if (!/^\|[\s|:-]+\|$/.test(L[i + 1] || '')) err('docs/catalog-vs-lab.md', `line ${i + 1}: a table without a head (no separator line under its first row), not drawn as a table`);
    } else if (cols > head) err('docs/catalog-vs-lab.md', `line ${i + 1}: ${cols} cells, the head of the table (line ${first}) has ${head}: the extra cells are not shown`);
    else if (cols < head) log.vsLab.push(`line ${i + 1}: ${cols} of ${head} cells (the last cells are empty)`);
  });
  log.vsLab.push(`numbers 1…${max}: ${seen.size} distinct, holes ${holes.length}`);
}

// ---------- 7. docs/rebuild-plan.md: hashes of the table of statuses ----------
{
  const plan = rd('docs/rebuild-plan.md');
  const sec = /## 5\.2[^\n]*\n([\s\S]*?)\n## /.exec(plan);
  if (!sec) err('docs/rebuild-plan.md', 'section 5.2 (statuses) missing');
  else {
    const hashes = [...new Set([...sec[1].matchAll(/\b([0-9a-f]{7})\b/g)].map((m) => m[1]))];
    for (const h of hashes) {
      let ok = true; try { execFileSync('git', ['cat-file', '-e', h + '^{commit}'], { cwd: REPO, stdio: 'ignore' }); } catch { ok = false; }
      log.plan.push(`${h}: ${ok ? 'commit exists' : 'NO SUCH COMMIT'}`);
      if (!ok) err('docs/rebuild-plan.md', `section 5.2: ${h} is not a commit`);
    }
    log.plan.push(`section 5.2: ${hashes.length} hashes checked`);
  }
}

for (const k of Object.keys(log)) for (const l of log[k].filter((x) => !/→ ok/.test(x)).slice(0, 400)) if (k !== 'numbers' && k !== 'paths') console.log(`  ${k}: ${l}`);
const okNums = log.numbers.filter((x) => /→ ok/.test(x)).length;
console.log(`  numbers after a token name: ${log.numbers.length} checked, ${okNums} equal to tokens.css`);
console.log(`  paths named: ${log.paths.length} checked`);
if (JSON_OUT) fs.writeFileSync(JSON_OUT, JSON.stringify({ errors, ...log }, null, 1));
errors.forEach((e) => console.log('  ✗ ' + e));
console.log(`docs-check: ${errors.length} differences between documents and code`);
process.exit(errors.length ? 1 : 0);
