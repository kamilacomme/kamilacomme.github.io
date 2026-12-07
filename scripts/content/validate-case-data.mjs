// Case-study content format: one JSON file per case in content/cases/<id>.json,
// listed in content/cases.json. The format is described in docs/case-format.md.
//
// Two levels of checks:
// - validateCaseFormat(): always runs (content:check, build, npm test inputs).
//   It checks structure only, so a draft with placeholders and missing French
//   text passes.
// - validateCasePublication(): the publication gate. content:check runs it for
//   every case whose index status is "publish"; `npm run case:publish-check -- <id>`
//   runs it on demand. It fails on any placeholder, missing language, missing
//   approval or missing image file.

export const LOCALES = ['en', 'fr'];
export const STATUSES = ['draft', 'publish'];
export const IMAGE_WIDTHS = [640, 1024, 1600, 2400];

const KEBAB = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const HEX = /^#[0-9a-f]{6}$/i;

// Block types and their fields. L = localized text {en, fr}; I = image; I[] = images.
// `min`/`max` bound array lengths. Optional fields end with "?".
// `span` on a block is the width of its text column in columns of the 12-column grid (TEXT_SPANS);
// `span` on an image is the width of that frame (SPANS). Defaults and rules: scripts/content/case-layout.mjs.
export const BLOCK_TYPES = {
  // `tags`: the discipline tags of the cover (task 27); `back`: true shows the "All projects" link (off until the projects page exists).
  'hero-reveal': { title: 'L', subtitle: 'L?', subtitleLong: 'L?', subtitleShort: 'L?', image: 'I', tags: 'tags?', back: 'back?', facts: 'facts?', loop: 'heroloop?' },
  // The opening statement after the cover (Figtree 700 at the Title size, all 12 columns, words appear with the scroll).
  'lead': { text: 'L' },
  'chapter-intro': { text: 'L', span: 'span?' },
  'text-6': { text: 'L', span: 'span?' },
  'image-full': { image: 'I', ratio: 'ratio?', ratioMobile: 'ratio?', side: 'side?' },
  'image-pair': { images: { kind: 'I[]', min: 2, max: 2 }, caption: 'L?', mobile: 'mobile?', ratio: 'ratio?', slider: 'flag?' },
  // `caption` (task 11): one caption for the whole row, like the caption of an image-pair.
  'image-row-3': { images: { kind: 'I[]', min: 3, max: 3 }, mobile: 'mobile?', caption: 'L?' },
  // `align: "end"` (task 19): the text stands at the bottom of the frame (docs/case-format.md, "text-image").
  'text-image': { text: 'L', image: 'I', side: 'side', span: 'span?', align: 'align?' },
  'logo-showcase': { images: { kind: 'I[]', min: 1 }, text: 'L?', span: 'span?' },
  'palette-swatches': { swatches: 'swatches', span: 'span?' },
  // One "before" and one "after" frame in a 3:4 slider; the prompt in steps, each with its own reference frames
  // (task 22; docs/case-format.md, "ai-episode").
  'ai-episode': { title: 'L', problem: 'L', before: 'I', method: 'L', steps: 'steps?', after: 'I' },
  'sequence': { images: { kind: 'I[]', min: 2 }, caption: 'L?', span: 'span?' },
  'detail-grid': { items: 'details' },
  'principles-list': { items: 'principles' },
  'outcome-montage': { images: { kind: 'I[]', min: 3 }, text: 'L?', span: 'span?' },
  'chapter-menu': {},
  // Carousel: one row of same-size frames that scrolls sideways (docs/case-format.md, "Carousel").
  // `ratio` is the shared cell of a phone only; from a 30rem container every frame keeps its own proportions (task 20).
  'carousel': { images: { kind: 'I[]', min: 3, max: 12 }, ratio: 'ratio?', label: 'L?', caption: 'L?' },
  // Label and two text columns (docs/case-format.md, "label-columns"): fixed layout, no span; read as label, left, right.
  'label-columns': { label: 'L', columns: 'columns' },
  // The conclusion blocks (task 29, docs/case-format.md, "Conclusion blocks"): items are {title, text}; the number of items
  // fills a row (an error), the lengths are reported by case:layout-check (scripts/content/case-layout.mjs).
  'columns-3': { items: { kind: 'cards', counts: [3, 6] } },
  'title-table': { title: 'L', rows: 'rows', stacked: 'flag?', layout: 'tablelayout?' },
  'numbered-rows': { items: { kind: 'cards', min: 2, max: 8 }, layout: 'rowlayout?', compact: 'flag?' },
  'two-columns': { mode: 'twomode', title: 'L?', items: { kind: 'cards', counts: [2, 4, 6], optional: true }, groups: { kind: 'groups', optional: true }, compact: 'flag?', plates: 'flag?' },
  'cards-photo': { items: { kind: 'cards', counts: [4], image: true } },
  // `label` is optional; `grid` (Greenly case, 2026-12-04) lays the stages out in two columns with the dots on top, under the label.
  'track': { label: 'L?', stages: 'stages', grid: 'flag?' },
  // Greenly case (2026-12-04): two bars side by side (a time compared: {label, value, max, min?} in the same unit) and a grid of
  // big figures ({value, label}).
  // `text` stands in a pair with the title (Greenly 8.2); `photo` (stat-grid) closes the last row of the grid with a photo cell.
  'stat-bars': { title: 'L', text: 'L?', bars: 'bars' },
  'stat-grid': { title: 'L', text: 'L?', items: 'stats', photo: 'I?' },
  // Task 11 (docs/case-format.md, "Task 11 blocks"): a plate with a short label and a sentence (the challenge of a project),
  // a heading inside a chapter, a large quotation with its source above it, and a frame beside the anatomy of a prompt.
  'callout': { label: 'L', text: 'L' },
  'subheading': { title: 'L' },
  // Greenly case (2026-12-04): a plate with a short label, an optional note and an excerpt of rules, a prompt or code, shown word for word.
  'code-box': { label: 'L?', note: 'L?', code: 'string' },
  // `text` is the English excerpt of a prompt: a plain string, shown word for word with lang="en" in both versions.
  'quote': { source: 'L?', text: 'string' },
  // `plate`: a short label lying on the photo at its top left (the plate of the card tags), instead of a caption under it.
  // Task 21 (Motion): a video in the frame of its own proportions, three modes (docs/case-format.md, "video"): `link` (poster and play button that opens
  // the video's page in a new tab), `inline` (a file of the site, played in place with its controls), `loop` (a pair of silent 10 s loops).
  // link / inline: poster, ratio (wide), label (+ href | file); inline pair of tall frames: `items` (2 x {title, text, file, poster, ratio, label});
  // loop: `items` (2 x {file, poster, ratio, label, caption}). The text of a single video is a subheading and a text-6 above it (task 22).
  'video': { mode: 'videomode', poster: 'I?', ratio: 'ratio?', label: 'L?', href: 'string?', file: 'string?', caption: 'L?', items: 'videoitems?' },
  'prompt-anatomy': { image: 'I', plate: 'L?', title: 'L', text: 'L', rows: 'rows', label: 'L', prompt: 'promptwindow' },
};
export const TRACK_COUNTS = [3, 4, 6, 8];
export const COMPARE_COUNTS = [2, 3, 4, 5, 6];

