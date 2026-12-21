// Loads content/cases.json and the per-case files, and runs the case checks.
// Used by validate-project-data.mjs (content:check), build.mjs and case-publish-check.mjs.
import { readFile, readdir, access } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEFAULT_CASE_LAYOUT, DOCK_DEFAULTS, IMAGE_WIDTHS, caseWarnings, imageNames, validateCaseFormat, validateCaseIndexRecord, validateCasePublication, validateDock, videoFiles } from './validate-case-data.mjs';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

export async function loadCases() {
  const index = JSON.parse(await readFile(path.join(root, 'content/cases.json'), 'utf8'));
  const records = [];
  for (const record of index.cases) {
    // A case of the new base (step 4.9б, 21-12): its page and its data belong to scripts/cases/build.mjs. Here only its card stays
    // (`caseNext`: the tags of the homepage card), read by loadProjects and loadCaseCardTags.
    if (record.builder === 'scripts/cases') continue;
    // The foundation route is a fixed technical page without a case file.
    const data = record.file ? JSON.parse(await readFile(path.join(root, 'content', record.file), 'utf8')) : null;
    records.push({ record, data });
  }
  return records;
}

/** The chapter dock setting of content/cases.json (defaults for what is left out). */
export async function loadDock() {
  const index = JSON.parse(await readFile(path.join(root, 'content/cases.json'), 'utf8'));
  return { ...DOCK_DEFAULTS, ...(index.dock ?? {}), projectsHref: { ...DOCK_DEFAULTS.projectsHref, ...(index.dock?.projectsHref ?? {}) } };
}

/** "split" or "dock" (content/cases.json, `layout` of the case; default split). */
export const layoutOf = record => record.layout ?? DEFAULT_CASE_LAYOUT;

/**
 * The projects of the portfolio the "next" setting of a case may name (content/projects.json), then the cases that have a card of
 * their own (`caseNext` of their record in content/cases.json: a case page that is not in the project list of the homepage, so adding it
 * here has no effect on the homepage). Such an entry has the shape of a project: id, internal route, image and the card text per locale;
 * a locale without text of its own shows the French card (the English text of the card is not written yet).
 */
export async function loadProjects() {
  const projects = JSON.parse(await readFile(path.join(root, 'content/projects.json'), 'utf8')).projects;
  const index = JSON.parse(await readFile(path.join(root, 'content/cases.json'), 'utf8'));
  const cards = index.cases.filter(record => record.caseNext).map(({ id, caseNext }) => {
    const locales = {};
    for (const locale of ['fr', 'en']) {
      const text = caseNext.locales[locale] ?? caseNext.locales.fr;
      locales[locale] = { title: text.title, accessibility: { card: text.label }, caseNext: { title: text.title, description: text.description, tags: text.tags } };
    }
    return { id: caseNext.id, caseId: id, internal: true, image: caseNext.image, nextVideo: caseNext.video, locales };
  });
  return [...projects, ...cards];
}

/**
 * The tags of a homepage card that opens a case of the site (`caseId`): the same three tags the case shows in "Continuer à explorer"
 * (`caseNext` in content/cases.json), so they are written once. A locale without text of its own shows the French tags.
 */
export async function loadCaseCardTags() {
  const index = JSON.parse(await readFile(path.join(root, 'content/cases.json'), 'utf8'));
  return new Map(index.cases.filter(record => record.caseNext).map(({ id, caseNext }) => [id, { fr: caseNext.locales.fr.tags, en: (caseNext.locales.en ?? caseNext.locales.fr).tags }]));
}

/** Errors of the "next" setting of a case: every id must be a project of the portfolio. */
export function nextErrors(data, projects) {
  const known = new Set(projects.map(project => project.id));
  const ids = Array.isArray(data?.next) ? data.next : [];
  const errors = ids.filter(id => !known.has(id)).map(id => `case ${data.id} next: "${id}" is not a project id of content/projects.json (${[...known].join(', ')})`);
  // Task 11: the cards of "keep exploring" have fields of their own, `caseNext` {title, description, tags 1-3} in both languages
  // (the homepage keeps its description and tags).
  for (const id of ids) for (const locale of ['fr', 'en']) {
    const card = projects.find(project => project.id === id)?.locales?.[locale]?.caseNext;
    const ok = card && typeof card.title === 'string' && card.title.trim() && typeof card.description === 'string' && card.description.trim()
      && Array.isArray(card.tags) && card.tags.length >= 1 && card.tags.length <= 3 && card.tags.every(tag => typeof tag === 'string' && tag.trim());
    if (known.has(id) && !ok) errors.push(`case ${data.id} next: project "${id}" needs locales.${locale}.caseNext {title, description, tags (1 to 3)} in content/projects.json`);
  }
  return errors;
}

