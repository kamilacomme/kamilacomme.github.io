// Schema check of content/cases/*.json (step 4.1; plan section 6, row "JSON contains no view fields", and section 7 point 2).
// Fails (exit 1) when a case JSON has: a field of appearance, an old block name, an unknown block type or variant,
// a straight apostrophe in a text, an untranslated string, an image id missing from <id>.sources.json, a leftover of the lab edits, two key words in one sentence of a large phrase (No 146),
// or an accent (step 4.7) that is not a way of moving of its block.
// Usage: node scripts/cases/tools/case-json-check.mjs [jane greenly motion]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { slotsOf, frameOf, PHOTO_BLOCKS } from '../media.mjs';
import { ACCENTS } from '../../../base/motion/accent.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const ids = process.argv.slice(2).length ? process.argv.slice(2) : ['jane', 'greenly', 'motion'];

const VIEW_FIELDS = ['follows', 'span', 'ratio', 'ratioMobile', 'focus', 'focusMobile', 'headTop', 'minVisible', 'scale', 'tone', 'layout', 'side', 'grid', 'mobile', 'mode', 'plates', 'slider', 'format', 'facts', 'subtitle', 'approval'];
// block types of the new base (base/catalog.md) and the variants each may name
const TYPES = {
  'hero-reveal': [], lead: [], 'chapter-intro': [], text: [], subheading: [], callout: [],
  'principles-list': ['process', 'summary'], 'numbered-rows': [], 'title-table': ['wide'], 'two-columns': ['compare'], track: ['grid'],
  'stat-bars': [], 'stat-grid': [], 'code-box': [], quote: [], 'prompt-anatomy': [], 'ai-episode': [],
  'image-full': [], 'image-pair': ['slider'], 'image-row-3': [], sequence: [], 'logo-showcase': [], 'palette-swatches': [],
  video: ['link', 'inline', 'loop']
};
const OLD_NAMES = ['text-6', 'columns-3', 'text-image', 'detail-grid', 'outcome-montage', 'carousel', 'label-columns', 'cards-photo'];
const RAW = new Set(['code', 'prompt', 'src', 'file', 'href', 'hex', 'id', 'text_raw']);