// One carousel has one frame height and one phone cell for every frame: its images take no span, art pair or zoomed crop.
const CAROUSEL_IMAGE_EXCLUDED = ['span', 'art', 'crop'];

const IMAGE_FIELDS = new Set(['src', 'format', 'ratio', 'alt', 'caption', 'crop', 'art', 'focus', 'focusMobile', 'placeholder', 'span', 'scale', 'minVisible', 'altVertical', 'headTop']);
// Widths in columns of the 12-column grid; "bleed" (full-bleed) only for the frame of an image-full.
export const TEXT_SPANS = [3, 4, 6, 8, 12];
// 10 is the wide key frame (task 7, 2026-12-02): only the frame of an image-full, with `side` on the block.
export const WIDE_SPAN = 10;
export const SPANS = [...TEXT_SPANS, WIDE_SPAN, 'bleed'];
// Blocks whose frames may carry `minVisible` (the desktop 90% height limit never shows less of the frame).
const MIN_VISIBLE_BLOCKS = new Set(['image-full', 'image-pair', 'image-row-3']);
// hero-reveal and ai-episode keep their own layout: their images take no span.
const NO_SPAN_BLOCKS = new Set(['hero-reveal', 'ai-episode', 'cards-photo']);
export const IMAGE_FORMATS = ['webp', 'svg'];
const RATIO = /^[1-9]\d*:[1-9]\d*$/;

/** The languages a case has a page and texts in: both, or French only (`locales: ["fr"]`). */
export const localesOf = data => (Array.isArray(data?.locales) ? data.locales : LOCALES);
export const VIDEO_MODES = ['link', 'inline', 'loop'];
const HTTPS = /^https:\/\/[^\s]+$/;
const VIDEO_FILE = /^[a-z0-9]+(?:-[a-z0-9]+)*\.mp4$/;
/** Names of the video files a case plays (assets/cases/<id>/<name>.mp4), for the existence check of the publication gate. */
export function videoFiles(data) {
  const names = [];
  for (const chapter of data?.chapters ?? []) for (const block of chapter.blocks ?? []) {
    // A cover loop named without an extension (task 27) is a pair: <name>.webm and <name>.mp4.
    if (block?.type === 'hero-reveal') for (const file of [block.loop?.wide, block.loop?.tall]) if (typeof file === 'string') names.push(...(file.endsWith('.mp4') ? [file] : [`${file}.webm`, `${file}.mp4`]));
    if (block?.type !== 'video') continue;
    if (typeof block.file === 'string') names.push(block.file);
    for (const item of block.items ?? []) if (typeof item?.file === 'string') names.push(item.file);
  }
  return names;
}
function checkVideoFile(file, where, report) {
  if (typeof file !== 'string' || !VIDEO_FILE.test(file)) report.add(where, 'must be the name of an mp4 file in assets/cases/<id>/, lowercase kebab-case, e.g. "rise.mp4"');
}

class Report {
  constructor(label) { this.label = label; this.errors = []; }
  add(where, message) { this.errors.push(`${this.label}${where ? ` ${where}` : ''}: ${message}`); }
}

const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);

function checkLocalized(value, where, report) {
  if (!isObject(value)) return report.add(where, 'must be an object {"en": "...", "fr": "..."}');
  for (const key of Object.keys(value)) {
    if (key === 'placeholder') { if (typeof value[key] !== 'boolean') report.add(where, 'placeholder must be true or false'); continue; }
    if (!LOCALES.includes(key)) report.add(where, `unknown key "${key}" (allowed: en, fr, placeholder)`);
    else if (typeof value[key] !== 'string') report.add(`${where}.${key}`, 'must be a string');
  }
}

