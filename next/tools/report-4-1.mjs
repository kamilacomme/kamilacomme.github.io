// Builds docs/rebuild-step-4.1-report.md: the tables "was in JSON -> now (as in the lab)" for FR and EN, from next/reports/<id>-changes.json
// (written by migrate-case.mjs). The prose parts of the report are in docs/rebuild-step-4.1-intro.md and -outro.md (written by hand).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const cell = (v) => String(v ?? '—').replace(/\n/g, ' / ').replace(/\|/g, '\\|');
const NAMES = { jane: 'Jane', greenly: 'Greenly (Workflow Claude)', motion: 'Motion' };
let out = '';
for (const id of ['jane', 'greenly', 'motion']) {
  const r = JSON.parse(fs.readFileSync(path.join(ROOT, `next/reports/${id}-changes.json`), 'utf8'));
  out += `\n### ${NAMES[id]}\n\nЗамен абзацев по словарю лабы: FR ${r.replaced.fr}, EN ${r.replaced.en}. Полей вида в старом JSON: ${Object.entries(r.viewFieldsInOldJson).map(([k, v]) => `\`${k}\` ${v}`).join(', ')}; в новом JSON их 0.\n`;
  for (const lang of ['fr', 'en']) {
    out += `\n**${lang.toUpperCase()}**\n\n| № | Где | Было в JSON | Стало (как в лабе) |\n| --- | --- | --- | --- |\n`;
    let n = 0;
    for (const c of r.changes) {
      const pick = (v) => (v && typeof v === 'object' ? v[lang] : v);
      const was = pick(c.was), now = pick(c.now);
      if (was === undefined && now === undefined) continue;
      out += `| ${++n} | ${cell(c.what)} | ${cell(was)} | ${cell(now)} |\n`;
    }
  }
}
fs.writeFileSync(path.join(ROOT, 'next/reports/tables-4-1.md'), out);
console.log('tables written', out.length);
