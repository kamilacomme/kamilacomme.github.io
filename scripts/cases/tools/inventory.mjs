// Lists, for every block type of a new case JSON, the keys used (to see at a glance that no view field is left). Usage: node scripts/cases/tools/inventory.mjs jane
import fs from 'node:fs';
const id = process.argv[2];
const c = JSON.parse(fs.readFileSync(new URL(`../../../content/cases/${id}.json`, import.meta.url), 'utf8'));
const inv = {};
const add = (t, k) => { (inv[t] ||= new Set()).add(k); };
(function walk(n, t, path) {
  if (Array.isArray(n)) return n.forEach((x) => walk(x, t, path));
  if (!n || typeof n !== 'object') return;
  if (Object.keys(n).every((k) => k === 'fr' || k === 'en')) return;
  const tt = n.type || t;
  for (const [k, v] of Object.entries(n)) { add(tt, (path ? path + '.' : '') + k); walk(v, tt, (path ? path + '.' : '') + k); }
})({ chapters: c.chapters }, 'root', '');
for (const [t, ks] of Object.entries(inv)) console.log(t.padEnd(18), [...ks].filter((k) => !k.startsWith('chapters.blocks.') || true).join(' '));
