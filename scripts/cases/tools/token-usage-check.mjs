#!/usr/bin/env node
// Every token is used somewhere in the base (Kamila, 13-12, answers to step 4.2). A red run names the dead token.
//   1. every role is taken by a CSS file of the base (base/layout, base/blocks), directly or through a role
//      that is (e.g. --type-body-size through --type-body);
//   2. every primitive (--p-…) is taken by a role in use or by a CSS file of the base;
//   The blocks come in step 4.3. Until base/blocks/ holds a CSS file, tokens not taken yet are listed as
//   "waiting for a block" (Kamila, 13-12: the same for roles and for the primitives 96 and 4 that the lab uses);
//   from the first block on, every token not taken is an error;
//   3. always binding: no CSS of the base, the tokens page or the built pages refers to a token that tokens.css does not define (a removed token left behind).
//   Exception (Kamila 21-12, step 4.7в; the palette since 30-12: No 178, DESIGN.md): a colour of the palette (primitive --p-color-*)
//   may stay without a role: this is normal, it is not deleted with a block. It is listed, not an error. Roles and every other primitive: as above.
// The tokens page (docs/showcase) does not count as a use: it shows every token by construction.
// Exit code 0 when clean, 1 with the names.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {ROOT, PAGE_DIRS, HOME_FILES} from '../paths.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = ROOT;
const tokensCssPath = path.join(repo, 'base', 'tokens.css');
const walk = (dir) => fs.existsSync(dir) ? fs.readdirSync(dir, {withFileTypes: true}).flatMap((e) => e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith('.css') ? [path.join(dir, e.name)] : []) : [];
const strip = (t) => t.replace(/\/\*[\s\S]*?\*\//g, '');
const refs = (t) => new Set([...t.matchAll(/var\(\s*(--[\w-]+)/g)].map((m) => m[1]));

const homeCssPath = path.join(repo, 'base', 'home', 'tokens.css');   // the roles of the home page only (No 148): the same rule, every one is taken
const tokensCss = strip(fs.readFileSync(tokensCssPath, 'utf8')) + strip(fs.readFileSync(homeCssPath, 'utf8'));
const defs = new Map();           // name → set of variables its definitions refer to
for (const m of tokensCss.matchAll(/(--[\w-]+)\s*:([^;]*);/g)) {
  if (!defs.has(m[1])) defs.set(m[1], new Set());
  for (const r of refs(m[2])) defs.get(m[1]).add(r);
}
const primitives = [...defs.keys()].filter((n) => n.startsWith('--p-'));
const roles = [...defs.keys()].filter((n) => !n.startsWith('--p-'));

const baseFiles = walk(path.join(repo, 'base')).filter((f) => f !== tokensCssPath && f !== homeCssPath);
const blockFiles = walk(path.join(repo, 'base', 'blocks'));
const baseUses = new Set();
const errors0 = [];
for (const f of baseFiles) for (const r of refs(strip(fs.readFileSync(f, 'utf8')))) baseUses.add(r);
// a script of the base may read a token by its name (getPropertyValue('--x'); step 4.4б: --media-defer-ahead of base/load/behavior.js;
// step 4.7б: the navbar reads its two durations when used, through its helper ms('--x') — missed by this check until 4.8)
const walkJs = (dir) => fs.readdirSync(dir, {withFileTypes: true}).flatMap((e) => e.isDirectory() ? walkJs(path.join(dir, e.name)) : e.name.endsWith('.js') ? [path.join(dir, e.name)] : []);
const jsFiles = walkJs(path.join(repo, 'base'));
for (const f of jsFiles) for (const m of fs.readFileSync(f, 'utf8').matchAll(/\b(?:getPropertyValue|ms|px)\(\s*'(--[\w-]+)'\s*\)/g)) { if (!defs.has(m[1])) errors0.push(`${path.relative(repo, f)}: reads ${m[1]}, which tokens.css does not define`); baseUses.add(m[1]); }

// Roles in use: taken by the base, then everything those roles refer to.
const usedRoles = new Set();
const stack = [...baseUses].filter((n) => defs.has(n) && !n.startsWith('--p-'));
while (stack.length) {
  const n = stack.pop();
  if (usedRoles.has(n)) continue;
  usedRoles.add(n);
  for (const r of defs.get(n) || []) if (!r.startsWith('--p-')) stack.push(r);
}
const takenByUsedRole = new Set([...usedRoles].flatMap((r) => [...defs.get(r)]));
const takenByAnyRole = new Set(roles.flatMap((r) => [...defs.get(r)]));

const errors = [...errors0];
const waitingRoles = roles.filter((r) => !usedRoles.has(r));
const waitingPrimitives = primitives.filter((p) => !takenByUsedRole.has(p) && !baseUses.has(p));
// Primitives that no role takes at all (only a block could take them directly).
const noRole = waitingPrimitives.filter((p) => !takenByAnyRole.has(p));
// Waiting list (step 4.3b): a token not taken yet must stand in scripts/cases/tools/token-waiting.json with its block and step.
const waitingPath = path.join(here, 'token-waiting.json');
const waiting = fs.existsSync(waitingPath) ? JSON.parse(fs.readFileSync(waitingPath, 'utf8')).tokens : {};
const blockThere = (b) => fs.existsSync(path.join(repo, 'base', 'blocks', b)) || fs.existsSync(path.join(repo, 'base', 'home', 'blocks', b)) || fs.existsSync(path.join(repo, 'base', 'layout', `${b}.css`));
const palette = waitingPrimitives.filter((p) => p.startsWith('--p-color-'));
const unused = [...waitingRoles, ...waitingPrimitives.filter((p) => !palette.includes(p))];
if (blockFiles.length) {
  for (const n of unused) {
    const w = waiting[n];
    if (!w) errors.push(`dead token ${n}: no CSS of the base takes it and scripts/cases/tools/token-waiting.json does not list it`);
    else if (blockThere(w.block)) errors.push(`${n}: its block ${w.block} is in the base (step ${w.step}) but does not take it`);
  }
  for (const n of Object.keys(waiting)) {
    if (!defs.has(n)) errors.push(`token-waiting.json lists ${n}, which tokens.css does not define (stale)`);
    else if (!unused.includes(n)) errors.push(`token-waiting.json lists ${n}, which the base already takes: remove the line`);
  }
}

for (const f of ['base', path.join('docs', 'showcase'), ...PAGE_DIRS].flatMap((d) => walk(path.join(repo, d))).concat(HOME_FILES.map((f) => path.join(repo, f)))) {
  if (f === tokensCssPath || f === homeCssPath) continue;
  for (const r of refs(strip(fs.readFileSync(f, 'utf8')))) if (!defs.has(r)) errors.push(`${path.relative(repo, f)}: refers to ${r}, which tokens.css does not define`);
}

console.log(`token-usage-check: ${primitives.length} primitives, ${roles.length} roles (CSS variables of tokens.css); base CSS files ${baseFiles.length}, block CSS files ${blockFiles.length}`);
console.log(`  roles taken by the base: ${roles.length - waitingRoles.length} of ${roles.length}`);
console.log(`  primitives taken: ${primitives.length - waitingPrimitives.length} of ${primitives.length}; taken by no role at all: ${noRole.length ? noRole.join(' ') : 'none'}`);
console.log(`  colours of the palette kept unused (Kamila 21-12): ${palette.length ? palette.join(' ') : 'none'}`);
if (blockFiles.length) {
  const by = {};
  for (const n of unused) if (waiting[n]) (by[`${waiting[n].step} ${waiting[n].block}`] ||= []).push(n);
  console.log(`  waiting for a block (token-waiting.json): ${unused.length}`);
  for (const [k, v] of Object.entries(by).sort()) console.log(`    ${k}: ${v.length}`);
}
if (!blockFiles.length) {
  console.log(`  no block yet (step 4.3): ${waitingRoles.length} roles and ${waitingPrimitives.length} primitives wait for a block (an error from the first block on):`);
  console.log(`    roles: ${waitingRoles.join(' ')}`);
  console.log(`    primitives: ${waitingPrimitives.join(' ')}`);
}
if (errors.length) {
  for (const e of errors) console.error(`  ✗ ${e}`);
  console.error(`token-usage-check: ${errors.length} error(s)`);
  process.exit(1);
}
console.log('token-usage-check: 0 errors');
