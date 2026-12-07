// Layout rules of a case page in columns of the 12-column grid (docs/case-format.md, "Widths in columns").
// Report only: `npm run case:layout-check -- <id>` lists the issues and never fails content:check, npm test or CI.
//
// Every frame and text column gets a width: its `span` from the data, else the default of its block
// (DEFAULT_SPANS, which describes what the block does today). The rules below are checked on those widths.
// hero-reveal, ai-episode, chapter-menu, palette swatches, principles-list and label-columns keep their own layout and are not checked.
// The conclusion blocks (task 29) are checked for lengths, sameness and their neighbours (RULES below).

import { carouselNumbers, carouselHeight } from './case-carousel.mjs';

/** The wide key frame: 10 columns, the file's own proportions, at the left (columns 1-10) or right (3-12) of the desktop grid. */
export const WIDE_SPAN = 10;

/** Blocks without media: a chapter-intro may follow them and still stand beside its title. */
const TEXT_ONLY = ['hero-reveal', 'lead', 'chapter-menu', 'chapter-intro', 'text-6'];
// `ref` (task 11): the reference frames of a prompt (the model kit) are supporting frames like sketches and details.
export const AUX_ROLES = ['sketch', 'scheme', 'error', 'detail', 'macro', 'ref'];
export const BLEED_MIN_WIDTH = 1600;
export const MAX_BLEEDS = 4;
export const MAX_PER_ROW = 4;
export const TEXT_MAX = 6;
export const INTRO_MAX = 8;
export const MOBILE_PAIR_CAPTION_MAX = 40;
// Frame captions: Inter 14px (--kc-type-body); the estimate of lines on a 1440px desktop (12 columns of 92.67px, 24px gutters)
// uses an average glyph width of 0.52em and greedy word wrapping. It is an estimate, not a measurement.
const CAPTION_SIZE = 14;
const CAPTION_EM = 0.52;
const DESKTOP_COLUMN = 92.67;
const DESKTOP_GUTTER = 24;
export const columnsWidth = cols => cols * DESKTOP_COLUMN + (cols - 1) * DESKTOP_GUTTER;

// Carousel (docs/case-format.md, "Carousel"; task 20). From a 30rem container every frame has one height H and its own
// proportions; H is the formula of scripts/content/case-carousel.mjs (the same as styles/case-blocks.css), computed
// here on two reference windows of the case page with a mouse (grid = 12 columns, 24px gutters):
// - 1440 x 800: the grid is 1376px (column 92.67px); it is the window Kamila approved the layout on (H 551px);
// - 1920 x 1080: the grid is 1584px (column 110px: the content stops growing at 1584px, task 7, 2026-12-02); the widest the frames
//   are drawn, so the 1.15x stretch limit is checked there. A frame is never narrowed to that limit (one height): report.
export const CAROUSEL_REFERENCE = { width: 1376, height: 800 };
export const CAROUSEL_WIDE_REFERENCE = { width: 1584, height: 1080 };
export const CAROUSEL_MAX_STRETCH = 1.15;
export const CAROUSEL_CROP_MAX = 0.2;
export const CAROUSEL_CAPTION_MAX = 60;
const CAROUSEL_REFERENCE_COLS = k => k * (CAROUSEL_REFERENCE.width - 11 * DESKTOP_GUTTER) / 12 + (k - 1) * DESKTOP_GUTTER;
export function captionLines(text, widthPx) {
  const perLine = Math.floor(widthPx / (CAPTION_SIZE * CAPTION_EM));
  let lines = 1, used = 0;
  for (const word of String(text).split(/\s+/).filter(Boolean)) {
    const len = [...word].length;
    if (used === 0) used = len;
    else if (used + 1 + len <= perLine) used += 1 + len;
    else { lines += 1; used = len; }
  }
  return lines;
}

// A chapter intro of 6 columns or less takes all 12 on a tablet portrait (container 40-50rem); the rules here check the
// authored width, which is the desktop one (docs/case-format.md, "chapter-intro"). In the same 40-50rem tier a body
// text runs in two columns of 6 and three logos make one row of 4 + 4 + 4 (below it they stack in one column).
/** Widths used when the data gives no span (the layout of each block today). */
export const DEFAULT_SPANS = {
  'image-full': '6 at the left line for a supporting frame (sketch, scheme, error, detail, macro); otherwise 6 centred for a vertical frame, 12 for a frame whose source is under 1600px, bleed for a photograph of 1600px or more',
  'image-pair': '6 + 6',
  'image-row-3': '4 + 4 + 4',
  'text-image': 'text 6 + image 6',
  'chapter-intro': 'text 8',
  'text-6': 'text 6 (or 8)',
  'rows': 'sequence, detail-grid, outcome-montage, logo-showcase: up to 4 frames in one row; 5–6 frames make rows of 3, 7 and more rows of 4; each frame 12 / frames per row',
  'label-columns': 'label 4 + text 4 + text 4 (fixed, no span)',
  'text': 'text of logo-showcase, palette-swatches, sequence, outcome-montage: 6',
};

