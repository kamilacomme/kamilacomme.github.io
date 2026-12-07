// Markup of the case blocks: hero-reveal, image-pair, ai-episode, chapter-intro, image-full, image-row-3,
// text-image, logo-showcase, palette-swatches, sequence, detail-grid, principles-list,
// outcome-montage, carousel, label-columns, and the conclusion blocks columns-3, title-table, numbered-rows, two-columns,
// cards-photo, track (task 29; styles/case-conclusions.css) (chapter-menu: case-render.mjs; carousel behavior: scripts/case/carousel.js).
// Every block is laid out from the width of its own container (styles/case-blocks.css, container queries);
// all blocks except hero-reveal and ai-episode place their frames and text on the 12-column
// grid (4 columns in a narrow container) from `span` or the defaults. hero-reveal (the cover) is laid out from the window width;
// ai-episode has its own grid and uses the reusable slider, accordion and side window of case-components.mjs.
// Text never comes from here except the small fixed labels of ai-episode (LABELS).
// Missing text or images marked as placeholders render as quiet skeletons, so a draft
// shows its final layout; the publication gate keeps them off a published page.

import { AUX_ROLES, perRowFor, roleOf, tableMode, trackLayout } from './case-layout.mjs';
import { carouselNumbers, carouselStyle } from './case-carousel.mjs';
import { accordionMarkup, compareMarkup, drawerMarkup } from './case-components.mjs';

const LABELS = {
  fr: { problem: 'Problème', before: 'Avant', method: 'Méthode', prompt: 'Prompt', after: 'Après', close: 'Fermer',
    back: 'Tous les projets', stageDone: 'Fait', stageOpen: 'Pas encore fait', disciplines: 'Disciplines', moreTags: 'Afficher {n} disciplines de plus', moreTag: 'Afficher 1 discipline de plus' },
  en: { problem: 'Problem', before: 'Before', method: 'Method', prompt: 'Prompt', after: 'After', close: 'Close',
    back: 'All projects', stageDone: 'Done', stageOpen: 'Not done yet', disciplines: 'Disciplines', moreTags: 'Show {n} more disciplines', moreTag: 'Show 1 more discipline' },
};
// ai-episode: the shape of the before/after frame (width / height).
const EPISODE_RATIO = 3 / 4;
// Fixed words of the carousel (buttons, region and position for assistive technology; nothing is shown on screen).
const CAROUSEL = {
  fr: { role: 'carrousel', name: 'Galerie d’images', track: 'Images', item: 'image', prev: 'Image précédente', next: 'Image suivante', position: n => `${n} sur {m}`, status: 'Image {n} sur {m}' },
  en: { role: 'carousel', name: 'Image gallery', track: 'Images', item: 'image', prev: 'Previous image', next: 'Next image', position: n => `${n} of {m}`, status: 'Image {n} of {m}' },
};
const DEFAULT_RATIO = [4, 5];
const SIZES_FULL = '100vw';

// Widths in columns (docs/case-format.md, "Widths in columns"). The geometry is owned by styles/case-blocks.css:
// every block root is a 12-column grid (4 columns in a container under 30rem). Here only an authored `span` is
// written down as custom properties (--sp on a frame, --tsp on a text column) and the defaults stay in the
// stylesheet. "bleed" is the grid's full width. On a phone (a container under 30rem) everything is one column
// whatever the span; the only exception is `mobile: "pair"` on an image-pair (data-mobile).
const colsOf = span => (span === 'bleed' ? 12 : span);
const spanVars = (span, name = 'sp') => (span === undefined ? '' : `--${name}:${colsOf(span)};`);
const pct = (cols, of) => `${Math.round((cols / of) * 100)}vw`;
/** `sizes` of an image with an authored span, else the given default hint. */
const sizesOf = (image, fallback) => {
  if (image?.span === undefined) return fallback;
  // The wide key frame (10 columns) is capped by the page's maximum width (1584px of content, 1316px for 10 columns).
  if (image.span === 10) return '(min-width: 1100px) min(83.4vw, 1320px), 100vw';
  return `(min-width: 500px) ${pct(colsOf(image.span), 12)}, 100vw`;
};
/** A "w / h" ratio as a number, for the desktop height limit (--hr). */
const ratioNumber = ratio => { const [w, h] = String(ratio).split('/').map(Number); return w / h; };
/**
 * Desktop height limit (docs/case-format.md, "Photo layout"): a row of frames is at most 90% of the window high.
 * The stylesheet needs the width of the reference cell (--hk columns of 12), the proportions of the row (--hr) and the share
 * of the frame that must stay visible (--mv, the largest `minVisible` of the row; default none).
 */
const hcapVars = (cols, ratio, images) => {
  const mv = Math.max(0, ...images.map(image => image?.minVisible ?? 0));
  return `--hk:${cols};--hr:${Number(ratio).toFixed(4)};${mv ? `--mv:${mv};` : ''}`;
};

/** Text for a locale. A draft may lack French: it falls back to English, marked lang="en". */
export function pick(value, locale) {
  if (!value) return null;
  if (typeof value[locale] === 'string' && value[locale].trim()) return { text: value[locale], lang: null };
  if (locale !== 'en' && typeof value.en === 'string' && value.en.trim()) return { text: value.en, lang: 'en' };
  return null;
}

/** Block renderers for one case page. `manifest` is assets/cases/<id>/images.json → images. */
/** A short article, preposition or conjunction is tied to the next word with a no-break space (words unchanged), so a
 *  line never ends on "de", "à", "the". One rule for every text of a case page (task 11): chapter titles, running text,
 *  captions, rows, tables, plates, side windows and the keep-exploring cards, in French and in English. Words of one or
 *  two letters and the list below (up to five letters) are tied. French punctuation (a no-break space before : ; ? ! and
 *  inside « ») is set by the page build for the whole French page (scripts/content/build.mjs, normalizeFrenchTypography). */
const TIED_WORDS = [
  'le', 'la', 'les', 'un', 'une', 'des', 'de', 'du', 'au', 'aux', 'en', 'et', 'ou', 'ni', 'que', 'qui', 'sur', 'sous', 'par', 'pour',
  'dans', 'avec', 'sans', 'mais', 'car', 'donc', 'dont', 'chez', 'vers', 'ses', 'son', 'sa', 'ce', 'cet', 'cette', 'ces', 'mon', 'ma', 'mes', 'ton', 'ta',
  'the', 'and', 'for', 'with', 'from', 'into', 'but', 'nor', 'that', 'than', 'then', 'this', 'its', 'our', 'his', 'her', 'not', 'one', 'two', 'any',
];
const HANGING = new RegExp(`(?<=^|[\\s(«“])(${TIED_WORDS.join('|')}|\\p{L}{1,2}) +`, 'giu');
// A number stays with its unit (50 mm, 5600 K, 20 °).
const UNIT = /(?<=\d) +(?=(?:mm|cm|km|kg|K|°|%|h|min|s|ms|j|px|pt|Go|Mo|€|\$|£)(?![\p{L}]))/gu;
export const tieShortWords = str => str.replace(HANGING, '$1\u00A0').replace(UNIT, '\u00A0');

