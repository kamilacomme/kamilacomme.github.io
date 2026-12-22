// What the homepage build and content:check still read of content/cases.json (step 4.9в, 22-12: the old case builder and its checks are gone).
// The case pages, their data and their checks belong to scripts/cases/.
// Used by validate-project-data.mjs (content:check), build.mjs and scripts/cases/tools/case-json-check.mjs (FORBIDDEN_WORDS).
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const readIndex = async () => JSON.parse(await readFile(path.join(root, 'content/cases.json'), 'utf8')).cases;

/** The pages this builder writes besides the homepage: only the foundation route. The cases themselves carry `builder: "scripts/cases"`. */
export async function loadCases() {
  return (await readIndex()).filter(record => record.builder !== 'scripts/cases');
}

/** The tags of a homepage card that opens a case of the site (`caseId`): `caseNext` in content/cases.json, so they are written once. */
export async function loadCaseCardTags() {
  return new Map((await readIndex()).filter(record => record.caseNext).map(({ id, caseNext }) => [id, { fr: caseNext.locales.fr.tags, en: (caseNext.locales.en ?? caseNext.locales.fr).tags }]));
}

/** Words the site never uses (docs/content-rules.md): found in any string of the content files, fr or en. */
// Task 14/15 (2026-12-06): also the words that make a project look like a trial, a student exercise or a guess (tone rule, AGENTS.md).
export const FORBIDDEN_WORDS = /alternan|apprenti|work-study|apprentice|reconstruct|reconstitu|retravaill|réécrit|rewritten for|reworked for|approximati|\bpilot|étudiant|\bstudent/i;
export async function forbiddenWordErrors() {
  const errors = [];
  for (const dir of ['content', 'content/cases']) {
    for (const name of (await readdir(path.join(root, dir))).filter(n => n.endsWith('.json'))) {
      (await readFile(path.join(root, dir, name), 'utf8')).split('\n').forEach((line, i) => {
        const hit = line.match(FORBIDDEN_WORDS);
        if (hit) errors.push(`${dir}/${name}:${i + 1}: forbidden word "${hit[0]}" (docs/content-rules.md)`);
      });
    }
  }
  return errors;
}

/** content:check: the words of the texts, and the foundation route stays closed to search engines. */
export async function checkCases() {
  const errors = await forbiddenWordErrors();
  const records = await loadCases();
  for (const record of records) {
    if (record.preview !== true || !/\bnoindex\b/.test(record.robots ?? '')) errors.push(`cases.json ${record.id}: a record without "builder": "scripts/cases" must be a noindex preview route`);
  }
  return { errors, preview: records.length };
}