// Phone (a container under 30rem, 4 columns): one column. Every frame and text column takes all 4 columns and
// they stack, whatever the span (decision of Kamila, 2026-11-28). The one exception is explicit: an image-pair
// marked `mobile: "pair"` keeps its two vertical frames side by side, 2 columns each.

// ---------- Conclusion blocks (task 29; docs/case-format.md, "Conclusion blocks") ----------
// The numbers of the editing rules. Lengths are counted in characters of the longer of the two languages (a missing
// French text counts as the English one it falls back to).
export const ITEM_TITLE = [12, 32];
// Lengths by container (characters with spaces, the longer language). A list item is two lines at least; the block is of near-equal items.
export const ITEM_TEXT = [120, Infinity]; // "about 130 and more": 120 is the reported floor
export const COMPARE_TEXT = [90, 120];
export const CHAPTER_TEXT = [250, 350];
export const CASE_SUBTITLE = [60, 100];
export const TABLE_ONE_LINE_MAX = 70;
export const HEADROOM_MIN = 0.05;
export const TRACK_SHORT_TEXT = [30, 45];
// A track of 8 in one row has cells of about 126px at the narrowest: its titles are single short words.
export const TRACK_SHORT_TITLE = [4, 12];
export const TABLE_VALUE_MAX = 24;
// A table goes in one line only if (longest name + longest value) fits its column: the steps by that sum.
export const TABLE_FIT_STEPS = [['a', 32], ['b', 40], ['c', 52]];
// The wide view (`layout: "wide"`: the title above, the table in 8 columns) has one more step: a line of up to 70 characters (decision of Kamila, 2026-12-06).
export const TABLE_FIT_STEPS_WIDE = [...TABLE_FIT_STEPS, ['d', 70]];
export const ITEM_SPREAD_LINES = 2;
// Columns the text of an item has on the 1440px desktop, by block, for the estimate of its lines (Inter 16px).
const ITEM_COLUMNS = { 'columns-3': 4, 'numbered-rows': 4, 'two-columns': 4, 'cards-photo': 3, 'track': 4 };
const BODY_SIZE = 16;
const BODY_EM = 0.52;
const lineCount = (text, cols) => {
  const perLine = Math.floor(columnsWidth(cols) / (BODY_SIZE * BODY_EM));
  let lines = 1, used = 0;
  for (const word of String(text).split(/\s+/).filter(Boolean)) {
    const len = [...word].length;
    if (used === 0) used = len; else if (used + 1 + len <= perLine) used += 1 + len; else { lines += 1; used = len; }
  }
  return lines;
};
/** Length of a localized text: the longest of the languages that have it; French falls back to English as on the page. */
export function worstLength(value) {
  const en = typeof value?.en === 'string' ? value.en.trim() : '';
  const fr = typeof value?.fr === 'string' && value.fr.trim() ? value.fr.trim() : en;
  return Math.max([...en].length, [...fr].length);
}
const texts = value => {
  const en = typeof value?.en === 'string' ? value.en.trim() : '';
  const fr = typeof value?.fr === 'string' && value.fr.trim() ? value.fr.trim() : en;
  return [en, fr].filter(Boolean);
};
/** How a track is drawn: horizontal from a 73.5rem container for 4 and 8 stages; 8 stages go in one row when every text is short. */
export function trackLayout(stages) {
  const n = stages?.length ?? 0;
  const horizontal = n === 4 || n === 8;
  const short = n === 8 && stages.every(stage => worstLength(stage?.text) <= TRACK_SHORT_TEXT[1]);
  return { horizontal, rows: n === 8 ? (short ? 1 : 2) : horizontal ? 1 : null, short };
}
/** How a table is drawn: "stacked" (the value under the name) for the whole table, or the step "a" | "b" | "c" from which it goes in one line. */
export function tableMode(rows, stacked = false, wide = false) {
  const list = rows ?? [];
  if (stacked === true) return { stacked: true, reason: 'stacked' };
  if (list.some(row => worstLength(row?.value) > TABLE_VALUE_MAX)) return { stacked: true, reason: 'value' };
  const sums = ['en', 'fr'].map((_, i) => {
    const pick = value => Math.max(0, ...texts(value).map(t => [...t].length).filter((_, k, all) => all.length === 1 || k === i));
    return Math.max(0, ...list.map(row => pick(row?.name))) + Math.max(0, ...list.map(row => pick(row?.value)));
  });
  const sum = Math.max(...sums);
  const step = (wide ? TABLE_FIT_STEPS_WIDE : TABLE_FIT_STEPS).find(([, max]) => sum <= max);
  return step ? { stacked: false, fit: step[0], sum } : { stacked: true, reason: 'sum', sum };
}

