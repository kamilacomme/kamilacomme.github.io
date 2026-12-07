// Case format and publication gate (docs/case-format.md).
// Run: npm run test:case-format
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { BLOCK_TYPES, caseWarnings, validateCaseFormat, validateCaseIndexRecord, validateCasePublication, validateDock } from '../../scripts/content/validate-case-data.mjs';
import { checkCases } from '../../scripts/content/case-data.mjs';
import { CAROUSEL_REFERENCE, layoutIssues, roleOf, tableMode, trackLayout } from '../../scripts/content/case-layout.mjs';
import { carouselHeight, carouselNumbers, carouselPhoneWidth } from '../../scripts/content/case-carousel.mjs';
import { createBlockRenderer } from '../../scripts/content/case-blocks.mjs';
import { renderCaseContent } from '../../scripts/content/case-render.mjs';

const read = async file => JSON.parse(await readFile(new URL(file, import.meta.url), 'utf8'));
const example = await read('./fixtures/case-example.json');
const jane = await read('../../content/cases/jane.json');
const clone = value => structuredClone(value);
const allFiles = { assetExists: () => true };
// The chapter the tests of single blocks append to (the last chapter was the outcome before the conclusion chapter, task 29).
// Task 21 (Kamila: the new block does not touch jane, greenly or example): the `video` block lives on the Motion page only, so the example page need not show it.
const MOTION_ONLY = ['video'];
const outcomeOf = data => data.chapters.find(ch => ch.id === 'outcome');

test('the example case uses all 31 block types and passes both levels', () => {
  const used = new Set(example.chapters.flatMap(chapter => chapter.blocks.map(block => block.type)));
  // Task 19: the example page holds every type, including the three of the Greenly case (code-box, stat-bars, stat-grid).
  assert.deepEqual([...used].sort(), Object.keys(BLOCK_TYPES).filter(type => !MOTION_ONLY.includes(type)).sort());
  assert.equal(used.size, 31);
  assert.deepEqual(validateCaseFormat(example), []);
  assert.deepEqual(validateCasePublication(example, allFiles), []);
});

test('a draft with a placeholder passes the general check and fails the publication check', () => {
  const draft = clone(example);
  draft.chapters[1].blocks[0].text = { en: 'Draft intro.', fr: '', placeholder: true };
  assert.deepEqual(validateCaseFormat(draft), [], 'general check must accept a draft');
  const errors = validateCasePublication(draft, allFiles);
  assert.ok(errors.some(e => e.includes('chapters[1].blocks[0].text: is a placeholder')), errors.join('\n'));
  assert.ok(errors.some(e => e.includes('chapters[1].blocks[0].text: FR text is missing')), errors.join('\n'));
});

test('a placeholder image or file blocks publication', () => {
  const draft = clone(example);
  draft.chapters[2].blocks[0].image = { alt: { en: 'Pending', fr: 'En attente' }, placeholder: true };
  assert.deepEqual(validateCaseFormat(draft), []);
  assert.ok(validateCasePublication(draft, allFiles).some(e => e.includes('chapters[2].blocks[0].image: is a placeholder')));
  const missingFile = validateCasePublication(example, { assetExists: (_, name) => name !== 'example-outcome-photo-two' });
  assert.ok(missingFile.some(e => e.includes('no generated image file for "example-outcome-photo-two"')), missingFile.join('\n'));
});

test('a missing language blocks publication', () => {
  const draft = clone(example);
  delete draft.chapters[0].title.fr;
  assert.deepEqual(validateCaseFormat(draft), []);
  assert.ok(validateCasePublication(draft, allFiles).some(e => e.includes('chapters[0].title: FR text is missing')));
});

test('English is approved first; both approvals are needed to publish', () => {
  const frFirst = clone(example);
  frFirst.approval = { en: false, fr: true };
  assert.ok(validateCaseFormat(frFirst).some(e => e.includes('English is approved first')));
  const enOnly = clone(example);
  enOnly.approval = { en: true, fr: false };
  assert.deepEqual(validateCaseFormat(enOnly), []);
  assert.ok(validateCasePublication(enOnly, allFiles).some(e => e.includes('FR text is not approved')));
});

test('structure errors fail the general check', () => {
  const broken = clone(example);
  broken.chapters[2].blocks[1].images.pop();
  broken.chapters[3].blocks[0].images[0].src = 'Jane Photo.png';
  // A zoomed crop belongs to the images of other blocks (ai-episode takes none since task 22).
  broken.chapters[2].blocks[0].image.crop = { x: 0.4, y: 0.1, w: 0.9, h: 0.2, label: { en: 'Face', fr: 'Visage' } };
  broken.chapters[5].blocks.push({ type: 'image-carousel' });
  const errors = validateCaseFormat(broken);
  assert.ok(errors.some(e => e.includes('needs at least 2 image(s)')), errors.join('\n'));
  assert.ok(errors.some(e => e.includes('must be latin kebab-case')), errors.join('\n'));
  assert.ok(errors.some(e => e.includes('crop leaves the image')), errors.join('\n'));
  assert.ok(errors.some(e => e.includes('unknown block type "image-carousel"')), errors.join('\n'));
});

test('image names follow <case>-<chapter>-<role>-<description>', () => {
  const wrongChapter = clone(example);
  wrongChapter.chapters[2].blocks[0].image.src = 'example-campaign-sketch-vines';
  assert.ok(validateCaseFormat(wrongChapter).some(e => e.includes('must be example-nature-to-form-<role>-<description>')));
});

test('Jane has its final content: it passes the general and the publication check, and stays a noindex draft in the index', () => {
  assert.deepEqual(validateCaseFormat(jane, { id: 'jane' }), []);
  assert.deepEqual(validateCasePublication(jane, allFiles), []);
});

test('ai-episode: steps is an optional list; a step has a prompt and an optional list of reference images', () => {
  const episodes = data => data.chapters.find(c => c.id === 'designing-with-ai').blocks.filter(b => b.type === 'ai-episode');
  const withRefs = data => episodes(data).find(e => e.steps?.some(step => step.refs));
  assert.ok(withRefs(jane).steps.find(step => step.refs).refs.length > 0);
  const errorsFor = change => { const broken = structuredClone(jane); change(withRefs(broken)); return validateCaseFormat(broken, { id: 'jane' }); };
  assert.ok(errorsFor(e => { e.steps[0].refs = 'sketch.png'; }).some(e => e.includes('refs') && e.includes('list of images')));
  assert.deepEqual(errorsFor(e => { delete e.steps; }), []);
  assert.ok(errorsFor(e => { e.steps = []; }).some(e => e.includes('.steps: must be a non-empty list')));
  assert.ok(errorsFor(e => { e.steps[0].prompt = { en: 'x', fr: 'y' }; }).some(e => e.includes('.prompt: must be the English prompt as a non-empty string')));
  assert.ok(errorsFor(e => { e.steps[0].prompt = ' '; }).some(e => e.includes('.prompt: must be the English prompt')));
  assert.ok(errorsFor(e => { e.steps[0].note = 'x'; }).some(e => e.includes('unknown field "note" in a step')));
  assert.ok(errorsFor(e => { e.prompt = { en: 'x', fr: 'x' }; }).some(e => e.includes('unknown field "prompt" for ai-episode')));
  assert.ok(errorsFor(e => { e.refs = []; }).some(e => e.includes('unknown field "refs" for ai-episode')));
});

test('ai-episode: exactly one "before" and one "after" image, without crop, art or SVG', () => {
  const errorsFor = change => { const broken = structuredClone(jane); change(broken.chapters.find(c => c.id === 'designing-with-ai').blocks.find(b => b.type === 'ai-episode')); return validateCaseFormat(broken, { id: 'jane' }); };
  assert.ok(errorsFor(e => { e.before = [e.before, e.before]; }).some(e => e.includes('.before: must be one image object, not a list')));
  assert.ok(errorsFor(e => { delete e.after; }).some(e => e.includes('"after" is required for ai-episode')));
  assert.ok(errorsFor(e => { e.before.crop = { x: 0, y: 0, w: 0.5, h: 0.5, label: { en: 'z', fr: 'z' } }; }).some(e => e.includes('.before.crop: ai-episode takes no "crop"')));
  assert.ok(errorsFor(e => { e.after.crop = { placeholder: true }; }).some(e => e.includes('.after.crop: ai-episode takes no "crop"')));
  assert.ok(errorsFor(e => { e.after.art = { horizontal: e.after.src, vertical: e.after.src }; delete e.after.src; }).some(e => e.includes('no art-direction pair')));
  assert.ok(errorsFor(e => { e.before.format = 'svg'; }).some(e => e.includes('not SVG')));
});

test('ai-episode: the page has the slider, the folding texts and the window; consecutive episodes are one group', () => {
  const chapter = jane.chapters.find(c => c.id === 'designing-with-ai');
  assert.deepEqual(chapter.blocks.map(b => b.type), ['chapter-intro', 'principles-list', 'sequence', 'subheading', 'text-6', 'image-full', 'quote', 'prompt-anatomy', 'subheading', 'text-6', 'ai-episode', 'ai-episode', 'ai-episode', 'ai-episode']);
  assert.equal(chapter.blocks[0].span, 6);
  const rendered = renderCaseContent(jane, 'fr', { escapeText: x => x, escapeAttribute: x => x, manifest: {} }).html;
  const html = rendered.slice(rendered.indexOf('id="chapter-designing-with-ai"'), rendered.indexOf('id="chapter-beyond-the-product"'));
  assert.equal((html.match(/class="kc-case-episodes[ "]/g) ?? []).length, 1);
  assert.ok(!html.includes('kc-case-block--lead') && html.indexOf('kc-case-intro') < html.indexOf('class="kc-case-episodes') && html.indexOf('class="kc-case-episodes') < html.indexOf('class="kc-ai"'), 'the group follows the introduction');
  assert.deepEqual([...html.matchAll(/class="kc-ai-title"[^>]*>([^<]*)</g)].map(m => m[1].replace(/\u00a0/g, ' ')),
    ['Sac et anses', 'Matière : le basalte', 'Visage et bijoux', 'Gravité et contact'], 'the order of the rows');
  assert.ok(html.indexOf('kc-case-chapter-title') < html.indexOf('kc-case-intro') && html.indexOf('kc-case-intro') < html.indexOf('kc-case-anat') && html.indexOf('kc-case-anat') < html.indexOf('class="kc-case-episodes') && html.indexOf('class="kc-case-episodes') < html.indexOf('class="kc-ai"'), 'title, intro, anatomy of a prompt, then the episodes');
  assert.equal((html.match(/data-kc-compare>/g) ?? []).length, 4);
  assert.equal((html.match(/<dialog /g) ?? []).length, 5, 'four episodes and the full prompt');
  assert.equal((html.match(/class="kc-ai-prompt" lang="en"/g) ?? []).length, 7, 'one prompt box per step, and the full prompt');
  assert.ok(html.includes('aria-label="Avant / Après: Sac et anses"'));
  assert.deepEqual(chapter.blocks.filter(b => b.type === 'ai-episode').map(b => b.steps.map(step => (step.refs ?? []).map(r => r.src.replace('jane-designing-with-ai-ref-', '')))),
    [[['sketch-folded-three-quarter', 'sketch-folded-front-back', 'sketch-folded-side']], [[]], [['model-front-face'], ['hand-with-ring']], [[], []]]);
});

test('index: a draft must stay noindex; content:check passes with Jane as a draft', async () => {
  assert.deepEqual(validateCaseIndexRecord({ id: 'jane', file: 'cases/jane.json', status: 'draft', robots: 'noindex, nofollow' }), []);
  assert.ok(validateCaseIndexRecord({ id: 'jane', file: 'cases/jane.json', status: 'draft', robots: 'index, follow' }).some(e => e.includes('noindex')));
  const { errors, summary } = await checkCases();
  assert.deepEqual(errors, []);
  // One draft (the example page, content/cases/example.json); Jane and Greenly are published (2026-12-04, Kamila's decision).
  // Task 21: the Motion page (content/cases/motion.json) is a second draft: on its branch, not published, noindex.
  assert.equal(summary.draft, 2);
  assert.equal(summary.publish, 2);
});

test('focus points, pending crops and montage repeats', () => {
  const c = clone(example);
  c.chapters[2].blocks[0].image.focus = { x: 0.5, y: 0.2 };
  c.chapters[2].blocks[0].image.focusMobile = { x: 0.4, y: 0.25 };
  c.chapters[2].blocks[0].image.crop = { placeholder: true };
  c.chapters[6].blocks[0].images[0].src = 'example-campaign-detail-buckle';
  assert.deepEqual(validateCaseFormat(c), []);
  assert.ok(validateCasePublication(c, allFiles).some(e => e.includes('chapters[2].blocks[0].image.crop: is a placeholder')));
  const bad = clone(example);
  bad.chapters[2].blocks[0].image.focus = { x: 2, y: 0 };
  bad.chapters[2].blocks[1].images[0].src = 'example-campaign-detail-buckle';
  const errors = validateCaseFormat(bad);
  assert.ok(errors.some(e => e.includes('.focus: must be {x, y}')), errors.join('\n'));
  assert.ok(errors.some(e => e.includes('must be example-nature-to-form-<role>-<description>')), errors.join('\n'));
});

test('SVG logos and real proportions for pending frames', () => {
  const c = clone(example);
  const identity = c.chapters.find(chapter => chapter.id === 'identity');
  const seen = [];
  assert.deepEqual(validateCasePublication(c, { assetExists: (_, name, format) => { seen.push([name, format]); return true; } }), []);
  assert.ok(seen.some(([name, format]) => name === 'example-identity-logo-horizontal' && format === 'svg'));
  identity.blocks[1].images[0] = { format: 'svg', ratio: '1000:148', alt: { en: '', fr: '', placeholder: true }, placeholder: true };
  assert.deepEqual(validateCaseFormat(c), []);
  identity.blocks[1].images[1].ratio = '16/9';
  identity.blocks[1].images[1].format = 'png';
  const errors = validateCaseFormat(c);
  assert.ok(errors.some(e => e.includes('.ratio: must be "width:height"')), errors.join('\n'));
  assert.ok(errors.some(e => e.includes('.format: must be one of webp, svg')), errors.join('\n'));
});

