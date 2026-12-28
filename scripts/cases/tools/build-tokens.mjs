#!/usr/bin/env node
// Builds base/tokens.css from base/tokens.json. tokens.css is never edited by hand.
//   node scripts/cases/tools/build-tokens.mjs          write tokens.css
//   node scripts/cases/tools/build-tokens.mjs --check  exit 1 if tokens.css differs from a fresh build
// Names: primitives are --p-<group>-<key> (only tokens.css and the tokens page may use them);
// roles are what blocks and layout use: --<colour role>, --line-width, --motion-<role>, --radius-<role>, --media-<role>,
// --type-<role>-<property> and --type-<role> (font shorthand), --<space role>, --grid-<role>.
// The roles of the home page only («home» of tokens.json; 28-12, No 148) go to their own file, base/home/tokens.css, on the same
// primitives: the cases do not read it and stay byte for byte the same.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const base = path.resolve(here, '../../../base');
const jsonPath = path.join(base, 'tokens.json');
const cssPath = path.join(base, 'tokens.css');
const homePath = path.join(base, 'home', 'tokens.css');

export function loadTokens() {
  return JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
}

const fail = (msg) => { throw new Error(`tokens.json: ${msg}`); };

// "{group.key}" → var(--p-group-key), also inside a value (step 4.7в: «calc(100svh - {space.20})», so a number of a role written
// with other words still comes from one primitive); anything else stays as written.
function ref(value, tokens, where) {
  if (typeof value !== 'string') fail(`${where}: value must be a string`);
  const out = value.replace(/\{([a-z-]+)\.([a-z0-9-]+)\}/g, (all, group, key) => {
    if (!tokens.primitive[group] || !tokens.primitive[group][key]) fail(`${where}: unknown primitive ${all}`);
    return `var(--p-${group}-${key})`;
  });
  if (/[{}]/.test(out)) fail(`${where}: bad reference ${value}`);
  return out;
}

// A role value is a string, or {base, <breakpoint>: …} for a value that changes from a breakpoint up.
function steps(value, tokens, where) {
  if (typeof value === 'string') return {base: ref(value, tokens, where)};
  if (!value || typeof value !== 'object') fail(`${where}: value missing`);
  if (!('base' in value)) fail(`${where}: a responsive value needs "base"`);
  const out = {};
  for (const [bp, v] of Object.entries(value)) {
    if (bp !== 'base' && !tokens.breakpoints[bp]) fail(`${where}: unknown breakpoint ${bp}`);
    out[bp] = ref(v, tokens, `${where}.${bp}`);
  }
  return out;
}

// A breakpoint is a width from which a value applies ({value}), or a range of widths for one kind of pointer
// ({from: <breakpoint>, to, pointer}: e.g. 1080–1366 with touch). Ranges come after the widths, so they win.
export function mediaOf(tokens, bp) {
  const b = tokens.breakpoints[bp];
  if (b.value) return `(min-width: ${b.value})`;
  if (!b.from || !b.to || !b.pointer || !tokens.breakpoints[b.from] || !tokens.breakpoints[b.from].value) fail(`breakpoints.${bp}: needs value, or from (a breakpoint), to and pointer`);
  return `(min-width: ${tokens.breakpoints[b.from].value}) and (max-width: ${b.to}) and (pointer: ${b.pointer})`;
}

// «reduce» in a value: with «reduce motion» of the device
const withReduce = (tokens) => ({...tokens, breakpoints: {...tokens.breakpoints, reduce: {usage: 'reduce motion'}}});
const queryOf = (tokens, bp) => (bp === 'reduce' ? '(prefers-reduced-motion: reduce)' : mediaOf(tokens, bp));

