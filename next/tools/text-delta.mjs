// Lists every text (FR or EN) that is in the old content/cases/<id>.json but not in the new next/content/cases/<id>.json, and the other way round.
// Typographic apostrophes are ignored. Used to prove that the only text changes are the ones of the plan appendix. Usage: node next/tools/text-delta.mjs jane [--json]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const id = process.argv[2];
const nz = (s) => s.replace(/[  ]/g, ' ').replace(/’/g, "'").replace(/\s+/g, ' ').trim();
function strings(file, lang) {
  const c = JSON.parse(fs.readFileSync(path.join(ROOT, file), 'utf8'));
  const out = [];
  const isLang = (o) => o && typeof o === 'object' && !Array.isArray(o) && Object.keys(o).length && Object.keys(o).every((k) => k === 'fr' || k === 'en');
  (function walk(n, key, bt) {
    if (typeof n === 'string') { if (['code', 'text'].includes(key) && bt === 'quote' || key === 'code') out.push(n); return; }
    if (Array.isArray(n)) return n.forEach((x) => walk(x, key, bt));
    if (!n || typeof n !== 'object') return;
    if (isLang(n)) { if (key !== 'alt' && typeof n[lang] === 'string') out.push(n[lang]); return; }
    for (const [k, v] of Object.entries(n)) { if (['src', 'file', 'approval', 'schemaVersion'].includes(k)) continue; walk(v, k, n.type || bt); }
  })(c, '', '');
  return out.map(nz);
}
const res = {};
for (const lang of ['fr', 'en']) {
  const o = strings(`content/cases/${id}.json`, lang), n = strings(`next/content/cases/${id}.json`, lang);
  const cnt = (a) => a.reduce((m, s) => m.set(s, (m.get(s) || 0) + 1), new Map());
  const co = cnt(o), cn = cnt(n);
  const onlyOld = [], onlyNew = [];
  for (const [s, k] of co) if ((cn.get(s) || 0) < k) onlyOld.push(s);
  for (const [s, k] of cn) if ((co.get(s) || 0) < k) onlyNew.push(s);
  res[lang] = { onlyOld, onlyNew };
}
if (process.argv.includes('--json')) console.log(JSON.stringify(res, null, 1));
else for (const lang of ['fr', 'en']) { console.log(`== ${id} ${lang}: only in old ${res[lang].onlyOld.length}, only in new ${res[lang].onlyNew.length}`); res[lang].onlyOld.forEach((s) => console.log('  OLD', s.slice(0, 110))); res[lang].onlyNew.forEach((s) => console.log('  NEW', s.slice(0, 110))); }