test('chapter-menu closes its chapter and has chapters after it', () => {
  const c = clone(example);
  c.chapters[0].blocks.reverse();
  assert.ok(validateCaseFormat(c).some(e => e.includes('chapter-menu must be the last block of its chapter')));
  const last = clone(example);
  last.chapters.at(-1).blocks.push({ type: 'chapter-menu' });
  last.chapters[0].blocks.pop();
  assert.ok(validateCaseFormat(last).some(e => e.includes('chapter-menu needs chapters after it')));
});

// Widths in columns (span) and the layout report (scripts/content/case-layout.mjs).
const index = await read('../../content/cases.json');
const examplePage = await read('../../content/cases/example.json');
const exampleManifest = (await read('../../assets/cases/example/images.json')).images;

test('the example page uses all 31 blocks on real frames and stays a noindex draft', () => {
  const used = new Set(examplePage.chapters.flatMap(chapter => chapter.blocks.map(block => block.type)));
  assert.deepEqual([...used].sort(), Object.keys(BLOCK_TYPES).filter(type => !MOTION_ONLY.includes(type)).sort());
  assert.deepEqual(validateCaseFormat(examplePage, { id: 'example' }), []);
  const record = index.cases.find(c => c.id === 'example');
  assert.equal(record.status, 'draft');
  assert.match(record.robots, /noindex/);
  assert.ok(!JSON.stringify(examplePage).includes('"placeholder":true'), 'no grey skeletons on the example page');
});

test('span: columns of 12 on frames and text columns, "bleed" only for image-full', () => {
  const c = clone(example);
  const nature = c.chapters.find(ch => ch.id === 'nature-to-form');
  nature.blocks[0].image.span = 'bleed';
  nature.blocks[1].images[0].span = 4;
  nature.blocks[1].images[1].span = 8;
  nature.blocks[2].span = 4;
  nature.blocks[2].image.span = 8;
  c.chapters.find(ch => ch.id === 'identity').blocks[0].span = 6;
  assert.deepEqual(validateCaseFormat(c), []);
  const bad = clone(example);
  const badNature = bad.chapters.find(ch => ch.id === 'nature-to-form');
  badNature.blocks[1].images[0].span = 5;
  badNature.blocks[1].images[1].span = 'bleed';
  badNature.blocks[2].span = 'bleed';
  bad.chapters[0].blocks[0].image.span = 6;
  bad.chapters.find(ch => ch.id === 'designing-with-ai').blocks[0].after.span = 6;
  bad.chapters.find(ch => ch.id === 'campaign').blocks[0].span = 6;
  const errors = validateCaseFormat(bad);
  assert.ok(errors.some(e => e.includes('images[0].span: must be one of 3, 4, 6, 8, 12')), errors.join('\n'));
  assert.ok(errors.some(e => e.includes('images[1].span: "bleed" (full-bleed) is only for the frame of an image-full')), errors.join('\n'));
  assert.ok(errors.some(e => e.includes('.span: text column width must be one of')), errors.join('\n'));
  assert.ok(errors.some(e => e.includes('hero-reveal keeps its own layout')), errors.join('\n'));
  assert.ok(errors.some(e => e.includes('ai-episode keeps its own layout')), errors.join('\n'));
  assert.ok(errors.some(e => e.includes('unknown field "span" for detail-grid')), errors.join('\n'));
});

// A tiny case for the layout rules: one chapter "c", frames sized by a manifest.
const W = { wide: [2400, 1600], small: [1200, 800], tall: [800, 1200] };
const layoutCase = blocks => ({ id: 'x', chapters: [{ id: 'c', blocks }] });
const frame = (role, size = 'wide', extra = {}) => ({ src: `x-c-${role}-${size}-${Math.random().toString(36).slice(2, 7)}`, alt: { en: '', fr: '' }, ...extra });
const manifestOf = data => Object.fromEntries((JSON.stringify(data).match(/x-c-[a-z]+-[a-z]+-[a-z0-9]+/g) ?? []).map(n => [n, { width: W[n.split('-')[3]][0], height: W[n.split('-')[3]][1] }]));
const rulesOf = blocks => { const d = layoutCase(blocks); return layoutIssues(d, manifestOf(d)).map(i => i.rule); };

test('layout: role comes from the image name', () => {
  assert.equal(roleOf('jane-nature-to-form-sketch-vines', 'jane', ['nature-to-form', 'nature']), 'sketch');
  assert.equal(roleOf('jane-campaign-photo-basalt', 'jane', ['campaign']), 'photo');
  assert.equal(roleOf('other-campaign-photo-basalt', 'jane', ['campaign']), null);
});

test('layout rule aux-too-wide: a supporting frame above 6 columns or full-bleed', () => {
  assert.deepEqual(rulesOf([{ type: 'image-pair', images: [frame('sketch'), frame('photo')] }]), []);
  // A supporting frame in an image-full defaults to 6 columns (decision of Kamila, 2026-11-28): no report; 12 is reported.
  for (const role of ['sketch', 'scheme', 'error', 'detail', 'macro']) assert.deepEqual(rulesOf([{ type: 'image-full', image: frame(role) }]), [], `${role} defaults to 6`);
  assert.ok(rulesOf([{ type: 'image-full', image: frame('sketch', 'wide', { span: 12 }) }]).includes('aux-too-wide'), 'an authored 12 is reported');
  assert.ok(rulesOf([{ type: 'image-full', image: frame('detail', 'wide', { span: 'bleed' }) }]).includes('aux-too-wide'));
  assert.ok(rulesOf([{ type: 'image-pair', images: [frame('macro', 'wide', { span: 8 }), frame('photo', 'wide', { span: 4 })] }]).includes('aux-too-wide'));
});

test('layout rule bleed-small: full-bleed under 1600px', () => {
  assert.deepEqual(rulesOf([{ type: 'image-full', image: frame('photo', 'wide') }]), [], 'default bleed at 2400px');
  assert.deepEqual(rulesOf([{ type: 'image-full', image: frame('photo', 'small') }]), [], 'default 12 under 1600px');
  assert.ok(rulesOf([{ type: 'image-full', image: frame('photo', 'small', { span: 'bleed' }) }]).includes('bleed-small'));
});

test('layout rule bleed-count: at most four full-bleed frames', () => {
  const bleeds = n => Array.from({ length: n }, () => ({ type: 'image-full', image: frame('photo', 'wide') }));
  assert.ok(!rulesOf(bleeds(4)).includes('bleed-count'));
  assert.deepEqual(rulesOf(bleeds(5)), ['bleed-count']);
});

test('layout rule row-sum: widths of a row add up to 12', () => {
  assert.deepEqual(rulesOf([{ type: 'image-pair', images: [frame('photo', 'wide', { span: 4 }), frame('photo', 'wide', { span: 8 })] }]), []);
  assert.ok(rulesOf([{ type: 'image-pair', images: [frame('photo', 'wide', { span: 4 }), frame('photo')] }]).includes('row-sum'));
  assert.ok(rulesOf([{ type: 'text-image', side: 'left', text: { en: '', fr: '' }, span: 4, image: frame('photo') }]).includes('row-sum'));
  assert.ok(rulesOf([{ type: 'sequence', images: [frame('detail'), frame('detail'), frame('detail'), frame('detail'), frame('detail')] }]).includes('row-sum'), 'rows of 3: the last row is 4 + 4');
});

test('layout rule row-too-many and row-four-not-aux', () => {
  const four = role => ({ type: 'sequence', images: [frame(role), frame(role), frame(role), frame(role)] });
  assert.deepEqual(rulesOf([four('detail')]), []);
  assert.deepEqual(rulesOf([four('photo')]), ['row-four-not-aux']);
  // Five frames never share a row: the scheme makes rows of 3; an image-row-3 forced to five is reported.
  const five = layoutCase([{ type: 'image-row-3', images: [frame('detail'), frame('detail'), frame('detail'), frame('detail'), frame('detail')] }]);
  assert.ok(layoutIssues(five, manifestOf(five)).some(i => i.rule === 'row-too-many'));
});

test('layout rule vertical-alone: a lone vertical in the centre', () => {
  assert.deepEqual(rulesOf([{ type: 'image-full', image: frame('photo', 'tall') }]), ['vertical-alone']);
  assert.deepEqual(rulesOf([{ type: 'image-pair', images: [frame('photo', 'tall'), frame('photo', 'tall')] }]), []);
  assert.deepEqual(rulesOf([{ type: 'text-image', side: 'left', text: { en: '', fr: '' }, image: frame('photo', 'tall') }]), []);
});

test('layout rule text-too-wide: body text up to 6, chapter intro up to 8', () => {
  assert.deepEqual(rulesOf([{ type: 'chapter-intro', text: { en: '', fr: '' } }]), []);
  assert.deepEqual(rulesOf([{ type: 'chapter-intro', span: 12, text: { en: '', fr: '' } }]), ['text-too-wide']);
  assert.ok(rulesOf([{ type: 'text-image', side: 'left', text: { en: '', fr: '' }, span: 8, image: frame('photo', 'wide', { span: 4 }) }]).includes('text-too-wide'));
  assert.deepEqual(rulesOf([{ type: 'logo-showcase', images: [], text: { en: '', fr: '' }, span: 8 }]).filter(r => r === 'text-too-wide'), ['text-too-wide']);
  assert.deepEqual(rulesOf([{ type: 'palette-swatches', swatches: [], text: { en: '', fr: '' }, span: 12 }]), [], 'a palette caption may run the full 12 columns');
});

test('annotated-image is removed (task 19): the type is refused', () => {
  const c = clone(example);
  c.chapters.find(ch => ch.id === 'identity').blocks.splice(2, 0, { type: 'annotated-image', image: { src: 'example-identity-logo-vertical', format: 'svg', alt: { en: 'Logo', fr: 'Logo' } }, notes: [{ x: 0.3, y: 0.4, text: { en: 'Note', fr: 'Note' } }] });
  const errors = validateCaseFormat(c);
  assert.ok(errors.some(e => e.includes('unknown block type "annotated-image"')), errors.join('\n'));
  assert.ok(!('annotated-image' in BLOCK_TYPES));
});

test('layout report on the example page: only the issues kept on purpose', () => {
  const rules = layoutIssues(examplePage, exampleManifest).map(i => `${i.chapter}:${i.rule}`).sort();
  // conclusion-blocks: the bad neighbours (a columns-3 before a text-6) and the table with a long value are on purpose (task 29).
  assert.deepEqual(rules, ['campaign:vertical-alone', 'conclusion-blocks:columns3-next-to-text6', 'conclusion-blocks:table-value-long', 'nature-to-form:aux-too-wide']);
});

// Phone = one column (decision of Kamila, 2026-11-28); mobile: "pair" on an image-pair, and since 2026-12-01 on an
// image-row-3, keeps two frames side by side.
test('mobile: "pair" is allowed only on an image-pair or an image-row-3 and only as "pair"', () => {
  const c = clone(example);
  const nature = c.chapters.find(ch => ch.id === 'nature-to-form');
  nature.blocks[1].mobile = 'pair';
  assert.deepEqual(validateCaseFormat(c), []);
  nature.blocks[1].mobile = 'row';
  assert.ok(validateCaseFormat(c).some(e => e.includes('.mobile: must be "pair"')));
  nature.blocks[1].mobile = 'pair';
  nature.blocks[2].mobile = 'pair';
  assert.ok(validateCaseFormat(c).some(e => e.includes('unknown field "mobile" for text-image')));
  assert.ok(!('span' in BLOCK_TYPES['image-pair']) && 'mobile' in BLOCK_TYPES['image-pair']);
});

test('layout rule mobile-pair: exactly two frames, all vertical (art-directed counts as vertical)', () => {
  const pair = (images, mobile = 'pair') => [{ type: 'image-pair', mobile, images }];
  assert.deepEqual(rulesOf(pair([frame('photo', 'tall'), frame('photo', 'tall')])), []);
  assert.deepEqual(rulesOf(pair([frame('photo', 'tall'), frame('photo', 'wide')])), ['mobile-pair'], 'one horizontal frame');
  assert.deepEqual(rulesOf([{ type: 'image-pair', images: [frame('photo', 'wide'), frame('photo', 'wide')] }]), [], 'without the mark nothing is said');
  const art = { art: { horizontal: 'x-c-photo-wide-aaaaa', vertical: 'x-c-photo-tall-bbbbb' }, alt: { en: '', fr: '' } };
  const d = layoutCase(pair([frame('photo', 'tall'), art]));
  assert.deepEqual(layoutIssues(d, { ...manifestOf(d), 'x-c-photo-wide-aaaaa': { width: 2400, height: 1600 }, 'x-c-photo-tall-bbbbb': { width: 800, height: 1200 } }).map(i => i.rule), []);
  const three = layoutCase(pair([frame('photo', 'tall'), frame('photo', 'tall'), frame('photo', 'tall')]));
  assert.ok(layoutIssues(three, manifestOf(three)).some(i => i.rule === 'mobile-pair'), 'three frames');
});

// One caption for a whole image-pair (task 03b).
test('image-pair: a caption of its own is allowed; with frame captions too it is a warning, not an error', () => {
  const c = clone(example);
  const pair = c.chapters.find(ch => ch.id === 'nature-to-form').blocks[1];
  assert.equal(pair.type, 'image-pair');
  pair.caption = { en: 'One caption for the pair.', fr: 'Une légende pour la paire.' };
  pair.images.forEach(image => delete image.caption);
  assert.deepEqual(validateCaseFormat(c), []);
  assert.deepEqual(caseWarnings(c), [], 'a pair caption alone is fine');
  pair.images[0].caption = { en: 'Left.', fr: 'Gauche.' };
  assert.deepEqual(validateCaseFormat(c), [], 'both kinds are not an error');
  const warnings = caseWarnings(c);
  assert.equal(warnings.length, 1);
  assert.match(warnings[0], /image-pair has a caption of its own and captions on its frames/);
  const bad = clone(c);
  bad.chapters.find(ch => ch.id === 'nature-to-form').blocks[1].caption = 'plain string';
  assert.ok(validateCaseFormat(bad).some(e => e.includes('.caption: must be an object')));
  const other = clone(example);
  other.chapters.find(ch => ch.id === 'nature-to-form').blocks[2].caption = { en: 'x', fr: 'x' };
  assert.ok(validateCaseFormat(other).some(e => e.includes('unknown field "caption" for text-image')), 'only image-pair and the blocks that have one take a caption');
});

