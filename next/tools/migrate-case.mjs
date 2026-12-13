// Step 4.1 of docs/rebuild-plan.md. One-off converter: old content/cases/<id>.json (main) -> next/content/cases/<id>.json + <id>.sources.json.
// Reads only old files, writes only inside next/. Texts follow the lab (artifacts/responsive-lab, branch lab-archive, a74be87).
// Usage: node next/tools/migrate-case.mjs jane|greenly|motion
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const id = process.argv[2];
if (!['jane', 'greenly', 'motion'].includes(id)) { console.error('usage: migrate-case.mjs jane|greenly|motion'); process.exit(2); }

const read = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
const old = read(`content/cases/${id}.json`);
const oldSources = read(`content/cases/${id}.sources.json`);
const REPL = read('next/tools/lab-replacements.json');
const changes = []; // every text/structure change, written to next/reports/<id>-changes.json for the step report
const logC = (what, was, now) => changes.push({ what, was, now }); // was/now: {fr,en} or a string for both
const report = { replaced: { fr: 0, en: 0 }, unmatched: [], frames: {}, frameConflicts: [], notes: [] };

// ---------- helpers ----------
const LANGS = ['fr', 'en'];
const isLang = (o) => o && typeof o === 'object' && !Array.isArray(o) && Object.keys(o).length && Object.keys(o).every((k) => LANGS.includes(k)) && Object.values(o).every((v) => typeof v === 'string');
const normKey = (s) => s.replace(/[  ]/g, ' ').replace(/[’]/g, "'").replace(/\s+/g, ' ').trim();
const L = (fr, en) => ({ fr, en });
const byLang = (o, f) => ({ fr: f(o.fr, 'fr'), en: f(o.en, 'en') });
const clone = (o) => JSON.parse(JSON.stringify(o));

// fields that describe appearance (plan section 1.6): never copied
const DROP = new Set(['span', 'ratio', 'ratioMobile', 'focus', 'headTop', 'minVisible', 'scale', 'tone', 'layout', 'side', 'grid', 'mobile', 'mode', 'plates', 'slider', 'format']);
// strings that must stay as typed (code, prompts, the quoted English prompt)
const RAW_KEYS = new Set(['code', 'prompt', 'src', 'file', 'href', 'hex', 'id']);

// 1. full-paragraph replacements of the lab (dictionary TEXTS / TEXTS_EN)
let place = '';
function replaceLabTexts(node) {
  if (Array.isArray(node)) return node.forEach(replaceLabTexts);
  if (!node || typeof node !== 'object') return;
  if (isLang(node)) {
    for (const lang of LANGS) {
      if (typeof node[lang] !== 'string') continue;
      const hit = (REPL[lang][id] || []).find(([was]) => normKey(was) === normKey(node[lang]));
      if (hit) { logC(`абзац лабы (${place})`, { [lang]: node[lang] }, { [lang]: hit[1] }); node[lang] = hit[1]; report.replaced[lang]++; hit.used = true; }
    }
    return;
  }
  for (const [k, v] of Object.entries(node)) if (!RAW_KEYS.has(k)) replaceLabTexts(v);
}