export async function assetExists(caseId, name, format = 'webp') {
  if (format === 'svg') {
    try { await access(path.join(root, 'assets/cases', caseId, `${name}.svg`)); return true; } catch { return false; }
  }
  // assets/cases/<id>/images.json is written by build-case-images.mjs with the widths of each image.
  let widths = IMAGE_WIDTHS;
  try { widths = JSON.parse(await readFile(path.join(root, 'assets/cases', caseId, 'images.json'), 'utf8')).images[name]?.widths ?? []; } catch {}
  for (const width of widths) {
    try { await access(path.join(root, 'assets/cases', caseId, `${name}-${width}.webp`)); return true; } catch {}
  }
  return false;
}

// validateCasePublication is synchronous: resolve file existence up front.
export async function publicationErrors(data) {
  const known = new Map();
  if (Array.isArray(data?.chapters)) for (const [name, , format] of imageNames(data)) known.set(name, await assetExists(data.id, name, format));
  const errors = validateCasePublication(data, { assetExists: (_, name) => known.get(name) === true });
  // The video files a case plays (task 21) are part of the page: each must exist in assets/cases/<id>/.
  for (const file of Array.isArray(data?.chapters) ? videoFiles(data) : []) {
    try { await access(path.join(root, 'assets/cases', data.id, file)); } catch { errors.push(`case ${data.id} (publication): video file assets/cases/${data.id}/${file} is missing`); }
  }
  return errors;
}

/** Words the site never uses (case layout rules §12): found in any string of the content files, fr or en. */
// Task 14/15 (2026-12-06): also the words that make a project look like a trial, a student exercise or a guess (tone rule, AGENTS.md).
export const FORBIDDEN_WORDS = /alternan|apprenti|work-study|apprentice|reconstruct|reconstitu|retravaill|réécrit|rewritten for|reworked for|approximati|\bpilot|étudiant|\bstudent/i;
export async function forbiddenWordErrors() {
  const errors = [];
  for (const dir of ['content', 'content/cases']) {
    for (const name of (await readdir(path.join(root, dir))).filter(n => n.endsWith('.json'))) {
      (await readFile(path.join(root, dir, name), 'utf8')).split('\n').forEach((line, i) => {
        const hit = line.match(FORBIDDEN_WORDS);
        if (hit) errors.push(`${dir}/${name}:${i + 1}: forbidden word "${hit[0]}" (case layout rules §12)`);
      });
    }
  }
  return errors;
}

/** content:check: structure for every case; the publication gate only for status "publish". */
export async function checkCases() {
  const errors = [];
  const warnings = [];
  const summary = { draft: 0, publish: 0, preview: 0 };
  const projects = await loadProjects();
  errors.push(...await forbiddenWordErrors());
  errors.push(...validateDock(JSON.parse(await readFile(path.join(root, 'content/cases.json'), 'utf8')).dock));
  for (const { record, data } of await loadCases()) {
    if (!record.file) {
      if (record.preview !== true || !/\bnoindex\b/.test(record.robots ?? '')) errors.push(`cases.json ${record.id}: a record without a case file must be a noindex preview route`);
      summary.preview += 1;
      continue;
    }
    errors.push(...validateCaseIndexRecord(record), ...validateCaseFormat(data, { id: record.id }));
    // The split layout puts the cover's title, tags and description in the fixed column: it needs a cover.
    if (layoutOf(record) === 'split' && !data.chapters?.some(c => c.blocks?.some(block => block.type === 'hero-reveal'))) {
      errors.push(`cases.json ${record.id}: layout "split" needs a hero-reveal block (its title, tags and description fill the fixed column); use "layout": "dock" or add a cover`);
    }
    errors.push(...nextErrors(data, projects));
    warnings.push(...caseWarnings(data));
    if (record.status === 'publish') errors.push(...await publicationErrors(data));
    summary[record.status] = (summary[record.status] ?? 0) + 1;
  }
  return { errors, warnings, summary };
}