const DESC_MAX = 130; // Jane FR is 127 signs and fills 3 lines of the card on 1440 (measured in the lab 13-12)
// site-content-rules 6 (Kamila 15-12): an alt text says what is in the frame and never starts with these words (FR / EN)
const ALT_START = /^(image|images|photo|photos|img|picture|illustration)\b/i;
let bad = 0;
let pictures = 0;
const fail = (id, msg) => { bad++; console.log(`  ${id}: ${msg}`); };
for (const id of ids) {
  const c = JSON.parse(fs.readFileSync(path.join(ROOT, `content/cases/${id}.json`), 'utf8'));
  const s = JSON.parse(fs.readFileSync(path.join(ROOT, `content/cases/${id}.sources.json`), 'utf8'));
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
      // accent (step 4.7, plan 3.2): one word of base/motion/accent.mjs, only on the blocks that take it, never on the curtain
      if ('accent' in n && (!(ACCENTS[n.type] || []).includes(n.accent) || n.variant === 'slider')) fail(id, `${p}: accent «${n.accent}» is not a way of moving of ${n.type}${n.variant ? ' ' + n.variant : ''} (base/motion/accent.mjs)`);
    }
    for (const [k, v] of Object.entries(n)) {
      if (VIEW_FIELDS.includes(k)) fail(id, `${p}.${k}: field of appearance`);
      if (k === 'src' && typeof v === 'string') used.add(v);
      if (k === 'art') Object.values(v).forEach((x) => used.add(x));
      if (RAW.has(k) && typeof v === 'string') continue;
      walk(v, `${p}.${k}`, k, n.type || qt);
    }
  })(c, id, '', '');
  for (const k of used) if (!(k in s.images)) fail(id, `image ${k} is not in ${id}.sources.json`);
  if (s.unused) fail(id, 'sources.json has "unused": nothing that the page does not show stays in the data');
  for (const k of Object.keys(s.images)) if (!used.has(k)) fail(id, `image ${k} is in sources.json but no block uses it`);
  // lab edits that must be gone / present
  const flat = JSON.stringify(c);
  // Typography is set by the build (plan, appendix D; Kamila 13-12, answers to 4.3b, point 3): no non-breaking space,
  // narrow or figure space and no non-breaking hyphen in the data, in any field (texts, prompts, code, sources).
  for (const [name, raw] of [[`${id}.json`, fs.readFileSync(path.join(ROOT, `content/cases/${id}.json`), 'utf8')], [`${id}.sources.json`, fs.readFileSync(path.join(ROOT, `content/cases/${id}.sources.json`), 'utf8')]]) {
    const hits = raw.match(/[\u00a0\u202f\u2007\u2011]/g);
    if (hits) fail(id, `${name}: ${hits.length} non-breaking space(s) or hyphen(s) in the data (the build sets typography)`);
  }
  const hero = c.chapters[0].blocks.find((b) => b.type === 'hero-reveal');
  if (!hero) fail(id, 'no cover');
  else {
    if (!hero.titleLine2) fail(id, 'cover has no second title line');
    if (!hero.description) fail(id, 'cover has no description');
    const PASS = { fr: ['Type', 'Année', 'Rôle', 'Outils'], en: ['Type', 'Year', 'Role', 'Tools'] };
    if (!Array.isArray(hero.passport) || hero.passport.length !== 4) fail(id, 'the passport is required and has exactly four rows (Type, Année, Rôle, Outils)');
    else for (const lang of ['fr', 'en']) hero.passport.forEach((r, i) => { if (r.label[lang] !== PASS[lang][i]) fail(id, `passport row ${i + 1} ${lang}: label "${r.label[lang]}", expected "${PASS[lang][i]}"`); if (!r.value || !r.value[lang]) fail(id, `passport row ${i + 1} ${lang}: no value`); });
    // the cover description also stands in the card "Continuer à explorer" (3 lines at most on 1440): at most DESC_MAX signs
    for (const lang of ['fr', 'en']) if (hero.description && hero.description[lang].length > DESC_MAX) fail(id, `cover description ${lang}: ${hero.description[lang].length} signs, the limit is ${DESC_MAX}`);
    if (!Array.isArray(hero.tags) || hero.tags.length < 1) fail(id, 'the cover has no tags (the card takes the first three, the most important first)');
  }
  // Key words of a large phrase (lead, quote): at most one per sentence, the main one by its meaning (Kamila 27-12, No 146).
  // A key stands inside one sentence; keys go in the order of the text. A sentence ends with . ! ? or … before a space or the end.
  for (const b of c.chapters.flatMap((ch) => ch.blocks)) if (b.keys) for (const lang of typeof b.text === 'string' ? [''] : ['fr', 'en']) {
    const text = lang ? b.text[lang] : b.text, keys = (lang ? b.keys[lang] : b.keys) || [], where = `${b.type}${lang && ' ' + lang}`;
    const ends = [...text.matchAll(/[.!?…]+(?=\s|$)/g)].map((m) => m.index + m[0].length), taken = new Map();
    let from = 0;
    for (const k of keys) {
      const at = text.indexOf(k, from);
      if (at < 0) { fail(id, `${where}: key «${k}» is not in the text, or not in its order`); continue; }
      from = at + k.length;
      const n = ends.filter((e) => e <= at).length;
      if (ends.some((e) => e > at && e < from)) fail(id, `${where}: key «${k}» runs over the end of a sentence`);
      if (taken.has(n)) fail(id, `${where}: two key words in one sentence, «${taken.get(n)}» and «${k}»: keep the main one`);
      taken.set(n, k);
    }
  }
  // Images (step 4.3в): the alt text is part of the page (a screen reader reads it): every frame has one in FR and EN, a
  // sentence of at least 3 words that says what is in the frame, not its caption and not a file name; in a pair the
  // captions stand under both frames or under none (catalogue 12-12, ImageFull). sources.json: only file, crop, frame.
  // Step 4.6б: every picture of every block, found by its fields (an object with «alt», «src» or «art», at any depth: cover,
  // anatomy, episodes of AI with their references, posters of videos…), not a list of block types that missed some
  // (the cover of Motion and the frames of the AI episodes of Jane were never checked before 4.6б).
  const picturesOf = (b) => {
    const out = [];
    (function walk(o) {
      if (Array.isArray(o)) return o.forEach(walk);
      if (!o || typeof o !== 'object') return;
      if ('alt' in o || 'src' in o || 'art' in o) out.push(o);
      for (const [k, v] of Object.entries(o)) if (k !== 'alt' && k !== 'caption') walk(v);
    })(b);
    return out;
  };
  for (const ch of c.chapters) for (const b of ch.blocks) {
    const imgs = picturesOf(b);
    pictures += imgs.length;
    for (const img of imgs) for (const lang of ['fr', 'en']) {
      const a = img.alt && img.alt[lang];
      const where = `${ch.id} ${b.type} ${img.src || (img.art && img.art.horizontal) || '?'} ${lang}`;
      if (!a) { fail(id, `${where}: no alt text`); continue; }
      if (a.trim().split(/\s+/).length < 3) fail(id, `${where}: alt text "${a}" is under 3 words`);
      if (/\.(jpe?g|png|webp|svg)\b/i.test(a)) fail(id, `${where}: alt text "${a}" looks like a file name`);
      if (ALT_START.test(a)) fail(id, `${where}: alt text "${a}" starts with «Image», «Photo» or «Img» (site-content-rules 6: the screen reader already says «image»)`);
      if (img.caption && img.caption[lang] === a) fail(id, `${where}: alt text repeats the caption`);
    }
    for (const x of imgs) if (x.alt && x.alt.fr === x.alt.en) fail(id, `${ch.id} ${b.type} ${x.src || (x.art && x.art.horizontal)}: alt text is not translated`);
    if (b.type === 'image-pair' && b.variant !== 'slider' && b.images.filter((x) => x.caption).length === 1) fail(id, `${ch.id} image-pair: a caption under one frame only (both or none)`);
    // the curtain says «Avant» / «Après» by itself (words of the base): a caption equal to them is not shown, so it is not data (Kamila 14-12, No 69)
    if (b.type === 'image-pair' && b.variant === 'slider') for (const x of b.images) if (x.caption && /^(Avant|Après)$/.test(x.caption.fr) && /^(Before|After)$/.test(x.caption.en)) fail(id, `${ch.id} image-pair slider ${x.src}: caption «${x.caption.fr}» is the word of the plate (the base writes it)`);
    // video (step 4.6): link = href, poster, label; inline = items with title, text, file, poster, label; loop = items with file, poster, label (caption optional)
    if (b.type === 'video') {
      const need = { link: ['href', 'poster', 'label'], inline: ['items'], loop: ['items'] }[b.variant];
      if (!need) fail(id, `${ch.id} video: a variant is required (link, inline, loop)`);
      else for (const f of need) if (b[f] == null) fail(id, `${ch.id} video ${b.variant}: no «${f}»`);
      const per = { inline: ['title', 'text', 'file', 'poster', 'label'], loop: ['file', 'poster', 'label'] }[b.variant] || [];
      (b.items || []).forEach((it, k) => { for (const f of per) if (it[f] == null) fail(id, `${ch.id} video ${b.variant} item ${k + 1}: no «${f}»`); });
      if (b.variant === 'link' && b.items) fail(id, `${ch.id} video link: «items» belong to inline and loop`);
    }
  }
  for (const [k, e] of Object.entries(s.images)) if (typeof e === 'object') {
    for (const f of Object.keys(e)) if (!['file', 'crop', 'frame'].includes(f)) fail(id, `sources.json ${k}: field "${f}" (only file, crop, frame)`);
    for (const f of Object.keys(e.frame || {})) if (!['ratio', 'ratioMobile', 'focus', 'focusMobile', 'headTop', 'minVisible'].includes(f)) fail(id, `sources.json ${k}: frame field "${f}"`);
  }
  // Fields every block of these types needs (catalogue of the base, step 4.3г): a block without one is not drawn right.
  const REQUIRED = { 'prompt-anatomy': ['image', 'title', 'text', 'rows', 'label', 'prompt', 'plate'], 'ai-episode': ['title', 'problem', 'before', 'method', 'steps', 'after'] };
  const whole = (b) => (REQUIRED[b.type] || []).every((f) => b[f] != null);
  c.chapters.forEach((ch, ci) => ch.blocks.forEach((b, bi) => { for (const f of REQUIRED[b.type] || []) if (b[f] == null) fail(id, `chapters[${ci}].blocks[${bi}] ${b.type}: no «${f}»`); }));
  // A frame holds only what a rule of its block reads (Kamila 14-12): the rules of scripts/cases/media.mjs say which fields
  // change a frame (ratio of a single frame or of the first of a pair, row or series; focus only where the frame is cut).
  // Checked for the frames of the photo blocks of the base, once the photos of the case are made (images.json).
  const manifest = path.join(ROOT, `content/media/${id}/images.json`);
  if (fs.existsSync(manifest)) {
    const man = JSON.parse(fs.readFileSync(manifest, 'utf8')).own || {};      // size of every source after its crop (images.mjs)
    const read = new Map(), built = new Set();
    const own = (f) => { if (!man[f]) throw new Error(`${id}: ${f} has no own size in images.json: run node scripts/cases/images.mjs ${id}`); return man[f].width / man[f].height; };
    for (const ch of c.chapters) for (const b of ch.blocks) if (PHOTO_BLOCKS.includes(b.type) && whole(b)) {
      for (const sl of slotsOf(b, s, own, (f, field) => (read.get(f) || read.set(f, new Set()).get(f)).add(field))) for (const x of Object.values(sl.by)) built.add(x.file);
    }
    for (const k of built) for (const f of Object.keys(frameOf(s, k))) if (!read.get(k)?.has(f)) fail(id, `sources.json ${k}: frame field "${f}" is read by no rule of its block (scripts/cases/media.mjs)`);
  } else console.log(`  ${id}: frame fields not checked yet (its photos are not made: content/media/${id}/images.json)`);
  // Loops of the cover (steps 4.3г, 4.3ж): every loop names a video of «videos» in sources.json with its source «file» (no file of
  // the old site), and its .mp4 made by images.mjs is in content/media/<id>/; no video unused.
  // Checked once the media of the case are made (like the frame fields; Greenly and Motion in 4.5 and 4.6).
  const loops = !fs.existsSync(manifest) ? [] : c.chapters.flatMap((ch) => ch.blocks).filter((b) => b.type === 'hero-reveal' && b.loop).flatMap((b) => [b.loop.wide, b.loop.tall]);
  for (const v of loops) {
    const e = (s.videos || {})[v];
    if (!e) { fail(id, `loop ${v} is not in «videos» of sources.json`); continue; }
    if (!e.file || e.site) fail(id, `video ${v}: needs its source «file» and no «site» (a file of the old site)`);
    for (const ext of ['mp4']) if (!fs.existsSync(path.join(ROOT, `content/media/${id}/${v}.${ext}`))) fail(id, `video ${v}: content/media/${id}/${v}.${ext} does not exist: run node scripts/cases/images.mjs ${id}`);
  }
  // videos of the block video (step 4.6): every «file» names a video of «videos» with its source, made by images.mjs
  const clips = !fs.existsSync(manifest) ? [] : c.chapters.flatMap((ch) => ch.blocks).filter((b) => b.type === 'video' && b.items).flatMap((b) => b.items.map((it) => it.file));
  for (const v of clips) {
    const e = (s.videos || {})[v];
    if (!e || !e.file) { fail(id, `video ${v}: not in «videos» of sources.json with its source «file»`); continue; }
    if (!fs.existsSync(path.join(ROOT, `content/media/${id}/${v}`))) fail(id, `video ${v}: content/media/${id}/${v} does not exist: run node scripts/cases/images.mjs ${id}`);
  }
  for (const v of Object.keys(s.videos || {})) if (!loops.includes(v) && !clips.includes(v)) fail(id, `sources.json: video ${v} is used by no block`);
  const stray = c.chapters[0].blocks.filter((b) => b.type === 'principles-list' && b.variant !== 'process');
  if (stray.length) fail(id, 'chapter 0 still has the plain facts list (the passport replaces it)');
  if (/sous After Effects|under After Effects/.test(flat)) fail(id, '"sous After Effects" is still there');
  console.log(`${id}: ${bad === before ? 'OK' : 'FAILED'} (${used.size} images, ${c.chapters.length} chapters)`);
}
console.log(`alt texts: ${pictures} pictures of the data checked in FR and EN`);
// Step 4.6б: the built pages too (cases/, en/cases/), when they are built: every <img> with a non-empty alt, whatever block
// or part of the base wrote it, follows the same rule; an empty alt is a decorative picture (cards «Continuer»).
{
  const before = bad;
  let n = 0;
  for (const id of ids) for (const dir of [`cases/${id}`, `en/cases/${id}`]) {
    const f = path.join(ROOT, dir, 'index.html');
    if (!fs.existsSync(f)) continue;
    for (const m of fs.readFileSync(f, 'utf8').matchAll(/<img\b[^>]*\balt="([^"]*)"/g)) {
      if (!m[1]) continue;
      n++;
      const a = m[1].replace(/&amp;/g, '&').replace(/&quot;/g, '"');
      if (ALT_START.test(a)) fail(dir, `alt text "${a}" starts with «Image», «Photo» or «Img» (site-content-rules 6)`);
    }
  }
  console.log(`built pages: ${bad === before ? 'OK' : 'FAILED'} (${n} alt texts)`);
}
// projects without a case page (step 4.3е): the fields of a card and nothing else; the description within DESC_MAX, at most three tags
{
  const P = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/cases-base/projects.json'), 'utf8'));
  const before = bad, FIELDS = ['href', 'title', 'description', 'tags'], PS = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/cases-base/projects.sources.json'), 'utf8')).images;
  for (const [id, p] of Object.entries(P)) {
    if (id === '_note') continue;
    for (const k of Object.keys(p)) if (!FIELDS.includes(k)) fail(`projects.json ${id}`, `field ${k} is not a field of a card`);
    for (const k of FIELDS) if (!(k in p)) fail(`projects.json ${id}`, `no ${k}`);
    for (const lang of ['fr', 'en']) if (p.description[lang].length > DESC_MAX) fail(`projects.json ${id}`, `description ${lang}: ${p.description[lang].length} signs, the limit is ${DESC_MAX}`);
    if (p.tags.length > 3) fail(`projects.json ${id}`, `${p.tags.length} tags, a card shows 3`);
    if (!PS[id]) fail(`projects.json ${id}`, 'no picture in projects.sources.json');
  }
  for (const id of ids) {
    const c = JSON.parse(fs.readFileSync(path.join(ROOT, `content/cases/${id}.json`), 'utf8'));
    for (const n of c.next || []) if (!P[n] && !fs.existsSync(path.join(ROOT, `content/cases/${n}.json`))) fail(id, `next ${n} is neither a case nor a project of projects.json`);
  }
  console.log(`projects.json: ${bad === before ? 'OK' : 'FAILED'} (${Object.keys(P).length - 1} projects)`);
}
// Words the site never uses (rules of the texts of Kamila; AGENTS.md rule 19; repeated by Kamila 15-12, step 4.6б): no
// alternance or internship at Greenly, no student project, nothing «by reconstruction», never «the vine» in Jane. The same list as
// FORBIDDEN_WORDS of the old content (scripts/content/case-data.mjs), which reads only content/: the new texts of content were
// not checked by it (found 15-12). Every string of the case files, projects.json and site.json, in every language.
{
  const before = bad;
  const { FORBIDDEN_WORDS } = await import('../../content/case-data.mjs');
  const EXTRA = /\bstagiaire|\ben stage\b|\binternship|\bintern\b|\bschool project|projet (scolaire|d’école|d'école)|\bfictif|\bfictional/i;   // internship and student work, not in the old list
  const NEVER = { jane: /\bthe\s+vine\b|\bvine\b/i };
  const strings = (x, at, out) => {
    if (typeof x === 'string') out.push([at, x]);
    else if (Array.isArray(x)) x.forEach((v, i) => strings(v, `${at}[${i}]`, out));
    else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) if (!k.startsWith('_')) strings(v, at ? `${at}.${k}` : k, out);
    return out;
  };
  const files = [...ids.map((id) => [id, `content/cases/${id}.json`]), ['projects.json', 'content/cases-base/projects.json'], ['site.json', 'content/cases-base/site.json']];
  let n = 0;
  for (const [id, f] of files) {
    for (const [at, v] of strings(JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8')), '', [])) {
      n++;
      const hit = v.match(FORBIDDEN_WORDS) || v.match(EXTRA) || (NEVER[id] && v.match(NEVER[id]));
      if (hit) fail(id, `${at}: forbidden word «${hit[0]}» (rules of the texts: no alternance, internship, student project, reconstruction; Jane never «the vine»)`);
    }
  }
  console.log(`forbidden words: ${bad === before ? 'OK' : 'FAILED'} (${n} strings)`);
}
console.log(bad === 0 ? 'OK: 0 problems' : `PROBLEMS: ${bad}`);
process.exit(bad === 0 ? 0 : 1);