export const RULES = {
  'aux-too-wide': 'A supporting frame (sketch, scheme, error, detail, macro) is 3–4 columns, at most 6, never full-bleed (a 10-column key frame is the author\'s choice and is not reported)',
  'wide-side': 'The 10-column key frames of a page stand on alternate sides, the first at the left (left, right, left, …)',
  'bleed-small': 'Full-bleed only for a frame 1600px wide or more',
  'bleed-count': `At most ${MAX_BLEEDS} full-bleed frames on a page`,
  'row-sum': 'The widths of a row add up to 12',
  'row-too-many': `At most ${MAX_PER_ROW} frames in a row`,
  'row-four-not-aux': 'Four frames in a row only for supporting frames',
  'mobile-pair': 'mobile: "pair" is for two frames that are both vertical (an art-directed frame counts as vertical: a phone shows its vertical file): the pair of an image-pair, the first two of an image-row-3',
  'mobile-pair-caption': 'Under a mobile: "pair" a frame caption is only 2 of 4 columns wide on a phone: keep it to 40 characters (either language), or use one caption for the whole pair',
  'row-captions': 'In one row either every frame has a caption and the captions run to the same number of lines on a desktop, or none has one',
  'vertical-alone': 'A vertical frame is never alone in the centre: 3–4 columns in a row, 6 beside a 6-column text, or a 6 + 6 pair',
  'intro-after-media': 'A chapter-intro that comes after a media block has no title at its left: put it first in its chapter, next to the title (the support rule, DESIGN.md)',
  'text-too-wide': `Body text is at most ${TEXT_MAX} columns, a chapter intro at most ${INTRO_MAX}`,
  'carousel-fits': 'A carousel scrolls: its frames do not all fit in 12 columns at the height of the 1440 x 800 window (otherwise use a row)',
  'carousel-wide-frame': 'A carousel frame so wide that its column limit (8 columns for a horizontal frame, 5 for a vertical or square one) makes the whole carousel lower than its 80% height on the 1440 x 800 window',
  'carousel-crop': `On a phone a carousel frame cropped by more than ${CAROUSEL_CROP_MAX * 100}% to the shared cell needs a focus point (faces and the main object are never cut); from 30rem nothing is cropped`,
  'carousel-stretch': `A carousel frame is never drawn wider than ${CAROUSEL_MAX_STRETCH}x its largest file (checked on the 1920 x 1080 window)`,
  'carousel-caption-long': `A carousel frame caption is at most ${CAROUSEL_CAPTION_MAX} characters (either language): two lines under a phone frame`,
  'item-title-length': `An item title is ${ITEM_TITLE[0]}–${ITEM_TITLE[1]} characters (at most two lines at 24px); the titles of a track of 8 in one row ${TRACK_SHORT_TITLE[0]}–${TRACK_SHORT_TITLE[1]}`,
  'text-by-container': 'The length of a text follows its container (AGENTS.md, "Text length by container"): a case description at the left 60–100 characters, a chapter or subchapter description 250–350 (a little under is fine; the top is soft), a list item of two lines at least (about 130 and more) of near-equal length, a compare pair 90–120, a figure tile caption short, one table line: the name and the value together are about 70 characters; in the wide view the table runs across the whole right field (the 8 columns of the page), the values at the right edge',
  'face-headroom': 'A frame with a face (`headTop` in its data) keeps at least 5% of the visible height above the head: `focus` and the proportions of the frame must not cut the hair or the forehead',
  'item-text-spread': `The texts of one block run to the same number of lines, within ${ITEM_SPREAD_LINES} (estimated on a 1440px desktop)`,
  'item-text-sentence': 'An item text is ONE full sentence with a capital, no chain through ";"',
  'table-value-long': `A table value is at most ${TABLE_VALUE_MAX} characters; a longer value puts the WHOLE table in the "value under the name" view (or set "stacked": true on purpose)`,
  'table-sum-long': `The longest name and the longest value of a table add up to at most ${TABLE_FIT_STEPS.at(-1)[1]} characters; a longer table is always in the "value under the name" view`,
  'cards-photo-frames': 'In one cards-photo either every card has a frame or none does',
  'columns3-next-to-text6': 'A three-column block (columns-3, numbered-rows with layout "columns-3") does not stand next to a 6 + 6 text block (text-6, principles-list, numbered-rows, title-table, two-columns, image-pair, text-image); neighbours are a full-bleed photo (image-full) or other 4 + 4 + 4 blocks',
  'columns3-next-to-columns4': 'A three-column block does not stand right before or after a four-column block (cards-photo): the step is too visible',
};

