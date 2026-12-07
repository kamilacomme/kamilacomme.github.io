import { readFile, stat } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { checkCases, loadCaseCardTags } from './case-data.mjs';

const data = JSON.parse(await readFile(new URL('../../content/projects.json', import.meta.url), 'utf8'));
const caseCardTags = await loadCaseCardTags();
const about = JSON.parse(await readFile(new URL('../../content/about.json', import.meta.url), 'utf8'));
const baseline = JSON.parse(await readFile(new URL('../../tests/baseline/content-inventory.json', import.meta.url), 'utf8'));
const aboutBaseline = JSON.parse(await readFile(new URL('../../tests/phase-4/about-content-baseline.json', import.meta.url), 'utf8'));
const expectedOrder = ['jane', 'motion-design', 'claude', 'tour-de-parole', 'celimax', 'napoli']; // task 28: the six cards of the homepage
const layouts = Object.keys(baseline.layouts);
const locales = ['fr', 'en'];
// Task 28: a project that is not on the homepage may stay in the data when a case still names it in `next` (the draft case "example").
const offHomepage = ['inside-out'];
const ids = data.projects.map(({ id }) => id).filter(id => !offHomepage.includes(id));
const aboutOrder = ['education', 'employer', 'readymag', 'behance', 'languages'];

assert.equal(data.schemaVersion, 1, 'Unsupported project data schema');
assert.deepEqual(data.canonicalOrder, expectedOrder, 'Canonical project order changed');
assert.deepEqual(ids.sort(), [...expectedOrder].sort(), 'Project IDs must be exactly the six canonical IDs (task 28 order)');
assert.equal(new Set(ids).size, expectedOrder.length, 'Project IDs must be unique');

const homeProjects = data.projects.filter(project => !offHomepage.includes(project.id));
const byId = new Map(homeProjects.map(project => [project.id, project]));
for (const asset of baseline.assetFiles) {
  const path = new URL(`../../${asset.path}`, import.meta.url);
  const [bytes, info] = await Promise.all([readFile(path), stat(path)]);
  assert.equal(info.size, asset.bytes, `${asset.path}: file size differs from frozen inventory`);
  assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.sha256, `${asset.path}: SHA-256 differs from frozen inventory`);
}
for (const project of homeProjects) {
  assert.ok(project.url, `${project.id}: URL is required`);
  assert.deepEqual(Object.keys(project.presentations).sort(), [...layouts].sort(), `${project.id}: presentation layouts are incomplete`);
  assert.deepEqual(Object.keys(project.locales).sort(), [...locales].sort(), `${project.id}: localized content is incomplete`);
  for (const layout of layouts) {
    assert.ok(Array.isArray(project.presentations[layout].media), `${project.id}/${layout}: media must be an array`);
    assert.ok(Array.isArray(project.presentations[layout].styleAssets), `${project.id}/${layout}: styleAssets must be an array`);
  }
  const mobileGeometry = project.presentations.mobile.geometry;
  assert.ok(mobileGeometry, `${project.id}/mobile: presentation geometry is required`);
  for (const key of ['card', 'visual', 'title', 'description', 'categories', 'barcodeTop']) {
    assert.ok(typeof mobileGeometry[key] === 'string' && mobileGeometry[key].length > 0, `${project.id}/mobile: ${key} geometry is required`);
  }
  assert.ok(['wide', 'narrow'].includes(mobileGeometry.barcodeProfile), `${project.id}/mobile: invalid barcode profile`);
}

assert.equal(about.schemaVersion, 1, 'Unsupported About data schema');
assert.deepEqual(about.order, aboutOrder, 'About content order changed');
assert.deepEqual(about.cards.map(card => card.id), aboutOrder, 'About content records must follow the canonical five-card order');
for (const layout of ['desktop', 'tablet', 'mobile']) {
  const referenceRows = aboutBaseline.layouts[layout];
  assert.equal(referenceRows.length, aboutOrder.length, `${layout}: expected five frozen About records`);
  for (const reference of referenceRows) {
    const card = about.cards.find(entry => entry.id === reference.id);
    assert.ok(card, `${layout}: missing About content ${reference.id}`);
    for (const locale of locales) {
      const actual = { ...card.locales[locale], ...card.layoutOverrides[layout]?.[locale] };
      assert.deepEqual(actual, reference[locale], `${layout}/${locale}/${reference.id}: About content differs from the frozen copy`);
    }
  }
}

for (const layout of layouts) for (const locale of locales) {
  const baselineRows = baseline.layouts[layout][locale];
  assert.equal(baselineRows.length, expectedOrder.length, `${layout}/${locale}: frozen inventory count changed`);
  for (const expectedId of expectedOrder) {
    const project = byId.get(expectedId);
    const expected = baselineRows.find(row => row.id === expectedId);
    assert.ok(expected, `${layout}/${locale}: missing frozen record ${expectedId}`);
    const localized = project.locales[locale];
    const override = localized.layoutOverrides[layout] ?? {};
    const actual = {
      id: project.id,
      title: override.title ?? localized.title,
      description: override.description ?? localized.description,
      tags: (override.tags ?? caseCardTags.get(project.caseId)?.[locale] ?? localized.tags).slice(0, 2),
      url: project.url,
      accessibleName: override.accessibleName ?? localized.accessibleName,
      media: project.presentations[layout].media,
      styleAssets: project.presentations[layout].styleAssets,
    };
    for (const key of ['id', 'title', 'description', 'tags', 'url', 'accessibleName', 'media', 'styleAssets']) {
      assert.deepEqual(actual[key], expected[key], `${layout}/${locale}/${expectedId}: ${key} differs from frozen record`);
    }
  }
}

for (const project of homeProjects) {
  const baseSequence = baseline.mobileImageSequences[project.id] ?? [];
  assert.deepEqual(project.presentations.mobile.sequenceByLocale.fr ?? [], baseSequence, `${project.id}/fr: mobile image sequence differs from frozen inventory`);
  assert.deepEqual(project.presentations.mobile.sequenceByLocale.en ?? [], baseSequence.length ? [...baseSequence, ...baseSequence.slice(1)] : [], `${project.id}/en: existing localized sequence behavior changed`);
  for (const locale of locales) {
    const mobileName = baseline.layouts.mobile[locale].find(row => row.id === project.id).accessibleName;
    assert.equal(project.locales[locale].accessibility.card, mobileName, `${project.id}/${locale}: card accessibility label differs from frozen inventory`);
    assert.ok(project.locales[locale].accessibility.mediaPreview, `${project.id}/${locale}: media accessibility label is required`);
  }
}

const cases = await checkCases();
if (cases.errors.length) throw new Error(`Case content is invalid:\n- ${cases.errors.join('\n- ')}`);

// Warnings never fail the check (e.g. an image-pair with a caption of its own and captions on its frames).
for (const warning of cases.warnings) console.warn(`Warning: ${warning}`);

console.log(`Content valid: ${data.projects.length} projects, ${about.cards.length} About cards, ${layouts.length} layouts, ${locales.length} locales; canonical order and all ${baseline.assetFiles.length} asset hashes verified; cases: ${cases.summary.publish} to publish, ${cases.summary.draft} draft, ${cases.summary.preview} preview route.`);