function checkImage(image, where, report, ctx) {
  if (!isObject(image)) return report.add(where, 'must be an image object');
  for (const key of Object.keys(image)) if (!IMAGE_FIELDS.has(key)) report.add(where, `unknown image field "${key}"`);
  if (image.altVertical !== undefined) { if (!image.art) report.add(`${where}.altVertical`, 'needs an art-directed pair ("art")'); else checkLocalized(image.altVertical, `${where}.altVertical`, report); }
  if (image.placeholder !== undefined && typeof image.placeholder !== 'boolean') report.add(where, 'placeholder must be true or false');
  // A placeholder image may have no file name yet; any name given must follow the rule.
  const names = image.art ? [image.art.horizontal, image.art.vertical] : [image.src];
  if (image.art) {
    if (image.src !== undefined) report.add(where, 'use either "src" or "art", not both');
    if (!isObject(image.art) || Object.keys(image.art).sort().join() !== 'horizontal,vertical') report.add(`${where}.art`, 'must be {"horizontal": name, "vertical": name}');
  } else if (image.src === undefined && image.placeholder !== true) report.add(where, '"src" is required (or mark the image "placeholder": true)');
  for (const name of names) {
    if (name === undefined) continue;
    // One frame belongs to one chapter; only the outcome montage may repeat frames of any chapter.
    const prefix = ctx.anyChapter ? `${ctx.caseId}-` : `${ctx.caseId}-${ctx.chapterId}-`;
    if (typeof name !== 'string' || !KEBAB.test(name)) report.add(where, `image name "${name}" must be latin kebab-case without extension`);
    else if (!name.startsWith(prefix) || name.slice(prefix.length).split('-').length < (ctx.anyChapter ? 3 : 2)) report.add(where, `image name "${name}" must be ${ctx.anyChapter ? `${prefix}<chapter>-` : prefix}<role>-<description>`);
  }
  if (ctx.blockType === 'ai-episode') {
    if (image.crop !== undefined) report.add(`${where}.crop`, 'ai-episode takes no "crop" (task 22: one "before" and one "after" frame in a 3:4 slider; use "focus")');
    if (image.art !== undefined) report.add(`${where}.art`, 'ai-episode takes no art-direction pair (one frame at every width)');
    if (image.format === 'svg') report.add(`${where}.format`, 'ai-episode frames are photographs, not SVG');
  }
  if (ctx.blockType === 'carousel') {
    for (const key of CAROUSEL_IMAGE_EXCLUDED) if (image[key] !== undefined) report.add(`${where}.${key}`, `a carousel frame takes no "${key}" (one frame height and one phone cell for the whole carousel)`);
  } else if (image.span !== undefined) {
    if (NO_SPAN_BLOCKS.has(ctx.blockType)) report.add(`${where}.span`, `${ctx.blockType} keeps its own layout: its images take no span`);
    else if (!SPANS.includes(image.span)) report.add(`${where}.span`, `must be one of ${TEXT_SPANS.join(', ')}, ${WIDE_SPAN} (columns of 12) or "bleed"`);
    else if (image.span === 'bleed' && ctx.blockType !== 'image-full') report.add(`${where}.span`, '"bleed" (full-bleed) is only for the frame of an image-full');
    else if (image.span === WIDE_SPAN && ctx.blockType !== 'image-full') report.add(`${where}.span`, `${WIDE_SPAN} columns (the wide key frame) is only for the frame of an image-full`);
    else if (image.span === WIDE_SPAN && image.caption !== undefined) report.add(`${where}.caption`, `a ${WIDE_SPAN}-column frame has no visible caption (its alt stays); remove the caption`);
  }
  if (image.minVisible !== undefined) {
    if (!MIN_VISIBLE_BLOCKS.has(ctx.blockType)) report.add(`${where}.minVisible`, '"minVisible" is only for the frames of an image-full, image-pair or image-row-3');
    else if (typeof image.minVisible !== 'number' || !(image.minVisible > 0 && image.minVisible <= 1)) report.add(`${where}.minVisible`, 'must be a fraction above 0 and at most 1 (the share of the frame\'s height that must stay visible under the 90% height limit)');
  }
  if (image.headTop !== undefined && (typeof image.headTop !== 'number' || !(image.headTop >= 0 && image.headTop <= 1))) report.add(`${where}.headTop`, 'must be a fraction from 0 to 1: the top of the head as a share of the frame\'s height, counted from the top of the file (only for a frame with a face; used by the face-headroom rule)');
  if (image.scale !== undefined) {
    if (ctx.blockType !== 'logo-showcase') report.add(`${where}.scale`, '"scale" (optical size coefficient, default 1) is only for the logos of a logo-showcase');
    else if (typeof image.scale !== 'number' || !(image.scale >= 0.3 && image.scale <= 1.5)) report.add(`${where}.scale`, 'must be a number from 0.3 to 1.5');
  }
  if (image.format !== undefined && !IMAGE_FORMATS.includes(image.format)) report.add(`${where}.format`, `must be one of ${IMAGE_FORMATS.join(', ')} (default webp)`);
  if (image.format === 'svg' && image.art) report.add(where, 'an SVG has no art-direction pair');
  // Real proportions for a frame not delivered yet, so the layout is final before the file exists.
  if (image.ratio !== undefined && !(typeof image.ratio === 'string' && RATIO.test(image.ratio))) report.add(`${where}.ratio`, 'must be "width:height", e.g. "1000:148"');
  if (image.alt === undefined) report.add(where, '"alt" is required');
  else checkLocalized(image.alt, `${where}.alt`, report);
  if (image.caption !== undefined) checkLocalized(image.caption, `${where}.caption`, report);
  for (const key of ['focus', 'focusMobile']) {
    if (image[key] === undefined) continue;
    const focus = image[key];
    if (!isObject(focus) || [focus.x, focus.y].some(v => typeof v !== 'number' || v < 0 || v > 1)) report.add(`${where}.${key}`, 'must be {x, y} with fractions from 0 to 1 (the point kept in view when the frame is cropped)');
  }
  if (image.crop !== undefined) {
    const crop = image.crop;
    if (!isObject(crop)) report.add(`${where}.crop`, 'must be {x, y, w, h, label}');
    else if (crop.placeholder === true) {
      // A defect crop that Kamila has not marked yet.
      if (crop.label !== undefined) checkLocalized(crop.label, `${where}.crop.label`, report);
    } else {
      for (const key of ['x', 'y', 'w', 'h']) {
        if (typeof crop[key] !== 'number' || crop[key] < 0 || crop[key] > 1) report.add(`${where}.crop.${key}`, 'must be a fraction of the image from 0 to 1');
      }
      if (crop.x + crop.w > 1 || crop.y + crop.h > 1) report.add(`${where}.crop`, 'crop leaves the image');
      if (crop.label === undefined) report.add(`${where}.crop`, '"label" is required');
      else checkLocalized(crop.label, `${where}.crop.label`, report);
    }
  }
}

