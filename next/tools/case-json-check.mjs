// Schema check of next/content/cases/*.json (step 4.1; plan section 6, row "JSON contains no view fields", and section 7 point 2).
// Fails (exit 1) when a case JSON has: a field of appearance, an old block name, an unknown block type or variant,
// a straight apostrophe in a text, an untranslated string, an image id missing from <id>.sources.json, or a leftover of the lab edits.
// Usage: node next/tools/case-json-check.mjs [jane greenly motion]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const ids = process.argv.slice(2).length ? process.argv.slice(2) : ['jane', 'greenly', 'motion'];

const VIEW_FIELDS = ['span', 'ratio', 'ratioMobile', 'focus', 'focusMobile', 'headTop', 'minVisible', 'scale', 'tone', 'layout', 'side', 'grid', 'mobile', 'mode', 'plates', 'slider', 'format', 'facts', 'subtitle'];
// block types of the new base (next/base/catalog.md) and the variants each may name
const TYPES = {
  'hero-reveal': [], lead: [], 'chapter-intro': [], text: [], subheading: [], callout: [], 'chapter-menu': [],
  'principles-list': ['process', 'summary'], 'numbered-rows': [], 'title-table': ['wide'], 'two-columns': ['compare'], track: ['grid'],
  'stat-bars': [], 'stat-grid': [], 'code-box': [], quote: [], 'prompt-anatomy': [], 'ai-episode': [],
  'image-full': [], 'image-pair': ['slider'], 'image-row-3': [], sequence: [], 'logo-showcase': [], 'palette-swatches': [],
  video: ['link', 'inline', 'loop']
};
const OLD_NAMES = ['text-6', 'columns-3', 'text-image', 'detail-grid', 'outcome-montage', 'carousel', 'label-columns', 'cards-photo'];
const RAW = new Set(['code', 'prompt', 'src', 'file', 'href', 'hex', 'id', 'text_raw']);

let bad = 0;
const fail = (id, msg) => { bad++; console.log(`  ${id}: ${msg}`); };
for (const id of ids) {
  const c = JSON.parse(fs.readFileSync(path.join(ROOT, `next/content/cases/${id}.json`), 'utf8'));
  const s = JSON.parse(fs.readFileSync(path.join(ROOT, `next/content/cases/${id}.sources.json`), 'utf8'));
  const before = bad;
  if (c.schemaVersion !== 2) fail(id, 'schemaVersion is not 2');
  const used = new Set();
  const isLang = (o) => o && typeof o === 'object' && !Array.isArray(o) && Object.keys(o).length && Object.keys(o).every((k) => k === 'fr' || k === 'en');
  (function walk(n, p, key, qt) {
    if (Array.isArray(n)) return n.forEach((x, i) => walk(x, `${p}[${i}]`, key, qt));
    if (!n || typeof n !== 'object') return;
    if (key === 'approval') return;
    if (isLang(n)) {
      if (!('fr' in n) || !('en' in n)) fail(id, `${p}: only one language`);
      for (const l of ['fr', 'en']) {
        const v = n[l];
        if (Array.isArray(v)) continue;
        if (typeof v !== 'string' || !v.trim()) fail(id, `${p}.${l}: empty`);
        else {
          if (/(\p{L})'(?=\p{L})/u.test(v)) fail(id, `${p}.${l}: straight apostrophe in "${v.slice(0, 50)}"`);
          if (/\n/.test(v)) fail(id, `${p}.${l}: line break inside a text`);
        }
      }
      return;
    }
    if (n.type) {
      if (OLD_NAMES.includes(n.type)) fail(id, `${p}: old block name ${n.type}`);
      else if (!(n.type in TYPES)) fail(id, `${p}: unknown block type ${n.type}`);
      else if (n.variant && !TYPES[n.type].includes(n.variant)) fail(id, `${p}: unknown variant ${n.variant} of ${n.type}`);
    }
    for (const [k, v] of Object.entries(n)) {
      if (VIEW_FIELDS.includes(k)) fail(id, `${p}.${k}: field of appearance`);
      if (k === 'src' && typeof v === 'string') used.add(v);
      if (k === 'art') Object.values(v).forEach((x) => used.add(x));
      if (RAW.has(k) && typeof v === 'string') continue;
      walk(v, `${p}.${k}`, k, n.type || qt);
    }
  })(c, id, '', '');
  for (const k of used) if (!(k in s.images) && !(k in (s.unused || {}))) fail(id, `image ${k} is not in ${id}.sources.json`);
  // lab edits that must be gone / present
  const flat = JSON.stringify(c);
  const hero = c.chapters[0].blocks.find((b) => b.type === 'hero-reveal');
  if (!hero) fail(id, 'no cover');
  else {
    if (!hero.titleLine2) fail(id, 'cover has no second title line');
    if (!hero.description) fail(id, 'cover has no description');
    if (!hero.passport || hero.passport.length === 0 || hero.passport.length > 4) fail(id, 'passport must have 1 to 4 rows');
  }
  const stray = c.chapters[0].blocks.filter((b) => b.type === 'principles-list' && b.variant !== 'process');
  if (stray.length) fail(id, 'chapter 0 still has the plain facts list (the passport replaces it)');
  if (/sous After Effects|under After Effects/.test(flat)) fail(id, '"sous After Effects" is still there');
  console.log(`${id}: ${bad === before ? 'OK' : 'FAILED'} (${used.size} images, ${c.chapters.length} chapters)`);
}
console.log(bad === 0 ? 'OK: 0 problems' : `PROBLEMS: ${bad}`);
process.exit(bad === 0 ? 0 : 1);