// Neighbour rules of the three-column blocks (task 29).
const isThreeColumns = block => block?.type === 'columns-3' || (block?.type === 'numbered-rows' && block.layout === 'columns-3');
const isSixSix = block => ['text-6', 'principles-list', 'numbered-rows', 'title-table', 'two-columns', 'image-pair'].includes(block?.type)
  ? !isThreeColumns(block)
  : block?.type === 'text-image' && !(block.span === 4 && block.image?.span === 8);
const isFourColumns = block => block?.type === 'cards-photo';

const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const namesOf = image => (image?.art ? [image.art.horizontal, image.art.vertical] : [image?.src]).filter(Boolean);
/** The frame shown on the 12-column grid: the horizontal one of an art-directed pair. */
const mainName = image => (image?.art ? image.art.horizontal : image?.src);

/** Role of an image from its name <case>-<chapter>-<role>-<description>; null when unknown. */
export function roleOf(name, caseId, chapterIds) {
  if (typeof name !== 'string' || !name.startsWith(`${caseId}-`)) return null;
  const rest = name.slice(caseId.length + 1);
  const chapter = [...chapterIds].sort((a, b) => b.length - a.length).find(id => rest.startsWith(`${id}-`));
  return chapter ? rest.slice(chapter.length + 1).split('-')[0] : null;
}

/** Frames per row for a block of n same-size cells (one scheme for sequence, detail-grid, montage, logos). */
export const perRowFor = n => (n <= MAX_PER_ROW ? n : n <= 6 ? 3 : 4);

/**
 * Rule face-headroom: the share of the visible height left above the head. `headTop` is the top of the head as a fraction of the file's
 * height; the visible window is the share v of the height that the frame shows (the frame ratio against the file's; `minVisible` raises it).
 * focus.y places the window like object-position. Without a frame ratio the file is shown whole.
 */
export function faceHeadroom(image, frameRatio, add, dims = image?.dims) {
  if (typeof image?.headTop !== 'number') return;
  const [iw, ih] = dims ?? [];
  const [fw, fh] = typeof frameRatio === 'string' ? frameRatio.split(':').map(Number) : [];
  if (!iw || !ih) return;
  let v = fw && fh ? Math.min(1, (iw / ih) / (fw / fh)) : 1;
  v = Math.max(v, image.minVisible ?? 0);
  const top = (1 - v) * (image.focus?.y ?? 0.5);
  const room = (image.headTop - top) / v;
  if (room < HEADROOM_MIN) add('face-headroom', mainName(image), `the head has ${(Math.max(room, 0) * 100).toFixed(1)}% of the visible height above it (at least ${HEADROOM_MIN * 100}%); lower focus.y or use a taller frame (visible ${(v * 100).toFixed(0)}%, focus.y ${image.focus?.y ?? 0.5})`);
}

/** The lengths and the sameness of the items of a conclusion block (report only). `add(rule, image, message)` is the issue writer. */
function conclusionIssues(block, add) {
  const t = block.type;
  const cols = ITEM_COLUMNS[t];
  const groups = t === 'two-columns' && block.mode === 'compare' ? (block.groups ?? []).map(g => g?.items ?? []) : [block.items ?? block.stages ?? []];
  const items = groups.flat();
  const shortTrack = t === 'track' && trackLayout(block.stages).short;
  const compare = t === 'two-columns' && block.mode === 'compare';
  // Only containers that have a number from Kamila are measured: a pair of cards (90–120) and a track of 8 in one row. The other blocks keep the sameness rule below.
  const [lo, hi] = shortTrack ? TRACK_SHORT_TEXT : compare ? COMPARE_TEXT : [0, Infinity];
  const [tlo, thi] = shortTrack ? TRACK_SHORT_TITLE : ITEM_TITLE;
  const lines = [];
  items.forEach((item, i) => {
    const name = `item ${i + 1}`;
    const tl = worstLength(item?.title);
    if (tl && (tl < tlo || tl > thi)) add('item-title-length', null, `${name}: title of ${tl} characters (${tlo}–${thi})`);
    const x = worstLength(item?.text);
    if (x && (x < lo || x > hi)) add('text-by-container', null, `${name}: text of ${x} characters (${lo}–${Number.isFinite(hi) ? hi : 'no top'} for this container)`);
    if (texts(item?.text).some(v => v.includes(';') || /[.!?…]\s+\p{Lu}/u.test(v) || !/^\p{Lu}/u.test(v))) add('item-text-sentence', null, `${name}: the text is not one sentence with a capital (a ";", a second sentence, or no capital)`);
    if (cols && texts(item?.text).length) lines.push(Math.max(...texts(item.text).map(v => lineCount(v, cols))));
  });
  if (lines.length > 1 && Math.max(...lines) - Math.min(...lines) > ITEM_SPREAD_LINES) add('item-text-spread', null, `texts run to ${Math.min(...lines)}–${Math.max(...lines)} lines on a desktop (estimated; at most ${ITEM_SPREAD_LINES} apart)`);
  if (t === 'cards-photo') {
    const framed = items.filter(item => item?.image).length;
    if (framed && framed < items.length) add('cards-photo-frames', null, `${framed} of ${items.length} cards have a frame (all or none)`);
  }
  if (t === 'title-table') {
    const mode = tableMode(block.rows, block.stacked, block.layout === 'wide');
    if (mode.reason === 'value') add('table-value-long', null, `a value is over ${TABLE_VALUE_MAX} characters: the whole table is in the "value under the name" view`);
    if (mode.reason === 'sum') add('table-sum-long', null, `the longest name and value add up to ${mode.sum} characters (at most ${(block.layout === 'wide' ? TABLE_FIT_STEPS_WIDE : TABLE_FIT_STEPS).at(-1)[1]} for one line): the table is always in the "value under the name" view`);
  }
}