function checkField(kind, value, where, report, ctx) {
  const spec = typeof kind === 'string' ? { kind } : kind;
  switch (spec.kind) {
    case 'L': return checkLocalized(value, where, report);
    case 'I': return Array.isArray(value)
      ? report.add(where, 'must be one image object, not a list')
      : checkImage(value, where, report, ctx);
    case 'cards': {
      // Items {title, text}; a cards-photo item may carry an image (its alt is required). The count fills a row.
      if (!Array.isArray(value) || !value.length) return report.add(where, 'must be a non-empty list of {"title": {...}, "text": {...}}');
      if (spec.counts && !spec.counts.includes(value.length)) report.add(where, `${ctx.blockType} needs ${spec.counts.join(' or ')} items to fill its rows (got ${value.length})`);
      if (spec.min !== undefined && value.length < spec.min) report.add(where, `needs at least ${spec.min} items`);
      if (spec.max !== undefined && value.length > spec.max) report.add(where, `allows at most ${spec.max} items`);
      return value.forEach((item, i) => {
        const at = `${where}[${i}]`;
        if (!isObject(item)) return report.add(at, 'must be an object {"title", "text"}');
        for (const key of Object.keys(item)) if (!['title', 'text', ...(spec.image ? ['image'] : [])].includes(key)) report.add(at, `unknown field "${key}" in an item`);
        checkLocalized(item.title, `${at}.title`, report);
        checkLocalized(item.text, `${at}.text`, report);
        if (item.image !== undefined) checkImage(item.image, `${at}.image`, report, ctx);
      });
    }
    case 'rows': {
      if (!Array.isArray(value) || value.length < 2 || value.length > 8) return report.add(where, 'must be a list of 2 to 8 rows {"name": {...}, "value": {...}}');
      return value.forEach((row, i) => {
        const at = `${where}[${i}]`;
        if (!isObject(row)) return report.add(at, 'must be an object {"name", "value"}');
        for (const key of Object.keys(row)) if (!['name', 'value'].includes(key)) report.add(at, `unknown field "${key}" in a row`);
        checkLocalized(row.name, `${at}.name`, report);
        checkLocalized(row.value, `${at}.value`, report);
      });
    }
    case 'stages': {
      if (!Array.isArray(value) || !TRACK_COUNTS.includes(value.length)) return report.add(where, `a track has ${TRACK_COUNTS.join(', ')} stages (an odd number breaks the rule of even rows); got ${Array.isArray(value) ? value.length : 'none'}`);
      return value.forEach((stage, i) => {
        const at = `${where}[${i}]`;
        if (!isObject(stage)) return report.add(at, 'must be an object {"title", "text", "done"}');
        for (const key of Object.keys(stage)) if (!['title', 'text', 'done'].includes(key)) report.add(at, `unknown field "${key}" in a stage`);
        checkLocalized(stage.title, `${at}.title`, report);
        checkLocalized(stage.text, `${at}.text`, report);
        if (typeof stage.done !== 'boolean') report.add(`${at}.done`, 'must be true or false');
      });
    }
    case 'bars': {
      if (!Array.isArray(value) || value.length < 2 || value.length > 4) return report.add(where, 'must be 2 to 4 bars [{"label", "value", "max", "min"?}]');
      return value.forEach((bar, i) => {
        const at = `${where}[${i}]`;
        if (!isObject(bar)) return report.add(at, 'must be an object {"label", "value", "max", "min"?}');
        for (const key of Object.keys(bar)) if (!['label', 'value', 'max', 'min'].includes(key)) report.add(at, `unknown field "${key}" in a bar`);
        checkLocalized(bar.label, `${at}.label`, report);
        checkLocalized(bar.value, `${at}.value`, report);
        if (typeof bar.max !== 'number' || !(bar.max > 0)) report.add(`${at}.max`, 'must be a number above 0 (the length of the bar, in the unit shared by all bars)');
        if (bar.min !== undefined && (typeof bar.min !== 'number' || !(bar.min > 0) || bar.min >= bar.max)) report.add(`${at}.min`, 'must be a number above 0 and under max (the solid part of a range)');
      });
    }
    case 'stats': {
      if (!Array.isArray(value) || value.length < 2 || value.length > 6) return report.add(where, 'must be 2 to 6 figures [{"value", "label"}]');
      return value.forEach((item, i) => {
        const at = `${where}[${i}]`;
        if (!isObject(item)) return report.add(at, 'must be an object {"value", "label"}');
        for (const key of Object.keys(item)) if (!['value', 'label'].includes(key)) report.add(at, `unknown field "${key}" in a figure`);
        checkLocalized(item.value, `${at}.value`, report);
        checkLocalized(item.label, `${at}.label`, report);
      });
    }
    case 'groups': {
      // compare: two groups, each {label, items}, with the same number of items (the cells of a row lie side by side).
      if (!Array.isArray(value) || value.length !== 2) return report.add(where, 'must be exactly two groups [{"label", "items"}, {"label", "items"}]');
      value.forEach((group, i) => {
        const at = `${where}[${i}]`;
        if (!isObject(group)) return report.add(at, 'must be an object {"label", "items"}');
        for (const key of Object.keys(group)) if (!['label', 'items', 'tone'].includes(key)) report.add(at, `unknown field "${key}" in a group`);
        if (group.tone !== undefined && !['neutral', 'blue', 'pink'].includes(group.tone)) report.add(`${at}.tone`, 'must be "neutral", "blue" or "pink" (the colour of the plate) or be left out');
        checkLocalized(group.label, `${at}.label`, report);
        checkField({ kind: 'cards', counts: COMPARE_COUNTS }, group.items, `${at}.items`, report, ctx);
      });
      if (value.every(group => Array.isArray(group?.items)) && value[0].items.length !== value[1].items.length) report.add(where, `the two groups need the same number of items (${value[0].items.length} and ${value[1].items.length})`);
      return;
    }
    case 'string': if (typeof value !== 'string' || !value.trim()) report.add(where, 'must be a non-empty string (the English text, shown word for word)'); return;
    case 'promptwindow': {
      // The full prompt of a prompt-anatomy: the window's title and the English prompt as it was sent to the generator.
      if (!isObject(value)) return report.add(where, 'must be {"title": {...}, "text": "…"}');
      for (const key of Object.keys(value)) if (!['title', 'text'].includes(key)) report.add(where, `unknown field "${key}" in a prompt window`);
      checkLocalized(value.title, `${where}.title`, report);
      if (typeof value.text !== 'string' || !value.text.trim()) report.add(`${where}.text`, 'must be the English prompt as a non-empty string');
      return;
    }
    case 'twomode': if (!['list', 'compare'].includes(value)) report.add(where, 'must be "list" (values are not compared) or "compare" (a parallel register)'); return;
    case 'flag': if (typeof value !== 'boolean') report.add(where, 'must be true or false'); return;
    case 'tablelayout': if (value !== 'wide') report.add(where, 'must be "wide" (title above, table in 8 columns) or be left out (title at the left, table at the right)'); return;
    case 'rowlayout': if (value !== 'columns-3') report.add(where, 'must be "columns-3" or be left out (numbered rows across the full width)'); return;
    case 'steps': {
      // The prompt in the order it was used. A prompt is the English text sent to the image generator: a plain string,
      // shown word for word with lang="en" in both versions. "refs" are the frames sent with that step.
      if (!Array.isArray(value) || !value.length) return report.add(where, 'must be a non-empty list of {"prompt": "…", "refs"?: [images]}');
      return value.forEach((step, i) => {
        const at = `${where}[${i}]`;
        if (!isObject(step)) return report.add(at, 'must be an object {"prompt": "…", "refs"?: [images]}');
        for (const key of Object.keys(step)) if (!['prompt', 'refs'].includes(key)) report.add(at, `unknown field "${key}" in a step`);
        if (typeof step.prompt !== 'string' || !step.prompt.trim()) report.add(`${at}.prompt`, 'must be the English prompt as a non-empty string');
        if (step.refs !== undefined) checkField({ kind: 'I[]', min: 1 }, step.refs, `${at}.refs`, report, ctx);
      });
    }
    case 'I[]': {
      if (!Array.isArray(value)) return report.add(where, 'must be a list of images');
      if (spec.min !== undefined && value.length < spec.min) report.add(where, `needs at least ${spec.min} image(s)`);
      if (spec.max !== undefined && value.length > spec.max) report.add(where, `allows at most ${spec.max} image(s)`);
      return value.forEach((image, i) => checkImage(image, `${where}[${i}]`, report, ctx));
    }
    case 'span': if (ctx.blockType === 'text-6') { if (![6, 8].includes(value)) report.add(where, 'text-6 width must be 6 (default) or 8 columns of 12'); return; }
      if (!TEXT_SPANS.includes(value)) report.add(where, `text column width must be one of ${TEXT_SPANS.join(', ')} (columns of 12)`); return;
    case 'ratio': if (!(typeof value === 'string' && RATIO.test(value))) report.add(where, 'must be "width:height", e.g. "3:4"'); return;
    case 'mobile': if (value !== 'pair') report.add(where, 'must be "pair" (two frames stay side by side on a phone) or be left out'); return;
    case 'columns': {
      // Exactly two texts, left then right; text never flows from one column into the other.
      if (!Array.isArray(value) || value.length !== 2) return report.add(where, `must be a list of exactly two texts [left, right], each {"en": "...", "fr": "..."}${Array.isArray(value) ? ` (got ${value.length})` : ''}`);
      return value.forEach((column, i) => checkLocalized(column, `${where}[${i}]`, report));
    }
    case 'tags': {
      if (!Array.isArray(value) || !value.length) return report.add(where, 'must be a non-empty list of {"en": "...", "fr": "..."}');
      return value.forEach((tag, i) => checkLocalized(tag, `${where}[${i}]`, report));
    }
    case 'videomode': if (!VIDEO_MODES.includes(value)) report.add(where, `must be one of ${VIDEO_MODES.join(', ')}`); return;
    case 'heroloop': {
      // Task 22: a short silent loop over the cover photo, one file per frame (wide: desktop, tall 4:5: tablet and phone).
      if (!isObject(value)) return report.add(where, 'must be {"wide": "<name>[.mp4]", "tall": "<name>[.mp4]"}');
      for (const key of Object.keys(value)) if (!['wide', 'tall'].includes(key)) report.add(where, `unknown field "${key}"`);
      // "<name>.mp4": one mp4 (Motion). "<name>" without an extension: a pair <name>.webm + <name>.mp4 (webm first, task 27).
      ['wide', 'tall'].forEach(key => checkVideoFile(typeof value[key] === 'string' && !value[key].endsWith('.mp4') ? `${value[key]}.mp4` : value[key], `${where}.${key}`, report));
      return;
    }
    case 'videoitems': {
      if (!Array.isArray(value) || value.length !== 2) return report.add(where, 'must be a list of exactly two videos (a pair 4 + 4)');
      return value.forEach((item, i) => {
        const at = `${where}[${i}]`;
        if (!isObject(item)) return report.add(at, 'must be an object');
        for (const key of Object.keys(item)) if (!['file', 'poster', 'ratio', 'label', 'caption', 'title', 'text'].includes(key)) report.add(at, `unknown field "${key}" in a video pair`);
        checkVideoFile(item.file, `${at}.file`, report);
        checkImage(item.poster, `${at}.poster`, report, ctx);
        if (typeof item.ratio !== 'string' || !RATIO.test(item.ratio)) report.add(`${at}.ratio`, 'must be like "1:1"');
        checkLocalized(item.label, `${at}.label`, report);
        if (item.caption !== undefined) checkLocalized(item.caption, `${at}.caption`, report);
        if (item.title !== undefined) checkLocalized(item.title, `${at}.title`, report);
        if (item.text !== undefined) checkLocalized(item.text, `${at}.text`, report);
      });
    }
    case 'back': if (typeof value !== 'boolean') report.add(where, 'must be true (show the "All projects" link) or false'); return;
    case 'align': if (value !== 'end') report.add(where, 'must be "end" (the text stands at the bottom of the frame) or be left out (top)'); return;
    case 'side': if (!['left', 'right'].includes(value)) report.add(where, 'must be "left" or "right"'); return;
    case 'facts': case 'principles': case 'swatches': case 'details': {
      if (!Array.isArray(value) || !value.length) return report.add(where, 'must be a non-empty list');
      return value.forEach((item, i) => {
        const at = `${where}[${i}]`;
        if (!isObject(item)) return report.add(at, 'must be an object');
        if (spec.kind === 'facts') { checkLocalized(item.label, `${at}.label`, report); checkLocalized(item.value, `${at}.value`, report); }
        if (spec.kind === 'principles') {
          checkLocalized(item.title, `${at}.title`, report); checkLocalized(item.text, `${at}.text`, report);
          // `closing` (task 13): the last item of the list is a closing line of its own ("Prochaines étapes"), set like a chapter title, no hairline above.
          for (const key of Object.keys(item)) if (!['title', 'text', 'closing'].includes(key)) report.add(at, `unknown field "${key}" in an item`);
          if (item.closing !== undefined && (item.closing !== true || i !== value.length - 1)) report.add(`${at}.closing`, 'must be true on the last item of the list, or be left out');
        }
        if (spec.kind === 'swatches') {
          if (!(typeof item.hex === 'string' && HEX.test(item.hex)) && item.placeholder !== true) report.add(`${at}.hex`, 'must be #rrggbb');
          checkLocalized(item.name, `${at}.name`, report);
          if (item.role !== undefined) checkLocalized(item.role, `${at}.role`, report); // optional: what the colour does (about 20 characters)
        }
        if (spec.kind === 'details') { checkImage(item.image, `${at}.image`, report, ctx); if (item.text !== undefined) checkLocalized(item.text, `${at}.text`, report); }
      });
    }
    default: report.add(where, `unknown field kind ${spec.kind}`);
  }
}

