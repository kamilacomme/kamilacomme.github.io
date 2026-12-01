// Carousel geometry from a 30rem container (task 20, decisions of Kamila 2026-11-30; docs/case-format.md, "Carousel").
// The page geometry is CSS only (styles/case-blocks.css, "carousel"); this module gives the renderer the per-carousel
// numbers the stylesheet needs and gives `case:layout-check` the same formula to report on a reference window.
//
// From 30rem: one frame height H for the whole carousel, every frame in its own proportions (width = H x w/h, nothing
// cropped):
//   H = the larger of d) (the row exactly as wide as the grid) and
//       min( a) 80% of the window height - buttons - frame captions - the carousel caption,
//            b) the widest vertical or square frame (w <= h) at most 5 columns (7 in a portrait window, task 20.1),
//            c) the widest horizontal frame at most 8 columns (11 in a portrait window) ).
// Under 30rem (phone, task 20.1): one shared cell (`ratio`), every frame the same width
//   W = max(3 of the 4 columns, min(the container - 20px, the width at which the whole block is 80% of the window)).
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
export const CAROUSEL_PORTRAIT_VERTICAL_COLS = 7;
export const CAROUSEL_PORTRAIT_HORIZONTAL_COLS = 11;
export const CAROUSEL_PHONE_PEEK = 20;      // phone: the frame is the container minus 20px (the next frame shows)
const PHONE_GUTTER = 16;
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
 * - pw2 / pw3: on a phone (one shared cell), the frame width (em) under which some caption needs a 2nd / 3rd line;
 * - s / sw: the carousel caption width and its longest word, in em.
 */
export function carouselNumbers(frames, shared) {
  const known = frames.filter(f => f.w && f.h);
  const vert = known.filter(f => f.w <= f.h).map(f => f.w / f.h);
  const horiz = known.filter(f => f.w > f.h).map(f => f.w / f.h);
  let t2 = 0, t3 = 0, cap = 0, pw2 = 0, pw3 = 0;
  for (const f of frames) {
    if (!f.caption) continue;
    cap = 1;
    const t = textEm(f.caption);
    pw2 = Math.max(pw2, t.em);
    pw3 = Math.max(pw3, (t.em + t.word) / 2);
    if (!(f.w && f.h)) continue;
    const r = f.w / f.h;
    t2 = Math.max(t2, t.em / r);
    t3 = Math.max(t3, (t.em + t.word) / (2 * r));
  }
  const s = shared ? textEm(shared) : { em: 0, word: 0 };
  // Every frame counts for the row width, with the renderer's 4 / 5 for one not delivered and without a `ratio`.
  const sum = frames.reduce((total, f) => total + (f.w && f.h ? f.w / f.h : 0.8), 0);
  return { n: frames.length, sum: round(sum, 4), rv: vert.length ? round(Math.max(...vert), 4) : null, rh: horiz.length ? round(Math.max(...horiz), 4) : null,
    cap, t2: round(t2, 2), t3: round(t3, 2), pw2: round(pw2, 2), pw3: round(pw3, 2), s: round(s.em, 2), sw: round(s.word, 2), hasShared: shared ? 1 : 0 };
}

/** CSS custom properties of a carousel for its style attribute (read by styles/case-blocks.css). */
export function carouselStyle(n) {
  return (n.rv ? `--car-rv:${n.rv};` : '') + (n.rh ? `--car-rh:${n.rh};` : '')
    + `--car-cap:${n.cap};--car-t2:${n.t2};--car-t3:${n.t3};--car-pw2:${n.pw2};--car-pw3:${n.pw3};--car-n:${n.n};--car-sum:${n.sum};`
    + (n.hasShared ? `--car-s-on:1;--car-s:${n.s};--car-sw:${n.sw};` : '');
}

const cols = (k, col) => k * col + (k - 1) * GUTTER;
const step = (over, line) => (over > 0 ? line : 0);

/** Space of the carousel caption for a container `width` (6 columns from 40rem, else the full width). */
function sharedSpace(n, width, col) {
  const em = CAROUSEL_CAPTION_SIZE, line = em * CAROUSEL_CAPTION_LINE;
  const sharedW = width >= 640 ? cols(6, col) : width;
  return n.hasShared ? CAROUSEL_CAPTION_GAP + line + step(n.s * em - sharedW, line)
    + step((n.s + n.sw) * em - 2 * sharedW, line) + step((n.s + 2 * n.sw) * em - 3 * sharedW, line) : 0;
}

/**
 * The same formula as the stylesheet, for a container `width` (the grid width, 30rem or more) and a window `height`;
 * `portrait` (a window taller than wide) takes the larger column limits.
 * Returns {H, H80, fill, a, b, c, captions, shared} in px (a, b, c: the three limits; H80: the smallest of them; fill: the
 * height at which the row is as wide as the grid; H: the larger of H80 and fill; captions: the space of the frame captions).
 */
export function carouselHeight(n, { width, height, portrait = false }) {
  const col = (width - 11 * GUTTER) / 12;
  const em = CAROUSEL_CAPTION_SIZE, line = em * CAROUSEL_CAPTION_LINE;
  const shared = sharedSpace(n, width, col);
  const room = CAROUSEL_SHARE * height - CAROUSEL_CONTROLS - shared - n.cap * (CAROUSEL_CAPTION_GAP + line);
  const kv = portrait ? CAROUSEL_PORTRAIT_VERTICAL_COLS : CAROUSEL_VERTICAL_COLS;
  const kh = portrait ? CAROUSEL_PORTRAIT_HORIZONTAL_COLS : CAROUSEL_HORIZONTAL_COLS;
  const b = n.rv ? cols(kv, col) / n.rv : Infinity;
  const c = n.rh ? cols(kh, col) / n.rh : Infinity;
  const h0 = Math.min(room - n.cap * line, b, c);
  const extra = step(n.t2 * em - h0, line) + step(n.t3 * em - h0, line);
  const a = room - extra;
  const H80 = Math.min(a, b, c);
  const fill = (width - (n.n - 1) * GUTTER) / n.sum; // the row is never narrower than the grid (task 21.3)
  return { H: Math.max(H80, fill), H80, fill, a, b, c, col, captions: n.cap * (CAROUSEL_CAPTION_GAP + line) + extra, shared };
}

/**
 * Phone (a container under 30rem): the width W of every frame in the shared cell of proportions `cell` (w/h), for a
 * container `width` and a window `height`. Returns {W, min, want, w80, floor} (floor: the 3-of-4-columns floor wins
 * over the 80% rule).
 */
export function carouselPhoneWidth(n, { width, height, cell }) {
  const line = CAROUSEL_CAPTION_SIZE * CAROUSEL_CAPTION_LINE, em = CAROUSEL_CAPTION_SIZE;
  const min = (width + PHONE_GUTTER) * 3 / 4 - PHONE_GUTTER;
  const want = width - CAROUSEL_PHONE_PEEK;
  const room = CAROUSEL_SHARE * height - CAROUSEL_CONTROLS - sharedSpace(n, width, 0) - n.cap * (CAROUSEL_CAPTION_GAP + line);
  const w2 = Math.min(want, (room - n.cap * line) * cell);
  const more = step(n.pw2 * em - w2, line) + step(n.pw3 * em - w2, line);
  const w80 = (room - more) * cell;
  const W = Math.max(min, Math.min(want, w80));
  return { W, min, want, w80, floor: w80 < min };
}
