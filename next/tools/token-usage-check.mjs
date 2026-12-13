#!/usr/bin/env node
// Every token is used somewhere in the base (Kamila, 13-12, answers to step 4.2). A red run names the dead token.
//   1. every role is taken by a CSS file of the base (next/base/layout, next/base/blocks), directly or through a role
//      that is (e.g. --type-body-size through --type-body);
//   2. every primitive (--p-…) is taken by a role in use or by a CSS file of the base;
//   The blocks come in step 4.3. Until next/base/blocks/ holds a CSS file, tokens not taken yet are listed as
//   "waiting for a block" (Kamila, 13-12: the same for roles and for the primitives 96 and 4 that the lab uses);
//   from the first block on, every token not taken is an error;
//   3. always binding: no CSS of next/ refers to a token that tokens.css does not define (a removed token left behind).
// The tokens page (next/showcase) does not count as a use: it shows every token by construction.
// Exit code 0 when clean, 1 with the names.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const next = path.resolve(here, '..');
const repo = path.resolve(next, '..');
const tokensCssPath = path.join(next, 'base', 'tokens.css');
const walk = (dir) => fs.existsSync(dir) ? fs.readdirSync(dir, {withFileTypes: true}).flatMap((e) => e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith('.css') ? [path.join(dir, e.name)] : []) : [];
const strip = (t) => t.replace(/\/\*[\s\S]*?\*\//g, '');
const refs = (t) => new Set([...t.matchAll(/var\(\s*(--[\w-]+)/g)].map((m) => m[1]));

const tokensCss = strip(fs.readFileSync(tokensCssPath, 'utf8'));
const defs = new Map();           // name → set of variables its definitions refer to
for (const m of tokensCss.matchAll(/(--[\w-]+)\s*:([^;]*);/g)) {
  if (!defs.has(m[1])) defs.set(m[1], new Set());
  for (const r of refs(m[2])) defs.get(m[1]).add(r);
}
const primitives = [...defs.keys()].filter((n) => n.startsWith('--p-'));
const roles = [...defs.keys()].filter((n) => !n.startsWith('--p-'));

const baseFiles = walk(path.join(next, 'base')).filter((f) => f !== tokensCssPath);
const blockFiles = walk(path.join(next, 'base', 'blocks'));
const baseUses = new Set();
for (const f of baseFiles) for (const r of refs(strip(fs.readFileSync(f, 'utf8')))) baseUses.add(r);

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

const errors = [];
const waitingRoles = roles.filter((r) => !usedRoles.has(r));
const waitingPrimitives = primitives.filter((p) => !takenByUsedRole.has(p) && !baseUses.has(p));
// Primitives that no role takes at all (only a block could take them directly).
const noRole = waitingPrimitives.filter((p) => !takenByAnyRole.has(p));
if (blockFiles.length) {
  for (const r of waitingRoles) errors.push(`dead role ${r}: no CSS of the base takes it`);
  for (const p of waitingPrimitives) errors.push(`dead primitive ${p}: no role in use and no CSS of the base takes it`);
}

for (const f of walk(next)) {
  if (f === tokensCssPath) continue;
  for (const r of refs(strip(fs.readFileSync(f, 'utf8')))) if (!defs.has(r)) errors.push(`${path.relative(repo, f)}: refers to ${r}, which tokens.css does not define`);
}

console.log(`token-usage-check: ${primitives.length} primitives, ${roles.length} roles (CSS variables of tokens.css); base CSS files ${baseFiles.length}, block CSS files ${blockFiles.length}`);
console.log(`  roles taken by the base: ${roles.length - waitingRoles.length} of ${roles.length}`);
console.log(`  primitives taken: ${primitives.length - waitingPrimitives.length} of ${primitives.length}; taken by no role at all: ${noRole.length ? noRole.join(' ') : 'none'}`);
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
