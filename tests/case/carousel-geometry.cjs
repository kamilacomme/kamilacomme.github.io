// Carousel geometry, shared by tests/case/carousel-check.cjs and tests/case/blocks-check.cjs (docs/case-format.md,
// "Carousel"; task 20, decisions of Kamila 2026-11-30). Measured in the browser, never estimated.
//
// From a 30rem container (12-column grid): every frame has the same height H (1px); its width is H x the proportions
// of its file (or of image.ratio for a frame not delivered yet), 1px; nothing is cropped (the frame has the file's
// shape, 1px); a vertical or square frame is at most 5 columns wide, a horizontal one at most 8 (7 and 11 in a
// portrait window, task 20.1), 1px; the whole block (buttons, frames, frame captions, the carousel caption and the
// gaps between them) is at most 80% of the window height (1px); a frame caption is not wider than its frame.
// Under 30rem (phone, task 20.1): one size for every frame; the width is at least 3 of the 4 columns and at most the
// container minus 20px; above the floor the block is at most 80% of the window (1px), and when the width is under the
// container minus 20px it is the 80% width (the block within one caption line of 80%: captions are counted with an
// estimate that may keep a line more than they need). Where the 3-column floor wins over 80% it is a note, not a failure.
// Everywhere: the first frame on the left grid line and the row to the screen edge (unless `screenEdge: false`). When the
// row scrolls: buttons of 44px with the next one on the right grid line. When every frame fits (nothing to scroll; task
// 21.2): the buttons are hidden, their sizes are not measured, and every frame is inside the grid. From a 30rem
// container such a row fills the grid exactly (task 21.3: a row is never narrower than the grid), and only such a row
// may pass 80% of the window height.
// A file's proportions come from its real pixels (task 21.2). A file whose height is within half a pixel of the declared
// proportions (--r) at its width is the source resized to whole pixels, not a crop: its frame is compared with --r. Any
// other file is compared as it is. The 1px tolerance is the same in both cases.
// "More to the right": when the row scrolls, the buttons are shown and "next" is enabled at the start. How much of the
// next frame shows is reported (notes), never adjusted: a frame that crosses the right grid line (or leaves the screen)
// by less than one column is listed, not failed.

/** Runs in the page: one record per visible carousel. */
async function probeCarousels() {
  const rect = el => { const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, right: r.right, bottom: r.bottom }; };
  const vis = el => el.getClientRects().length > 0;
  const records = [...document.querySelectorAll('.kc-case-carousel[data-kc-carousel]')].filter(vis).map(root => {
    const track = root.querySelector('[data-kc-carousel-track]');
    const controls = root.querySelector('[data-kc-carousel-controls]');
    const items = [...track.querySelectorAll('[data-kc-carousel-item]')];
    const frames = items.map(item => {
      const f = item.querySelector('.kc-case-frame'), img = f.querySelector('img');
      const own = getComputedStyle(item).getPropertyValue('--r').split('/').map(Number);
      const cap = item.querySelector('figcaption');
      return { ...rect(f), file: img && img.naturalWidth ? img.naturalWidth / img.naturalHeight : null, src: img && img.naturalWidth ? img.currentSrc : null, px: null,
        own: own.length === 2 && own[1] ? own[0] / own[1] : null,
        loaded: !img || (img.complete && img.naturalWidth > 0), fit: img ? getComputedStyle(img).objectFit : 'none', caption: cap ? rect(cap) : null };
    });
    const shared = root.querySelector('.kc-case-carousel-caption');
    const prev = root.querySelector('[data-kc-carousel-prev]'), next = root.querySelector('[data-kc-carousel-next]');
    return {
      block: rect(root), track: rect(track), frames, shared: shared ? rect(shared) : null,
      controls: controls.hidden ? null : rect(controls), buttons: [prev, next].map(rect),
      nextDisabled: next.getAttribute('aria-disabled') === 'true', scrollLeft: track.scrollLeft,
      scrolls: track.scrollWidth - track.clientWidth > 1, clientWidth: track.clientWidth,
      innerWidth, innerHeight, screenRight: document.documentElement.clientWidth, portrait: matchMedia('(orientation: portrait)').matches,
    };
  });
  // The real pixels of every loaded file: naturalWidth / naturalHeight of an image picked from a srcset are divided by its
  // density and rounded by the browser. A file that cannot be decoded here (SVG) keeps the natural size.
  for (const f of records.flatMap(r => r.frames).filter(f => f.src)) {
    try {
      const bitmap = await createImageBitmap(await (await fetch(f.src)).blob());
      f.px = { w: bitmap.width, h: bitmap.height };
      f.file = bitmap.width / bitmap.height;
      bitmap.close();
    } catch { /* keep the natural size */ }
  }
  return records;
}

