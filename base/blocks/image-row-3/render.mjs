// Row of three frames with one caption under the row (catalogue 12-12, ImageRow3; lab: 3 + 3 + 6 columns, docs/catalog-vs-lab.md No 24).
import { photo } from '../../motion/accent.mjs';
export function render(b, ctx) {
  const area = ['a', 'b', 'c'];
  const cells = ctx.slots(b).map((s, i) => `<div class="kc-photo-row-cell kc-photo-row-cell--${area[i]}">${ctx.picture(s, i < 2 ? { desktop: 3, phone: 3, base: 6 } : { desktop: 6, phone: 6, base: 12 }, photo(b))}</div>`);
  const cap = b.caption ? `<figcaption class="kc-caption kc-photo-row-caption">${ctx.t(ctx.l(b.caption))}</figcaption>` : '';
  return `<figure class="kc-photo-row${ctx.cls}"><div class="kc-photo-row-frames">${cells.join('')}</div>${cap}</figure>`;
}