/**
 * Issues of a case. `manifest` is assets/cases/<id>/images.json → images (intrinsic sizes); without it the
 * size rules are skipped for the frames it does not list.
 */
export function layoutIssues(data, manifest = {}) {
  const issues = [];
  if (!isObject(data) || !Array.isArray(data.chapters)) return issues;
  const chapterIds = data.chapters.map(c => c?.id).filter(Boolean);
  const dims = image => {
    const entry = manifest[mainName(image)];
    if (entry?.width) return [entry.width, entry.height];
    if (typeof image?.ratio === 'string') return image.ratio.split(':').map(Number);
    return null;
  };
  const sourceWidth = image => Math.max(0, ...namesOf(image).map(n => manifest[n]?.width ?? 0));
  const frameOf = (image, span) => {
    const d = dims(image);
    const role = roleOf(mainName(image), data.id, chapterIds);
    return { name: mainName(image) ?? '(placeholder)', caption: image?.caption, span: image?.span ?? span, role, aux: AUX_ROLES.includes(role), portrait: !!d && d[1] > d[0], width: sourceWidth(image) };
  };
  let bleeds = 0;
  let nextSide = 'left';

  data.chapters.forEach((chapter, c) => {
    (chapter?.blocks ?? []).forEach((block, b) => {
      const where = { chapter: chapter.id, block: b, type: block.type };
      const add = (rule, image, message) => issues.push({ ...where, image: image ?? null, rule, message });
      const frames = [];
      const checkFrame = f => {
        if (f.span === 'bleed') bleeds += 1;
        if (f.aux && f.span !== WIDE_SPAN && (f.span === 'bleed' || f.span > 6)) add('aux-too-wide', f.name, `${f.role} frame is ${f.span === 'bleed' ? 'full-bleed' : `${f.span} columns`} (supporting: 3–4, at most 6)`);
        if (f.span === 'bleed' && f.width && f.width < BLEED_MIN_WIDTH) add('bleed-small', f.name, `full-bleed frame is ${f.width}px wide (needs ${BLEED_MIN_WIDTH}px)`);
      };
      const checkRow = (row, label = 'row') => {
        if (row.length > MAX_PER_ROW) add('row-too-many', null, `${label} has ${row.length} frames (at most ${MAX_PER_ROW})`);
        if (row.length === 4 && row.some(f => !f.aux)) add('row-four-not-aux', row.filter(f => !f.aux).map(f => f.name).join(', '), `${label} of four frames includes frames that are not supporting (${[...new Set(row.filter(f => !f.aux).map(f => f.role ?? '?'))].join(', ')})`);
        if (row.length > 1) {
          const have = row.filter(f => f.caption && ['en', 'fr'].some(l => typeof f.caption[l] === 'string' && f.caption[l].trim()));
          if (have.length && have.length < row.length) {
            add('row-captions', row.filter(f => !have.includes(f)).map(f => f.name).join(', '), `${label}: ${have.length} of ${row.length} frames have a caption (all or none)`);
          } else if (have.length) {
            const perLocale = ['en', 'fr'].map(l => row.map(f => captionLines(f.caption[l] ?? '', columnsWidth(typeof f.span === 'number' ? f.span : 12))));
            const bad = perLocale.map((lines, i) => (new Set(lines).size > 1 ? `${['EN', 'FR'][i]} ${lines.join(' / ')} lines` : null)).filter(Boolean);
            if (bad.length) add('row-captions', row.map(f => f.name).join(', '), `${label}: captions run to different numbers of lines on a desktop (${bad.join('; ')}, estimated)`);
          }
        }
        const sum = row.reduce((s, f) => s + (typeof f.span === 'number' ? f.span : 12), 0);
        if (sum !== 12) add('row-sum', row.map(f => f.name).join(', '), `${label} widths ${row.map(f => f.span).join(' + ')} = ${sum}, not 12`);
      };
      // Chapter and subchapter descriptions (8 columns): 250-350; a little under and over the top are not reported (soft bounds 230 / 400).
      const descriptionLength = (blk, label) => {
        const x = worstLength(blk.text);
        if (x && (x < CHAPTER_TEXT[0] - 20 || x > CHAPTER_TEXT[1] + 50)) add('text-by-container', null, `${label}: ${x} characters (${CHAPTER_TEXT[0]}–${CHAPTER_TEXT[1]}; under ${CHAPTER_TEXT[0] - 20} or over ${CHAPTER_TEXT[1] + 50} is reported)`);
      };
      const checkText = (span, max, label) => {
        if (span > max) add('text-too-wide', null, `${label} is ${span} columns (at most ${max})`);
      };
      /** Same-size cells in rows: explicit spans pack rows up to 12, otherwise the frames-per-row scheme. */
      const rowsOf = list => {
        const explicit = list.some(image => image?.span !== undefined);
        if (!explicit) {
          const per = perRowFor(list.length);
          const fs = list.map(image => frameOf(image, 12 / per));
          const rows = [];
          for (let i = 0; i < fs.length; i += per) rows.push(fs.slice(i, i + per));
          return rows;
        }
        const rows = [[]];
        let sum = 0;
        for (const image of list) {
          const f = frameOf(image, 12 / perRowFor(list.length));
          const w = typeof f.span === 'number' ? f.span : 12;
          if (rows.at(-1).length && sum + w > 12) { rows.push([]); sum = 0; }
          rows.at(-1).push(f); sum += w;
        }
        return rows;
      };
      const checkRows = (list, label) => {
        const rows = rowsOf(list);
        rows.forEach((row, i) => { row.forEach(checkFrame); checkRow(row, rows.length > 1 ? `${label} row ${i + 1}` : label); });
      };

      if (isThreeColumns(block)) {
        const around = [chapter.blocks[b - 1], chapter.blocks[b + 1]].filter(Boolean);
        for (const other of around) {
          if (isSixSix(other)) add('columns3-next-to-text6', null, `${block.type}${block.layout ? ` (${block.layout})` : ''} stands next to ${other.type}${other.mode ? ` (${other.mode})` : ''}, a 6 + 6 block`);
          if (isFourColumns(other)) add('columns3-next-to-columns4', null, `${block.type} stands next to ${other.type}, a four-column block`);
        }
      }
      switch (block.type) {
        case 'image-full': {
          const image = block.image ?? {};
          const d = dims(image), width = sourceWidth(image);
          const role = roleOf(mainName(image), data.id, chapterIds);
          // Today: a vertical frame is capped and centred; a drawing or a frame under 1600px sits in a column; else full-bleed.
          // A supporting frame is 6 columns at the left line; a vertical frame 6 centred; a small frame 12; else bleed.
          const fallback = AUX_ROLES.includes(role) || (d && d[1] > d[0]) ? 6 : width < BLEED_MIN_WIDTH ? 12 : 'bleed';
          const f = frameOf(image, fallback);
          checkFrame(f);
          if (image.span === WIDE_SPAN) {
            if (block.side !== nextSide) add('wide-side', f.name, `key frame stands at the ${block.side ?? '?'}, the next one should be at the ${nextSide} (sides alternate, starting at the left)`);
            nextSide = nextSide === 'left' ? 'right' : 'left';
            faceHeadroom(image, block.ratio, add, d);
          }
          if (f.portrait) add('vertical-alone', f.name, `vertical frame alone in an image-full (${f.span === 'bleed' ? 'full-bleed' : `${f.span} columns`})`);
          break;
        }
        case 'image-pair': {
          const row = (block.images ?? []).map(image => frameOf(image, 6));
          row.forEach(checkFrame); checkRow(row, 'pair');
          (block.images ?? []).forEach(image => faceHeadroom(image, block.ratio, add, dims(image)));
          // On a phone the art-directed frame shows its vertical file, so it counts as vertical there.
          if (block.mobile === 'pair' && (row.length !== 2 || (block.images ?? []).some((image, i) => !image?.art && !row[i].portrait))) {
            add('mobile-pair', row.filter((f, i) => !block.images[i]?.art && !f.portrait).map(f => f.name).join(', ') || null, `mobile: "pair" with ${row.length} frame(s)${row.some((f, i) => !block.images[i]?.art && !f.portrait) ? ', not all vertical' : ''}`);
          }
          if (block.mobile === 'pair') {
            (block.images ?? []).forEach(image => {
              const longest = Math.max(0, ...['en', 'fr'].map(l => (typeof image?.caption?.[l] === 'string' ? image.caption[l].length : 0)));
              if (longest > MOBILE_PAIR_CAPTION_MAX) add('mobile-pair-caption', mainName(image) ?? null, `frame caption of ${longest} characters under a mobile: "pair" (at most ${MOBILE_PAIR_CAPTION_MAX}); use one caption for the whole pair (the caption of the block)`);
            });
          }
          break;
        }
        case 'image-row-3': {
          const row = (block.images ?? []).map(image => frameOf(image, 4));
          row.forEach(checkFrame); checkRow(row, 'row of three');
          // mobile: "pair" puts the first two side by side on a phone; the third takes the full width.
          if (block.mobile === 'pair') {
            const flat = row.slice(0, 2).filter((f, i) => !block.images[i]?.art && !f.portrait);
            if (flat.length) add('mobile-pair', flat.map(f => f.name).join(', '), 'mobile: "pair" on a row of three whose first two frames are not both vertical');
            (block.images ?? []).slice(0, 2).forEach(image => {
              const longest = Math.max(0, ...['en', 'fr'].map(x => (typeof image?.caption?.[x] === 'string' ? image.caption[x].length : 0)));
              if (longest > MOBILE_PAIR_CAPTION_MAX) add('mobile-pair-caption', mainName(image) ?? null, `frame caption of ${longest} characters under a mobile: "pair" (at most ${MOBILE_PAIR_CAPTION_MAX})`);
            });
          }
          break;
        }
        case 'text-image': {
          const text = block.span ?? 6;
          const f = frameOf(block.image ?? {}, 6);
          checkFrame(f);
          checkText(text, TEXT_MAX, 'text column');
          const sum = text + (typeof f.span === 'number' ? f.span : 12);
          if (sum !== 12) add('row-sum', f.name, `text ${text} + image ${f.span} = ${sum}, not 12`);
          break;
        }
        case 'text-6': {
          checkText(block.span ?? TEXT_MAX, INTRO_MAX, 'text');
          if (chapter.blocks[b - 1]?.type === 'subheading') descriptionLength(block, 'subchapter description');
          break;
        }
        case 'chapter-intro': {
          checkText(block.span ?? INTRO_MAX, INTRO_MAX, 'chapter intro');
          descriptionLength(block, 'chapter description');
          const before = (chapter.blocks ?? []).slice(0, b).filter(x => !TEXT_ONLY.includes(x?.type));
          if (before.length) add('intro-after-media', null, `the chapter intro comes after ${before.map(x => x.type).join(', ')}; the title is far above it and nothing stands at its left`);
          break;
        }
        case 'sequence': checkRows(block.images ?? [], 'sequence'); if (block.caption) checkText(block.span ?? TEXT_MAX, 12, 'caption'); break; // task 12: the caption of a row may run the whole width of it, like the caption of a palette
        case 'detail-grid': checkRows((block.items ?? []).map(item => ({ ...(item?.image ?? {}), caption: item?.text })), 'detail grid'); break;
        case 'outcome-montage': checkRows(block.images ?? [], 'montage'); if (block.text) checkText(block.span ?? TEXT_MAX, TEXT_MAX, 'text'); break;
        case 'logo-showcase': checkRows(block.images ?? [], 'logos'); if (block.text) checkText(block.span ?? TEXT_MAX, TEXT_MAX, 'text'); break;
        // The caption of a palette is one line under the strips, up to the full 12 columns (Kamila, 2026-11-29).
        case 'palette-swatches': if (block.text) checkText(block.span ?? TEXT_MAX, 12, 'text'); break;
        case 'carousel': {
          const list = block.images ?? [];
          const ratioOf = d => (d ? d[0] / d[1] : null);
          const all = list.map(image => dims(image));
          // The lower of the two languages (captions can wrap differently).
          const numbers = ['en', 'fr'].map(l => carouselNumbers(list.map((image, i) => ({ w: all[i]?.[0], h: all[i]?.[1], caption: image?.caption?.[l] ?? null })), block.caption?.[l] ?? null));
          const at = ref => numbers.map(n => carouselHeight(n, ref)).reduce((x, y) => (y.H < x.H ? y : x));
          const ref = at(CAROUSEL_REFERENCE), wide = at(CAROUSEL_WIDE_REFERENCE);
          const own = all.map(ratioOf);
          if (own.every(Boolean)) {
            const total = own.reduce((sum, r) => sum + ref.H80 * r, 0) + (own.length - 1) * DESKTOP_GUTTER;
            if (total <= CAROUSEL_REFERENCE.width) add('carousel-fits', null, `${list.length} frames are ${Math.round(total)}px wide at ${Math.round(ref.H80)}px high on the 1440 x 800 window: they fit in 12 columns (${CAROUSEL_REFERENCE.width}px); use a row instead of a carousel`);
          }
          const firstDims = all.find(Boolean);
          const cell = typeof block.ratio === 'string' ? ratioOf(block.ratio.split(':').map(Number)) : ratioOf(firstDims);
          list.forEach((image, i) => {
            const name = mainName(image) ?? '(placeholder)';
            const r = own[i];
            if (cell && r) {
              const cropped = 1 - Math.min(r / cell, cell / r);
              if (cropped > CAROUSEL_CROP_MAX && !image.focus && !image.focusMobile) add('carousel-crop', name, `on a phone ${Math.round(cropped * 100)}% of the frame is cropped to the shared cell and it has no focus point`);
            }
            if (r) {
              // Its own column limit, if it is the one that sets H below the 80% height.
              const limit = r > 1 ? CAROUSEL_REFERENCE_COLS(8) / r : CAROUSEL_REFERENCE_COLS(5) / r;
              if (limit < ref.a - 0.5) add('carousel-wide-frame', name, `${r > 1 ? 'horizontal' : 'vertical'} frame ${r.toFixed(2)}:1 limits every frame to ${Math.round(limit)}px high on the 1440 x 800 window instead of ${Math.round(ref.a)}px (${Math.round((1 - limit / ref.a) * 100)}% lower)`);
            }
            const entry = manifest[mainName(image)];
            const largest = entry?.widths?.at(-1) ?? entry?.width;
            const drawn = r ? wide.H * r : 0;
            if (largest && drawn > largest * CAROUSEL_MAX_STRETCH) add('carousel-stretch', name, `drawn ${Math.round(drawn)}px wide on the 1920 x 1080 window, ${(drawn / largest).toFixed(2)}x its largest file (${largest}px)`);
            const longest = Math.max(0, ...['en', 'fr'].map(l => (typeof image?.caption?.[l] === 'string' ? [...image.caption[l]].length : 0)));
            if (longest > CAROUSEL_CAPTION_MAX) add('carousel-caption-long', name, `frame caption of ${longest} characters (at most ${CAROUSEL_CAPTION_MAX})`);
          });
          if (block.caption) checkText(TEXT_MAX, TEXT_MAX, 'caption');
          break;
        }
        case 'columns-3': case 'numbered-rows': case 'cards-photo': case 'two-columns': case 'track': case 'title-table': {
          conclusionIssues(block, add);
          break;
        }
        // label-columns: a fixed 4 + 4 + 4 (= 12, text columns of 4 are within the body text limit): nothing to report.
        case 'hero-reveal': {
          const x = worstLength(block.subtitle);
          if (x && (x < CASE_SUBTITLE[0] || x > CASE_SUBTITLE[1] + 10)) add('text-by-container', null, `case description at the left: ${x} characters (${CASE_SUBTITLE[0]}–${CASE_SUBTITLE[1]})`);
          break;
        }
        case 'principles-list': {
          // A descriptive list (name at the left, text in 6 columns): every item two lines at least, items of near-equal length. A short key/value list (a passport) is not checked.
          const items = (block.items ?? []).filter(item => item?.text);
          const lens = items.map(item => worstLength(item.text));
          if (items.length > 1 && lens.reduce((a, c) => a + c, 0) / lens.length >= 100) {
            lens.forEach((x, i) => { if (x < ITEM_TEXT[0]) add('text-by-container', null, `item ${i + 1}: text of ${x} characters (${ITEM_TEXT[0]} and more in this list)`); });
            const lines = items.map(item => Math.max(...texts(item.text).map(v => lineCount(v, 6))));
            if (Math.max(...lines) - Math.min(...lines) > ITEM_SPREAD_LINES) add('item-text-spread', null, `texts run to ${Math.min(...lines)}–${Math.max(...lines)} lines in 6 columns (estimated; at most ${ITEM_SPREAD_LINES} apart)`);
          }
          break;
        }
        default: break; // hero-reveal, ai-episode, chapter-menu, principles-list, label-columns: own layout, not checked.
      }
    });
  });
  if (bleeds > MAX_BLEEDS) issues.push({ chapter: null, block: null, type: null, image: null, rule: 'bleed-count', message: `${bleeds} full-bleed frames on the page (at most ${MAX_BLEEDS})` });
  // The example page carries short demonstration copy: the length-by-container rule is for the case pages themselves.
  return data.id === 'example' ? issues.filter(issue => issue.rule !== 'text-by-container') : issues;
}