/**
 * Warnings: things the author should look at that are not structural errors (report only, never fail a check).
 * - an image-pair that has a caption of its own and captions on its frames.
 */
export function caseWarnings(data) {
  const warnings = [];
  if (!isObject(data) || !Array.isArray(data.chapters)) return warnings;
  data.chapters.forEach((chapter, c) => (Array.isArray(chapter?.blocks) ? chapter.blocks : []).forEach((block, b) => {
    if (block?.type !== 'image-pair' || block.caption === undefined) return;
    if ((block.images ?? []).some(image => image?.caption !== undefined)) {
      warnings.push(`case ${data.id} chapters[${c}](${chapter.id}).blocks[${b}]: image-pair has a caption of its own and captions on its frames; keep one kind (the caption of the pair, or one short caption per frame)`);
    }
  }));
  return warnings;
}

/** Structural checks; drafts with placeholders and empty French text pass. */
export function validateCaseFormat(data, { id } = {}) {
  const report = new Report(`case ${id ?? data?.id ?? '?'}`);
  if (!isObject(data)) { report.add('', 'file must contain a JSON object'); return report.errors; }
  if (data.schemaVersion !== 1) report.add('schemaVersion', 'must be 1');
  if (id !== undefined && data.id !== id) report.add('id', `must equal the index id "${id}"`);
  if (typeof data.id !== 'string' || !KEBAB.test(data.id)) report.add('id', 'must be latin kebab-case');
  // The block "keep exploring" before the Footer: two other projects of the portfolio by id (content/projects.json; existence is checked by content:check).
  if (data.next !== undefined && !(Array.isArray(data.next) && data.next.length >= 2 && data.next.length <= 3 && data.next.every(x => typeof x === 'string' && KEBAB.test(x)) && new Set(data.next).size === data.next.length)) {
    report.add('next', 'must be a list of two or three different project ids, e.g. ["tour-de-parole", "napoli", "inside-out"]');
  }
  // `numbering: "all"` (Greenly): the chapters and their subheadings are numbered in the headings ("01. Le projet", "1.1 ...") and the contents list has no "00".
  // `numbering: "chapters"`: only the chapters are numbered ("01" in a muted element before the title). Left out: no numbers, the cover is "00" (Jane).
  if (data.numbering !== undefined && data.numbering !== 'all' && data.numbering !== 'chapters') report.add('numbering', 'must be "all", "chapters" or be left out');
  // `locales: ["fr"]` (Motion, task 21): a page in one language only. The other language has no page (its address answers with the 404) and no text to approve.
  if (data.locales !== undefined && !(Array.isArray(data.locales) && data.locales.length === 1 && data.locales[0] === 'fr')) report.add('locales', 'must be ["fr"] (a French-only page) or be left out (both languages)');
  if (!isObject(data.approval)) report.add('approval', 'must be {"en": false, "fr": false}');
  else {
    for (const locale of LOCALES) if (typeof data.approval[locale] !== 'boolean') report.add(`approval.${locale}`, 'must be true or false');
    if (data.approval.fr === true && data.approval.en !== true && !data.locales) report.add('approval', 'English is approved first: fr cannot be approved while en is not');
  }
  if (!isObject(data.meta)) report.add('meta', 'must contain pageTitle and title');
  else { checkLocalized(data.meta.pageTitle, 'meta.pageTitle', report); checkLocalized(data.meta.title, 'meta.title', report); }
  if (!Array.isArray(data.chapters) || !data.chapters.length) { report.add('chapters', 'must be a non-empty list'); return report.errors; }
  const chapterIds = new Set();
  let menus = 0;
  data.chapters.forEach((chapter, c) => {
    const at = `chapters[${c}]`;
    if (!isObject(chapter)) return report.add(at, 'must be an object');
    if (typeof chapter.id !== 'string' || !KEBAB.test(chapter.id)) report.add(`${at}.id`, 'must be latin kebab-case');
    else if (chapterIds.has(chapter.id)) report.add(`${at}.id`, `duplicate chapter id "${chapter.id}"`);
    chapterIds.add(chapter.id);
    checkLocalized(chapter.title, `${at}.title`, report);
    // `unnumbered: true` (Motion, task 21): the cover chapter has no number and no place in the contents list; the numbering starts at the next chapter.
    if (chapter.unnumbered !== undefined && chapter.unnumbered !== true) report.add(`${at}.unnumbered`, 'must be true or be left out');
    if (!Array.isArray(chapter.blocks)) return report.add(`${at}.blocks`, 'must be a list (may be empty in a draft)');
    chapter.blocks.forEach((block, b) => {
      const where = `${at}(${chapter.id}).blocks[${b}]`;
      if (!isObject(block)) return report.add(where, 'must be an object');
      const fields = BLOCK_TYPES[block.type];
      if (!fields) return report.add(where, `unknown block type "${block.type}"`);
      if (block.type === 'chapter-menu') menus += 1;
      for (const key of Object.keys(block)) {
        // `frame` (a carousel width in columns) was removed in task 20: say why instead of "unknown field".
        if (block.type === 'carousel' && key === 'frame') report.add(`${where}.frame`, '"frame" was removed (task 20): carousel frames share one height and keep their own proportions, so there is no width in columns to set; delete the field');
        // `follows` (task 13, docs/case-format.md): the block belongs to the block above it and stands one group step from it, not a block step.
        else if (key === 'follows') { if (typeof block.follows !== 'boolean') report.add(`${where}.follows`, 'must be true, false or be left out'); else if (b === 0) report.add(`${where}.follows`, 'the first block of a chapter has no block above it'); }
        else if (key !== 'type' && key !== 'placeholder' && !(key in fields)) report.add(where, `unknown field "${key}" for ${block.type}`);
      }
      for (const [field, rawKind] of Object.entries(fields)) {
        const optional = (typeof rawKind === 'string' && rawKind.endsWith('?')) || rawKind?.optional === true;
        const kind = typeof rawKind === 'string' && optional ? rawKind.slice(0, -1) : rawKind;
        if (block[field] === undefined) { if (!optional) report.add(where, `"${field}" is required for ${block.type}`); continue; }
        checkField(kind, block[field], `${where}.${field}`, report, { caseId: data.id, chapterId: chapter.id, anyChapter: block.type === 'outcome-montage' || block.type === 'cards-photo', blockType: block.type });
      }
      if (block.type === 'image-full') {
        const wide = block.image?.span === WIDE_SPAN;
        if (wide && block.side === undefined) report.add(`${where}.side`, `"side" ("left" or "right") is required for a ${WIDE_SPAN}-column frame`);
        if (!wide && block.side !== undefined) report.add(`${where}.side`, `"side" is only for an image-full whose frame has span ${WIDE_SPAN}`);
      }
      if (block.type === 'numbered-rows' && block.layout === 'columns-3') {
        if (![3, 6].includes(block.items?.length)) report.add(`${where}.items`, `numbered-rows with layout "columns-3" needs 3 or 6 items to fill its rows (got ${block.items?.length ?? 0}); an odd count is only for the full-width rows`);
        if (block.compact !== undefined) report.add(`${where}.compact`, 'the compact view is only for the full-width rows (no layout)');
      }
      if (block.type === 'two-columns') {
        if (block.plates !== undefined && block.mode !== 'compare') report.add(`${where}.plates`, 'plates are only for mode "compare"');
        if (block.title !== undefined && block.mode !== 'list') report.add(`${where}.title`, 'a title is only for mode "list" (mode "compare" has a label on each group)');
        if (block.mode === 'list') {
          if (block.items === undefined) report.add(where, '"items" is required for two-columns with mode "list"');
          if (block.groups !== undefined) report.add(`${where}.groups`, 'groups are only for mode "compare"');
          if (block.compact !== undefined) report.add(`${where}.compact`, 'compact is only for mode "compare"');
        } else if (block.mode === 'compare') {
          if (block.groups === undefined) report.add(where, '"groups" is required for two-columns with mode "compare"');
          if (block.items !== undefined) report.add(`${where}.items`, 'items are only for mode "list"');
        }
      }
      if (block.type === 'video') {
        const need = (field, ok = true) => { if (ok && block[field] === undefined) report.add(where, `"${field}" is required for a video with mode "${block.mode}"`); };
        const forbid = field => { if (block[field] !== undefined) report.add(`${where}.${field}`, `is not used by a video with mode "${block.mode}"`); };
        const tallRatio = ratio => { const [w, h] = String(ratio).split(':').map(Number); return h > w; };
        if (block.mode === 'link') {
          ['poster', 'ratio', 'label', 'href'].forEach(f => need(f)); forbid('file'); forbid('items'); forbid('caption');
          if (typeof block.href === 'string' && !HTTPS.test(block.href)) report.add(`${where}.href`, 'must be an https address');
        } else if (block.mode === 'inline' && block.items !== undefined) {
          // A pair of tall videos, each with its subheading and description above the frame (task 22): 4 + 4 (6 + 6 on a tablet).
          ['poster', 'ratio', 'label', 'file', 'href', 'caption'].forEach(forbid);
          if (Array.isArray(block.items)) block.items.forEach((item, i) => {
            ['title', 'text'].forEach(f => { if (item?.[f] === undefined) report.add(`${where}.items[${i}]`, `"${f}" is required for a video of a pair with mode "inline"`); });
            checkVideoFile(item?.file, `${where}.items[${i}].file`, report);
            if (typeof item?.ratio === 'string' && !tallRatio(item.ratio)) report.add(`${where}.items[${i}].ratio`, 'a pair of inline videos is a pair of tall frames, like "9:16"');
          });
        } else if (block.mode === 'inline') {
          ['poster', 'ratio', 'label', 'file'].forEach(f => need(f)); forbid('href'); forbid('items'); forbid('caption');
          if (block.file !== undefined) checkVideoFile(block.file, `${where}.file`, report);
        } else if (block.mode === 'loop') {
          need('items'); ['poster', 'ratio', 'label', 'href', 'file'].forEach(forbid);
          if (Array.isArray(block.items)) block.items.forEach((item, i) => { ['title', 'text'].forEach(f => { if (item?.[f] !== undefined) report.add(`${where}.items[${i}].${f}`, 'a loop has a caption, no title or text'); }); });
        }
        if (block.ratio !== undefined && !RATIO.test(block.ratio)) report.add(`${where}.ratio`, 'must be like "16:9"');
        if (block.ratio !== undefined && RATIO.test(block.ratio) && tallRatio(block.ratio)) report.add(`${where}.ratio`, 'a single video is wide (its text is the subheading and text-6 above it); tall frames go in a pair with "items"');
      }
      // The bottom of the text meets the bottom of the frame: a caption under the frame would move it.
      if (block.type === 'text-image' && block.align === 'end' && isObject(block.image) && block.image.caption !== undefined) report.add(`${where}.image.caption`, 'a text-image with "align": "end" takes no frame caption (the text stands on the bottom of the frame)');
    });
  });
  if (menus > 1) report.add('chapters', 'chapter-menu may appear only once');
  // The menu lists the chapters after it, so it closes its chapter.
  data.chapters.forEach((chapter, c) => {
    const blocks = Array.isArray(chapter?.blocks) ? chapter.blocks : [];
    const at = blocks.findIndex(block => block?.type === 'chapter-menu');
    if (at >= 0 && at !== blocks.length - 1) report.add(`chapters[${c}]`, 'chapter-menu must be the last block of its chapter');
    if (at >= 0 && c === data.chapters.length - 1) report.add(`chapters[${c}]`, 'chapter-menu needs chapters after it');
  });
  return report.errors;
}

