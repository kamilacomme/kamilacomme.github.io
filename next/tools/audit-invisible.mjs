// Audit for the answer 2 of Kamila (13-12): what is in next/content/cases/*.json and *.sources.json but is not shown on the page in the lab.
// Read-only. Media: ids found in the lab snapshot (next/lab-text, field media; the snapshot of the lab at 1440 shows one cover picture by width). Usage: node next/tools/audit-invisible.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
for (const id of ['jane', 'greenly', 'motion']) {
  const c = JSON.parse(fs.readFileSync(path.join(ROOT, `next/content/cases/${id}.json`), 'utf8'));
  const s = JSON.parse(fs.readFileSync(path.join(ROOT, `next/content/cases/${id}.sources.json`), 'utf8'));
  const media = ['fr', 'en'].flatMap((l) => JSON.parse(fs.readFileSync(path.join(ROOT, `next/lab-text/lab-${id}-${l}.json`), 'utf8')).media).map((m) => m.src + ' ' + m.alt);
  const blob = media.join('\n');
  const ids = new Map();
  (function walk(n, where) {
    if (Array.isArray(n)) return n.forEach((x) => walk(x, where));
    if (!n || typeof n !== 'object') return;
    if (typeof n.src === 'string') ids.set(n.src, where);
    if (n.art) for (const [k, v] of Object.entries(n.art)) ids.set(v, `${where} art.${k}`);
    if (n.loop) for (const [k, v] of Object.entries(n.loop)) ids.set(`loop:${v}`, `${where} loop.${k}`);
    if (typeof n.file === 'string') ids.set(`file:${n.file}`, where);
    for (const [k, v] of Object.entries(n)) walk(v, n.type ? n.type : where);
  })(c.chapters, '');
  console.log(`\n== ${id}`);
  console.log(`sources: images ${Object.keys(s.images).length}, unused ${Object.keys(s.unused || {}).length}`);
  for (const [k, v] of Object.entries(s.unused || {})) console.log(`  UNUSED in sources: ${k}  <- ${typeof v === 'string' ? v : v.file}`);
  for (const k of Object.keys(s.images)) if (!ids.has(k)) console.log(`  in sources, not in the page JSON: ${k}`);
  for (const [k, where] of ids) {
    const key = k.replace(/^(loop|file):/, '');
    if (!blob.includes(key)) console.log(`  in the JSON, not seen in the lab media list: ${k}  (${where})`);
  }
  for (const [k, v] of Object.entries(s.images)) if (typeof v === 'object') {
    const extra = Object.keys(v).filter((x) => ['note', 'size'].includes(x));
    if (extra.length) console.log(`  sources entry with an own note/size: ${k}: ${extra.join(', ')}`);
  }
}