test('layout rule mobile-pair-caption: a frame caption over 40 characters under mobile: "pair"', () => {
  const cap = n => ({ en: 'x'.repeat(n), fr: 'y'.repeat(Math.max(0, n - 5)) });
  const pair = (c1, c2, mobile = 'pair') => [{ type: 'image-pair', mobile, images: [frame('photo', 'tall', { caption: c1 }), frame('photo', 'tall', { caption: c2 })] }];
  assert.deepEqual(rulesOf(pair(cap(40), cap(20))), [], 'up to 40 characters is fine');
  assert.deepEqual(rulesOf(pair(cap(41), cap(20))), ['mobile-pair-caption']);
  assert.deepEqual(rulesOf(pair({ en: 'short', fr: 'z'.repeat(45) }, cap(5))), ['mobile-pair-caption'], 'either language counts');
  assert.deepEqual(rulesOf(pair(cap(80), cap(80), undefined).map(b => (delete b.mobile, b))), [], 'without mobile: pair nothing is said');
  const d = layoutCase(pair(cap(60), cap(60)));
  const msg = layoutIssues(d, manifestOf(d)).map(i => i.message).join(' ');
  assert.match(msg, /one caption for the whole pair/);
  const shared = layoutCase([{ type: 'image-pair', mobile: 'pair', caption: cap(200), images: [frame('photo', 'tall'), frame('photo', 'tall')] }]);
  assert.deepEqual(layoutIssues(shared, manifestOf(shared)), [], 'a long caption of the block itself is the intended way');
});

test('the example page shows both pair captions: one for the pair, and two short frame captions', () => {
  const pairs = examplePage.chapters.flatMap(ch => ch.blocks).filter(b => b.type === 'image-pair' && b.mobile === 'pair');
  assert.ok(pairs.some(b => b.caption && b.images.every(i => !i.caption)), 'a pair with one shared caption');
  assert.ok(pairs.some(b => !b.caption && b.images.every(i => i.caption && ['en', 'fr'].every(l => i.caption[l].length <= 40))), 'a pair with two short frame captions');
  assert.deepEqual(caseWarnings(examplePage), []);
});

// Task 04: Jane's chapters on columns; rows of an outcome-montage with spans.
const janeManifest = (await read('../../assets/cases/jane/images.json')).images;

test('Jane: the eight chapters of task 11 and the whole page have no layout issue; every frame and text is still there', () => {
  // Task 11 (Kamila, 2026-12-03): the new order and frames. No layout issue may appear on the page.
  assert.deepEqual(layoutIssues(jane, janeManifest).map(i => `${i.chapter}/${i.block}:${i.rule}`).sort(), []);
  const chapter = id => jane.chapters.find(c => c.id === id).blocks;
  const types = id => chapter(id).map(b => b.type);
  assert.deepEqual(jane.chapters.map(c => c.id), ['reveal', 'campaign', 'identity', 'nature-to-form', 'multiple-forms', 'designing-with-ai', 'beyond-the-product', 'outcome']);
  assert.deepEqual(jane.chapters.map(c => c.title.fr), ['Le projet', 'Campagne', 'Logo et couleurs', 'Design du sac', 'Façons de le porter', 'Direction IA', 'Packaging', 'Bilan']);
  assert.deepEqual(types('reveal'), ['hero-reveal', 'lead', 'chapter-intro', 'callout', 'principles-list', 'chapter-menu']);
  assert.deepEqual(types('campaign'), ['chapter-intro', 'image-full', 'image-pair', 'image-full']);
  assert.deepEqual(types('identity'), ['chapter-intro', 'logo-showcase', 'principles-list', 'palette-swatches', 'image-full', 'image-pair']);
  assert.deepEqual(types('nature-to-form'), ['chapter-intro', 'image-row-3', 'image-full']);
  assert.deepEqual(types('multiple-forms'), ['chapter-intro', 'image-pair', 'image-pair']);
  assert.deepEqual(types('beyond-the-product'), ['chapter-intro', 'image-full', 'image-pair', 'image-pair']);
  assert.deepEqual(types('outcome'), ['chapter-intro', 'image-pair', 'image-full', 'principles-list']);
  // The wide key frames: 10 columns, alternate sides, no caption.
  const wide = jane.chapters.flatMap(c => c.blocks).filter(b => b.type === 'image-full' && b.image.span === 10);
  assert.deepEqual(wide.map(b => b.side), ['left', 'right', 'left', 'right', 'left', 'right']);
  assert.ok(wide.every(b => b.image.caption === undefined));
  assert.deepEqual(wide.map(b => (b.image.src ?? b.image.art.horizontal).replace('jane-', '').split('-photo-').pop().split('-image-').pop().split('-detail-').pop()), ['tree-roots-improved', 'back-blur', 'inner-patch', 'final-vines', 'stacked-boxes-horizontal', 'close-face']);
  const pairs = id => chapter(id).filter(b => b.type === 'image-pair');
  assert.deepEqual(pairs('beyond-the-product').map(b => b.ratio), ['6:5', '1:1']);
  assert.deepEqual(pairs('identity').map(b => b.ratio), ['1:1']);
  // Task 12: the three logos in one row with their captions; the pair of details has both captions; the packaging pair has none.
  const logos = chapter('identity').find(b => b.type === 'logo-showcase');
  assert.deepEqual(logos.images.map(i => i.src.replace('jane-identity-logo-', '')), ['vertical', 'horizontal', 'symbol']);
  assert.deepEqual(logos.images.map(i => i.caption.fr), ['Vertical', 'Horizontal', 'Symbole']);
  assert.deepEqual(pairs('identity')[0].images.map(i => i.caption.fr), ['Le symbole devient pendentif.', 'Le symbole scelle le papier de soie.']);
  assert.deepEqual(pairs('identity')[0].images.map(i => i.caption.en), ['The symbol becomes a charm.', 'The symbol seals the tissue paper.']);
  assert.deepEqual(pairs('beyond-the-product')[1].images.map(i => i.src.split('-').slice(-3).join('-')), ['tag-on-bag-horizontal', 'detail-identity-tag'].map(x => x.split('-').slice(-3).join('-')));
  assert.ok(pairs('beyond-the-product')[1].images.every(i => i.caption === undefined) && pairs('beyond-the-product')[1].caption === undefined);
  // Every pair of photos: a caption on both frames or on neither.
  for (const c of jane.chapters) for (const b of c.blocks.filter(x => x.type === 'image-pair')) assert.ok(b.images.every(i => i.caption) || b.images.every(i => !i.caption), `${c.id}: captions of a pair`);
  const kit = chapter('designing-with-ai').find(b => b.type === 'sequence');
  assert.equal(kit.span, 12, 'the caption under the four photos of the model runs the whole width');
  assert.deepEqual(pairs('campaign').map(b => b.ratio), ['4:5']); // task 14: the head of the basalt frame is not cut
  assert.equal(chapter('nature-to-form').find(b => b.type === 'image-row-3').images.map(i => i.span).join(), '3,3,6');
  assert.equal(chapter('nature-to-form').find(b => b.type === 'image-row-3').caption.fr, 'De la liane à l’anse : portée parallèle ou entrelacée.');
  // The six "what I learned" cards, the summary tables, the carousel of sketches and THE VINE are gone from the page.
  const json = JSON.stringify(jane);
  assert.ok(!/THE VINE/i.test(json), 'THE VINE is nowhere');
  assert.ok(!jane.chapters.some(c => c.blocks.some(b => ['two-columns', 'title-table', 'carousel'].includes(b.type))));
  assert.ok(!json.includes('sketch-basic-config') && !json.includes('beyond-the-product-detail-paper-wax-seal'), 'unused frames are off the page');
});

test('wide key frame (task 7): span 10 needs a side, takes no caption, only an image-full; the sides alternate', () => {
  const manifest = {};
  // `prefix` of the name: the example page for the format checks (withBlock), x-a for the layout rules and the markup.
  const maker = prefix => (name, extra = {}) => { manifest[`${prefix}${name}`] = { width: 2400, height: 1792, widths: [640, 1600, 2400] }; return { src: `${prefix}${name}`, alt: { en: 'a', fr: 'a' }, ...extra }; };
  const vimg = maker('example-outcome-photo-'), img = maker('x-a-photo-');
  const vwide = (name, side, extra = {}) => ({ type: 'image-full', ...(side ? { side } : {}), image: vimg(name, { span: 10, ...extra }) });
  const wide = (name, side, extra = {}) => ({ type: 'image-full', ...(side ? { side } : {}), image: img(name, { span: 10, ...extra }) });
  assert.deepEqual(validateCaseFormat(withBlock(vwide('one', 'left'))), []);
  assert.deepEqual(validateCaseFormat(withBlock(vwide('one', 'right', { minVisible: 0.86 }))), []);
  assert.ok(validateCaseFormat(withBlock(vwide('one'))).some(e => e.includes('.side') && e.includes('required')));
  assert.ok(validateCaseFormat(withBlock({ type: 'image-full', side: 'left', image: vimg('one', { span: 12 }) })).some(e => e.includes('.side') && e.includes('only for')));
  assert.ok(validateCaseFormat(withBlock(vwide('one', 'left', { caption: { en: 'Box.', fr: 'La boîte.' } }))).some(e => e.includes('.caption') && e.includes('no visible caption')));
  assert.ok(validateCaseFormat(withBlock({ type: 'image-pair', images: [vimg('one', { span: 10 }), vimg('two')] })).some(e => e.includes('only for the frame of an image-full')));
  assert.ok(validateCaseFormat(withBlock(vwide('one', 'left', { minVisible: 1.2 }))).some(e => e.includes('minVisible')));
  assert.ok(validateCaseFormat(withBlock({ type: 'carousel', images: [vimg('a'), vimg('b'), vimg('c', { minVisible: 0.9 })] })).some(e => e.includes('minVisible')));
  const rules = blocks => layoutIssues(layoutCase(blocks), manifest).map(i => i.rule);
  assert.ok(!rules([wide('a', 'left'), wide('b', 'right'), wide('c', 'left')]).includes('wide-side'));
  assert.ok(rules([wide('a', 'right')]).includes('wide-side'), 'the first one stands at the left');
  assert.ok(rules([wide('a', 'left'), wide('b', 'left')]).includes('wide-side'), 'two in a row on one side');
  // Markup: the side, the limit variables (3:2 only when the file size is unknown) and the share that must stay visible.
  const render = createBlockRenderer({ caseId: 'x', chapterIds: ['a'], locale: 'en', manifest, escapeText: t => t, escapeAttribute: t => t });
  const html = render['image-full'](wide('a', 'right', { minVisible: 0.86 }));
  assert.ok(html.includes('data-wide data-hcap data-side="right"') && html.includes('--hk:10;--hr:1.3393;--mv:0.86;'), html); // the file's own 2400 x 1792, not 3:2
  assert.ok(render['image-full']({ ...wide('a', 'right'), ratio: '3:2' }).includes('--hr:1.5000;'), 'an authored ratio is a deliberate crop');
  assert.ok(html.includes('sizes="(min-width: 1100px) min(83.4vw, 1320px), 100vw"'));
  // A pair with an authored ratio and a minimum share: the proportion of both frames, the limit variables of the row.
  const pair = render['image-pair']({ type: 'image-pair', ratio: '6:5', images: [img('p'), img('q', { minVisible: 0.9 })] });
  assert.ok(pair.includes('data-hcap') && pair.includes('--shared:6 / 5;--hk:6;--hr:1.2000;--mv:0.9;'), pair);
  assert.ok(!render['image-full']({ type: 'image-full', image: img('plain', { span: 12 }) }).includes('data-hcap'));
});

test('outcome-montage with spans of 6: rows are packed in pairs, each row keeps its own size and its own 1.15x limit', () => {
  const frames = [['tall', 800, 1200], ['tall', 800, 1200], ['wide', 2400, 1600], ['wide', 2400, 1600]];
  const manifest = {};
  const images = frames.map(([kind, width, height], i) => {
    const src = `x-outcome-photo-${kind}-${i}`;
    manifest[src] = { width, height, widths: [640, width] };
    return { src, alt: { en: '', fr: '' }, span: 6 };
  });
  const render = createBlockRenderer({ caseId: 'x', chapterIds: ['outcome'], locale: 'en', manifest, escapeText: t => t, escapeAttribute: t => t });
  const html = render['outcome-montage']({ type: 'outcome-montage', images });
  const cells = [...html.matchAll(/<figure class="kc-case-cell"[^>]*style="([^"]*)"/g)].map(m => m[1]);
  assert.equal(cells.length, 4);
  const shared = cells.map(c => c.match(/--shared:([^;]*);/)?.[1]);
  const cap = cells.map(c => c.match(/--cap:(\d+)px/)?.[1]);
  assert.deepEqual(shared, ['800 / 1200', '800 / 1200', '2400 / 1600', '2400 / 1600'], 'a row of verticals stays vertical next to a row of horizontals');
  assert.deepEqual(cap, ['920', '920', '2760', '2760'], 'each row is limited by its own frames');
  // A single row keeps the block-level scheme (no per-cell sizes).
  const single = render['outcome-montage']({ type: 'outcome-montage', images: images.slice(0, 2).concat(images[2]).map((i, k) => ({ ...i, span: 4 })) });
  assert.ok(!/<figure class="kc-case-cell"[^>]*--shared/.test(single));
});

// Task 07: text-6, row captions, logo scale.
test('text-6: width 6 (default) or 8, nothing else; the layout check allows 8 and flags 12', () => {
  const block = span => ({ type: 'text-6', text: { en: 'Text.', fr: 'Texte.' }, ...(span === undefined ? {} : { span }) });
  const check = span => { const d = clone(example); outcomeOf(d).blocks.push(block(span)); return validateCaseFormat(d); };
  assert.deepEqual(check(undefined), []);
  assert.deepEqual(check(6), []);
  assert.deepEqual(check(8), []);
  assert.ok(check(12).some(e => /text-6 width must be 6/.test(e)));
  assert.ok(check(4).some(e => /text-6 width must be 6/.test(e)));
  assert.deepEqual(rulesOf([block()]), []);
  assert.deepEqual(rulesOf([block(8)]), []);
});