function walk(value, path, visit) {
  visit(value, path);
  if (Array.isArray(value)) value.forEach((item, i) => walk(item, `${path}[${i}]`, visit));
  else if (isObject(value)) for (const [key, item] of Object.entries(value)) walk(item, path ? `${path}.${key}` : key, visit);
}

/** All image file names a case uses, with their location in the file. */
export function imageNames(data) {
  const names = [];
  walk(data.chapters, 'chapters', (value, path) => {
    if (!isObject(value) || !('alt' in value)) return;
    if (value.src) names.push([value.src, path, value.format ?? 'webp']);
    if (isObject(value.art)) names.push([value.art.horizontal, `${path}.art.horizontal`, 'webp'], [value.art.vertical, `${path}.art.vertical`, 'webp']);
  });
  return names;
}

/**
 * Publication gate. `assetExists(caseId, name)` reports whether at least one
 * generated width of an image exists. Run only for cases that are to be published.
 */
export function validateCasePublication(data, { assetExists } = {}) {
  const report = new Report(`case ${data?.id ?? '?'} (publication)`);
  const structural = validateCaseFormat(data);
  if (structural.length) return structural;
  const wanted = localesOf(data);
  for (const locale of wanted) if (data.approval[locale] !== true) report.add(`approval.${locale}`, `${locale.toUpperCase()} text is not approved`);
  walk(data, '', (value, path) => {
    if (path === 'approval') return;
    if (isObject(value) && value.placeholder === true) report.add(path || 'case', 'is a placeholder');
    // Every localized text needs both languages.
    if (isObject(value) && LOCALES.some(locale => locale in value) && !('src' in value) && !('alt' in value)) {
      for (const locale of wanted) if (typeof value[locale] !== 'string' || !value[locale].trim()) report.add(path, `${locale.toUpperCase()} text is missing`);
    }
  });
  for (const chapter of data.chapters) if (!chapter.blocks.length) report.add(`chapter ${chapter.id}`, 'has no blocks');
  if (assetExists) for (const [name, path, format] of imageNames(data)) if (!assetExists(data.id, name, format)) report.add(path, `no ${format === 'svg' ? 'SVG' : 'generated image'} file for "${name}"`);
  return report.errors;
}

