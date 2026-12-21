// Auto-check of step 4.1: visible text of the lab (snapshots in docs/lab-text/, taken from the lab a74be87 in a browser, FR and EN)
// against the text of content/cases/<id>.json. Both directions:
//   JSON-only: a string of the JSON that the lab does not show;
//   lab-only : a visible element of the lab that no string of the JSON explains (the interface of the page is listed in scripts/cases/tools/lab-ui.json).
// Spaces, non-breaking spaces, typographic quotes and the signs : ; ? ! « » · are ignored (the generator sets them, appendix D of the plan).
// Exit code 0 only when both lists are empty.  Usage: node scripts/cases/tools/lab-text-check.mjs [jane|greenly|motion ...]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const ids = process.argv.slice(2).length ? process.argv.slice(2) : ['jane', 'greenly', 'motion'];
const DEV = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/cases/tools/lab-deviations.json'), 'utf8'));
const UI = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/cases/tools/lab-ui.json'), 'utf8'));
const nz = (s) => s.replace(/[   \s]+/g, '').replace(/[‘’']/g, "'").replace(/[“”"]/g, '').replace(/[‑–—]/g, '-').replace(/[:;?!«»·]/g, '');

// keys that carry no visible text: files, images, hidden prompts, data numbers, structure
const SKIP = new Set(['src', 'file', 'href', 'loop', 'art', 'steps', 'prompt', 'next', 'approval', 'meta', 'id', 'numbering', 'schemaVersion', 'variant', 'type', 'shape', 'done', 'min', 'max', 'unnumbered']);

function jsonStrings(c, lang) {
  const out = [];
  const isLang = (o) => o && typeof o === 'object' && !Array.isArray(o) && ('fr' in o || 'en' in o) && Object.keys(o).every((k) => k === 'fr' || k === 'en');
  (function walk(n, key, blockType) {
    if (typeof n === 'string') { if (['code', 'hex'].includes(key) || (key === 'text' && blockType === 'quote')) out.push(n); return; }
    if (Array.isArray(n)) return n.forEach((x) => walk(x, key, blockType));
    if (!n || typeof n !== 'object') return;
    if (isLang(n)) { if (key === 'alt' || (key === 'label' && blockType === 'video') || key === 'keys') return; if (typeof n[lang] === 'string') out.push(n[lang]); return; }
    const bt = n.type || blockType;
    if (n.hex && n.name) out.push(`${n.name[lang]} · ${n.hex}`); // the lab shows a swatch as one line "name · code"
    for (const [k, v] of Object.entries(n)) {
      if (SKIP.has(k)) continue;
      walk(v, k, bt);
    }
  })(c, '', '');
  return out;
}

let bad = 0;
for (const id of ids) {
  const c = JSON.parse(fs.readFileSync(path.join(ROOT, `content/cases/${id}.json`), 'utf8'));
  for (const lang of ['fr', 'en']) {
    const lab = JSON.parse(fs.readFileSync(path.join(ROOT, `docs/lab-text/lab-${id}-${lang}.json`), 'utf8')).texts;
    const ui = new Set([...(UI.common || []), ...((UI[lang] || {}).common || []), ...((UI[lang] || {})[id] || [])].map(nz));
    const clsUi = (UI.classes || []).map((s) => new RegExp(s));
    const txUi = (UI.textPatterns || []).map((s) => new RegExp(s));
    const js = jsonStrings(c, lang);
    const labAll = lab.map((e) => nz(e.text)).join('|');
    const jsAll = js.map(nz).join('');
    const dev = (DEV[id] || {})[lang] || { jsonOnly: [], labOnly: [] };
    const okJ = new Set(dev.jsonOnly.map(nz)), okL = new Set(dev.labOnly.map(nz));
    const seenJ = new Set(), seenL = new Set();
    const jsonOnly = js.filter((s) => { const t = nz(s); if (!t || labAll.includes(t)) return false; if (okJ.has(t)) { seenJ.add(t); return false; } return true; });
    const labOnly = lab.filter((e) => { const t = nz(e.text); if (!t || ui.has(t) || clsUi.some((r) => r.test(e.cls)) || txUi.some((r) => r.test(e.text.trim())) || jsAll.includes(t)) return false; if (okL.has(t)) { seenL.add(t); return false; } return true; }).map((e) => `${e.tag}.${e.cls.trim().split(' ')[0]}: ${e.text}`);
    const stale = [...okJ].filter((t) => !seenJ.has(t) && !labAll.includes(t)).concat([...okL].filter((t) => !seenL.has(t))).map((t) => `stale approved deviation: ${t.slice(0, 60)}`);
    labOnly.push(...stale);
    const n = jsonOnly.length + labOnly.length; bad += n;
    console.log(`${id} ${lang}: ${js.length} JSON strings, ${lab.length} lab elements -> JSON-only ${jsonOnly.length}, lab-only ${labOnly.length}, approved deviations ${seenJ.size + seenL.size}`);
    jsonOnly.forEach((s) => console.log('   JSON-only:', s.slice(0, 160)));
    labOnly.forEach((s) => console.log('   lab-only :', s.slice(0, 160)));
  }
}
console.log(bad === 0 ? 'OK: 0 differences' : `DIFFERENCES: ${bad}`);
process.exit(bad === 0 ? 0 : 1);