test('text-6: renders ordinary chapter text, no span written (the chapter places it), short words tied', () => {
  const render = createBlockRenderer({ caseId: 'x', chapterIds: ['a'], locale: 'fr', manifest: {}, escapeText: t => t, escapeAttribute: t => t });
  const html6 = render['text-6']({ type: 'text-6', text: { en: 'The map of the sea.', fr: 'La carte de la mer à voir.' } });
  assert.match(html6, /^<div class="kc-case-text6 kc-case-cols"><div class="kc-case-text6-body"><p class="kc-case-text"/);
  assert.ok(!html6.includes('--tsp'));
  assert.ok(html6.includes('La\u00A0carte de\u00A0la\u00A0mer à\u00A0voir.'));
  const html8 = render['text-6']({ type: 'text-6', span: 8, text: { en: 'Text.', fr: 'Texte.' } });
  assert.ok(!html8.includes('--tsp'), 'the authored span does not apply to chapter text (task of 2026-12-01)');
});

test('layout rule row-captions: all frames of a row have a caption with the same number of lines, or none does', () => {
  const cap = (en, fr = en) => ({ caption: { en, fr } });
  const pair = (a, b) => rulesOf([{ type: 'image-pair', images: [frame('photo', 'wide', a), frame('photo', 'wide', b)] }]);
  assert.deepEqual(pair({}, {}), [], 'no captions');
  assert.deepEqual(pair(cap('Box.'), cap('Dust bag.')), [], 'both short');
  assert.deepEqual(pair(cap('Box.'), {}), ['row-captions'], 'one of two');
  assert.deepEqual(pair(cap('Box.'), cap('A caption that runs on for a long time, long enough to need several lines on a desktop in a column of six, and then some more words so that it must wrap again and again.')), ['row-captions'], 'one line against several');
  const trio = rulesOf([{ type: 'image-row-3', images: [cap('A'), {}, cap('C')].map(c => frame('photo', 'wide', c)) }]);
  assert.deepEqual(trio, ['row-captions']);
});

test('chapter-intro: no span or narrow flag in the markup; short words are always tied', () => {
  const render = createBlockRenderer({ caseId: 'x', chapterIds: ['a'], locale: 'fr', manifest: {}, escapeText: t => t, escapeAttribute: t => t });
  const intro = span => render['chapter-intro']({ type: 'chapter-intro', text: { en: 'The map.', fr: 'La carte où.' }, ...(span === undefined ? {} : { span }) });
  for (const span of [undefined, 6, 8]) {
    assert.ok(!intro(span).includes('data-narrow') && !intro(span).includes('--tsp'));
    assert.ok(intro(span).includes('La\u00A0carte où.') || intro(span).includes('La\u00A0carte\u00A0où.'));
  }
});

test('lead: one paragraph of real words in spans with ordinary spaces; the palette has no long caption and shows role, then "name · code"', () => {
  const render = createBlockRenderer({ caseId: 'x', chapterIds: ['a'], locale: 'en', manifest: {}, escapeText: t => t, escapeAttribute: t => t });
  const lead = render.lead({ type: 'lead', text: { en: 'The jungle does not follow rules.', fr: 'La jungle.' } });
  assert.match(lead, /^<p class="kc-case-lead" data-kc-lead>(<span class="kc-case-lead-word">[^<]+<\/span> ?)+<\/p>$/);
  assert.equal(lead.replace(/<[^>]+>/g, '').replace(/\u00A0/g, ' '), 'The jungle does not follow rules.');
  const pal = render['palette-swatches']({ type: 'palette-swatches', swatches: [{ name: { en: 'Burgundy', fr: 'Bordeaux' }, role: { en: 'Hero colour', fr: 'Couleur phare' }, hex: '#6C2F2B' }] });
  assert.ok(pal.indexOf('kc-case-swatch-role') < pal.indexOf('kc-case-swatch-name'));
  assert.ok(pal.includes('Burgundy\u00A0·\u00A0<span class="kc-case-swatch-code">#6C2F2B</span>'));
});

test('layout rule intro-after-media: a chapter-intro after a media block is reported, first or after text it is not', () => {
  const body = 'A chapter description of the right length for its container: two hundred and fifty characters at least, so that the length rule stays quiet here and only the rule under test speaks, whatever the media blocks around it may be doing on the page. ';
  const intro = { type: 'chapter-intro', text: { en: body + 'Second sentence closes it.', fr: body + 'Une seconde phrase la termine.' } };
  const photo = { type: 'image-full', image: frame('photo', 'wide', {}) };
  assert.deepEqual(rulesOf([intro, photo]), []);
  assert.deepEqual(rulesOf([{ type: 'lead', text: { en: 'A.', fr: 'A.' } }, intro, photo]), []);
  assert.ok(rulesOf([photo, intro]).includes('intro-after-media'));
  assert.ok(rulesOf([photo, photo, intro]).includes('intro-after-media'));
});

test('logo scale: optional number from 0.3 to 1.5, only in a logo-showcase; the renderer sets --k on the logo cell', () => {
  const logo = extra => ({ src: 'example-outcome-logo-x', format: 'svg', alt: { en: 'a', fr: 'a' }, ...extra });
  const check = (image, type = 'logo-showcase') => { const d = clone(example); outcomeOf(d).blocks.push(type === 'logo-showcase' ? { type, images: [image] } : { type: 'image-full', image }); return validateCaseFormat(d); };
  assert.deepEqual(check(logo({ scale: 0.7 })), []);
  assert.ok(check(logo({ scale: 2 })).some(e => /scale/.test(e)));
  assert.ok(check(logo({ scale: 'big' })).some(e => /scale/.test(e)));
  assert.ok(check(logo({ scale: 0.7 }), 'image-full').some(e => /scale/.test(e)));
  const render = createBlockRenderer({ caseId: 'example', chapterIds: ['outcome'], locale: 'en', manifest: { 'example-outcome-logo-x': { format: 'svg', width: 100, height: 40, widths: [100] } }, escapeText: t => t, escapeAttribute: t => t });
  assert.match(render['logo-showcase']({ type: 'logo-showcase', images: [logo({ scale: 0.7 })] }), /<figure class="kc-case-cell kc-case-logo" style="--k:0.7;"/);
  assert.match(render['logo-showcase']({ type: 'logo-showcase', images: [logo({})] }), /<figure class="kc-case-cell kc-case-logo">/);
});

// ---------- carousel (task 06) ----------
const carouselCase = (block) => { const d = clone(example); d.chapters.find(c => c.id === 'campaign').blocks.push({ type: 'carousel', ...block }); return validateCaseFormat(d); };
const carImg = (n, extra = {}) => ({ src: `example-campaign-detail-c${n}`, alt: { en: `a${n}`, fr: `a${n}` }, ...extra });

test('carousel: 3 to 12 frames, optional ratio (phone cell), label and caption; "frame" is refused (task 20)', () => {
  assert.deepEqual(carouselCase({ images: [1, 2, 3].map(n => carImg(n)) }), []);
  assert.deepEqual(carouselCase({ ratio: '3:4', label: { en: 'Details', fr: 'Détails' }, caption: { en: 'C', fr: 'C' }, images: [1, 2, 3].map(n => carImg(n, { caption: { en: 'x', fr: 'x' }, focus: { x: 0.5, y: 0.3 } })) }), []);
  assert.ok(carouselCase({ images: [1, 2].map(n => carImg(n)) }).some(e => e.includes('needs at least 3 image(s)')));
  assert.ok(carouselCase({ images: Array.from({ length: 13 }, (_, n) => carImg(n)) }).some(e => e.includes('allows at most 12 image(s)')));
  // The width in columns is gone: every value, the old ones included, is refused with the reason.
  for (const frame of [3, 4, 5, 6, 8, '5']) {
    const errors = carouselCase({ frame, images: [1, 2, 3].map(n => carImg(n)) });
    assert.ok(errors.some(e => e.includes('.frame: "frame" was removed (task 20): carousel frames share one height and keep their own proportions')), `frame ${frame}\n${errors.join('\n')}`);
    assert.ok(!errors.some(e => e.includes('unknown field "frame"')), 'one clear message, not "unknown field"');
  }
  assert.ok(carouselCase({ ratio: '3/4', images: [1, 2, 3].map(n => carImg(n)) }).some(e => e.includes('.ratio: must be "width:height"')));
  assert.ok(carouselCase({ images: [carImg(1), carImg(2), { src: 'example-campaign-detail-c3' }] }).some(e => e.includes('"alt" is required')));
  assert.ok(carouselCase({ autoplay: true, images: [1, 2, 3].map(n => carImg(n)) }).some(e => e.includes('unknown field "autoplay" for carousel')));
});

test('carousel: a frame takes no span, art pair or zoomed crop (one frame height and one phone cell for the whole row)', () => {
  const errs = carouselCase({ images: [
    carImg(1, { span: 4 }),
    { art: { horizontal: 'example-campaign-detail-h', vertical: 'example-campaign-detail-v' }, alt: { en: 'a', fr: 'a' } },
    carImg(3, { crop: { x: 0, y: 0, w: 0.5, h: 0.5, label: { en: 'z', fr: 'z' } } }),
  ] });
  for (const key of ['span', 'art', 'crop']) assert.ok(errs.some(e => e.includes(`.${key}: a carousel frame takes no "${key}"`)), `${key}\n${errs.join('\n')}`);
});

test('carousel height (task 20): the formula of case-carousel.mjs gives the approved 551px on 1440 x 800', () => {
  // The example carousel: four verticals and one horizontal, one-line captions (Kamila approved H 551, widths 411 / 827 / 459 / 411).
  const frames = [[895, 1200], [1536, 1024], [1145, 1374], [895, 1200], [1792, 2400]].map(([w, h]) => ({ w, h, caption: 'Placeholder caption: frame one.' }));
  const n = carouselNumbers(frames, null);
  assert.equal(n.rv, 0.8333); assert.equal(n.rh, 1.5); assert.equal(n.cap, 1);
  const at = carouselHeight(n, CAROUSEL_REFERENCE);
  // 80% of 800 = 640, minus buttons 44 + 16, minus caption gap 8 + one line 21.
  assert.equal(at.a, 551); assert.equal(at.H, 551);
  assert.deepEqual(frames.slice(0, 4).map(f => Math.round(at.H * f.w / f.h)), [411, 827, 459, 411]);
  assert.ok(at.b > at.H && at.c > at.H, 'neither column limit binds');
  // A low window: the same caption no longer fits the narrowest frame, a second line is kept and H drops by 21px.
  const low = carouselHeight(n, { width: 1376, height: 500 });
  assert.equal(low.captions, 8 + 21 + 21);
  assert.equal(low.H, 400 - 60 - 50);
  // A panorama (3:1) is limited to 8 columns: the whole carousel gets lower, nothing is cropped.
  const pano = carouselHeight(carouselNumbers([...frames, { w: 2400, h: 800, caption: 'x' }], null), CAROUSEL_REFERENCE);
  assert.ok(Math.abs(pano.H - (8 * (1376 - 264) / 12 + 7 * 24) / 3) < 0.01, `H ${pano.H}`);
  // The carousel caption: gap and its lines (6 columns wide from 40rem).
  const withShared = carouselHeight(carouselNumbers(frames, 'A caption.'), CAROUSEL_REFERENCE);
  assert.equal(withShared.shared, 29); assert.equal(withShared.H, 551 - 29);
});

test('carousel sizes (task 20.1): larger column limits in a portrait window, a larger phone frame within 80%', () => {
  const frames = [[895, 1200], [1536, 1024], [1145, 1374], [895, 1200], [1792, 2400]].map(([w, h]) => ({ w, h, caption: 'Placeholder caption: frame one.' }));
  const n = carouselNumbers(frames, null);
  // iPad upright 820 x 1100 (grid 756px, column 41px): 11 columns for the horizontal frame set H = 691 / 1.5 = 460.7.
  const portrait = carouselHeight(n, { width: 756, height: 1100, portrait: true });
  assert.ok(Math.abs(portrait.H - 460.67) < 0.01, `H ${portrait.H}`);
  assert.deepEqual([frames[0], frames[1]].map(f => Math.round(portrait.H * f.w / f.h)), [344, 691]);
  // The same window in landscape limits (5 / 8) keeps the task 20 size: 496 / 1.5 = 330.7.
  assert.ok(Math.abs(carouselHeight(n, { width: 756, height: 1100 }).H - 330.67) < 0.01);
  // The reference windows of layout-check are landscape: unchanged.
  assert.equal(carouselHeight(n, CAROUSEL_REFERENCE).H, 551);
  // Phone, shared cell 3:4. 393 x 660 (container 361): 80% = 528 - 60 - 29 = 439 high, so 329.25 wide (under 341).
  const cell = 3 / 4;
  const p660 = carouselPhoneWidth(n, { width: 361, height: 660, cell });
  assert.equal(p660.W, 329.25); assert.equal(p660.floor, false);
  // 393 x 750: the container minus 20px (341) wins; 360 x 640 (container 328): 308.
  assert.equal(carouselPhoneWidth(n, { width: 361, height: 750, cell }).W, 341);
  assert.equal(carouselPhoneWidth(n, { width: 328, height: 640, cell }).W, 308);
  // A very low window: the floor of 3 of the 4 columns (242px in 328) wins over 80%.
  const low = carouselPhoneWidth(n, { width: 328, height: 450, cell });
  assert.equal(low.W, 242); assert.equal(low.floor, true);
  // A long caption on the narrower phone frame reserves a second line: the frame is one line (21px) lower.
  const long = carouselNumbers(frames.map(f => ({ ...f, caption: 'A placeholder caption that runs past one line.' })), null);
  assert.equal(carouselPhoneWidth(long, { width: 361, height: 660, cell }).W, (439 - 21) * cell);
});

