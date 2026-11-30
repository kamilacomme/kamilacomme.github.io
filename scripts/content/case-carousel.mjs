// Carousel geometry from a 30rem container (task 20, decisions of Kamila 2026-11-30; docs/case-format.md, "Carousel").
// The page geometry is CSS only (styles/case-blocks.css, "carousel"); this module gives the renderer the per-carousel
// numbers the stylesheet needs and gives `case:layout-check` the same formula to report on a reference window.
//
// One frame height H for the whole carousel, every frame in its own proportions (width = H x w/h, nothing cropped):
//   H = min( a) 80% of the window height - buttons - frame captions - the carousel caption,
//            b) the widest vertical or square frame (w <= h) at most 5 columns,
//            c) the widest horizontal frame at most 8 columns ).
// Frame captions: the frame-to-caption gap and one line, plus a second and a third line when a caption is estimated not
// to fit in the width of its frame. The estimate is the caption length in characters x GLYPH_EM (a deliberately wide
// average glyph of Inter, so a caption is rather counted one line too many than too few) plus, for a third line, its
// longest word (greedy wrapping wastes at most one word per line). It is an estimate: tests/case/carousel-check.cjs
// and blocks-check measure the real block against 80% of the window in the browser.

// Stylesheet values, named here so the formula in layout-check matches the page (same tokens in case-blocks.css).
export const CAROUSEL_SHARE = 0.8;          // 80svh
export const CAROUSEL_CONTROLS = 44 + 16;   // buttons (44px) + their gap to the frames (--space-2)
export const CAROUSEL_CAPTION_GAP = 8;      // --kc-case-gap-caption
export const CAROUSEL_CAPTION_SIZE = 14;    // --kc-type-body
export const CAROUSEL_CAPTION_LINE = 1.5;   // --kc-case-caption-line
export const CAROUSEL_VERTICAL_COLS = 5;
export const CAROUSEL_HORIZONTAL_COLS = 8;
export const GLYPH_EM = 0.56;
const GUTTER = 24;

const chars = s => [...String(s ?? '')].length;
const longestWord = s => Math.max(0, ...String(s ?? '').split(/\s+/).map(chars));
const round = (v, d = 3) => +v.toFixed(d);

/** Estimated width of a text in em of the caption size, and of its longest word. */
export function textEm(text) {
  return { em: chars(text) * GLYPH_EM, word: longestWord(text) * GLYPH_EM };
}

/**
 * Numbers of one carousel for one locale. `frames` is [{w, h, caption}] (w/h from the file or `image.ratio`,
 * caption the text in that locale or null); `shared` the carousel caption text or null.
 * - rv / rh: the widest proportion (w/h) among vertical-or-square / horizontal frames (null when there is none);
 * - cap: 1 when a frame has a caption;
 * - t2 / t3: the frame height (in em of the caption size) under which some caption needs a 2nd / 3rd line;
 * - s / sw: the carousel caption width and its longest word, in em.
 */
export function carouselNumbers(frames, shared) {
  const known = frames.filter(f => f.w && f.h);
  const vert = known.filter(f => f.w <= f.h).map(f => f.w / f.h);
  const horiz = known.filter(f => f.w > f.h).map(f => f.w / f.h);
  let t2 = 0, t3 = 0, cap = 0;
  for (const f of frames) {
    if (!f.caption) continue;
    cap = 1;
    if (!(f.w && f.h)) continue;
    const r = f.w / f.h, t = textEm(f.caption);
    t2 = Math.max(t2, t.em / r);
    t3 = Math.max(t3, (t.em + t.word) / (2 * r));
  }
  const s = shared ? textEm(shared) : { em: 0, word: 0 };
  return { rv: vert.length ? round(Math.max(...vert), 4) : null, rh: horiz.length ? round(Math.max(...horiz), 4) : null,
    cap, t2: round(t2, 2), t3: round(t3, 2), s: round(s.em, 2), sw: round(s.word, 2), hasShared: shared ? 1 : 0 };
}

/** CSS custom properties of a carousel for its style attribute (read by styles/case-blocks.css). */
export function carouselStyle(n) {
  return (n.rv ? `--car-rv:${n.rv};` : '') + (n.rh ? `--car-rh:${n.rh};` : '')
    + `--car-cap:${n.cap};--car-t2:${n.t2};--car-t3:${n.t3};`
    + (n.hasShared ? `--car-s-on:1;--car-s:${n.s};--car-sw:${n.sw};` : '');
}

const cols = (k, col) => k * col + (k - 1) * GUTTER;
const step = (over, line) => (over > 0 ? line : 0);

/**
 * The same formula as the stylesheet, for a container `width` (the grid width) and a window `height`.
 * Returns {H, a, b, c, captions, shared} in px (a, b, c: the three limits; captions: the space of the frame captions).
 */
export function carouselHeight(n, { width, height }) {
  const col = (width - 11 * GUTTER) / 12;
  const em = CAROUSEL_CAPTION_SIZE, line = em * CAROUSEL_CAPTION_LINE;
  const sharedW = width >= 640 ? cols(6, col) : width;
  const shared = n.hasShared ? CAROUSEL_CAPTION_GAP + line + step(n.s * em - sharedW, line)
    + step((n.s + n.sw) * em - 2 * sharedW, line) + step((n.s + 2 * n.sw) * em - 3 * sharedW, line) : 0;
  const room = CAROUSEL_SHARE * height - CAROUSEL_CONTROLS - shared - n.cap * (CAROUSEL_CAPTION_GAP + line);
  const b = n.rv ? cols(CAROUSEL_VERTICAL_COLS, col) / n.rv : Infinity;
  const c = n.rh ? cols(CAROUSEL_HORIZONTAL_COLS, col) / n.rh : Infinity;
  const h0 = Math.min(room - n.cap * line, b, c);
  const extra = step(n.t2 * em - h0, line) + step(n.t3 * em - h0, line);
  const a = room - extra;
  return { H: Math.min(a, b, c), a, b, c, col, captions: n.cap * (CAROUSEL_CAPTION_GAP + line) + extra, shared };
}