// 2. typographic apostrophe in texts (appendix D): ' between letters -> ’ everywhere except code and prompts
function typo(node, key) {
  if (typeof node === 'string') return RAW_KEYS.has(key) ? node : node.replace(/(\p{L})'(?=\p{L})/gu, '$1’');
  if (Array.isArray(node)) return node.map((x) => typo(x, key));
  if (node && typeof node === 'object') {
    if (node.type === 'quote') { const { text, ...rest } = node; return { ...Object.fromEntries(Object.entries(rest).map(([k, v]) => [k, typo(v, k)])), text }; }
    return Object.fromEntries(Object.entries(node).map(([k, v]) => [k, typo(v, k)]));
  }
  return node;
}

// ---------- frames (crop intent per image, goes to sources.json) ----------
function noteFrame(src, frame) {
  if (!src || !Object.keys(frame).length) return;
  const prev = report.frames[src];
  if (prev && JSON.stringify(prev) !== JSON.stringify(frame)) report.frameConflicts.push({ src, was: prev, now: frame });
  report.frames[src] = { ...(prev || {}), ...frame };
}
function frameOf(img, blockRatio, blockRatioMobile) {
  const f = {};
  const ratio = blockRatio || img.ratio; if (ratio) f.ratio = ratio;
  const rm = blockRatioMobile || img.ratioMobile; if (rm) f.ratioMobile = rm;
  if (img.focus) f.focus = img.focus;
  if (img.focusMobile) f.focusMobile = img.focusMobile;
  if (img.headTop !== undefined) f.headTop = img.headTop;
  if (img.minVisible !== undefined) f.minVisible = img.minVisible;
  return f;
}

// clean any object: drop view fields, collect frames of images
function clean(node, ctx = {}) {
  if (Array.isArray(node)) return node.map((x) => clean(x, ctx));
  if (!node || typeof node !== 'object') return node;
  if (isLang(node)) return node;
  const out = {};
  const isImg = typeof node.src === 'string' && !node.type;
  if (isImg) noteFrame(node.src, frameOf(node, ctx.ratio, ctx.ratioMobile));
  for (const [k, v] of Object.entries(node)) {
    if (DROP.has(k) || ['follows_'].includes(k)) continue;
    if (['focus', 'focusMobile', 'headTop', 'minVisible'].includes(k)) continue;
    out[k] = clean(v, k === 'image' || k === 'images' || k === 'poster' || k === 'before' || k === 'after' || k === 'photo' ? ctx : {});
  }
  return out;
}

// ---------- per-type conversion ----------
function convertBlock(b) {
  const ctx = { ratio: b.ratio, ratioMobile: b.ratioMobile };
  // images sit under different keys; make the frame notes before cleaning
  let nb = clean(b, ctx);
  switch (b.type) {
    case 'text-6': nb.type = 'text'; break;
    case 'columns-3': nb = { ...nb, type: 'principles-list', variant: 'process' }; break;
    case 'image-pair': if (b.slider) nb.variant = 'slider'; break;
    case 'title-table': if (b.layout === 'wide') nb.variant = 'wide'; break;
    case 'two-columns': if (b.mode === 'compare') nb.variant = 'compare'; break;
    case 'track': if (b.grid) nb.variant = 'grid'; break;
    case 'video': nb.variant = b.mode; break;
    case 'logo-showcase':
      nb.images = nb.images.map((im) => ({ ...im, shape: im.src.replace(/^.*-logo-/, '') }));
      break;
    default: break;
  }
  // keep type first, variant right after
  const { type, variant, ...rest } = nb;
  return variant ? { type, variant, ...rest } : { type, ...rest };
}

// ---------- start from the old file ----------
const chapters = old.chapters.map((ch) => ({ ...ch, blocks: ch.blocks.map((b) => ({ ...b, __old: true })) }));

function findBlocks(pred) { const r = []; chapters.forEach((ch) => ch.blocks.forEach((b, i) => { if (pred(b, ch, i)) r.push([ch, b, i]); })); return r; }
const cover = chapters[0].blocks[0];
const lang2 = (fr, en) => L(fr, en);

// ---------- cover: title in two lines, description, passport, tags ----------
const COVER = {
  jane: { line2: L('une marque et son sac', 'a brand and its bag'), desc: L('Logo, identité et visuels, imaginés de zéro avec l’IA générative. La marque explore la féminité au-delà des définitions figées.', 'Logo, identity and visuals, imagined from scratch with generative AI. The brand explores femininity beyond fixed definitions.'), tag0: L('IA générative', 'Generative AI') },
  greenly: { desc: L('Refondre ou créer une présentation en suivant un process documenté : règles de marque, blocs réutilisables, relecture humaine et limites claires.', 'Rework or create a presentation by following a documented process: brand rules, reusable blocks, human review and clear limits.') },
  motion: { line2: L('une sélection d’animations', 'a selection of animations'), desc: L('Animations narratives, mobiles et web, illustration animée et promos courtes.', 'Narrative, mobile and web animations, animated illustration and short promos.') }
}[id];
// passport: Jane = rows of chapter 0 (Role longer than 40 signs is skipped, 4 rows at most); Greenly and Motion = rows of the lab data, 4 rows at most
const PASSPORT = {
  greenly: [[L('Type', 'Type'), L('Projet en entreprise, Greenly', 'In-house project, Greenly')], [L('Année', 'Year'), L('2026, 2 à 3 semaines', '2026, 2 to 3 weeks')], [L('Rôle', 'Role'), L('Brand Designer', 'Brand Designer')], [L('Livrables', 'Deliverables'), L('Workflow Claude, règles, blocs de mise en page, mode d’emploi', 'Claude workflow, written rules, layout blocks, user guide')]],
  motion: [[L('Type', 'Type'), L('Sélection d’animations', 'Selection of animations')], [L('Année', 'Year'), L('2024–2026', '2024–2026')], [L('Rôle', 'Role'), L('Motion designer, direction créative', 'Motion designer, creative direction')], [L('Outils', 'Tools'), L('After Effects, Readymag, Midjourney, Photoshop', 'After Effects, Readymag, Midjourney, Photoshop')]]
}[id];
let passport;
if (id === 'jane') {
  const [ch0, listBlock] = findBlocks((b, ch) => ch.id === 'reveal' && b.type === 'principles-list').map(([c, b]) => [c, b])[0];
  passport = [];
  for (const it of listBlock.items) {
    if (passport.length >= 4) break;
    if (/^R[oô]le$/i.test(it.title.fr.trim()) && it.text.fr.length > 40) continue;
    passport.push([it.title, it.text]);
  }
  logC('глава 0: список «Type, Année, Rôle, Livrables, Outils» (заменён паспортом)', { fr: listBlock.items.map((i) => `${i.title.fr} : ${i.text.fr}`).join(' | '), en: listBlock.items.map((i) => `${i.title.en}: ${i.text.en}`).join(' | ') }, '— (паспорт на обложке; строка «Rôle» длиннее 40 знаков не показывается)');
  ch0.blocks = ch0.blocks.filter((b) => b !== listBlock); // the list of chapter 0 is replaced by the passport
} else {
  passport = PASSPORT;
  const lst = findBlocks((b, ch) => ch.id === 'reveal' && b.type === 'principles-list');
  if (lst.length) { logC('глава 0: список с данными проекта (лаба прячет, паспорт взят из данных лабы)', { fr: lst[0][1].items.map((i) => `${i.title.fr} : ${i.text.fr}`).join(' | '), en: lst[0][1].items.map((i) => `${i.title.en}: ${i.text.en}`).join(' | ') }, '—'); lst[0][0].blocks = lst[0][0].blocks.filter((b) => b !== lst[0][1]); } // Motion: the lab hides it
}
// the five tags of Greenly stay (decision 7); Jane first tag is shortened

const newCover = (() => {
  const c = { type: 'hero-reveal' };
  let t1 = cover.title, t2 = COVER.line2;
  if (!t2 && typeof cover.title.fr === 'string' && cover.title.fr.includes('\n')) { t1 = byLang(cover.title, (s) => s.split('\n')[0]); t2 = byLang(cover.title, (s) => s.split('\n')[1]); }
  c.title = t1; if (t2) c.titleLine2 = t2;
  c.description = COVER.desc;
  c.tags = cover.tags.map((t, i) => (i === 0 && COVER.tag0 ? COVER.tag0 : t));
  c.passport = passport.map(([label, value]) => ({ label, value }));
  if (t2) logC('обложка: вторая строка названия (курсив)', cover.title.fr.includes('\n') ? cover.title : '—', t2);
  logC('обложка: описание под названием', cover.subtitle, COVER.desc);
  if (COVER.tag0) logC('обложка: первый тег', cover.tags[0], COVER.tag0);
  c.passport.forEach((r) => logC(`обложка: паспорт, строка «${r.label.fr}»`, id === 'jane' ? { fr: 'строка списка главы 0', en: 'row of the list of chapter 0' } : '—', { fr: `${r.label.fr} : ${r.value.fr}`, en: `${r.label.en}: ${r.value.en}` }));
  if (cover.facts) logC('обложка: поле facts (в лабе не видно, убрано из JSON)', { fr: cover.facts.map((f) => `${f.label.fr} : ${f.value.fr}`).join(' | '), en: cover.facts.map((f) => `${f.label.en}: ${f.value.en}`).join(' | ') }, '—');
  c.image = cover.image; c.loop = cover.loop;
  return c;
})();

// ---------- chapter level edits ----------
// Jane: the big text is removed (its role is the quote)
if (id === 'jane') { const lb = chapters[0].blocks.find((b) => b.type === 'lead'); logC('большой текст (lead) главы 0', lb.text, '— (убран, его роль у цитаты)'); chapters[0].blocks = chapters[0].blocks.filter((b) => b.type !== 'lead'); }

// Greenly: big text moves to the end of "Blocs", first sentence removed, key words bold
if (id === 'greenly') {
  const lead = chapters[0].blocks.find((b) => b.type === 'lead');
  chapters[0].blocks = chapters[0].blocks.filter((b) => b !== lead);
  const cut = (s) => s.replace(/^.*?[.!?]\s+(?=\S)/s, '');
  const keys = { fr: ['années de Google Slides hétérogènes', 'workflow Claude documenté'], en: ['years of mismatched Google Slides', 'documented Claude workflow'] };
  const blocs = chapters.find((c) => c.id === 'blocs');
  blocs.blocks.push({ type: 'lead', text: byLang(lead.text, (s) => cut(s)), keys: L(keys.fr, keys.en), __old: false });
  logC('большой текст (lead): из главы «Le projet» в конец главы «Règles et blocs», первая фраза убрана, жирным только ключевые слова', lead.text, byLang(lead.text, (s) => cut(s)));
}
// Jane: quote, only key words are bold
if (id === 'jane') {
  const q = findBlocks((b) => b.type === 'quote')[0][1];
  q.keys = ['subtle but unmistakable.', 'two rock-contact zones.'];
  logC('цитата: жирным только ключевые слова, остальное курсив', '—', { fr: 'ключевые слова: subtle but unmistakable. · two rock-contact zones. (текст цитаты английский в обоих языках)', en: 'key words: subtle but unmistakable. · two rock-contact zones. (the quote is English in both languages)' });
  // anatomy intro (lab V2.anatDesc)
  const a = findBlocks((b) => b.type === 'prompt-anatomy')[0][1];
  const aWas = a.text;
  a.text = L('Voici le prompt complet du plan C : le sac suspendu entre deux rochers, « La douceur sous pression ».', 'Here is the full prompt of shot C: the bag hanging between two rocks, “Softness under pressure”.');
  logC('вступление «Anatomie d’un prompt»', aWas, a.text);
  // Bilan: remove "Compétences", "Prochaines étapes" becomes a callout under the list, list 2x2
  const [chB, list] = findBlocks((b, ch) => ch.id === 'outcome' && b.type === 'principles-list')[0];
  const skill = list.items.find((i) => /^(Compétences|Skills)$/.test(i.title.fr) || /^(Compétences|Skills)$/.test(i.title.en));
  const next = list.items.find((i) => /^(Prochaines étapes|Next steps)$/.test(i.title.fr) || /^(Prochaines étapes|Next steps)$/.test(i.title.en));
  report.notes.push({ jane_outcome_items_before: list.items.map((i) => i.title.fr), closing: list.items.map((i) => i.closing || null) });
  logC('Bilan: пункт «Compétences» убран', { fr: `${skill.title.fr} : ${skill.text.fr}`, en: `${skill.title.en}: ${skill.text.en}` }, '—');
  logC('Bilan: пункт «Prochaines étapes» из списка → выноска под списком; список из 4 пунктов (2×2)', { fr: `${next.title.fr} : ${next.text.fr}`, en: `${next.title.en}: ${next.text.en}` }, { fr: `выноска «${next.title.fr} :» ${next.text.fr}`, en: `callout «${next.title.en}:» ${next.text.en}` });
  list.items = list.items.filter((i) => i !== skill && i !== next);
  list.variant = 'summary';
  const idx = chB.blocks.indexOf(list);
  chB.blocks.splice(idx + 1, 0, { type: 'callout', label: next.title, text: next.text, __old: false });
}
// Greenly: item text, intros of three headings, code captions
if (id === 'greenly') {
  for (const [, b] of findBlocks((b) => b.type === 'principles-list')) for (const it of b.items) {
    if (it.title.fr === 'Graphiques dans Google Docs') { logC('пункт «Graphiques dans Google Docs»', it.text, L('Un modèle réutilisable et un skill qui repère dans un document les chiffres à visualiser, déjà utilisé par une autre équipe.', 'A reusable template and a skill that spots the figures to visualise in a document, already used by another team.')); } if (it.title.fr === 'Graphiques dans Google Docs') it.text = L('Un modèle réutilisable et un skill qui repère dans un document les chiffres à visualiser, déjà utilisé par une autre équipe.', 'A reusable template and a skill that spots the figures to visualise in a document, already used by another team.');
  }
  const INTRO = [[['Premiers tests', 'First test runs'], L('J’ai testé en trois étapes pour voir où Claude était utile et où il ne suffisait pas.', 'I tested in three steps to see where Claude was useful and where it was not enough.')],
    [['Autres initiatives', 'Other initiatives'], L('J’ai aussi utilisé Claude en dehors de ce workflow, pour automatiser des tâches de design qui se répètent.', 'I also used Claude outside this workflow, to automate design tasks that keep coming back.')],
    [['Limites et suite', 'Limits and next steps'], L('Voici ce que le workflow ne fait pas encore, et ce que je proposerais ensuite.', 'Here is what the workflow does not do yet, and what I would suggest next.')]];
  for (const [names, text] of INTRO) {
    let done = false;
    for (const ch of chapters) {
      ch.blocks.forEach((b, i) => {
        const t = b.type === 'subheading' ? b.title : null;
        if (t && (names.some((n) => t.fr.includes(n)) || names.some((n) => t.en.includes(n)))) { const nx = ch.blocks[i + 1]; if (nx && (nx.type === 'text-6' || nx.type === 'chapter-intro')) { logC(`вступление под заголовком «${names[0]}»`, nx.text, text); nx.text = text; done = true; } }
      });
      if (!done && (names.some((n) => ch.title.fr.includes(n)) || names.some((n) => ch.title.en.includes(n)))) { const nx = ch.blocks.find((b) => b.type === 'chapter-intro'); if (nx) { logC(`вступление главы «${names[0]}»`, nx.text, text); nx.text = text; done = true; } }
    }
    if (!done) report.unmatched.push({ intro: names[0] });
  }
  for (const [ch, b, i] of findBlocks((b) => b.type === 'code-box')) {
    if (!b.label) continue;
    const prev = ch.blocks[i - 1];
    if (prev && prev.type === 'subheading') { logC('блок кода: метка над кодом убрана (подзаголовок над ним уже называет блок)', b.label, '—'); delete b.label; continue; } // the subheading already names it
    const strip = (s) => s.replace(/[.:]?$/, '');
    b.caption = byLang(b.label, (s, lang) => strip(s) + (b.note ? '. ' + b.note[lang].trim() : ''));
    logC('блок кода: метка и заметка → одна подпись под плашкой', { fr: `${b.label.fr} / ${b.note ? b.note.fr : ''}`, en: `${b.label.en} / ${b.note ? b.note.en : ''}` }, b.caption);
    delete b.label; delete b.note;
  }
  // photo in the results grid: the lab removes it
  for (const [, b] of findBlocks((b) => b.type === 'stat-grid')) if (b.photo) { report.notes.push({ removed_photo: b.photo.src, from: 'greenly/resultats/stat-grid' }); logC('сетка результатов: фото убрано (как в лабе)', `файл ${b.photo.src}`, '—'); delete b.photo; }
}

// ---------- assemble ----------
let outChapters = chapters.map((ch, ci) => {
  const blocks = ch.blocks.map((b) => (b === cover ? newCover : convertBlockSafe(b)));
  const { blocks: _b, ...meta } = ch;
  return { ...meta, blocks };
});
function convertBlockSafe(b) { const { __old, ...rest } = b; return __old === false ? clean(rest) : convertBlock(rest); }

const out = {
  schemaVersion: 2,
  id: old.id,
  numbering: old.numbering,
  approval: old.approval,
  meta: old.meta,
  next: old.next,
  chapters: outChapters
};
// texts: lab replacements, then typographic apostrophe
for (const ch of out.chapters) for (const b of ch.blocks) { place = `${ch.id} / ${b.type}`; replaceLabTexts(b); }
const typed = typo(out);
for (const lang of LANGS) for (const e of REPL[lang][id] || []) if (!e.used) report.unmatched.push({ lang, was: e[0].slice(0, 70) });

// ---------- sources.json ----------
const srcOut = { schemaVersion: 2, note: 'Source frame of every image, relative to the source folder of the project (default ~/Downloads/<Project>). Sources are read only; nothing is processed in step 4.1. An entry is a path or {file, crop, frame, size}: crop = fractions {x,y,w,h} of the source; frame = the intended proportion and focus (ratio, ratioMobile, focus, focusMobile, headTop, minVisible) that used to live in the page JSON; size = measured pixel size when it matters.', unused: oldSources.unused || {}, images: {} };
const used = new Set();
(function walk(n) { if (Array.isArray(n)) n.forEach(walk); else if (n && typeof n === 'object') { if (typeof n.src === 'string') used.add(n.src); if (n.art) Object.values(n.art).forEach((s) => used.add(s)); if (n.poster && n.poster.src) used.add(n.poster.src); Object.values(n).forEach(walk); } })(typed);
for (const [k, v] of Object.entries(oldSources.images)) {
  const entry = typeof v === 'string' ? { file: v } : { ...v };
  const fr = report.frames[k];
  if (fr && Object.keys(fr).length) entry.frame = fr;
  srcOut.images[k] = Object.keys(entry).length === 1 && entry.file ? entry.file : entry;
}
// an image that no block uses any more (the lab removed it from the page) goes to "unused": the file stays recorded, nothing is lost
// Kamila 13-12 (answer 1 to 4.1): the photo of the Greenly results grid is deleted completely, no entry in sources and none in "unused".
const DELETED = new Set(['greenly-resultats-photo-small-case']);
for (const k of Object.keys(srcOut.images)) if (DELETED.has(k)) { delete srcOut.images[k]; report.notes.push({ deleted_by_decision: k }); }
for (const k of Object.keys(srcOut.images)) if (!used.has(k)) { srcOut.unused[k] = typeof srcOut.images[k] === 'string' ? srcOut.images[k] : srcOut.images[k].file; delete srcOut.images[k]; report.notes.push({ moved_to_unused: k }); }
for (const k of used) if (!(k in srcOut.images) && !(k in (oldSources.unused || {}))) report.notes.push({ in_page_not_in_sources: k });

// Jane decisions of 13-12 (plan, part G)
if (id === 'jane') {
  const set = (key, fn) => { const cur = srcOut.images[key]; if (!cur) { report.notes.push({ missing_in_sources: key }); return; } srcOut.images[key] = fn(typeof cur === 'string' ? { file: cur } : cur); };
  set('jane-designing-with-ai-photo-light-study-4-schemes', (e) => ({ ...e, file: 'final images/light study/jane-light-study-4-schemes-3x2.jpg', size: { width: 2528, height: 1696 }, note: 'Kamila 13-12: ratio 1.49 as in the lab, do not crop to exactly 3:2' }));
  set('jane-identity-detail-charm', (e) => ({ ...e, crop: { x: 0.05, y: 0, w: 0.9, h: 1 }, size: { width: 1145, height: 1374 }, frame: { ...(e.frame || {}), ratio: '3:4' } }));
  set('jane-identity-detail-paper-wax-seal', (e) => ({ ...e, size: { width: 895, height: 1200 }, frame: { ...(e.frame || {}), ratio: '3:4' } }));
  set('jane-designing-with-ai-photo-light-study-c-shadow-cut', (e) => ({ ...e, frame: { ...(e.frame || {}), ratio: '4:5' } }));
}

// counts of the fields of appearance in the old JSON (for the report)
const VIEWCOUNT = {};
(function walk(n) { if (Array.isArray(n)) n.forEach(walk); else if (n && typeof n === 'object') { for (const [k, v] of Object.entries(n)) { if ([...DROP, 'focus', 'focusMobile', 'headTop', 'minVisible', 'facts'].includes(k)) VIEWCOUNT[k] = (VIEWCOUNT[k] || 0) + 1; walk(v); } } })(old.chapters);
fs.mkdirSync(path.join(ROOT, 'next/reports'), { recursive: true });
fs.writeFileSync(path.join(ROOT, `next/reports/${id}-changes.json`), JSON.stringify({ id, replaced: report.replaced, viewFieldsInOldJson: VIEWCOUNT, frameConflicts: report.frameConflicts, notes: report.notes, changes }, null, 1) + '\n');
fs.mkdirSync(path.join(ROOT, 'next/content/cases'), { recursive: true });
fs.writeFileSync(path.join(ROOT, `next/content/cases/${id}.json`), JSON.stringify(typed, null, 2) + '\n');
fs.writeFileSync(path.join(ROOT, `next/content/cases/${id}.sources.json`), JSON.stringify(srcOut, null, 2) + '\n');
console.log(JSON.stringify({ id, replaced: report.replaced, unmatched: report.unmatched, frameConflicts: report.frameConflicts, notes: report.notes }, null, 1));