test('carousel layout rules (task 20): fits at the 1440 x 800 height, wide frame, phone crop, stretch on 1920 x 1080, long caption', () => {
  const names = n => `x-c-detail-f${n}`;
  const manifest = {
    [names(1)]: { width: 900, height: 1200, widths: [640, 900] }, [names(2)]: { width: 900, height: 1200, widths: [640, 900] },
    [names(3)]: { width: 1500, height: 1000, widths: [640, 1024, 1500] }, [names(4)]: { width: 400, height: 533, widths: [400] },
    [names(5)]: { width: 2400, height: 800, widths: [640, 1024, 2400] },
  };
  const img = (n, extra = {}) => ({ src: names(n), alt: { en: '', fr: '' }, ...extra });
  const rules = (block) => layoutIssues(layoutCase([{ type: 'carousel', ...block }]), manifest).map(i => i.rule).sort();
  // H = 640 - 60 = 580 without captions: three verticals are 3 x 435 + 2 x 24 = 1353px, inside 1376.
  assert.deepEqual(rules({ images: [img(1), img(2), img(1)] }), ['carousel-fits']);
  assert.deepEqual(rules({ images: [img(1), img(2), img(1), img(2)] }), [], 'four verticals scroll: no issue (no "no-cut" rule any more)');
  assert.deepEqual(rules({ images: [img(1), img(2), img(3)] }), ['carousel-crop'], 'a horizontal frame in the vertical phone cell without a focus point');
  assert.deepEqual(rules({ images: [img(1), img(2), img(3, { focus: { x: 0.5, y: 0.5 } })] }), [], 'with a focus point');
  assert.deepEqual(rules({ images: [img(1), img(2), img(3, { focusMobile: { x: 0.5, y: 0.5 } })] }), [], 'the phone uses focusMobile');
  assert.deepEqual(rules({ ratio: '3:2', images: [img(3), img(3, { focus: { x: 0.5, y: 0.5 } }), img(3)] }), [], 'the phone cell follows ratio');
  assert.deepEqual(rules({ images: [img(1), img(2), img(4), img(1)] }), ['carousel-stretch'], '603px on 1920 x 1080 against a 400px file');
  assert.deepEqual(rules({ images: [img(1), img(2), img(5, { focus: { x: 0.5, y: 0.5 } }), img(1)] }), ['carousel-wide-frame'], 'a 3:1 frame makes every frame 303px high instead of 580');
  assert.deepEqual(rules({ images: [img(1), img(2), img(3, { focus: { x: 0.5, y: 0.5 } }), img(1)] }), [], 'a 3:2 frame stays under its 8 columns');
  const long = 'A caption that is far too long for a frame of a carousel on a phone.';
  assert.deepEqual(rules({ images: [img(1, { caption: { en: 'Short', fr: long } }), img(2), img(1), img(2)] }), ['carousel-caption-long']);
});