export function buildCss(source) {
  const tokens = withReduce(source);
  const bpNames = Object.keys(tokens.breakpoints).filter((k) => k !== 'note');
  const root = [];           // declarations of :root
  const media = Object.fromEntries(bpNames.map((b) => [b, []]));
  const put = (name, value, where) => {
    const s = steps(value, tokens, where);
    root.push(`  --${name}: ${s.base};`);
    for (const bp of bpNames) if (s[bp] !== undefined) media[bp].push(`    --${name}: ${s[bp]};`);
  };

  root.push('  /* Primitives: only this file and the tokens page use them. */');
  for (const [group, items] of Object.entries(tokens.primitive)) {
    for (const [key, item] of Object.entries(items)) {
      if (typeof item.value !== 'string') fail(`primitive.${group}.${key}: value must be a string`);
      if (item.value.includes('{')) fail(`primitive.${group}.${key}: a primitive cannot reference`);
      if (item.pair && !items[item.pair]) fail(`primitive.${group}.${key}: its pair ${item.pair} is not in the palette`);   // the colour of the text on this background
      root.push(`  --p-${group}-${key}: ${item.value};`);
    }
  }

  const r = tokens.role;
  root.push('  /* Roles: what the blocks and the layout use. */');
  for (const [k, t] of Object.entries(r.color)) put(k, t.value, `role.color.${k}`);
  for (const [k, t] of Object.entries(r.line)) put(k === 'width' ? 'line-width' : `line-${k}-width`, t.value, `role.line.${k}`);   // one role since 14-12: --line-width
  for (const [k, t] of Object.entries(r.radius)) put(`radius-${k}`, t.value, `role.radius.${k}`);
  for (const [k, t] of Object.entries(r.space)) put(k, t.value, `role.space.${k}`);
  for (const [k, t] of Object.entries(r.grid)) put(`grid-${k}`, t.value, `role.grid.${k}`);
  for (const [k, t] of Object.entries(r.media || {})) put(`media-${k}`, t.value, `role.media.${k}`);
  for (const [k, t] of Object.entries(r.motion || {})) put(`motion-${k}`, t.value, `role.motion.${k}`);   // step 4.3д
  for (const [k, t] of Object.entries(r.focus || {})) put(`focus-${k}`, t.value, `role.focus.${k}`);     // step 4.3е: the focus ring

  const typeProps = ['family', 'size', 'leading', 'weight', 'style', 'tracking'];
  for (const [k, t] of Object.entries(r.type)) {
    for (const p of typeProps) {
      if (t[p] === undefined) fail(`role.type.${k}: "${p}" missing`);
      put(`type-${k}-${p}`, t[p], `role.type.${k}.${p}`);
    }
    for (const [p, v] of Object.entries(t)) {
      if (typeProps.includes(p) || p === 'usage' || p === 'sample') continue;
      put(`type-${k}-${p}`, v, `role.type.${k}.${p}`);
    }
    root.push(`  --type-${k}: var(--type-${k}-style) var(--type-${k}-weight) var(--type-${k}-size)/var(--type-${k}-leading) var(--type-${k}-family);`);
  }

  // Own fonts: one @font-face per file, paths relative to tokens.css.
  const faces = [];
  for (const f of tokens.fontFiles.faces) {
    if (!/^fonts\/[\w-]+\.woff2$/.test(f.file)) fail(`fontFiles: bad file ${f.file}`);
    if (f.sizeAdjust && !/^\d+(\.\d+)?%$/.test(f.sizeAdjust)) fail(`fontFiles: ${f.family} bad sizeAdjust ${f.sizeAdjust}`);
    faces.push('@font-face {', `  font-family: "${f.family}";`, `  font-style: ${f.style};`, `  font-weight: ${f.weight};`, '  font-display: swap;', `  src: url("${f.file}") format("woff2");`, ...(f.sizeAdjust ? [`  size-adjust: ${f.sizeAdjust};`] : []), ...(f.unicodeRange ? [`  unicode-range: ${f.unicodeRange};`] : []), '}');
  }
  // Fallback of the same width while the own font loads (step 4.8, No 120): a font of the device only, nothing is downloaded.
  for (const f of tokens.fontFallbacks?.faces || []) {
    if (!tokens.fontFiles.faces.some((o) => o.family === f.of)) fail(`fontFallbacks: ${f.family} is for "${f.of}", not an own font`);
    if (!/^\d+(\.\d+)?%$/.test(f.sizeAdjust)) fail(`fontFallbacks: ${f.family} bad sizeAdjust ${f.sizeAdjust}`);
    for (const k of ['ascent', 'descent']) if (!/^\d+(\.\d+)?%$/.test(f[k])) fail(`fontFallbacks: ${f.family} bad ${k} ${f[k]}`);
    if (!/^(normal|italic)$/.test(f.style) || !/^\d{3} \d{3}$/.test(f.weight)) fail(`fontFallbacks: ${f.family} bad style or weight`);
    if (!f.local.length || f.local.some((n) => !/^[\w -]+$/.test(n))) fail(`fontFallbacks: ${f.family} bad local names`);
    faces.push('@font-face {', `  font-family: "${f.family}";`, `  font-style: ${f.style};`, `  font-weight: ${f.weight};`, `  src: ${f.local.map((n) => `local("${n}")`).join(', ')};`, `  size-adjust: ${f.sizeAdjust};`, `  ascent-override: ${f.ascent};`, `  descent-override: ${f.descent};`, '  line-gap-override: 0%;', '}');
  }

  const lines = [
    '/* GENERATED from base/tokens.json by scripts/cases/tools/build-tokens.mjs. Do not edit by hand. */',
    ...faces,
    ':root {',
    ...root,
    '}',
  ];
  for (const bp of bpNames) {
    if (!media[bp].length) continue;
    lines.push(`/* ${bp}: ${tokens.breakpoints[bp].usage} */`);
    lines.push(`@media ${queryOf(tokens, bp)} {`, '  :root {', ...media[bp], '  }', '}');
  }
  return lines.join('\n') + '\n';
}

// The home page: the breakpoints are those of the cases. The names of «home» are the names of the variables.
export function buildHomeCss(tokens) {
  const all = withReduce(tokens);
  const by = {base: []};
  for (const [name, t] of Object.entries(tokens.home.role)) {
    if (!/^(home|motion-home)-[a-z0-9-]+$/.test(name)) fail(`home.role: bad name ${name}`);
    if (!t.usage) fail(`home.role.${name}: no usage`);
    for (const [bp, v] of Object.entries(steps(t.value, all, `home.role.${name}`))) (by[bp] ||= []).push(`--${name}: ${v};`);
  }
  const lines = ['/* GENERATED from «home» of base/tokens.json by scripts/cases/tools/build-tokens.mjs. Do not edit by hand. */', ':root {', ...by.base.map((d) => '  ' + d), '}'];
  for (const bp of Object.keys(all.breakpoints)) if (by[bp]) lines.push(`@media ${queryOf(all, bp)} {`, '  :root {', ...by[bp].map((d) => '    ' + d), '  }', '}');
  return lines.join('\n') + '\n';
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  for (const [file, css] of [[cssPath, buildCss(loadTokens())], [homePath, buildHomeCss(loadTokens())]]) {
    const name = path.relative(base, file);
    if (process.argv.includes('--check')) {
      const current = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
      if (current !== css) { console.error(`${name} differs from a fresh build of tokens.json: run node scripts/cases/tools/build-tokens.mjs`); process.exit(1); }
      console.log(`${name} matches tokens.json`);
    } else {
      fs.mkdirSync(path.dirname(file), {recursive: true});
      fs.writeFileSync(file, css);
      console.log(`wrote ${path.relative(process.cwd(), file)} (${css.length} bytes)`);
    }
  }
}