/**
 * Checks one probed carousel (at the start of its row unless `atStart: false`; `buttons: false` without JavaScript). `fail(message)` records a failure;
 * returns {phone, H, share, cols: [..], edge} for the report, with `notes` for edges under one column.
 */
function checkCarousel(c, fail, { screenEdge = true, atStart = true, buttons = true, tol = 1 } = {}) {
  const phone = c.block.w < 480, n = phone ? 4 : 12, g = phone ? 16 : 24;
  const col = (c.block.w - (n - 1) * g) / n;
  const span = k => k * col + (k - 1) * g;
  const notes = [];
  const H = c.frames[0].h;
  if (atStart && Math.abs(c.frames[0].x - c.block.x) > tol) fail(`first frame at ${c.frames[0].x.toFixed(1)}px, grid line ${c.block.x.toFixed(1)}px`);
  if (c.frames.some(f => Math.abs(f.h - H) > tol)) fail(`frames of different heights: ${c.frames.map(f => f.h.toFixed(1)).join(', ')}`);
  if (screenEdge && Math.abs(c.track.right - c.screenRight) > tol) fail(`the row ends at ${c.track.right.toFixed(1)}px, not at the screen edge (${c.screenRight}px)`);
  if (!c.scrolls) {
    // Nothing to scroll: no buttons on screen (so nothing of theirs to measure), and the frames really are all there.
    if (c.controls || c.buttons.some(b => b.w > 0 || b.h > 0)) fail('the row does not scroll but the buttons are shown');
    c.frames.forEach((f, i) => { if (f.x < c.block.x - tol || f.right > c.block.right + tol) fail(`the row does not scroll but frame ${i + 1} (${f.x.toFixed(1)}–${f.right.toFixed(1)}px) leaves the grid (${c.block.x.toFixed(1)}–${c.block.right.toFixed(1)}px)`); });
  } else if (buttons) {
    if (c.buttons.some(b => b.w < 44 || b.h < 44)) fail('a button is under 44px');
    if (Math.abs(c.buttons[1].right - c.block.right) > tol) fail(`next button ends at ${c.buttons[1].right.toFixed(1)}px, grid line ${c.block.right.toFixed(1)}px`);
  }
  let share = null;
  // The whole block: from the top of the buttons (or where they stand when hidden: the top of the block) to the
  // bottom of the last caption, against 80% of the window height.
  const top = c.controls ? c.controls.y : c.block.y;
  const bottom = Math.max(c.track.bottom, ...c.frames.filter(f => f.caption).map(f => f.caption.bottom), c.shared ? c.shared.bottom : -Infinity);
  share = (bottom - top) / c.innerHeight;
  const tall = `the carousel is ${(bottom - top).toFixed(1)}px high, ${(share * 100).toFixed(1)}% of the ${c.innerHeight}px window (at most 80% = ${(0.8 * c.innerHeight).toFixed(1)}px)`;
  if (phone) {
    // One size; at least 3 of 4 columns, at most the container minus 20px; 80% above the floor.
    const W = c.frames[0].w, min = span(3), want = c.block.w - 20, line = 21;
    if (c.frames.some(f => Math.abs(f.w - W) > tol)) fail(`phone: frames of different widths: ${c.frames.map(f => f.w.toFixed(1)).join(', ')}`);
    if (W < min - tol) fail(`phone: frame ${W.toFixed(1)}px, narrower than 3 of 4 columns (${min.toFixed(1)}px)`);
    if (W > want + tol) fail(`phone: frame ${W.toFixed(1)}px, wider than the container minus 20px (${want.toFixed(1)}px)`);
    const atFloor = Math.abs(W - min) <= tol;
    if (bottom - top > 0.8 * c.innerHeight + tol) { if (atFloor) notes.push(`phone floor (3 of 4 columns) wins over 80%: ${tall}`); else fail(tall); }
    if (c.controls && !atFloor && W < want - tol && bottom - top < 0.8 * c.innerHeight - line - tol) fail(`phone: frame ${W.toFixed(1)}px is narrower than it may be: the block is ${(share * 100).toFixed(1)}% of the window, under 80% by more than one caption line`);
  } else {
    // A row that does not scroll is exactly as wide as the grid; its height then follows from the width, not from the
    // 80% rule. A scrolling row, or one that falls short of the grid line, gets no such allowance.
    const end = c.frames.at(-1).right;
    const filled = !c.scrolls && Math.abs(end - c.block.right) <= tol;
    if (!c.scrolls && end < c.block.right - tol) fail(`the row does not scroll and ends at ${end.toFixed(1)}px, short of the right grid line (${c.block.right.toFixed(1)}px)`);
    if (!filled && bottom - top > 0.8 * c.innerHeight + tol) fail(tall);
    c.frames.forEach((f, i) => {
      // The proportions the frame must have: the declared ones for a file that is those resized to whole pixels (its
      // height within half a pixel), else the file's own.
      const resized = f.px && f.own && Math.abs(f.px.h - f.px.w / f.own) <= 0.5;
      const shape = resized ? f.own : f.file;
      const r = shape ?? f.own;
      if (!r) return fail(`frame ${i + 1}: no proportions`);
      if (Math.abs(f.w - H * r) > tol) fail(`frame ${i + 1} is ${f.w.toFixed(1)}px wide, expected H ${H.toFixed(1)} x ${r.toFixed(4)} = ${(H * r).toFixed(1)}px`);
      // Nothing cropped: the frame has the shape of its file (object-fit cover then crops nothing).
      if (shape && Math.abs(f.w - f.h * shape) > tol) fail(`frame ${i + 1} is cropped: ${f.w.toFixed(1)} x ${f.h.toFixed(1)} for a ${shape.toFixed(4)} file`);
      const max = r <= 1 ? (c.portrait ? 7 : 5) : (c.portrait ? 11 : 8);
      if (f.w > span(max) + tol) fail(`frame ${i + 1} (${r <= 1 ? 'vertical or square' : 'horizontal'}) is ${f.w.toFixed(1)}px, over ${max} columns (${span(max).toFixed(1)}px)`);
      if (f.caption && f.caption.w > f.w + tol) fail(`frame ${i + 1}: caption ${f.caption.w.toFixed(1)}px is wider than its frame ${f.w.toFixed(1)}px`);
      if (f.w > c.clientWidth + tol) notes.push(`frame ${i + 1} (${f.w.toFixed(0)}px) is wider than the visible row (${c.clientWidth}px)`);
    });
  }
  // "More to the right" at the start: the buttons are shown and next is enabled whenever the row scrolls.
  let edge = null;
  if (atStart && c.scrolls) {
    if (!buttons) { /* without JavaScript the buttons stay hidden (the row still scrolls natively) */ }
    else if (!c.controls) fail('the row scrolls but the buttons are hidden');
    else if (c.nextDisabled) fail('the row scrolls but "next" is aria-disabled at the start');
    const cross = c.frames.find(f => f.right > c.block.right + tol);
    const off = c.frames.find(f => f.right > c.screenRight + tol);
    edge = { crossIndex: cross ? c.frames.indexOf(cross) + 1 : null, overGrid: cross ? cross.right - c.block.right : null,
      offIndex: off ? c.frames.indexOf(off) + 1 : null, onScreen: off ? Math.max(0, c.screenRight - off.x) : null, col };
    if (cross && cross.right - c.block.right < col) notes.push(`frame ${edge.crossIndex} crosses the right grid line by ${(cross.right - c.block.right).toFixed(0)}px, less than one column (${col.toFixed(0)}px)`);
    if (off && edge.onScreen < col) notes.push(`frame ${edge.offIndex}, the first one past the screen edge, shows ${edge.onScreen.toFixed(0)}px, less than one column (${col.toFixed(0)}px)`);
  }
  return { phone, H, share, col, widths: c.frames.map(f => f.w), cols: c.frames.map(f => (f.w + g) / (col + g)), edge, notes };
}

module.exports = { probeCarousels, checkCarousel };