test('carousel markup: region with FR/EN button names, frames "N sur M", own proportions, hidden controls and live position', () => {
  const manifest = { 'x-a-detail-one': { width: 900, height: 1200, widths: [640, 900] }, 'x-a-detail-two': { width: 1500, height: 1000, widths: [640, 1500] } };
  const block = { type: 'carousel', images: ['one', 'two', 'one'].map(n => ({ src: `x-a-detail-${n}`, alt: { en: `Alt ${n}`, fr: `Alt ${n} FR` }, caption: { en: n, fr: n } })) };
  const html = locale => createBlockRenderer({ caseId: 'x', chapterIds: ['a'], locale, manifest, escapeText: t => t, escapeAttribute: t => t }).carousel(block);
  const fr = html('fr'), en = html('en');
  // Phone cell from the first frame; from 30rem the widest vertical (0.75) and horizontal (1.5) proportions and the caption numbers.
  assert.match(fr, /^<section class="kc-case-carousel" aria-roledescription="carrousel" aria-label="Galerie d’images" style="--car-r:900 \/ 1200;--car-rv:0\.75;--car-rh:1\.5;--car-cap:1;--car-t2:[\d.]+;--car-t3:[\d.]+;--car-pw2:[\d.]+;--car-pw3:[\d.]+;--car-n:3;--car-sum:3;" data-kc-carousel>/);
  assert.ok(!fr.includes('--fr:'), 'no width in columns');
  assert.deepEqual([...fr.matchAll(/style="(--r:[^"]+)" data-kc-carousel-item/g)].map(m => m[1]), ['--r:900 / 1200;', '--r:1500 / 1000;', '--r:900 / 1200;'], 'each frame its own proportions');
  assert.match(en, /aria-roledescription="carousel" aria-label="Image gallery"/);
  assert.ok(fr.includes('aria-label="Image précédente"') && fr.includes('aria-label="Image suivante"'));
  assert.ok(en.includes('aria-label="Previous image"') && en.includes('aria-label="Next image"'));
  assert.ok(fr.includes('data-kc-carousel-controls hidden'), 'buttons hidden until the script runs');
  assert.ok(fr.includes('aria-controls="kc-case-carousel-1"') && fr.includes('id="kc-case-carousel-1" role="group" aria-label="Images" tabindex="0"'));
  assert.deepEqual([...fr.matchAll(/aria-label="(\d+ sur 3)"/g)].map(m => m[1]), ['1 sur 3', '2 sur 3', '3 sur 3']);
  assert.deepEqual([...en.matchAll(/aria-label="(\d+ of 3)"/g)].map(m => m[1]), ['1 of 3', '2 of 3', '3 of 3']);
  assert.ok(fr.includes('aria-live="polite"') && fr.includes('data-template="Image {n} sur {m}"'));
  assert.ok(en.includes('data-template="Image {n} of {m}"'));
  assert.equal((fr.match(/<figcaption class="kc-case-caption">/g) ?? []).length, 3, 'small caption under every frame');
  const labelled = createBlockRenderer({ caseId: 'x', chapterIds: ['a'], locale: 'fr', manifest, escapeText: t => t, escapeAttribute: t => t }).carousel({ ...block, ratio: '3:4', label: { en: 'Details', fr: 'Détails' }, caption: { en: 'All', fr: 'Tout' } });
  assert.match(labelled, /aria-label="Détails" style="--car-r:3 \/ 4;--car-rv:0\.75;--car-rh:1\.5;--car-cap:1;[^"]*--car-s-on:1;--car-s:2\.24;--car-sw:2\.24;"/);
});

test('carousel behavior script is loaded only by pages with a carousel', async () => {
  const page = async p => readFile(new URL(`../../${p}`, import.meta.url), 'utf8');
  assert.ok((await page('cases/example/index.html')).includes('<script src="/scripts/case/carousel.js"></script>'));
  assert.ok((await page('en/cases/example/index.html')).includes('<script src="/scripts/case/carousel.js"></script>'));
  // Jane (layout "split") has no carousel since task 11: its episodes are tabs, so the script is not loaded.
  assert.ok(!(await page('cases/jane/index.html')).includes('carousel.js'));
  assert.ok(!(await page('en/cases/jane/index.html')).includes('carousel.js'));
  assert.ok(!(await page('cases/_foundation/index.html')).includes('carousel'));
  assert.ok(!(await page('en/cases/_foundation/index.html')).includes('carousel'));
});

// Task 17: label-columns, a label and two text columns.
const labelColumns = (extra = {}) => ({ type: 'label-columns', label: { en: 'Label', fr: 'Rubrique' }, columns: [{ en: 'Left one.\n\nLeft two.', fr: 'Gauche un.\n\nGauche deux.' }, { en: 'Right.', fr: 'Droite.' }], ...extra });
const withBlock = block => { const d = clone(example); outcomeOf(d).blocks.push(block); return d; };

test('label-columns: a label and exactly two columns, no span', () => {
  assert.deepEqual(validateCaseFormat(withBlock(labelColumns())), []);
  const noLabel = labelColumns(); delete noLabel.label;
  assert.ok(validateCaseFormat(withBlock(noLabel)).some(e => e.endsWith('"label" is required for label-columns')));
  const noColumns = labelColumns(); delete noColumns.columns;
  assert.ok(validateCaseFormat(withBlock(noColumns)).some(e => e.endsWith('"columns" is required for label-columns')));
  for (const count of [1, 3]) {
    const block = labelColumns({ columns: labelColumns().columns.concat({ en: 'Third.', fr: 'Troisième.' }).slice(0, count) });
    const errors = validateCaseFormat(withBlock(block));
    assert.ok(errors.some(e => e.includes(`.columns: must be a list of exactly two texts [left, right]`) && e.includes(`(got ${count})`)), errors.join('\n'));
  }
  assert.ok(validateCaseFormat(withBlock(labelColumns({ columns: 'Left and right' }))).some(e => e.includes('.columns: must be a list of exactly two texts')));
  assert.ok(validateCaseFormat(withBlock(labelColumns({ columns: [{ en: 'Left.', fr: 'Gauche.' }, 'Right.'] }))).some(e => e.includes('.columns[1]: must be an object {"en"')));
  assert.ok(validateCaseFormat(withBlock(labelColumns({ span: 4 }))).some(e => e.includes('unknown field "span" for label-columns')));
});

test('label-columns: an empty French label or column passes a draft and blocks publication', () => {
  const draft = withBlock(labelColumns({ label: { en: 'Label', fr: '' }, columns: [{ en: 'Left.', fr: 'Gauche.' }, { en: 'Right.', fr: '' }] }));
  assert.deepEqual(validateCaseFormat(draft), []);
  const errors = validateCasePublication(draft, allFiles);
  const at = `blocks[${outcomeOf(draft).blocks.length - 1}]`;
  assert.ok(errors.some(e => e.includes(`${at}.label: FR text is missing`)), errors.join('\n'));
  assert.ok(errors.some(e => e.includes(`${at}.columns[1]: FR text is missing`)), errors.join('\n'));
  assert.ok(!errors.some(e => e.includes(`${at}.columns[0]`)), errors.join('\n'));
});

test('label-columns markup: an h3 label, then the left and the right column, paragraphs from blank lines', () => {
  const render = locale => createBlockRenderer({ caseId: 'x', chapterIds: ['a'], locale, manifest: {}, escapeText: t => t, escapeAttribute: t => t })['label-columns'](labelColumns());
  const fr = render('fr'), en = render('en');
  assert.match(fr, /^<div class="kc-case-labelcols kc-case-cols"><h3 class="kc-case-label kc-case-labelcols-label">Rubrique<\/h3><div class="kc-case-copy kc-case-labelcols-col" data-col="left">/);
  assert.ok(en.includes('>Label</h3>'));
  // Reading order is source order: label, left column (two paragraphs), right column.
  const order = ['Rubrique', 'Gauche un.', 'Gauche deux.', 'Droite.'].map(t => fr.indexOf(t));
  assert.deepEqual([...order].sort((a, b) => a - b), order);
  assert.ok(order.every(i => i > 0));
  assert.equal((fr.match(/<p class="kc-case-text">/g) ?? []).length, 3);
  assert.ok(fr.indexOf('data-col="left"') < fr.indexOf('Gauche deux.') && fr.indexOf('Gauche deux.') < fr.indexOf('data-col="right"'), 'text does not flow from one column into the other');
  assert.equal((fr.match(/<h[1-6]/g) ?? []).length, 1);
});

test('label-columns: the layout check reports nothing for it', () => {
  assert.deepEqual(rulesOf([labelColumns()]), []);
});

test('the example page shows label-columns with Jane identity texts and a second text 4 + image 8 on the other side', () => {
  const blocks = examplePage.chapters.find(c => c.id === 'columns').blocks;
  const [labelBlock, split] = blocks.slice(-2);
  assert.equal(labelBlock.type, 'label-columns');
  assert.deepEqual(labelBlock.label, { en: 'Label', fr: 'Rubrique' });
  // The example keeps the identity texts of Jane's earlier version as real text (Jane's own identity chapter was rewritten in task 11).
  for (const locale of ['en', 'fr']) for (const column of labelBlock.columns) {
    assert.ok(column[locale].split('\n\n').every(paragraph => paragraph.trim().length > 40), `${locale}: real paragraphs`);
  }
  assert.equal(split.type, 'text-image');
  assert.equal(split.span, 4);
  assert.equal(split.image.span, 8);
  const first = blocks.find(b => b.type === 'text-image' && b.span === 4);
  assert.notEqual(first, split);
  assert.notEqual(split.side, first.side);
});

// Task 19: text-image "align": "end", the text at the bottom of the frame.
const textImage = (extra = {}) => ({ type: 'text-image', side: 'right', text: { en: 'Short.', fr: 'Court.' }, image: { src: 'example-outcome-photo-one', alt: { en: 'A', fr: 'A' } }, ...extra });

test('text-image align: optional, only "end", only on a text-image, no frame caption with it', () => {
  assert.deepEqual(validateCaseFormat(withBlock(textImage())), [], 'without the field: top, as before');
  assert.deepEqual(validateCaseFormat(withBlock(textImage({ align: 'end' }))), []);
  for (const bad of ['start', 'bottom', 'center', true, 1]) assert.ok(validateCaseFormat(withBlock(textImage({ align: bad }))).some(e => e.includes('.align: must be "end"')), String(bad));
  assert.ok(validateCaseFormat(withBlock({ type: 'text-6', text: { en: 'A', fr: 'A' }, align: 'end' })).some(e => e.includes('unknown field "align" for text-6')));
  assert.ok(validateCaseFormat(withBlock(labelColumns({ align: 'end' }))).some(e => e.includes('unknown field "align" for label-columns')));
  const captioned = textImage({ align: 'end' }); captioned.image.caption = { en: 'Caption', fr: 'Légende' };
  assert.ok(validateCaseFormat(withBlock(captioned)).some(e => e.includes('takes no frame caption')));
  captioned.align = undefined; delete captioned.align;
  assert.deepEqual(validateCaseFormat(withBlock(captioned)), [], 'a caption stays allowed without align');
  assert.ok(!example.chapters.flatMap(c => c.blocks).some(b => b.align !== undefined), 'the fixture keeps the top variant');
});

test('text-image align markup: data-align="end" only when set; side and source order unchanged', () => {
  const render = block => createBlockRenderer({ caseId: 'example', chapterIds: ['outcome'], locale: 'en', manifest: {}, escapeText: t => t, escapeAttribute: t => t })['text-image'](block);
  const top = render(textImage()), end = render(textImage({ align: 'end' }));
  assert.ok(!top.includes('data-align'));
  assert.match(end, /class="kc-case-split kc-case-cols" data-side="right" data-align="end"/);
  assert.ok(end.indexOf('kc-case-copy') < end.indexOf('kc-case-cell'), 'text first in the source');
});

test('the example page: every text-image stands at the bottom; vertical frames have the text on the left; a horizontal frame keeps a text on the right', () => {
  const splits = examplePage.chapters.flatMap(c => c.blocks).filter(b => b.type === 'text-image');
  assert.equal(splits.length, 4);
  assert.ok(splits.every(b => b.align === 'end'));
  assert.equal(splits.find(b => b.image.src === 'example-columns-photo-on-heel').side, 'right', 'vertical frame on the right, text on the left');
  assert.ok(splits.some(b => b.side === 'left'), 'a horizontal frame with the text on the right stays for the non-sticky variant');
});

test('image-row-3 mobile: "pair" and image-full ratioMobile (Kamila, 2026-12-01): format, rules and markup', () => {
  const manifest = {};
  const img = (name, width, height) => { manifest[`x-a-photo-${name}`] = { width, height, widths: [640, width] }; return { src: `x-a-photo-${name}`, alt: { en: 'a', fr: 'a' } }; };
  const row = { type: 'image-row-3', mobile: 'pair', images: [img('one', 800, 1200), img('two', 800, 1200), img('three', 1400, 1000)] };
  const full = { type: 'image-full', ratioMobile: '3:4', image: img('final', 1210, 864) };
  assert.deepEqual(validateCaseFormat(withBlock(row)).filter(e => e.includes('.mobile')), []);
  assert.ok(validateCaseFormat(withBlock({ ...row, mobile: 'row' })).some(e => e.includes('.mobile: must be "pair"')));
  assert.ok(validateCaseFormat(withBlock({ ...full, ratioMobile: '3/4' })).some(e => e.includes('.ratioMobile: must be "width:height"')));
  assert.deepEqual(layoutIssues(layoutCase([row]), manifest).filter(i => i.rule.startsWith('mobile')), []);
  const flat = { ...row, images: [row.images[2], row.images[1], row.images[0]] };
  assert.ok(layoutIssues(layoutCase([flat]), manifest).some(i => i.rule === 'mobile-pair'), 'a horizontal frame among the first two');
  const render = createBlockRenderer({ caseId: 'x', chapterIds: ['a'], locale: 'fr', manifest, escapeText: t => t, escapeAttribute: t => t });
  const rowHtml = render['image-row-3'](row), fullHtml = render['image-full'](full);
  assert.ok(rowHtml.includes('class="kc-case-trio kc-case-cols" data-hcap data-mobile="pair"'));
  assert.equal((rowHtml.match(/sizes="\(max-width: 543px\) 50vw, /g) ?? []).length, 2, 'only the first two frames are half the phone wide');
  assert.ok(fullHtml.includes('data-ratio-m style="--r-m:3 / 4;"'));
  assert.ok(fullHtml.includes('sizes="(max-width: 543px) 187vw, 100vw"'), 'a covered frame asks for the width it is drawn at');
  assert.ok(!render['image-full']({ type: 'image-full', image: full.image }).includes('data-ratio-m'));
});

test('carousel row (task 21.3): never narrower than the grid; a few frames on a low window fill it and pass 80%', () => {
  // Jane's four details (seal, patch, pendant, tag) on Kamila's 1443 x 358 window: at the 80% height all four took half
  // the width. Now the row is exactly the grid (1377px): H = (1377 - 3 x 24) / (sum of w/h).
  const frames = [[895, 1200], [1536, 1024], [1145, 1374], [895, 1200]].map(([w, h]) => ({ w, h, caption: 'Short' }));
  const n = carouselNumbers(frames, null);
  assert.equal(n.n, 4); assert.equal(n.sum, 3.825);
  const low = carouselHeight(n, { width: 1377, height: 358 });
  assert.ok(low.H80 < 200 && Math.abs(low.H - (1377 - 72) / 3.825) < 0.01, `H80 ${low.H80}, H ${low.H}`);
  assert.ok(Math.abs(low.H * n.sum + 72 - 1377) < 0.01, 'the row is exactly the grid');
  // A window where the row scrolls keeps the 80% height.
  const high = carouselHeight(n, CAROUSEL_REFERENCE);
  assert.equal(high.H, high.H80); assert.ok(high.H > high.fill);
});

// ---------- Chapter dock (task 28) ----------
const dockSetting = (over = {}) => ({ projectsLink: false, projectsHref: { fr: '', en: '' }, navMode: 'hide', hire: { href: 'mailto:x@example.com', label: 'Hire', }, lang: { href: '/en/cases/example/', label: 'Switch', text: 'EN', locale: 'en' }, ...over });
const renderDock = (locale, dock) => renderCaseContent(example, locale, { escapeText: s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'), escapeAttribute: s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;'), manifest: {}, dock }).html;

test('the dock lists the chapters after the menu marker as plain anchor links with two-digit numbers', () => {
  const html = renderDock('fr', dockSetting());
  const chapters = example.chapters.slice(example.chapters.findIndex(c => c.blocks.some(b => b.type === 'chapter-menu')) + 1);
  const links = [...html.matchAll(/<a class="kc-case-dock-link" href="#chapter-([a-z0-9-]+)"/g)].map(m => m[1]);
  assert.deepEqual(links, chapters.map(c => c.id));
  assert.match(html, /<span class="kc-case-dock-num">01<\/span>/);
  assert.ok(!html.includes('kc-case-menu'), 'the old sticky menu is gone');
});

test('the projects row is not in the HTML when the setting is off, and comes whole when it is on', () => {
  const off = renderDock('fr', dockSetting());
  assert.ok(!off.includes('kc-case-dock-more') && !off.includes('Tous les projets') && !off.includes('Retour en haut'));
  const on = renderDock('fr', dockSetting({ projectsLink: true, projectsHref: { fr: '/projets/', en: '/en/projects/' } }));
  assert.match(on, /<div class="kc-case-dock-more"><a href="\/projets\/">.*Tous les projets<\/a><a href="#kc-main-content" data-kc-dock-top>Retour en haut<\/a><\/div>/);
  const en = renderDock('en', dockSetting({ projectsLink: true, projectsHref: { fr: '/projets/', en: '/en/projects/' } }));
  assert.match(en, /href="\/en\/projects\/".*All projects.*Back to top/);
});

test('the dock reuses the page language link and the Navbar hire link, and carries the Navbar setting', () => {
  const html = renderDock('fr', dockSetting({ navMode: 'down' }));
  assert.match(html, /data-nav-mode="down"/);
  assert.match(html, /<a class="kc-case-dock-lang" href="\/en\/cases\/example\/" aria-label="Switch" lang="en" data-kc-language-switch data-kc-switch-to="\/en\/cases\/example\/">/);
  assert.match(html, /<a class="kc-case-dock-hire" href="mailto:x@example.com" aria-label="Hire">Me recruter<\/a>/);
});

test('the dock setting of cases.json: defaults pass, bad values and a missing address fail', () => {
  assert.deepEqual(validateDock(undefined), []);
  assert.deepEqual(validateDock({ projectsLink: false, projectsHref: { fr: '', en: '' }, navMode: 'hide' }), []);
  assert.ok(validateDock({ navMode: 'sideways' }).some(e => e.includes('navMode')));
  assert.ok(validateDock({ projectsLink: 'yes' }).some(e => e.includes('projectsLink')));
  assert.ok(validateDock({ projectsLink: true, projectsHref: { fr: '', en: '' } }).some(e => e.includes('projectsHref.fr')));
  assert.deepEqual(validateDock({ projectsLink: true, projectsHref: { fr: '/projets/', en: '/en/projects/' } }), []);
  assert.ok(validateDock({ extra: 1 }).some(e => e.includes('unknown field')));
});

// ---------- Conclusion blocks (task 29) ----------
const L = en => ({ en, fr: '' });
const sentence = n => `${'Word '.repeat(Math.ceil(n / 5)).slice(0, n - 1).trim().padEnd(n - 1, 'x')}.`;
const card = (title = 'A clear title here', text = sentence(100)) => ({ title: L(title), text: L(text) });
const cards = (n, make = card) => Array.from({ length: n }, () => make());
const stage = (done = true, text = sentence(100), title = 'A stage title') => ({ title: L(title), text: L(text), done });
const formatErrors = block => validateCaseFormat({ ...clone(example), chapters: [{ id: 'c', title: L('C'), blocks: [block] }] });
const issuesOf = (...blocks) => layoutIssues(layoutCase(blocks), {});

test('conclusion blocks: the number of items must fill a row (an error)', () => {
  assert.deepEqual(formatErrors({ type: 'columns-3', items: cards(3) }), []);
  assert.deepEqual(formatErrors({ type: 'columns-3', items: cards(6) }), []);
  assert.ok(formatErrors({ type: 'columns-3', items: cards(4) }).some(e => e.includes('needs 3 or 6 items')));
  assert.deepEqual(formatErrors({ type: 'numbered-rows', items: cards(5) }), [], 'an odd count is allowed in full-width rows');
  assert.ok(formatErrors({ type: 'numbered-rows', layout: 'columns-3', items: cards(4) }).some(e => e.includes('3 or 6')));
  assert.ok(formatErrors({ type: 'numbered-rows', layout: 'columns-3', compact: true, items: cards(3) }).some(e => e.includes('compact')));
  assert.deepEqual(formatErrors({ type: 'two-columns', mode: 'list', items: cards(4) }), []);
  assert.ok(formatErrors({ type: 'two-columns', mode: 'list', items: cards(3) }).some(e => e.includes('2 or 4 or 6')));
  assert.ok(formatErrors({ type: 'two-columns', mode: 'list', groups: [] }).length);
  const group = n => ({ label: L('Group'), items: cards(n) });
  assert.deepEqual(formatErrors({ type: 'two-columns', mode: 'compare', groups: [group(4), group(4)] }), []);
  assert.ok(formatErrors({ type: 'two-columns', mode: 'compare', groups: [group(4), group(3)] }).some(e => e.includes('same number of items')));
  assert.ok(formatErrors({ type: 'two-columns', mode: 'compare', groups: [group(4)] }).some(e => e.includes('exactly two groups')));
  assert.ok(formatErrors({ type: 'cards-photo', items: cards(3) }).some(e => e.includes('needs 4 items')));
  for (const n of [3, 4, 6, 8]) assert.deepEqual(formatErrors({ type: 'track', label: L('Track'), stages: Array.from({ length: n }, () => stage()) }), [], `${n} stages`);
  for (const n of [2, 5, 7]) assert.ok(formatErrors({ type: 'track', label: L('Track'), stages: Array.from({ length: n }, () => stage()) }).some(e => e.includes('a track has 3, 4, 6, 8 stages')), `${n} stages`);
  assert.ok(formatErrors({ type: 'track', label: L('Track'), stages: [stage(), stage(), { ...stage(), done: 'yes' }] }).some(e => e.includes('done')));
  assert.ok(formatErrors({ type: 'title-table', title: L('T'), rows: [{ name: L('a'), value: L('b') }] }).some(e => e.includes('2 to 8 rows')));
});

test('cards-photo: frames of any chapter (like the montage), alt required, no span', () => {
  const framed = { ...card(), image: { src: 'example-columns-photo-dust-bag', alt: L('Example') } };
  assert.deepEqual(formatErrors({ type: 'cards-photo', items: [framed, framed, framed, framed] }), []);
  assert.ok(formatErrors({ type: 'cards-photo', items: [{ ...framed, image: { src: 'example-columns-photo-dust-bag' } }, framed, framed, framed] }).some(e => e.includes('"alt" is required')));
  assert.ok(formatErrors({ type: 'cards-photo', items: [{ ...framed, image: { ...framed.image, span: 6 } }, framed, framed, framed] }).some(e => e.includes('keeps its own layout')));
});

test('conclusion blocks: lengths, one sentence, spread and frames are layout-check findings, not errors', () => {
  const rules = (...blocks) => issuesOf(...blocks).map(i => i.rule);
  assert.deepEqual(rules({ type: 'columns-3', items: cards(3) }), []);
  assert.ok(rules({ type: 'columns-3', items: [card('Short', sentence(100)), card(), card()] }).includes('item-title-length'));
  // Task 14: the old "item text 90-180" rule is gone; a length is measured only where a container has a number (a compare pair 90-120, a track of 8 in one row 30-45).
  assert.ok(!rules({ type: 'columns-3', items: [card('A clear title here', sentence(40)), card(), card()] }).includes('text-by-container'));
  const pair = text => ({ type: 'two-columns', mode: 'compare', groups: [0, 1].map(() => ({ label: L('Group'), items: [{ title: L('A clear title'), text: L(text) }, { title: L('A clear title'), text: L(sentence(100)) }] })) });
  assert.ok(rules(pair(sentence(40))).includes('text-by-container'), 'a compare card under 90');
  assert.ok(!rules(pair(sentence(100))).includes('text-by-container'));
  assert.ok(rules({ type: 'columns-3', items: [card('A clear title here', 'Two parts; chained together in one text that is long enough to pass the length rule of the block.'), card(), card()] }).includes('item-text-sentence'));
  assert.ok(rules({ type: 'columns-3', items: [card('A clear title here', 'Two sentences in one text. The second one begins here and the whole is long enough for the length rule.'), card(), card()] }).includes('item-text-sentence'));
  assert.ok(rules({ type: 'cards-photo', items: [card('A clear title here', sentence(90)), card('A clear title here', sentence(240)), card(), card()] }).includes('item-text-spread'), '3 against 7 lines in 3 columns');
  assert.ok(!rules({ type: 'columns-3', items: [card('A clear title here', sentence(90)), card('A clear title here', sentence(180)), card()] }).includes('item-text-spread'), '2 against 4 lines in 4 columns is within 2');
  const frame = { src: 'x-c-photo-wide-aaaaa', alt: L('a') };
  assert.ok(rules({ type: 'cards-photo', items: [{ ...card(), image: frame }, card(), card(), card()] }).includes('cards-photo-frames'));
  assert.ok(!rules({ type: 'cards-photo', items: cards(4) }).includes('cards-photo-frames'));
  // A track of 8 in one row: short texts (30-45) and short titles; otherwise no length is measured.
  const short = Array.from({ length: 8 }, () => stage(true, sentence(38), 'Frames'));
  assert.deepEqual(rules({ type: 'track', label: L('T'), stages: short }), []);
  assert.ok(rules({ type: 'track', label: L('T'), stages: [...short.slice(0, 7), stage(true, sentence(100), 'Frames')] }).includes('text-by-container') === false, 'task 14: one long text puts all 8 in two rows, and no number of Kamila measures a track in two rows');
});

test('title-table: the view of the whole table follows the longest value and the sum of the longest name and value (worst language)', () => {
  const rows = (...pairs) => pairs.map(([name, value]) => ({ name: L(name), value: L(value) }));
  assert.deepEqual(tableMode(rows(['Changes', 'Clear'])), { stacked: false, fit: 'a', sum: 12 });
  assert.equal(tableMode(rows(['Reference hierarchy', 'Relief and asymmetry'])).fit, 'b', '39 characters');
  assert.equal(tableMode(rows(['Reference hierarchy plus', 'Relief and asymmetry ok'])).fit, 'c');
  assert.equal(tableMode(rows(['A very long name of a row in the table', 'Relief and asymmetry ok'])).reason, 'sum');
  assert.equal(tableMode(rows(['THE VINE', 'Chapter 01 of a collection'])).reason, 'value', 'a value over 24 characters');
  assert.equal(tableMode(rows(['a', 'b']), true).reason, 'stacked');
  // French counts when it is longer; an empty French text counts as the English one it falls back to.
  const fr = [{ name: { en: 'Changes', fr: 'Les changements de référence' }, value: { en: 'Clear', fr: 'Clair' } }];
  assert.equal(tableMode(fr).fit, 'b');
  const html = createBlockRenderer({ caseId: 'x', chapterIds: ['c'], locale: 'en', manifest: {}, escapeText: t => t, escapeAttribute: t => t });
  assert.match(html['title-table']({ title: L('T'), rows: rows(['Changes', 'Clear'], ['Character', 'Relief']) }), /data-fit="a"/);
  assert.match(html['title-table']({ title: L('T'), rows: rows(['THE VINE', 'Chapter 01 of a collection'], ['Character', 'Relief']) }), /data-stacked/);
});

test('track: which view the stages take (horizontal only for 4 and 8; 8 in one row when every text is 45 characters or less)', () => {
  const n = (count, len = 100) => Array.from({ length: count }, () => stage(true, sentence(len)));
  assert.deepEqual(trackLayout(n(3)), { horizontal: false, rows: null, short: false });
  assert.deepEqual(trackLayout(n(6)), { horizontal: false, rows: null, short: false });
  assert.deepEqual(trackLayout(n(4)), { horizontal: true, rows: 1, short: false });
  assert.deepEqual(trackLayout(n(8, 40)), { horizontal: true, rows: 1, short: true });
  assert.deepEqual(trackLayout(n(8, 46)), { horizontal: true, rows: 2, short: false });
  const render = createBlockRenderer({ caseId: 'x', chapterIds: ['c'], locale: 'en', manifest: {}, escapeText: t => t, escapeAttribute: t => t });
  const html = render.track({ type: 'track', label: L('Track'), stages: [stage(true), stage(false), stage(false), stage(false)] });
  assert.match(html, /data-h data-rows="1"/);
  assert.equal((html.match(/data-done="true"/g) ?? []).length, 1);
  assert.equal((html.match(/data-done="false"/g) ?? []).length, 3);
  assert.ok(html.includes('Done. ') && html.includes('Not done yet. '), 'the state is also written for assistive technology');
  assert.doesNotMatch(render.track({ type: 'track', label: L('T'), stages: n(3) }), /data-h/);
});

test('neighbours of a three-column block: not next to a 6 + 6 block or a four-column block (warnings of layout-check)', () => {
  const cols3 = { type: 'columns-3', items: cards(3) };
  const rows3 = { type: 'numbered-rows', layout: 'columns-3', items: cards(3) };
  const rulesNear = (...blocks) => issuesOf(...blocks).map(i => i.rule).filter(r => r.startsWith('columns3'));
  assert.deepEqual(rulesNear(cols3, { type: 'text-6', text: L('Text') }), ['columns3-next-to-text6']);
  assert.deepEqual(rulesNear({ type: 'principles-list', items: cards(2) }, rows3), ['columns3-next-to-text6']);
  assert.deepEqual(rulesNear(cols3, { type: 'numbered-rows', items: cards(3) }), ['columns3-next-to-text6'], 'full-width numbered rows are 6 + 6');
  assert.deepEqual(rulesNear(cols3, { type: 'cards-photo', items: cards(4) }), ['columns3-next-to-columns4']);
  assert.deepEqual(rulesNear(cols3, rows3, cols3), [], 'three-column blocks may stand together');
  assert.deepEqual(rulesNear(cols3, { type: 'label-columns', label: L('L'), columns: [L('a'), L('b')] }), []);
  assert.deepEqual(rulesNear({ type: 'chapter-intro', text: L('Text') }, cols3), [], 'the intro stands beside the chapter title');
  assert.deepEqual(rulesNear(cols3, { type: 'track', label: L('T'), stages: [stage(), stage(), stage()] }, { type: 'text-6', text: L('Text') }), [], 'a track between them is not a neighbour');
});

test('the example page: the conclusion chapter shows the one deliberate bad pair and nothing else of its own', () => {
  const rules = layoutIssues(examplePage, exampleManifest).filter(i => i.chapter === 'conclusion-blocks').map(i => i.rule).sort();
  assert.deepEqual(rules, ['columns3-next-to-text6', 'table-value-long']);
});

// Task 8 (2026-12-03): the page layout setting "split" | "dock", the fixed column, the AI tabs and the titled card set.
test('layout: the setting is "split" or "dock", split is the default and needs a cover', async () => {
  const { layoutOf } = await import('../../scripts/content/case-data.mjs');
  assert.equal(layoutOf({ id: 'x' }), 'split');
  assert.equal(layoutOf({ id: 'x', layout: 'dock' }), 'dock');
  const record = { id: 'jane', file: 'cases/jane.json', status: 'draft', robots: 'noindex, nofollow' };
  assert.deepEqual(validateCaseIndexRecord({ ...record, layout: 'split' }), []);
  assert.deepEqual(validateCaseIndexRecord({ ...record, layout: 'dock' }), []);
  assert.ok(validateCaseIndexRecord({ ...record, layout: 'tabs' }).some(e => e.includes('layout: must be one of split, dock')));
  const index = await read('../../content/cases.json');
  assert.equal(index.cases.find(c => c.id === 'jane').layout, undefined, 'Jane takes the default (split)');
  assert.equal(index.cases.find(c => c.id === 'example').layout, 'dock', 'the example page stays on the dock layout: the block tests and the dock test need its 12-column page');
});

test('layout dock: the page as it was (bottom dock, the episodes in one plain group, no carousel of episodes, no fixed column, no tabs)', () => {
  const html = renderCaseContent(jane, 'fr', { escapeText: x => x, escapeAttribute: x => x, manifest: {}, dock: { projectsLink: false, projectsHref: { fr: '', en: '' }, navMode: 'hide', hire: { href: 'mailto:x@y.z', label: 'x' }, lang: { href: '/en/cases/jane/', label: 'x', text: 'EN' } }, layout: 'dock' }).html;
  assert.ok(html.includes('data-kc-dock') && html.includes('class="kc-case-episodes'));
  assert.ok(!html.includes('data-kc-carousel') && !html.includes('kc-case-episodes-grid" id='), 'the sideways carousel of episodes was removed (2026-12-06)');
  assert.ok(!html.includes('data-kc-side-nav') && !html.includes('data-kc-ai-tablist') && !html.includes('kc-case-ai"'));
});

test('layout split: one h1, the chapter list inside the fixed column, the AI episodes as tabs, the dock kept for a tablet and a phone', () => {
  const dock = { projectsLink: false, projectsHref: { fr: '', en: '' }, navMode: 'hide', hire: { href: 'mailto:x@y.z', label: 'x' }, lang: { href: '/en/cases/jane/', label: 'x', text: 'EN' } };
  for (const locale of ['fr', 'en']) {
    const html = renderCaseContent(jane, locale, { escapeText: x => x, escapeAttribute: x => x, manifest: {}, dock, layout: 'split' }).html;
    assert.equal((html.match(/<h1 /g) ?? []).length, 1, 'the title once');
    const text = html.slice(html.indexOf('kc-case-hero-text'), html.indexOf('data-kc-hero-media'));
    assert.ok(text.includes('<h1 ') && text.includes('data-kc-side-nav'), 'the title and the chapter list share the column');
    assert.ok(!/Me recruter|Hire me/.test(text), 'no hire button in the column');
    const links = [...html.matchAll(/data-kc-side-link="([^"]+)"/g)].map(m => m[1]);
    assert.deepEqual(links, jane.chapters.map(c => c.id), 'every chapter, the cover first');
    for (const id of links) assert.ok(html.includes(`id="chapter-${id}"`), `the anchor of ${id}`);
    assert.ok(html.includes('data-kc-dock'), 'the dock stays for a tablet and a phone');
    assert.equal((html.match(/data-kc-ai-tab>/g) ?? []).length, 4);
    assert.equal((html.match(/data-kc-ai-panel/g) ?? []).length, 4);
    assert.ok(/<div class="kc-case-ai-tabs" role="tablist"[^>]* hidden>/.test(html), 'the tab list is hidden until the script turns it on');
    assert.ok(!html.includes('data-kc-carousel') && !html.includes('kc-case-episodes-grid" id='), 'no carousel of episodes in the split layout');
  }
});

test('two-columns list with a title: a heading and cards whose titles are h4; the title is not for mode compare', () => {
  const data = clone(example);
  const block = data.chapters.flatMap(c => c.blocks).find(b => b.type === 'two-columns' && b.mode === 'list');
  block.title = { en: 'What I learned', fr: 'Ce que j’ai appris' };
  assert.deepEqual(validateCaseFormat(data, { id: 'example' }), []);
  const html = renderCaseContent(data, 'en', { escapeText: x => x, escapeAttribute: x => x, manifest: {} }).html;
  // Short words are tied with no-break spaces (task 11): "I" stays with "learned".
  assert.ok(/<h3 class="kc-case-cardset-title">What I\u00a0learned<\/h3>/.test(html));
  assert.equal((html.match(/<h4 class="kc-case-item-title"/g) ?? []).length >= block.items.length, true);
  const bad = clone(data);
  const target = bad.chapters.flatMap(c => c.blocks).find(b => b.type === 'two-columns' && b.title);
  target.mode = 'compare'; target.groups = [{ label: target.title, items: target.items.slice(0, 2) }, { label: target.title, items: target.items.slice(0, 2) }]; delete target.items;
  assert.ok(validateCaseFormat(bad, { id: 'example' }).some(e => e.includes('a title is only for mode "list"')));
});

test('Jane: the outcome is six rows "name | text" and no cards or tables of the earlier version', () => {
  const blocks = jane.chapters.find(c => c.id === 'outcome').blocks;
  const rows = blocks.find(b => b.type === 'principles-list');
  assert.deepEqual(rows.items.map(i => i.title.fr), ['Identité', 'Produit', 'Image', 'Packaging', 'Compétences', 'Prochaines étapes']);
  assert.deepEqual(rows.items.map(i => i.title.en), ['Identity', 'Product', 'Image', 'Packaging', 'Skills', 'Next steps']);
  assert.deepEqual(rows.items.map(i => i.closing === true), [false, false, false, false, false, true], 'task 13: only the last item is the closing line');
  assert.ok(!blocks.some(b => b.type === 'title-table' || b.type === 'two-columns'));
});

// Task 9 (2026-12-03): "keep exploring" before the Footer and the logo link.
test('next: two or three project ids, validated and found in content/projects.json', async () => {
  const { nextErrors, loadProjects } = await import('../../scripts/content/case-data.mjs');
  const projects = await loadProjects();
  assert.deepEqual(jane.next, ['greenly', 'motion', 'tour-de-parole']);
  assert.deepEqual(validateCaseFormat(jane, { id: 'jane' }), []);
  assert.deepEqual(nextErrors(jane, projects), []);
  for (const bad of [['napoli'], ['napoli', 'napoli'], ['napoli', 'tour-de-parole', 'pilates', 'celimax'], 'napoli', [1, 2], ['Napoli', 'x y']]) {
    const broken = clone(jane); broken.next = bad;
    assert.ok(validateCaseFormat(broken, { id: 'jane' }).some(e => e.includes('next: must be a list of two or three different project ids')), JSON.stringify(bad));
  }
  const unknown = clone(jane); unknown.next = ['tour-de-parole', 'no-such-project'];
  assert.equal(validateCaseFormat(unknown, { id: 'jane' }).length, 0, 'the shape is fine');
  assert.ok(nextErrors(unknown, projects).some(e => e.includes('"no-such-project" is not a project id')));
  const without = clone(jane); delete without.next;
  assert.deepEqual(validateCaseFormat(without, { id: 'jane' }), [], 'the setting is optional');
});

test('next: the block takes its data from the projects and each card is one link; no block without the setting', () => {
  const args = { escapeText: x => x, escapeAttribute: x => x, manifest: {} };
  const cards = [
    { id: 'a', title: 'A', description: 'About A.', tags: ['one', 'two', 'three'], href: 'https://example.org/a', label: 'See A', image: 'assets/projets/opt/a.webp' },
    { id: 'b', title: 'B', description: 'About B.', tags: ['four'], href: 'https://example.org/b', label: 'See B', image: 'assets/projets/opt/b.webp' },
  ];
  for (const layout of ['split', 'dock']) {
    const html = renderCaseContent(jane, 'fr', { ...args, layout, nextProjects: cards }).html;
    const block = html.slice(html.indexOf('data-kc-next'));
    assert.ok(html.indexOf('data-kc-next') > html.indexOf('data-kc-case-chapters'), 'after the chapters');
    assert.ok(/<h2 class="kc-case-next-title"[^>]*>Continuer à explorer\.<\/h2>/.test(block));
    assert.equal((block.match(/<a class="kc-case-next-card"/g) ?? []).length, 2);
    assert.ok(block.includes('target="_blank" rel="noopener noreferrer" tabindex="0" aria-label="See A"') && block.includes('<span class="kc-case-plate kc-case-next-tag">one</span><span class="kc-case-plate kc-case-next-tag">two</span><span class="kc-case-plate kc-case-next-tag">three</span>'));
    assert.ok(block.includes('<span class="kc-case-next-desc">About A.</span>') && !block.includes('kc-case-next-tags"></span>'), 'task 11: three tag plates on the photo, the description under the name');
    assert.ok(!/<a [^>]*>[^]*<a /.test(block.replace(/<\/a>/, '</a>\n').split('\n')[0]), 'no link inside a link');
    assert.ok(block.includes('alt=""'));
    assert.ok(block.includes('data-cursor-label="Voir"'), 'the cursor label of the card');
  }
  assert.ok(renderCaseContent(jane, 'en', { ...args, nextProjects: cards }).html.includes('Continue exploring.'));
  assert.ok(!renderCaseContent(jane, 'en', args).html.includes('data-kc-next'), 'no cards, no block');
});

test('Jane: the outcome photo has a vertical frame for a phone', () => {
  const photo = jane.chapters.find(c => c.id === 'outcome').blocks.find(b => b.type === 'image-full' && b.image.art);
  assert.deepEqual(photo.image.art, { horizontal: 'jane-outcome-photo-close-face', vertical: 'jane-outcome-photo-close-face-vertical' });
});

// ---------- Task 11 (Kamila, 2026-12-03): new blocks, texts word for word, typography ----------
const janeBuilt = async locale => readFile(new URL(`../../${locale === 'fr' ? '' : 'en/'}cases/jane/index.html`, import.meta.url), 'utf8');
const unescape = html => html.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");

test('task 11 blocks: callout, subheading, quote and prompt-anatomy have fields, counts and markup', () => {
  const chapter = example.chapters.find(c => c.id === 'nature-to-form');
  const [callout, subheading, quote, anatomy] = chapter.blocks.slice(-4);
  assert.deepEqual([callout.type, subheading.type, quote.type, anatomy.type], ['callout', 'subheading', 'quote', 'prompt-anatomy']);
  assert.deepEqual(validateCaseFormat(example), []);
  const bad = (patch, text) => { const d = clone(example); Object.assign(d.chapters.find(c => c.id === 'nature-to-form').blocks.at(-1), patch); assert.ok(validateCaseFormat(d).some(e => e.includes(text)), text); };
  bad({ prompt: { title: { en: 'A', fr: 'A' } } }, 'English prompt');
  bad({ rows: [{ name: { en: 'A', fr: 'A' }, value: { en: 'B', fr: 'B' } }] }, '2 to 8 rows');
  bad({ extra: true }, 'unknown field "extra"');
  const q = clone(example); q.chapters.find(c => c.id === 'nature-to-form').blocks.at(-2).text = '';
  assert.ok(validateCaseFormat(q).some(e => e.includes('non-empty string')));
  const html = renderCaseContent(jane, 'fr', { escapeText: x => x, escapeAttribute: x => x, manifest: {} }).html;
  assert.ok(/<strong class="kc-case-callout-label">Le\u00a0défi\u00a0:<\/strong> construire/.test(html), 'the label, a no-break space and the colon');
  assert.ok(/<p class="kc-case-quote-source">Extrait[\s\u00a0]+du[\s\u00a0]+prompt[^<]*<\/p><blockquote class="kc-case-quote-text" lang="en"><p class="kc-case-lead" data-kc-lead>/.test(html), 'the source stands above the quotation');
  assert.ok(html.includes('data-kc-anat') && html.includes('data-kc-anat-col') && html.includes('data-kc-anat-extra hidden'));
  assert.equal((html.match(/data-kc-anat-row>/g) ?? []).length, 6);
  assert.ok(html.indexOf('data-kc-anat-rows') < html.indexOf('data-kc-drawer-open'), 'the row of the window follows the table');
});

test('task 11: image-row-3 takes one caption for the row; nothing else got one', () => {
  const d = clone(example);
  const row = d.chapters.flatMap(c => c.blocks).find(b => b.type === 'image-row-3');
  row.caption = { en: 'One caption.', fr: 'Une légende.' };
  assert.deepEqual(validateCaseFormat(d), []);
  const html = renderCaseContent(d, 'en', { escapeText: x => x, escapeAttribute: x => x, manifest: {} }).html;
  assert.ok(html.includes('kc-case-pair-caption'));
  const hero = clone(example); hero.chapters[0].blocks.find(b => b.type === 'hero-reveal').caption = { en: 'x', fr: 'x' };
  assert.ok(validateCaseFormat(hero).some(e => e.includes('unknown field "caption" for hero-reveal')));
});

test('task 11: a cover chapter with an intro shows its title after the opening statement; without it the title stays hidden', () => {
  const html = renderCaseContent(jane, 'fr', { escapeText: x => x, escapeAttribute: x => x, manifest: {} }).html;
  const cover = html.slice(html.indexOf('id="chapter-reveal"'), html.indexOf('data-kc-case-chapters'));
  assert.ok(!cover.includes('kc-case-visually-hidden'), 'the title of "Le projet" is shown');
  assert.ok(cover.indexOf('kc-case-lead') < cover.indexOf('id="chapter-reveal-title"') && cover.indexOf('id="chapter-reveal-title"') < cover.indexOf('kc-case-intro'));
  const plain = clone(jane); plain.chapters[0].blocks = plain.chapters[0].blocks.filter(b => !['chapter-intro', 'callout', 'principles-list'].includes(b.type));
  const hidden = renderCaseContent(plain, 'fr', { escapeText: x => x, escapeAttribute: x => x, manifest: {} }).html;
  assert.ok(/<h2 class="kc-case-chapter-title kc-case-visually-hidden" id="chapter-reveal-title">/.test(hidden));
});

test('task 11: the contents list reads 01 Le projet ... 08 Bilan in French and English (task 19: the chapters are numbered)', () => {
  for (const [locale, titles] of [['fr', ['Le projet', 'Campagne', 'Logo et couleurs', 'Design du sac', 'Façons de le porter', 'Direction IA', 'Packaging', 'Bilan']], ['en', ['The project', 'Campaign', 'Logo and colours', 'Bag design', 'Ways to carry', 'AI direction', 'Packaging', 'Outcome']]]) {
    const html = renderCaseContent(jane, locale, { escapeText: x => x, escapeAttribute: x => x, manifest: {}, layout: 'split' }).html;
    const items = [...html.matchAll(/<span class="kc-case-side-num" aria-hidden="true">(\d\d)<\/span><span class="kc-case-side-name">([^<]*)<\/span>/g)].map(m => `${m[1]} ${m[2].replace(/ /g, ' ')}`);
    assert.deepEqual(items, titles.map((t, i) => `0${i + 1} ${t}`));
  }
});

test('task 11: English prompts and the quotation are word for word in the built pages (no typography applied to them)', async () => {
  const prompts = [];
  for (const chapter of jane.chapters) for (const block of chapter.blocks) {
    if (block.type === 'ai-episode') prompts.push(...block.steps.map(step => step.prompt));
    if (block.type === 'prompt-anatomy') prompts.push(block.prompt.text);
  }
  assert.equal(prompts.length, 7);
  const quote = jane.chapters.flatMap(c => c.blocks).find(b => b.type === 'quote').text;
  for (const locale of ['fr', 'en']) {
    const html = await janeBuilt(locale);
    const got = [...html.matchAll(/<p class="kc-ai-prompt" lang="en">([^]*?)<\/p>/g)].map(m => unescape(m[1]));
    for (const prompt of prompts) assert.ok(got.includes(prompt), `${locale}: ${prompt.slice(0, 60)}`);
    const q = [...html.matchAll(/<blockquote class="kc-case-quote-text" lang="en"><p class="kc-case-lead" data-kc-lead>([^]*?)<\/p>/g)].map(m => unescape(m[1].replace(/<[^>]+>/g, '')).replace(/\u00a0/g, ' '));
    assert.deepEqual(q, [quote]);
  }
});

test('task 11: THE VINE is nowhere in the built pages, the data or the alt texts', async () => {
  for (const locale of ['fr', 'en']) assert.ok(!/the\s*vine/i.test(await janeBuilt(locale)), locale);
  assert.ok(!/the\s*vine/i.test(JSON.stringify(jane)));
});

test('task 11: typography: short words are tied, French punctuation has no ordinary space, no hyphenation by syllables', async () => {
  const { tieShortWords } = await import('../../scripts/content/case-blocks.mjs');
  assert.equal(tieShortWords('Le sac et la femme dans un monde pour les autres a an of the sur').replace(/\u00a0/g, '_'), 'Le_sac et_la_femme dans_un_monde pour_les_autres a_an_of_the_sur');
  assert.equal(tieShortWords('« La douceur sous pression »').replace(/\u00a0/g, '_'), '« La_douceur sous_pression »');
  // French text nodes of the built page, outside the English prompts: no ordinary space before : ; ? ! and none inside « ».
  const fr = await janeBuilt('fr');
  const main = fr.slice(fr.indexOf('<main'), fr.indexOf('</main>')).replace(/<script[^]*?<\/script>/g, '').replace(/<p class="kc-ai-prompt"[^]*?<\/p>/g, '').replace(/<blockquote[^]*?<\/blockquote>/g, '');
  const nodes = [...main.matchAll(/>([^<>]+)</g)].map(m => unescape(m[1]));
  assert.deepEqual(nodes.filter(n => / [:;?!]/.test(n) || /« | »/.test(n)), [], 'ordinary spaces before French punctuation');
  assert.ok(nodes.some(n => /\u202f[:;?!]/.test(n)) && nodes.some(n => /«\u202f/.test(n)), 'the build sets the narrow no-break spaces');
  const css = await readFile(new URL('../../styles/case-blocks.css', import.meta.url), 'utf8');
  assert.ok(!/hyphens:\s*auto/.test(css), 'no hyphenation by syllables');
  assert.ok(/h1, h2, h3, h4, \.kc-case-title[^{]*\{ text-wrap: balance;/.test(css), 'headings balance their lines');
  const leadCss = await readFile(new URL('../../styles/case-lead.css', import.meta.url), 'utf8');
  assert.ok(/\.kc-case-lead \{[^}]*text-wrap: pretty/.test(leadCss) && !/\.kc-case-lead[^{]*\{[^}]*balance/.test(css), 'task 12: the lead is pretty, never balanced (balance narrows the paragraph)');
});

test('task 11: the cards of "keep exploring" have their own fields in content/projects.json, in both languages', async () => {
  const { loadProjects, nextErrors } = await import('../../scripts/content/case-data.mjs');
  const projects = await loadProjects();
  for (const id of ['tour-de-parole', 'napoli']) for (const locale of ['fr', 'en']) {
    const card = projects.find(p => p.id === id).locales[locale].caseNext;
    assert.ok(card.title && card.description && card.tags.length === 3, `${id}/${locale}`);
  }
  const broken = structuredClone(projects);
  delete broken.find(p => p.id === 'tour-de-parole').locales.en.caseNext.description;
  assert.ok(nextErrors(jane, broken).some(e => e.includes('tour-de-parole') && e.includes('caseNext')));
});

// Task 13 (2026-12-04): `follows` and `closing`.
// Task 20: a `text-6` and the block after it are one group without a flag (`follows: false` cuts it); the AI-episode wrapper carries the bond too.
test('task 20: the bond comes from the types: text-6 + next block, except subheading, text-6, chapter-intro', () => {
  const html = renderCaseContent(jane, 'fr', { escapeText: x => x, escapeAttribute: x => x, manifest: {} }).html;
  const chapter = html.slice(html.indexOf('id="chapter-designing-with-ai"'), html.indexOf('id="chapter-beyond-the-product"'));
  assert.ok(/kc-case-block--text-6[^>]*>[\s\S]*?<\/div>\s*<div class="kc-case-block kc-case-block--image-full kc-case-block--follows"/.test(chapter), 'the photo after the text of the light study is in its group');
  assert.ok(chapter.includes('class="kc-case-episodes kc-case-block--follows"'), 'the AI episodes after a text are in its group');
  const cut = clone(jane);
  const c = cut.chapters.find(x => x.id === 'designing-with-ai');
  const k = c.blocks.findIndex((b, i) => b.type === 'image-full' && c.blocks[i - 1]?.type === 'text-6');
  c.blocks[k].follows = false;
  const html2 = renderCaseContent(cut, 'fr', { escapeText: x => x, escapeAttribute: x => x, manifest: {} }).html;
  assert.ok(html2.split('kc-case-block--image-full kc-case-block--follows').length < html.split('kc-case-block--image-full kc-case-block--follows').length, 'follows: false cuts it');
});
test('task 13: `follows` and `closing` are checked; Jane uses both', () => {
  const bad = clone(jane);
  const chapter = bad.chapters.find(c => c.id === 'designing-with-ai');
  const seq = chapter.blocks.find(b => b.type === 'sequence');
  assert.equal(seq.follows, true);
  assert.deepEqual(validateCaseFormat(bad, { id: 'jane' }), []);
  seq.follows = 'yes';
  assert.ok(validateCaseFormat(bad, { id: 'jane' }).some(e => e.includes('follows: must be true, false')));
  seq.follows = false; // task 20: false cuts the bond given by the types
  assert.deepEqual(validateCaseFormat(bad, { id: 'jane' }), []);
  seq.follows = true; chapter.blocks[0].follows = true;
  assert.ok(validateCaseFormat(bad, { id: 'jane' }).some(e => e.includes('first block of a chapter')));
  chapter.blocks[0].follows = undefined; delete chapter.blocks[0].follows;
  const items = bad.chapters.find(c => c.id === 'outcome').blocks.find(b => b.type === 'principles-list').items;
  items[0].closing = true;
  assert.ok(validateCaseFormat(bad, { id: 'jane' }).some(e => e.includes('closing: must be true on the last item')));
});

// Task 19: one catalogue of the blocks (docs/case-components.md). A type of BLOCK_TYPES without a row there fails; so does a row of a type that is gone.
test('docs/case-components.md has a row for every block type', async () => {
  const { readFile } = await import('node:fs/promises');
  const catalogue = await readFile(new URL('../../docs/case-components.md', import.meta.url), 'utf8');
  const rows = [...catalogue.matchAll(/^\| `([a-z0-9-]+)` \|/gm)].map(m => m[1]);
  const missing = Object.keys(BLOCK_TYPES).filter(t => !rows.includes(t));
  assert.deepEqual(missing, [], `block types without a row in docs/case-components.md: ${missing.join(', ')}`);
  assert.deepEqual(rows.filter(t => !(t in BLOCK_TYPES)), [], 'rows of block types that no longer exist');
});

test('a case stylesheet with a selector of a shared block is refused by case:shared-check', async () => {
  const { selectorsOf } = await import('../../scripts/content/case-shared-check.mjs');
  assert.deepEqual(selectorsOf('/* c */ .a, .b > .c { x: y } @media (min-width: 1px) { .d { x: y } } @container k (min-width: 1px) { .e .f { x: y } }'), ['.a', '.b > .c', '.d', '.e .f']);
});
