// Two frames side by side from 500, one under the other below (catalogue 12-12, ImagePair). Each frame has its caption, or none.
// Variant «slider» (step 4.5, lab a74be87, Greenly): «before» and «after» as one frame with the curtain (part compare) on every
// screen, both in the proportion of the first; the plates say «Avant» / «Après»; a caption that says more than its plate
// («Après : un tableau dense devenu 4 slides lisibles») stands under the frame (docs/catalog-vs-lab.md No 69).
import { compare, UI } from '../../parts/compare/render.mjs';
export const parts = ['compare'];
export function render(b, ctx) {
  if (b.variant === 'slider') {
    const [before, after] = ctx.slots(b);
    const ui = UI[ctx.lang];
    const caps = [[before, ui.before], [after, ui.after]].map(([s, word]) => (s.img.caption ? ctx.l(s.img.caption) : '')).filter((c, i) => c && c !== [ui.before, ui.after][i]);
    const cap = caps.length ? `<figcaption class="kc-caption">${caps.map((c) => ctx.t(c)).join(' ')}</figcaption>` : '';
    return `<figure class="kc-slider${ctx.cls}">${compare(before, after, ui, ctx.picture, { desktop: 12, phone: 12, base: 4 })}${cap}</figure>`;
  }
  const cells = ctx.slots(b).map((s) => {
    const cap = s.img.caption ? `<figcaption class="kc-caption">${ctx.t(ctx.l(s.img.caption))}</figcaption>` : '';
    return `<figure class="kc-photo-pair-cell">${ctx.picture(s, { desktop: 6, phone: 6, base: 4 })}${cap}</figure>`;
  });
  return `<div class="kc-photo-pair${ctx.cls}">${cells.join('')}</div>`;
}
