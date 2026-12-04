// Imports English texts from a markdown table file (id | fr | en | ...) into a case JSON as `en`.
// Usage: node scripts/content/import-case-en.mjs <case.json> <table.md> [--write]
// Fails if a field is not found, found twice, fr in the table differs from the json, or `\n` count differs.
import { readFileSync, writeFileSync } from 'node:fs';
const [file, table, flag] = process.argv.slice(2);
const data = JSON.parse(readFileSync(file, 'utf8'));
const cell = s => s.trim().replaceAll('\\|', '|').replaceAll('↵', '\n');
const rows = readFileSync(table, 'utf8').split('\n').filter(l => /^\| `/.test(l)).map(l => {
  const c = l.replace(/^\|\s*/, '').replace(/\s*\|\s*$/, '').split(/(?<!\\)\|/);
  return { id: c[0].trim().replace(/^`|`$/g, ''), fr: cell(c[1]), en: cell(c[2]) };
});
const errors = [], seen = new Map(); let n = 0, next = 0;
for (const r of rows) {
  if (r.id.startsWith('next.')) { next++; continue; }
  if (seen.has(r.id)) { errors.push(`duplicate id in table: ${r.id}`); continue; }
  seen.set(r.id, 1);
  let obj;
  if (r.id.startsWith('meta.meta.')) obj = data.meta?.[r.id.slice(10)];
  else {
    const m = r.id.match(/^([\w-]+)\.(title|b(\d+)\.([\w-]+)\.?(.*))$/);
    const ch = m && data.chapters.filter(c => c.id === m[1]);
    if (!m || ch.length !== 1) { errors.push(`chapter not found/unique: ${r.id}`); continue; }
    if (m[2] === 'title') obj = ch[0].title;
    else {
      const b = ch[0].blocks[+m[3]];
      if (!b || b.type !== m[4]) { errors.push(`block mismatch: ${r.id}`); continue; }
      obj = b;
      for (const seg of m[5].match(/[^.[\]]+|\[\d+\]/g) || []) obj = obj?.[seg.startsWith('[') ? +seg.slice(1, -1) : seg];
    }
  }
  if (!obj || typeof obj.fr !== 'string') { errors.push(`field not found: ${r.id}`); continue; }
  const norm = s => s.replaceAll(' ', ' ').replaceAll(' ', ' ');
  if (norm(obj.fr) !== norm(r.fr)) errors.push(`fr differs from json: ${r.id}\n   json:  ${obj.fr}\n   table: ${r.fr}`);
  if ((obj.fr.match(/\n/g) || []).length !== (r.en.match(/\n/g) || []).length) errors.push(`newline count differs: ${r.id}`);
  obj.en = r.en; n++;
}
console.log(`rows ${rows.length}: chapter/meta fields set ${n}, next-card rows skipped ${next}`);
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
if (flag === '--write') { writeFileSync(file, JSON.stringify(data, null, 2) + '\n'); console.log('written'); }