/** Index record checks (content/cases.json). Non-published pages must stay out of search engines. */
// Page layout of a desktop case page (task 8, 2026-12-03): "split" = 4 fixed columns + 8 scrolling ones (default),
// "dock" = the page with the chapter dock at the bottom. Under 1100px, a tablet and a phone are the same in both.
export const CASE_LAYOUTS = ['split', 'dock'];
export const DEFAULT_CASE_LAYOUT = 'split';
export function validateCaseIndexRecord(record) {
  const report = new Report(`cases.json ${record?.id ?? '?'}`);
  if (record.layout !== undefined && !CASE_LAYOUTS.includes(record.layout)) report.add('layout', `must be one of ${CASE_LAYOUTS.join(', ')} (default ${DEFAULT_CASE_LAYOUT})`);
  if (!STATUSES.includes(record.status)) report.add('status', `must be one of ${STATUSES.join(', ')}`);
  if (typeof record.file !== 'string' || record.file !== `cases/${record.id}.json`) report.add('file', `must be "cases/${record.id}.json"`);
  if (record.status !== 'publish' && !/\bnoindex\b/.test(record.robots ?? '')) report.add('robots', 'a draft must stay "noindex, nofollow"');
  return report.errors;
}

// The chapter dock (task 28): one setting for every case, kept at the top of content/cases.json.
// projectsLink shows the "Tous les projets / Retour en haut" row (off until the projects page exists);
// navMode: "hide" (the top Navbar leaves while the dock is shown), "keep" (always on top), "down" (hidden only while scrolling down).
export const DOCK_NAV_MODES = ['hide', 'keep', 'down'];
export const DOCK_DEFAULTS = { projectsLink: false, projectsHref: { fr: '', en: '' }, navMode: 'hide' };
export function validateDock(dock) {
  const errors = [];
  const at = 'cases.json dock';
  if (dock === undefined) return errors; // optional: the defaults apply
  if (dock === null || typeof dock !== 'object' || Array.isArray(dock)) return [`${at}: must be an object {"projectsLink", "projectsHref", "navMode"}`];
  for (const key of Object.keys(dock)) if (!(key in DOCK_DEFAULTS)) errors.push(`${at}: unknown field "${key}"`);
  if (dock.projectsLink !== undefined && typeof dock.projectsLink !== 'boolean') errors.push(`${at}.projectsLink: must be true or false`);
  if (dock.navMode !== undefined && !DOCK_NAV_MODES.includes(dock.navMode)) errors.push(`${at}.navMode: must be one of ${DOCK_NAV_MODES.join(', ')}`);
  const href = dock.projectsHref;
  if (href !== undefined && (href === null || typeof href !== 'object' || Array.isArray(href) || LOCALES.some(l => typeof href[l] !== 'string'))) errors.push(`${at}.projectsHref: must be {"fr": "...", "en": "..."} (strings)`);
  if (dock.projectsLink === true) for (const l of LOCALES) if (!(typeof href?.[l] === 'string' && href[l].startsWith('/'))) errors.push(`${at}.projectsHref.${l}: with projectsLink on, the address of the projects page is required (a path starting with "/")`);
  return errors;
}
