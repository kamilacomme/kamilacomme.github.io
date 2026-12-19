// Accents of the data (step 4.7; plan, section 3.2): a photo block or a list may name one way of moving by a word, never a
// duration or a number. The way itself lives in next/base/motion/style.css, the moment in next/base/motion/behavior.js.
//   photo blocks (image-full, image-pair, image-row-3): "mask" (the photo opens from left to right), "settle" (the photo comes
//   back to its size inside its frame), "zoom" (the photo grows under the mouse);
//   principles-list: "sequence" (the items appear one after another).
// next/tools/case-json-check.mjs allows exactly these words on exactly these blocks.
export const ACCENTS = {
  'image-full': ['mask', 'settle', 'zoom'],
  'image-pair': ['mask', 'settle', 'zoom'],
  'image-row-3': ['mask', 'settle', 'zoom'],
  'principles-list': ['sequence'],
};
function check(b) {
  if (b.accent && !(ACCENTS[b.type] || []).includes(b.accent)) throw new Error(`${b.type}: unknown accent ${b.accent}`);
  return b.accent || '';
}
// options of ctx.picture (next/scripts/build.mjs) for every photo of a photo block
export function photo(b) {
  const a = check(b);
  if (a === 'mask') return { motion: 'mask' };
  if (a === 'settle') return { clip: ' data-motion="settle"' };
  if (a === 'zoom') return { clip: ' data-motion-zoom' };
  return {};
}
// attribute of every item of a list
export function item(b) {
  return check(b) === 'sequence' ? ' data-motion="sequence"' : '';
}