export function createBlockRenderer({ caseId, chapterIds = [], locale, manifest = {}, escapeText, escapeAttribute }) {
  const esc = escapeText, attr = escapeAttribute;
  const ui = LABELS[locale];
  let carousels = 0;
  let episodes = 0;
  let n_anatomy = 0;
  const info = name => (name ? manifest[name] : undefined);
  const dimsOf = (image, name) => {
    const entry = info(name);
    if (entry?.width) return [entry.width, entry.height];
    if (image?.ratio) return image.ratio.split(':').map(Number);
    return null;
  };
  const cssRatio = dims => `${(dims ?? DEFAULT_RATIO)[0]} / ${(dims ?? DEFAULT_RATIO)[1]}`;
  const langAttr = t => (t.lang ? ` lang="${t.lang}"` : '');

  const skeleton = (className, extra = '') => `<div class="kc-case-ph ${className}"${extra} aria-hidden="true" data-placeholder></div>`;
  /** A text element, or a skeleton when the text is still a placeholder; nothing when absent. */
  function text(value, tag, className, skeletonClass, prefix = '') {
    const t = pick(value, locale);
    if (t) return `<${tag} class="${className}"${langAttr(t)}>${prefix ? `${esc(prefix)} ` : ''}${esc(tieShortWords(t.text))}</${tag}>`;
    return value?.placeholder ? skeleton(skeletonClass ?? className) : '';
  }
  const caption = value => text(value, 'figcaption', 'kc-case-caption', 'kc-case-caption');
  // A cover title may hold a line break ("\n"): the lines are spans that read as one title; a desktop shows them on separate lines (styles/case-split.css).
  const titleLines = value => (value.includes('\n')
    ? value.split('\n').map(line => `<span class="kc-case-title-line">${esc(tieShortWords(line.trim()))}</span>`).join(' ')
    : esc(tieShortWords(value)));

  const focusStyle = image => {
    const f = ({ x, y }) => `${(x * 100).toFixed(1)}% ${(y * 100).toFixed(1)}%`;
    return (image.focus ? `--focus:${f(image.focus)};` : '') + (image.focusMobile ? `--focus-m:${f(image.focusMobile)};` : '');
  };
  // Quality rules (docs/case-format.md): a frame is never drawn wider than 1.15x its largest file, and the
  // block narrows and centres instead; drawings (role "sketch" in the image name) stay inside a column.
  const MAX_STRETCH = 1.15;
  const namesOf = image => (image.art ? [image.art.horizontal, image.art.vertical] : [image.src]);
  const mainName = image => (image.art ? image.art.horizontal : image.src);
  const capOf = images => {
    const widths = images.flatMap(namesOf).map(n => info(n)?.widths?.at(-1)).filter(Boolean);
    return widths.length ? Math.round(Math.min(...widths) * MAX_STRETCH) : null;
  };
  const capStyle = cap => (cap ? `--cap:${cap}px;` : '');
  const isSketch = image => namesOf(image).some(n => /-sketch-/.test(n ?? ''));
  const srcsetOf = name => info(name).widths.map(w => `/assets/cases/${caseId}/${name}-${w}.webp ${w}w`).join(', ');
  const fallbackSrc = name => {
    const { widths } = info(name);
    const w = widths.includes(1024) ? 1024 : widths.at(-1);
    return `/assets/cases/${caseId}/${name}-${w}.webp`;
  };
  function imgTag(image, name, { eager = false, sizes }) {
    const entry = info(name);
    const alt = pick(image.alt, locale);
    // A photo whose edges are nearly white would vanish on the white page: the manifest says so (`edge`, scripts/content/build-case-images.mjs) and the stylesheet outlines it.
    return `<img src="${fallbackSrc(name)}" srcset="${srcsetOf(name)}" sizes="${sizes}" width="${entry.width}" height="${entry.height}"${entry.edge ? ' data-edge="light"' : ''}`
      + ` alt="${alt ? attr(alt.text) : ''}"${alt?.lang ? ` lang="${alt.lang}"` : ''}`
      + (eager ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async">';
  }

  /**
   * One frame: the image cropped to its cell with its own focus point.
   * Returns {html, dims}; `variant` ("wide"/"narrow") marks one half of an art-directed pair.
   */
  function frame(image, name, { eager = false, sizes = SIZES_FULL, variant = '' } = {}) {
    const dims = dimsOf(image, name);
    const classes = `kc-case-frame${variant ? ` kc-case-frame--${variant}` : ''}`;
    const style = `--r:${cssRatio(dims)};${focusStyle(image)}`;
    if (!info(name) || image.placeholder) return { html: `<div class="${classes} kc-case-ph" style="${style}" aria-hidden="true" data-placeholder></div>`, dims };
    if (info(name).format === 'svg') {
      // Vector art (logos) is shown whole on a quiet surface, never cropped.
      const alt = pick(image.alt, locale);
      return { html: `<div class="${classes} kc-case-frame--svg" style="${style}"><img src="/assets/cases/${caseId}/${name}.svg" alt="${alt ? attr(alt.text) : ''}"${alt?.lang ? ` lang="${alt.lang}"` : ''} loading="lazy" decoding="async"></div>`, dims };
    }
    return { html: `<div class="${classes}" style="${style}">${imgTag(image, name, { eager, sizes })}</div>`, dims };
  }

  /** Cells of a row share one size: the first frame's proportions, or 1:1 when orientations differ. */
  function sharedRatio(dimsList) {
    const known = dimsList.filter(Boolean);
    if (!known.length) return cssRatio(null);
    const portrait = known.map(([w, h]) => h > w);
    return portrait.every(p => p === portrait[0]) ? cssRatio(known[0]) : '1 / 1';
  }

  /** A figure for one image of a row or pair; art-directed images carry both frames. */
  function figure(image, sizes, extra = '', { cap = true, style: more = '' } = {}) {
    // Inside a row the container carries the shared cap (--cap); a lone figure carries its own.
    const style = `${cap ? capStyle(capOf([image])) : ''}${spanVars(image.span)}${more}`;
    const open = `<figure class="kc-case-cell"${image.span !== undefined ? ' data-authored' : ''}${style ? ` style="${style}"` : ''}>`;
    if (image.art) {
      const wide = frame(image, image.art.horizontal, { sizes, variant: 'wide' });
      const narrow = frame(image, image.art.vertical, { sizes, variant: 'narrow' });
      return { html: `${open}${wide.html}${narrow.html}${caption(image.caption)}${extra}</figure>`, dims: wide.dims };
    }
    const f = frame(image, image.src, { sizes });
    return { html: `${open}${f.html}${caption(image.caption)}${extra}</figure>`, dims: f.dims };
  }

  const noHang = tieShortWords;
  /** Body text: one paragraph per blank line; a skeleton while it is a placeholder. Short words are tied to the next one. */
  function paragraphs(value, className, skeletonClass, transform = tieShortWords, tag = 'p') {
    const t = pick(value, locale);
    if (t) return t.text.split(/\n{2,}/).map(part => `<${tag} class="${className}"${langAttr(t)}>${esc(transform(part))}</${tag}>`).join('');
    return value?.placeholder ? skeleton(skeletonClass ?? className) : '';
  }
  /**
   * The widest an ai-episode frame may be drawn: the frame crops its photo to 3:4 (object-fit: cover), so the photo is
   * enlarged by its width or by its height; neither past 1.15x the largest file. One value for all episodes given.
   */
  function episodeCap(blocks) {
    const limits = blocks.flatMap(block => [block.before, block.after]).map(image => {
      const entry = info(image?.src);
      return entry?.width ? entry.widths.at(-1) * Math.min(1, entry.height / entry.width * EPISODE_RATIO) : null;
    }).filter(Boolean);
    return limits.length ? Math.floor(Math.min(...limits) * MAX_STRETCH) : null;
  }
  /** One side of the before/after slider. */
  function compareSide(image, { wide = false } = {}) {
    const entry = info(image.src);
    // A photo wider than 3:4 is drawn wider than its frame (cover), and `sizes` asks for that width.
    const over = entry?.width ? Math.max(1, entry.width / entry.height / EPISODE_RATIO) : 1;
    const vw = part => `${Math.round(part * over)}vw`;
    const sizes = wide ? '(min-width: 1100px) 62vw, 100vw' : `(min-width: 1130px) ${vw(37)}, (min-width: 704px) ${vw(52)}, ${vw(100)}`;
    const html = !entry || image.placeholder
      ? `<div class="kc-case-ph kc-compare-ph" aria-hidden="true" data-placeholder></div>`
      : imgTag(image, image.src, { sizes });
    // Wide slider: the plate of a layer is grey on a light photo (white on a dark one); numbers come from the manifest (build-case-images.mjs).
    return { html, style: focusStyle(image), attrs: entry?.top > 0.75 ? ' data-tone="light"' : '' };
  }
  /**
   * Flags of a row of frames for the stylesheet. With authored spans: `data-authored`; when the widths differ the
   * frames share one height (`data-uneq`, built from the first authored frame: --ref-sp, --ref-r).
   */
  function rowFlags(images, dimsList) {
    const spans = images.map(image => image?.span);
    if (spans.every(span => span === undefined)) return { attrs: '', style: '', uneq: false };
    const wide = new Set(spans.map(span => (span === undefined ? 'd' : colsOf(span))));
    let attrs = ' data-authored', style = '';
    if (wide.size > 1) {
      const k = spans.findIndex(span => span !== undefined), d = dimsList[k];
      attrs += ' data-uneq';
      style = `--ref-sp:${colsOf(spans[k])};--ref-r:${d ? (d[0] / d[1]).toFixed(4) : '0.8'};`;
    }
    return { attrs, style, uneq: wide.size > 1 };
  }
  /**
   * A block of several rows whose frames all carry a span (e.g. an outcome-montage of 6 + 6 pairs): the frames are
   * packed into rows of 12 columns in order, and each row gets its own size (--shared) and its own 1.15x limit (--cap)
   * on its cells, so a row of verticals stays vertical next to a row of horizontals. Null for a single row or when a
   * frame has no span (then the block-level scheme applies). Frames of unequal widths in one row of a multi-row
   * block are not balanced (use an image-pair or an image-row-3 for them).
   */
  function rowStyles(images, dimsList) {
    if (images.length < 2 || images.some(image => image?.span === undefined)) return null;
    const rows = [[]];
    let sum = 0;
    images.forEach((image, k) => {
      const width = colsOf(image.span);
      if (rows.at(-1).length && sum + width > 12) { rows.push([]); sum = 0; }
      rows.at(-1).push(k);
      sum += width;
    });
    if (rows.length < 2) return null;
    const out = [];
    for (const row of rows) {
      const equal = new Set(row.map(k => colsOf(images[k].span))).size === 1;
      const cap = capStyle(capOf(row.map(k => images[k])));
      for (const k of row) out[k] = `${equal ? `--shared:${sharedRatio(row.map(j => dimsList[j]))};` : ''}${cap}`;
    }
    return out;
  }
  /** Same hint for every frame of a row of n frames without authored spans (see styles/case-blocks.css). */
  const rowSizes = n => (n === 4 ? `(min-width: 800px) ${pct(1, perRowFor(n))}, 50vw` : `(min-width: 800px) ${pct(1, perRowFor(n))}, (min-width: 500px) ${n === 1 ? '100vw' : '50vw'}, 100vw`);
  const withText = (body, value, span, transform) => {
    const copy = paragraphs(value, 'kc-case-text', 'kc-case-text', transform);
    return copy ? `<div class="kc-case-stack kc-case-cols"${span !== undefined ? ` style="${spanVars(span, 'tsp')}"` : ''}>${body}${copy}</div>` : body;
  };
  /** Rows of sequence, detail-grid and outcome-montage: one grid, frames side by side from their spans. */
  function gridRow(images, cellsHtml, dimsList, extraClass = '') {
    const flags = rowFlags(images, dimsList);
    return `<div class="kc-case-rowgrid kc-case-cols ${extraClass}" data-n="${images.length}"${flags.attrs}`
      + ` style="--shared:${sharedRatio(dimsList)};${flags.uneq ? '' : capStyle(capOf(images))}${flags.style}">${cellsHtml}</div>`;
  }

  return {
    'hero-reveal'(block, meta, extra = {}) {
      // The cover (task 27): back link (off by default), discipline tags, title and description in the text column,
      // then the photo. Layout by window width (styles/case-blocks.css): 4 + 8 columns from 1100px, 6 + 6 from 600px,
      // one column below. The tags are folded to two rows by scripts/case/hero.js; without it every tag shows.
      // "Mon rôle" and the other `facts` are data only: they are not shown here.
      const image = block.image;
      const names = image.art ? [image.art.horizontal, image.art.vertical] : [image.src];
      const SIZES_HERO = '(max-width: 1099px) 100vw, 67vw';
      let media;
      if (image.placeholder || names.some(n => !info(n))) {
        media = `<div class="kc-case-hero-media kc-case-ph" style="${focusStyle(image)}" aria-hidden="true" data-placeholder data-kc-hero-media></div>`;
      } else if (image.art) {
        // Art direction by window width: the vertical frame (4:5) on a phone and on a tablet window of 600-1099px (the right half of the 6 + 6 cover),
        // the horizontal one everywhere else.
        media = `<div class="kc-case-hero-media kc-case-hero-media--tall" style="${focusStyle(image)}" data-kc-hero-media><picture>`
          + `<source media="(max-width: 599px)" srcset="${srcsetOf(image.art.vertical)}" sizes="100vw" width="${info(image.art.vertical).width}" height="${info(image.art.vertical).height}">`
          + `<source media="(min-width: 600px) and (max-width: 1099px)" srcset="${srcsetOf(image.art.vertical)}" sizes="50vw" width="${info(image.art.vertical).width}" height="${info(image.art.vertical).height}">`
          + `${imgTag(image, image.art.horizontal, { eager: true, sizes: SIZES_HERO })}</picture></div>`;
      } else {
        media = `<div class="kc-case-hero-media" style="${focusStyle(image)}" data-kc-hero-media>${imgTag(image, image.src, { eager: true, sizes: SIZES_HERO })}</div>`;
      }
      // Task 22: a short silent loop over the photo (`loop` {wide, tall}); the photo stays the poster and the fallback. scripts/case/hero.js sets
      // the source of ONE file by window width (wide from 1100px, tall below) and never under prefers-reduced-motion.
      if (block.loop && /^<div class="kc-case-hero-media[^>]*>/.test(media) && !media.includes('data-placeholder')) {
        const file = name => `/assets/cases/${caseId}/${name}`;
        // A name with ".mp4" is one mp4 (Motion); a bare name is a pair, <name>.webm first and <name>.mp4 after it (task 27).
        const loopAttrs = (key, name) => name.endsWith('.mp4') ? `data-${key}="${attr(file(name))}"` : `data-${key}="${attr(file(`${name}.mp4`))}" data-${key}-webm="${attr(file(`${name}.webm`))}"`;
        media = media.replace(/<\/div>$/, `<video class="kc-hero-loop" muted loop playsinline autoplay aria-hidden="true" tabindex="-1" data-kc-hero-loop ${loopAttrs('wide', block.loop.wide)} ${loopAttrs('tall', block.loop.tall)}></video></div>`);
      }
      const title = pick(block.title, locale) ?? pick(meta.title, locale);
      const desc = pick(block.subtitle, locale) ?? pick(block.subtitleShort, locale) ?? pick(block.subtitleLong, locale);
      const tags = (block.tags ?? []).map(tag => pick(tag, locale)).filter(Boolean);
      const home = locale === 'fr' ? '/' : '/en/';
      const back = block.back === true
        ? `<a class="kc-case-hero-back" href="${home}#projets"><span aria-hidden="true">←</span> ${esc(ui.back)}</a>` : '';
      const tagList = tags.length
        ? `<ul class="kc-case-tags" aria-label="${attr(ui.disciplines)}" data-kc-tags data-more="${attr(ui.moreTags)}" data-more-one="${attr(ui.moreTag)}">`
          + `${tags.map(t => `<li${langAttr(t)}>${esc(tieShortWords(t.text))}</li>`).join('')}</ul>` : '';
      const descHtml = desc ? `<p class="kc-case-hero-desc"${langAttr(desc)}>${esc(tieShortWords(desc.text))}</p>` : '';
      return `<div class="kc-case-hero${back ? ' kc-case-hero--back' : ''}" data-kc-hero><div class="kc-case-hero-text">`
        + `<div class="kc-case-hero-top">${back}${tagList}</div>`
        + `<div class="kc-case-hero-name"><h1 class="kc-case-title"${title ? langAttr(title) : ''}>${title ? titleLines(title.text) : ''}</h1>${descHtml}</div>`
        // The chapter list of the fixed column (layout "split", scripts/content/case-render.mjs): inside the text so the
        // column is one element; hidden everywhere but the desktop split (styles/case-split.css).
        + `${extra.sideNav ?? ''}</div>\n${media}</div>`;
    },

    'image-pair'(block) {
      // `slider: true` (Greenly, 2026-12-04): the pair is one before/after slider, 16:9, 8 columns on a desktop, 12 on a tablet, 4 on a phone.
      if (block.slider) {
        const [before, after] = block.images;
        const sides = [before, after].map(image => compareSide(image, { wide: true }));
        const mids = [before, after].map(image => info(image.src)?.mid).filter(value => typeof value === 'number');
        const light = mids.length > 0 && mids.reduce((a, b) => a + b, 0) / mids.length > 0.75;
        const edge = [before, after].some(image => info(image.src)?.edge);
        const compare = compareMarkup({
          before: sides[0], after: sides[1], labels: ui, name: `${ui.before} / ${ui.after}`, ratio: '16:9',
          rootAttrs: `${light ? ' data-tone="light"' : ''}${edge ? ' data-edge="light"' : ''}`, esc, attr,
        });
        // The caption under the slider: the pair's own, else the caption of the "after" frame when it says more than the label.
        const afterText = pick(after.caption, locale)?.text;
        const own = block.caption ?? (afterText && afterText.trim() !== ui.after ? after.caption : undefined);
        return `<figure class="kc-case-slider kc-case-cols">${compare}${text(own, 'figcaption', 'kc-case-caption')}</figure>`;
      }
      const probe = block.images.map(image => dimsOf(image, mainName(image)));
      const flags = rowFlags(block.images, probe);
      const cells = block.images.map(image => figure(image, sizesOf(image, block.mobile === 'pair' ? '50vw' : '(min-width: 500px) 50vw, 100vw'), '', { cap: flags.uneq }));
      // An authored `ratio` ("6:5", "1:1") is the proportion of both frames, cropped at their focus points; else the first frame's.
      const pairRatio = block.ratio ? block.ratio.split(':').join(' / ') : sharedRatio(cells.map(c => c.dims));
      const k = block.images.findIndex(image => image.span !== undefined);
      const hcap = hcapVars(k < 0 ? 6 : colsOf(block.images[k].span), flags.uneq ? flags.style.match(/--ref-r:([\d.]+)/)[1] : ratioNumber(pairRatio), block.images);
      const pair = `<div class="kc-case-pair kc-case-cols" data-hcap${block.mobile === 'pair' ? ' data-mobile="pair"' : ''}${flags.attrs} style="--shared:${pairRatio};${hcap}${flags.uneq ? '' : capStyle(capOf(block.images))}${flags.style}">${cells.map(c => c.html).join('')}</div>`;
      // One caption for the whole pair, drawn once under it (6 columns on a tablet and desktop, the full width on a phone).
      const shared = text(block.caption, 'p', 'kc-case-caption kc-case-pair-caption', 'kc-case-caption');
      return shared ? `<div class="kc-case-stack kc-case-stack--caption kc-case-cols">${pair}${shared}</div>` : pair;
    },

    /** `run` = the ai-episode blocks that stand together (one frame limit for all of them). */
    'ai-episode'(block, meta, { run = [block] } = {}) {
      // Problem and Method are labels, not headings: the episode title is the heading (h3). Source order is the reading
      // order: the frame, the title, Problem, Method, the prompt.
      const n = ++episodes;
      const title = pick(block.title, locale);
      const titleHtml = text(block.title, 'h3', 'kc-ai-title');
      const cap = episodeCap(run);
      const compare = compareMarkup({
        before: compareSide(block.before), after: compareSide(block.after), labels: ui,
        name: `${ui.before} / ${ui.after}${title ? `: ${title.text}` : ''}`,
        style: cap ? `--cmp-cap:${cap}px;` : '', esc, attr,
      });
      const notes = accordionMarkup(['problem', 'method'].map(key => ({
        id: `kc-ai-${n}-${key}`, head: esc(ui[key]), panel: text(block[key], 'p', 'kc-case-text'),
      })));
      // The prompts are what was sent to the image generator: English in both versions, word for word. The reference
      // frames of a step stand under its prompt.
      const steps = (block.steps ?? []).map(step => {
        const refs = (step.refs ?? []).map(image => figure(image, (step.refs.length === 1 ? '(max-width: 560px) 66vw, 360px' : '(max-width: 560px) 33vw, 180px')).html).join('');
        return `<div class="kc-ai-step"><p class="kc-ai-prompt" lang="en">${esc(step.prompt)}</p>`
          + `${refs ? `<div class="kc-ai-refs" data-n="${step.refs.length}">${refs}</div>` : ''}</div>`;
      }).join('');
      const prompt = steps ? drawerMarkup({
        id: `kc-ai-${n}-window`, label: esc(ui.prompt),
        title: `${title ? `<span${langAttr(title)}>${esc(tieShortWords(title.text))}</span> · ` : ''}${esc(ui.prompt)}`,
        closeName: ui.close, body: steps, attr,
      }) : '';
      return `<article class="kc-ai"><div class="kc-ai-media">${compare}</div>`
        + `<div class="kc-ai-copy">${titleHtml}<div class="kc-ai-notes">${notes}${prompt}</div></div></article>`;
    },

    'text-6'(block) {
      // A stand-alone text, placed on the grid by its chapter (styles/case-content.css).
      return `<div class="kc-case-text6 kc-case-cols"><div class="kc-case-text6-body">${paragraphs(block.text, 'kc-case-text', 'kc-case-text', noHang)}</div></div>`;
    },

    'chapter-intro'(block) {
      // Ordinary chapter text (16px): short words tied to the next one; its place on the grid is the chapter's
      // (styles/case-content.css), so the authored span is not written to the markup.
      return `<div class="kc-case-cols kc-case-intro-wrap">${paragraphs(block.text, 'kc-case-intro', 'kc-case-intro', noHang)}</div>`;
    },

    'lead'(block) {
      // The opening statement after the cover: one paragraph of real text with ordinary spaces; each word is a span so
      // that a script can bring the words up one by one with the scroll (scripts/case/lead.js). Without the script, with
      // prefers-reduced-motion and in print every word is at full strength (styles/case-lead.css).
      const t = pick(block.text, locale);
      if (!t) return block.text?.placeholder ? skeleton('kc-case-lead') : '';
      const words = tieShortWords(t.text.replace(/\s+/g, ' ').trim()).split(' ').map(word => `<span class="kc-case-lead-word">${esc(word)}</span>`).join(' ');
      return `<p class="kc-case-lead" data-kc-lead${langAttr(t)}>${words}</p>`;
    },

    'image-full'(block) {
      const dims = dimsOf(block.image, block.image.src);
      const portrait = !!dims && dims[1] > dims[0];
      // A portrait frame is capped in width so it does not become taller than a screen.
      // Full width only for high-resolution photographs (largest file 1600px or more); drawings and smaller frames sit in a column.
      const largest = Math.max(0, ...namesOf(block.image).map(n => info(n)?.widths?.at(-1) ?? 0));
      const fit = isSketch(block.image) || largest < 1600 ? 'column' : 'full';
      // A supporting frame (role sketch, scheme, error, detail, macro) defaults to 6 columns at the left line.
      const aux = AUX_ROLES.includes(roleOf(mainName(block.image), caseId, chapterIds));
      const wide = sizesOf(block.image, portrait || aux ? '(min-width: 704px) 50vw, 100vw' : '100vw');
      // `ratioMobile`: a phone shows the frame in these proportions. A frame wider than that is covered by its height, so
      // the file is drawn wider than the screen and `sizes` asks for it.
      const [mw, mh] = block.ratioMobile ? block.ratioMobile.split(':').map(Number) : [];
      const over = mw && dims ? Math.max(1, dims[0] / dims[1] / (mw / mh)) : 1;
      const f = figure(block.image, mw ? `(max-width: 543px) ${Math.ceil(over * 100)}vw, ${wide}` : wide);
      // The wide key frame (span 10, task 7): on a desktop the file's own proportions, nothing cropped (task 18; or the block's own `ratio`
      // for a deliberate crop), at the left (columns 1-10) or right (3-12) as `side` says. 3:2 only when the file's size is unknown.
      const wideKey = block.image.span === 10;
      const wideDims = dimsOf(block.image, mainName(block.image));
      const wideRatio = block.ratio ? ratioNumber(block.ratio.replace(':', ' / ')) : wideDims ? wideDims[0] / wideDims[1] : 1.5;
      const vars = `${mw ? `--r-m:${mw} / ${mh};` : ''}${wideKey ? hcapVars(10, wideRatio, [block.image]) : ''}`;
      return `<div class="kc-case-full kc-case-cols" data-orient="${portrait ? 'portrait' : 'landscape'}" data-fit="${fit}"${aux ? ' data-aux' : ''}${wideKey ? ` data-wide data-hcap data-side="${block.side}"` : ''}${mw ? ' data-ratio-m' : ''}${vars ? ` style="${vars}"` : ''}>${f.html}</div>`;
    },

    'image-row-3'(block) {
      const probe = block.images.map(image => dimsOf(image, mainName(image)));
      const flags = rowFlags(block.images, probe);
      const cells = block.images.map((image, i) => {
        const sizes = sizesOf(image, '(min-width: 704px) 33vw, 100vw');
        return figure(image, block.mobile === 'pair' && i < 2 ? `(max-width: 543px) 50vw, ${sizes}` : sizes, '', { cap: flags.uneq });
      });
      const shared = sharedRatio(cells.map(c => c.dims));
      const k = block.images.findIndex(image => image.span !== undefined);
      const hcap = hcapVars(k < 0 ? 4 : colsOf(block.images[k].span), flags.uneq ? flags.style.match(/--ref-r:([\d.]+)/)[1] : ratioNumber(shared), block.images);
      const trio = `<div class="kc-case-trio kc-case-cols" data-hcap${block.mobile === 'pair' ? ' data-mobile="pair"' : ''}${flags.attrs} style="--shared:${shared};${hcap}${flags.uneq ? '' : capStyle(capOf(block.images))}${flags.style}">${cells.map(c => c.html).join('')}</div>`;
      // One caption for the whole row (task 11), drawn once under it as under an image-pair.
      const shared_caption = text(block.caption, 'p', 'kc-case-caption kc-case-pair-caption', 'kc-case-caption');
      return shared_caption ? `<div class="kc-case-stack kc-case-stack--caption kc-case-cols">${trio}${shared_caption}</div>` : trio;
    },

    'text-image'(block) {
      // The authored 4 + 8 pair has widths of its own by container (styles/case-blocks.css), so it is marked and its
      // `sizes` follows them: 8 columns from a 1080px container (a window of 1130px with a mouse, 1144px on a tablet),
      // 6 from 640px (704px windows), the full width below.
      const quarter = block.span === 4 && block.image.span === 8;
      const f = figure(block.image, quarter ? '(min-width: 1130px) 67vw, (min-width: 704px) 50vw, 100vw' : sizesOf(block.image, '(min-width: 704px) 50vw, 100vw'));
      return `<div class="kc-case-split kc-case-cols" data-side="${block.side}"${quarter ? ' data-cols="4-8"' : ''}${block.align === 'end' ? ' data-align="end"' : ''}${block.span !== undefined ? ` style="${spanVars(block.span, 'tsp')}"` : ''}><div class="kc-case-copy">${paragraphs(block.text, 'kc-case-text', 'kc-case-text')}</div>${f.html}</div>`;
    },

    /**
     * Task 21 (Motion). A video in a frame of its own proportions (`ratio`), radius and caption by the shared base; docs/case-format.md, "video".
     * `link`: the poster and a play button, one link that opens the video's page in a new tab (no player on the page).
     * `inline`: a file of the site, the poster, the browser's own controls (`preload="metadata"`, `playsinline`); sound only when the visitor plays it.
     * `loop`: a pair of silent loops (square), played only while in view (scripts/case/video.js); a still poster without the script or with reduced motion.
     * A single video is wide and takes the whole field (8 columns on the split desktop, 12 on a tablet); its text is a subheading and a text-6 above it.
     * `inline` with `items`: a pair of tall frames (9:16), each with its subheading and description above it, 4 + 4 (6 + 6 on a tablet).
     */
    'video'(block) {
      const play = '<span class="kc-video-play" aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24" focusable="false"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg></span>';
      const labelOf = value => { const t = pick(value, locale); return t ? ` aria-label="${attr(t.text)}"${langAttr(t)}` : ''; };
      const posterOf = (image, sizes) => {
        const name = image.src, entry = info(name);
        if (!entry || image.placeholder) return { img: skeleton('kc-video-ph'), url: '' };
        return { img: imgTag({ ...image, alt: undefined }, name, { sizes }), url: fallbackSrc(name) };
      };
      const src = file => `/assets/cases/${caseId}/${file}`;
      const frameOf = (mode, item, sizes) => {
        const [w, h] = item.ratio.split(':');
        const style = `--r:${w} / ${h};--rw:${w};--rh:${h}`;
        const poster = posterOf(item.poster, sizes);
        if (mode === 'link') {
          return `<a class="kc-video-frame kc-video-link" style="${style}" href="${attr(item.href)}" target="_blank" rel="noopener"${labelOf(item.label)}>${poster.img}${play}</a>`;
        }
        if (mode === 'inline') {
          return `<div class="kc-video-frame" style="${style}"><video controls preload="metadata" playsinline${poster.url ? ` poster="${poster.url}"` : ''} src="${src(item.file)}"${labelOf(item.label)}></video></div>`;
        }
        return `<div class="kc-video-frame" style="${style}"><video muted loop playsinline preload="none"${poster.url ? ` poster="${poster.url}"` : ''} src="${src(item.file)}"${labelOf(item.label)} data-kc-loop></video></div>`;
      };
      if (block.mode === 'loop') {
        const cells = block.items.map(item => `<figure class="kc-video-cell">${frameOf('loop', item, '(min-width: 1100px) 33vw, (min-width: 500px) 50vw, 100vw')}${caption(item.caption)}</figure>`);
        return `<div class="kc-video kc-case-cols" data-mode="loop" data-shape="pair">${cells.join('')}</div>`;
      }
      if (block.mode === 'inline' && block.items) {
        // A pair of tall videos (task 22): in each cell the subheading and the description above the frame.
        const cells = block.items.map(item => `<div class="kc-vcell">${text(item.title, 'h3', 'kc-case-subhead')}${text(item.text, 'p', 'kc-case-text')}`
          + `${frameOf('inline', item, '(min-width: 1100px) 22vw, (min-width: 500px) 50vw, 100vw')}</div>`);
        return `<div class="kc-video kc-case-cols" data-mode="inline" data-shape="tallpair">${cells.join('')}</div>`;
      }
      const sizes = '(min-width: 1100px) 62vw, 100vw';
      return `<div class="kc-video kc-case-cols" data-mode="${block.mode}" data-shape="wide"><figure class="kc-video-cell">${frameOf(block.mode, block, sizes)}</figure></div>`;
    },

    'logo-showcase'(block) {
      const cells = block.images.map(image => {
        const dims = dimsOf(image, image.src);
        const ar = dims ? (dims[0] / dims[1]).toFixed(4) : '1';
        const inner = !info(image.src) || image.placeholder
          ? `<div class="kc-case-ph kc-case-logo-mark" style="--r:${cssRatio(dims)};--ar:${ar}" aria-hidden="true" data-placeholder></div>`
          : frame(image, image.src).html.replace('kc-case-frame ', 'kc-case-frame kc-case-logo-art ');
        const k = typeof image.scale === 'number' ? `--k:${image.scale};` : '';
        const spanStyle = image.span !== undefined ? spanVars(image.span) : '';
        return `<figure class="kc-case-cell kc-case-logo"${image.span !== undefined ? ' data-authored' : ''}${k || spanStyle ? ` style="${k}${spanStyle}"` : ''}><div class="kc-case-logo-frame">${inner}</div>${caption(image.caption)}</figure>`;
      });
      const authored = block.images.some(image => image.span !== undefined);
      return withText(`<div class="kc-case-logos kc-case-cols" data-n="${block.images.length}"${authored ? ' data-authored' : ''}>${cells.join('')}</div>`, block.text, block.span);
    },

    'palette-swatches'(block) {
      // Under each colour: the strip, its role (Inter 400 16px Ink), then one line "name · code" (14px Slate). The
      // no-break spaces keep the dot with the name and the code; the code never breaks. No long caption text.
      const items = block.swatches.map(sw => {
        const chip = sw.hex ? `<span class="kc-case-swatch-chip" style="background:${attr(sw.hex)}"></span>` : `<span class="kc-case-swatch-chip kc-case-ph" aria-hidden="true" data-placeholder></span>`;
        const role = sw.role ? text(sw.role, 'p', 'kc-case-swatch-role', 'kc-case-caption') : '';
        const name = pick(sw.name, locale);
        const meta = name ? `<p class="kc-case-caption kc-case-swatch-name"${langAttr(name)}>${esc(tieShortWords(name.text))}${sw.hex ? `\u00A0·\u00A0<span class="kc-case-swatch-code">${esc(sw.hex)}</span>` : ''}</p>` : (sw.hex ? `<p class="kc-case-caption kc-case-swatch-name"><span class="kc-case-swatch-code">${esc(sw.hex)}</span></p>` : skeleton('kc-case-caption'));
        return `<li class="kc-case-swatch">${chip}${role}${meta}</li>`;
      });
      return `<ul class="kc-case-swatches kc-case-cols">${items.join('')}</ul>`;
    },

    'sequence'(block) {
      const probe = block.images.map(image => dimsOf(image, mainName(image)));
      const flags = rowFlags(block.images, probe);
      const rows = rowStyles(block.images, probe);
      // Four frames without authored spans stand two by two in a narrow container (under 30rem, styles/case-blocks.css): the frames of a
      // row share one HEIGHT, so each cell's width is its share of the row, --k = r / (r + r of its neighbour), r = width / height.
      const shares = block.images.length === 4 && rows === null && !flags.attrs && probe.every(Boolean)
        ? probe.map((d, i) => { const o = probe[i ^ 1]; return `--k:${((d[0] / d[1]) / (d[0] / d[1] + o[0] / o[1])).toFixed(4)};`; }) : [];
      const cells = block.images.map((image, i) => figure(image, sizesOf(image, rowSizes(block.images.length)), '', { cap: flags.uneq, style: `${rows?.[i] ?? ''}${shares[i] ?? ''}` }));
      const row = gridRow(block.images, cells.map(c => c.html).join(''), cells.map(c => c.dims));
      // The caption of the row is a figcaption like every other caption (8px under the frames, item 33), not a paragraph of body text.
      const shared = text(block.caption, 'figcaption', 'kc-case-caption', 'kc-case-caption');
      return shared ? `<figure class="kc-case-stack kc-case-stack--caption kc-case-cols"${block.span !== undefined ? ` style="${spanVars(block.span, 'tsp')}"` : ''}>${row}${shared}</figure>` : row;
    },

    'detail-grid'(block) {
      const images = block.items.map(item => item.image);
      const flags = rowFlags(images, images.map(image => dimsOf(image, image.src)));
      const rows = rowStyles(images, images.map(image => dimsOf(image, image.src)));
      const cells = block.items.map((item, i) => {
        const f = frame(item.image, item.image.src, { sizes: sizesOf(item.image, rowSizes(block.items.length)) });
        const style = `${flags.uneq ? capStyle(capOf([item.image])) : ''}${spanVars(item.image.span)}${rows?.[i] ?? ''}`;
        return { dims: f.dims, html: `<figure class="kc-case-cell"${item.image.span !== undefined ? ' data-authored' : ''}${style ? ` style="${style}"` : ''}>${f.html}${text(item.text, 'figcaption', 'kc-case-caption', 'kc-case-caption')}</figure>` };
      });
      return gridRow(images, cells.map(c => c.html).join(''), cells.map(c => c.dims));
    },

    'label-columns'(block) {
      // A label and two text columns. The label is a subheading of its chapter (h2), so h3, like the titles of
      // principles-list and ai-episode (WCAG 2.2, 1.3.1). Source order is the reading order: label, left column,
      // right column (1.3.2); each column holds its own paragraphs and text never flows from one into the other.
      // Widths by container: styles/case-blocks.css ("label-columns").
      const columns = block.columns.map((column, i) => `<div class="kc-case-copy kc-case-labelcols-col" data-col="${i === 0 ? 'left' : 'right'}">${paragraphs(column, 'kc-case-text', 'kc-case-text')}</div>`);
      return `<div class="kc-case-labelcols kc-case-cols">${text(block.label, 'h3', 'kc-case-label kc-case-labelcols-label')}${columns.join('')}</div>`;
    },

    'principles-list'(block) {
      // A list of name / text pairs is a description list (dl > div > dt + dd), not a run of headings: the outline stays H1, H2 of the chapters, H3 of the subheadings (item 27).
      // `closing: true` on the last item: a line of its own set like a chapter title (styles/case-blocks.css, ".kc-case-principle--closing").
      const items = block.items.map(item => `<div class="kc-case-principle kc-case-cols${item.closing === true ? ' kc-case-principle--closing' : ''}">${text(item.title, 'dt', 'kc-case-principle-title')}${paragraphs(item.text, 'kc-case-text', 'kc-case-text', tieShortWords, 'dd')}</div>`);
      return `<dl class="kc-case-principles kc-case-cols">${items.join('')}</dl>`;
    },

    'carousel'(block) {
      // One row of frames that scrolls sideways (native scroll and snap). Geometry: styles/case-blocks.css
      // ("carousel"), with the numbers of scripts/content/case-carousel.mjs: from a 30rem container every frame has one
      // height and its own proportions (--r on each item); on a phone one shared cell (`ratio`, else the first frame's
      // proportions, --car-r) cropped at the focus. Buttons, keys and the position: scripts/case/carousel.js. Without
      // the script the row still scrolls, the buttons stay hidden and the sizes are the same.
      const words = CAROUSEL[locale];
      const id = `kc-case-carousel-${++carousels}`;
      const all = block.images.map(image => dimsOf(image, image.src));
      const first = all.find(Boolean);
      const ratio = block.ratio ? block.ratio.replace(':', ' / ') : cssRatio(first);
      const numbers = carouselNumbers(block.images.map((image, i) => ({ w: all[i]?.[0], h: all[i]?.[1], caption: pick(image.caption, locale)?.text ?? null })),
        pick(block.caption, locale)?.text ?? null);
      const total = block.images.length;
      const items = block.images.map((image, i) => {
        // A phone (under 500px): the frame is at most the screen minus the margins and the 20px of the next frame.
        // From 500px it is at most 80% of the window high (80vh x its proportions), or its share of a row that fills the
        // width (task 21.3), and never wider than the screen.
        const k = all[i] ? all[i][0] / all[i][1] : 0.8;
        const f = frame(image, image.src, { sizes: `(max-width: 499px) calc(100vw - 52px), min(max(${Math.ceil(80 * k)}vh, ${Math.ceil(100 * k / numbers.sum)}vw), 100vw)` });
        const position = words.position(i + 1).replace('{m}', total);
        return `<div class="kc-case-carousel-item" role="group" aria-roledescription="${words.item}" aria-label="${attr(position)}" style="--r:${cssRatio(all[i])};" data-kc-carousel-item>`
          + `<figure class="kc-case-cell">${f.html}${caption(image.caption)}</figure></div>`;
      }).join('');
      const name = pick(block.label, locale);
      const arrow = d => `<svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="${d}"/></svg>`;
      const button = (key, d) => `<button type="button" class="kc-case-carousel-button" aria-controls="${id}" aria-label="${attr(words[key])}" data-kc-carousel-${key}>${arrow(d)}</button>`;
      const shared = text(block.caption, 'p', 'kc-case-caption kc-case-carousel-caption', 'kc-case-caption');
      return `<section class="kc-case-carousel" aria-roledescription="${words.role}" aria-label="${attr(name ? name.text : words.name)}"`
        + ` style="--car-r:${ratio};${carouselStyle(numbers)}" data-kc-carousel>`
        + `<div class="kc-case-carousel-controls" data-kc-carousel-controls hidden>${button('prev', 'M16 10H4M9 5l-5 5 5 5')}${button('next', 'M4 10h12M11 5l5 5-5 5')}</div>`
        + `<div class="kc-case-carousel-track" id="${id}" role="group" aria-label="${attr(words.track)}" tabindex="0" data-kc-carousel-track>${items}</div>`
        + `<p class="kc-case-visually-hidden" aria-live="polite" aria-atomic="true" data-kc-carousel-status data-template="${attr(words.status)}"></p>`
        + `${shared}</section>`;
    },

    'outcome-montage'(block) {
      const probe = block.images.map(image => dimsOf(image, mainName(image)));
      const flags = rowFlags(block.images, probe);
      const rows = rowStyles(block.images, probe);
      const cells = block.images.map((image, i) => figure(image, sizesOf(image, rowSizes(block.images.length)), '', { cap: flags.uneq, style: rows?.[i] ?? '' }));
      return withText(gridRow(block.images, cells.map(c => c.html).join(''), cells.map(c => c.dims)), block.text, block.span);
    },

    // ---------- Task 11 blocks (docs/case-format.md, "Task 11 blocks") ----------
    'callout'(block) {
      // A plate (--surface-muted, the radius of the prompt box) with a short label and one sentence: the challenge of a project.
      const label = pick(block.label, locale), body = pick(block.text, locale);
      if (!label && !body) return block.label?.placeholder || block.text?.placeholder ? skeleton('kc-case-callout-ph') : '';
      const colon = locale === 'fr' ? '\u00A0:' : ':';
      return `<div class="kc-case-callout-wrap kc-case-cols"><p class="kc-case-callout"${langAttr(body ?? label)}>`
        + `${label ? `<strong class="kc-case-callout-label">${esc(tieShortWords(label.text))}${colon}</strong> ` : ''}${body ? esc(tieShortWords(body.text)) : ''}</p></div>`;
    },

    'subheading'(block, meta, { num } = {}) {
      return `<div class="kc-case-subhead-wrap kc-case-cols">${text(block.title, 'h3', 'kc-case-subhead', undefined, num)}</div>`;
    },

    'code-box'(block) {
      // An excerpt of rules, a prompt or code, word for word: a plate (--surface-muted) with an optional label and note above the text.
      const label = text(block.label, 'p', 'kc-case-code-label'), note = text(block.note, 'p', 'kc-case-code-note');
      return `<figure class="kc-case-code kc-case-cols"><div class="kc-case-code-plate">${label}${note}<pre class="kc-case-code-pre" tabindex="0"><code>${esc(block.code)}</code></pre></div></figure>`;
    },

    'quote'(block) {
      // A large quotation (an excerpt of a prompt, English word for word in both versions): the block "lead" over again, so the same
      // size, weight, width (all 8 columns) and the same words coming up with the scroll (scripts/case/lead.js). The source stands
      // above it in the Label style (12px, capitals, Ink), without a plate or a frame, 16px above the quotation.
      const source = text(block.source, 'p', 'kc-case-quote-source', 'kc-case-caption');
      const words = tieShortWords(block.text.replace(/\s+/g, ' ').trim()).split(' ').map(word => `<span class="kc-case-lead-word">${esc(word)}</span>`).join(' ');
      return `<figure class="kc-case-quote kc-case-cols">${source}<blockquote class="kc-case-quote-text" lang="en"><p class="kc-case-lead" data-kc-lead>${words}</p></blockquote></figure>`;
    },

    'prompt-anatomy'(block) {
      // A frame (4 of the 8 page columns) and beside it a column: title, text, the lines of the prompt as a table, and at the
      // bottom of the frame the "full prompt" row that opens the side window. The column never runs lower than the frame:
      // scripts/case/anatomy.js moves the last rows into the side window, before the prompt, when they do not fit; below
      // 40rem (a phone) the column stands under the frame and every row stays. Without the script everything is on the page.
      n_anatomy += 1;
      const id = `kc-anat-${n_anatomy}`;
      // 41vw: at 1920 the frame is 780px wide (the page is capped at 1584px), which a 33vw hint (634px) served from a file 640px wide (task 11, 2026-12-06).
      const f = figure(block.image, '(min-width: 1130px) 41vw, (min-width: 704px) 50vw, 100vw');
      // The label of the photo lies on it at the top left (the same plate as the tags of the "keep exploring" cards).
      const plate = pick(block.plate, locale);
      if (plate) f.html = f.html.replace(/<\/div>(<\/figure>)$/, `<span class="kc-case-plate kc-case-frame-plate"${langAttr(plate)}>${esc(tieShortWords(plate.text))}</span></div>$1`);
      const rows = block.rows.map(row => `<div class="kc-case-anat-row" data-kc-anat-row>${text(row.name, 'dt', 'kc-case-anat-name')}${text(row.value, 'dd', 'kc-case-anat-value')}</div>`).join('');
      const title = pick(block.prompt.title, locale);
      const full = drawerMarkup({
        id: `${id}-window`, label: esc(tieShortWords(pick(block.label, locale)?.text ?? ui.prompt)),
        title: `${title ? `<span${langAttr(title)}>${esc(tieShortWords(title.text))}</span> · ` : ''}${esc(ui.prompt)}`,
        closeName: ui.close, attr,
        body: `<dl class="kc-case-anat-extra" data-kc-anat-extra hidden></dl><div class="kc-ai-step"><p class="kc-ai-prompt" lang="en">${esc(block.prompt.text)}</p></div>`,
      });
      return `<div class="kc-case-anat kc-case-cols" data-kc-anat>${f.html}`
        + `<div class="kc-case-anat-col" data-kc-anat-col>${text(block.title, 'h3', 'kc-case-anat-title')}${paragraphs(block.text, 'kc-case-text', 'kc-case-text')}`
        + `<dl class="kc-case-anat-rows" data-kc-anat-rows>${rows}</dl>${full}</div></div>`;
    },

    // ---------- Conclusion blocks (task 29; docs/case-format.md, "Conclusion blocks"; styles/case-conclusions.css) ----------
    // Items are {title, text}. Titles are h3 (h4 where the block has its own group label), like the titles of principles-list.
    // Which view a block takes (a row of columns, the table in one line or stacked, the track horizontal or vertical) is
    // decided here from the data and written as data-* attributes; the width is decided by the container in the stylesheet.
    'columns-3'(block) {
      const items = block.items.map(item => `<li class="kc-case-card">${text(item.title, 'h3', 'kc-case-item-title')}${paragraphs(item.text, 'kc-case-text', 'kc-case-text')}</li>`);
      return `<ul class="kc-case-cardgrid kc-case-cols" data-per="3" data-n="${block.items.length}">${items.join('')}</ul>`;
    },

    'title-table'(block, meta, { num } = {}) {
      const mode = tableMode(block.rows, block.stacked, block.layout === 'wide');
      const rows = block.rows.map(row => `<div class="kc-case-table-row">${text(row.name, 'dt', 'kc-case-table-name')}${text(row.value, 'dd', 'kc-case-table-value')}</div>`);
      return `<div class="kc-case-ttable kc-case-cols" ${block.layout === 'wide' ? 'data-wide ' : ''}${mode.stacked ? 'data-stacked' : `data-fit="${mode.fit}"`}>${text(block.title, 'h3', 'kc-case-ttable-title', undefined, num)}<dl class="kc-case-table">${rows.join('')}</dl></div>`;
    },

    'numbered-rows'(block) {
      const num = i => `<span class="kc-case-nrow-num" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>`;
      if (block.layout === 'columns-3') {
        const items = block.items.map((item, i) => `<li class="kc-case-card kc-case-nrow">${num(i)}${text(item.title, 'h3', 'kc-case-item-title')}${paragraphs(item.text, 'kc-case-text', 'kc-case-text')}</li>`);
        return `<ol class="kc-case-cardgrid kc-case-nrows kc-case-cols" data-per="3" data-layout="columns-3" data-n="${block.items.length}">${items.join('')}</ol>`;
      }
      const items = block.items.map((item, i) => `<li class="kc-case-nrow kc-case-cols">${num(i)}${text(item.title, 'h3', 'kc-case-item-title')}${paragraphs(item.text, 'kc-case-text', 'kc-case-text')}</li>`);
      return `<ol class="kc-case-nrows" data-n="${block.items.length}"${block.compact ? ' data-compact' : ''}>${items.join('')}</ol>`;
    },

    'two-columns'(block) {
      if (block.mode === 'compare') {
        // Two groups with their own labels: the source reads the left group, then the right one. From 40rem the rows of
        // the two lie side by side (a subgrid), under it the groups stack.
        const n = block.groups[0].items.length;
        // `tone` of a group (Greenly, 2026-12-04): the colour of its plate (label cell and list): "neutral", "blue" or "pink".
        const group = g => `<section class="kc-case-compare-group"${g.tone ? ` data-tone="${g.tone}"` : ''}>${text(g.label, 'h3', 'kc-case-group-label')}<ol class="kc-case-compare-list">`
          + `${g.items.map(item => `<li class="kc-case-compare-row">${text(item.title, 'h4', 'kc-case-item-title')}${paragraphs(item.text, 'kc-case-text', 'kc-case-text')}</li>`).join('')}</ol></section>`;
        return `<div class="kc-case-compare${block.plates ? ' kc-case-compare--plates' : ''} kc-case-cols" style="--rows:${n};"${block.compact ? ' data-compact' : ''}>${block.groups.map(group).join('')}</div>`;
      }
      // With a `title` the cards stand under a heading of their own (h3) and their titles are h4.
      const level = block.title ? 'h4' : 'h3';
      const items = block.items.map(item => `<li class="kc-case-card">${text(item.title, level, 'kc-case-item-title')}${paragraphs(item.text, 'kc-case-text', 'kc-case-text')}</li>`);
      const grid = `<ul class="kc-case-cardgrid kc-case-cols" data-per="2" data-n="${block.items.length}">${items.join('')}</ul>`;
      return block.title ? `<div class="kc-case-cardset">${text(block.title, 'h3', 'kc-case-cardset-title')}${grid}</div>` : grid;
    },

    'cards-photo'(block) {
      const framed = block.items.every(item => item.image);
      const items = block.items.map(item => {
        const f = item.image ? frame(item.image, item.image.src, { sizes: '(min-width: 1130px) 23vw, (min-width: 704px) 46vw, 92vw' }).html : '';
        return `<li class="kc-case-photocard${item.image ? '' : ' kc-case-card'}">${f}${text(item.title, 'h3', 'kc-case-item-title')}${paragraphs(item.text, 'kc-case-text', 'kc-case-text')}</li>`;
      });
      return `<ul class="kc-case-cardgrid kc-case-photocards kc-case-cols" data-per="4" data-n="${block.items.length}"${framed ? ' data-frames' : ''}>${items.join('')}</ul>`;
    },

    'stat-bars'(block, meta, { num } = {}) {
      // Bars of one unit side by side (a time before and after): the bar is as long as value/max of the longest; a range (min..max) is solid
      // up to min and lighter up to max. The text is the table of the figures: the bars are decoration (aria-hidden).
      const top = Math.max(...block.bars.map(bar => bar.max));
      const pct = n => `${(100 * n / top).toFixed(2)}%`;
      const rows = block.bars.map((bar, i) => `<li class="kc-case-bar" data-tone="${i === 0 ? 'base' : 'accent'}">${text(bar.label, 'p', 'kc-case-bar-label')}`
        + `<span class="kc-case-bar-track" aria-hidden="true"><i class="kc-case-bar-fill" style="--to:${pct(bar.max)};--r:${((bar.min ?? bar.max) / bar.max).toFixed(3)}"></i></span>`
        + `${text(bar.value, 'p', 'kc-case-bar-value')}</li>`).join('');
      return `<div class="kc-case-stat kc-case-cols">${text(block.title, 'h3', 'kc-case-stat-title', undefined, num)}${paragraphs(block.text, 'kc-case-text kc-case-stat-desc', 'kc-case-text')}<ul class="kc-case-bars">${rows}</ul></div>`;
    },

    'stat-grid'(block, meta, { num } = {}) {
      const cells = block.items.map(item => `<li class="kc-case-figure">${text(item.value, 'p', 'kc-case-figure-value')}${text(item.label, 'p', 'kc-case-figure-label')}</li>`);
      // `photo`: one more cell with a photo that closes the last row of the grid (an odd count leaves a hole); a placeholder shows a quiet plate.
      if (block.photo) {
        const hName = block.photo.art ? block.photo.art.horizontal : block.photo.src;
        const shown = hName && !block.photo.placeholder && info(hName);
        // Art direction (task 7, 2026-12-05): `art.vertical` is a portrait version for the narrow, two-column grid (container under 40rem, a phone). Two images with
        // their own alt text (the vertical one names the order top to bottom); CSS shows one. Until the vertical file exists the horizontal one stays everywhere.
        const vertical = shown && block.photo.art?.vertical && info(block.photo.art.vertical) ? block.photo.art.vertical : null;
        const tile = shown ? (vertical
          ? imgTag(block.photo, hName, { sizes: '(min-width: 1100px) 20vw, 50vw' }).replace('<img ', '<img class="kc-case-photo-h" ')
            + imgTag({ alt: block.photo.altVertical ?? block.photo.alt }, vertical, { sizes: '50vw' }).replace('<img ', '<img class="kc-case-photo-v" ')
          : imgTag(block.photo, hName, { sizes: '(min-width: 1100px) 20vw, 50vw' })) : '';
        cells.push(`<li class="kc-case-figure kc-case-figure--photo"${shown ? '' : ' aria-hidden="true"'}>${tile}</li>`);
      }
      return `<div class="kc-case-stat kc-case-cols">${text(block.title, 'h3', 'kc-case-stat-title', undefined, num)}${paragraphs(block.text, 'kc-case-text kc-case-stat-desc', 'kc-case-text')}<ul class="kc-case-figures" data-n="${cells.length}">${cells.join('')}</ul></div>`;
    },

    'track'(block) {
      // A mark per stage (a dot and the line to the next one) and its body. Done = filled dot, not done = empty dot; the
      // state is also written for assistive technology. The view comes from the number of stages (trackLayout).
      const view = trackLayout(block.stages);
      // The stage titles are h4 under the block's own label (h3); a track without a label has none above it, so they are h3 (no skipped level).
      const level = block.label ? 'h4' : 'h3';
      const items = block.stages.map(stage => `<li class="kc-case-stage"><span class="kc-case-stage-mark"><span class="kc-case-stage-dot" data-done="${stage.done}"></span>`
        + `<span class="kc-case-visually-hidden">${esc(stage.done ? ui.stageDone : ui.stageOpen)}. </span></span>`
        + `<div class="kc-case-stage-body">${text(stage.title, level, 'kc-case-item-title')}${paragraphs(stage.text, 'kc-case-text', 'kc-case-text')}</div></li>`);
      return `<div class="kc-case-track kc-case-cols" data-n="${block.stages.length}"${view.horizontal ? ` data-h data-rows="${view.rows}"` : ''}${block.grid ? ' data-grid' : ''}>`
        + `${text(block.label, 'h3', 'kc-case-group-label')}<ol class="kc-case-stages">${items.join('')}</ol></div>`;
    },
  };
}
