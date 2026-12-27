// Series of four frames, one caption under it (catalogue 12-12, Sequence). Two rows of two in the markup: on a phone each row
// stands at one height with every frame in its own proportion; from 500 the rows dissolve into one grid.
// Frames with a caption each (step 4.5, lab a74be87, Greenly: ten recurring blocks, each named under its frame): a grid of
// figures, two per row from 500, one below; the series of four with one caption stays the row above (docs/catalog-vs-lab.md No 70).
export function render(b, ctx) {
  const slots = ctx.slots(b);
  if (slots.some((s) => s.img.caption)) {
    const cells = slots.map((s) => `<figure class="kc-sequence-cell" data-motion="sequence">${ctx.picture(s, { desktop: 6, phone: 6, base: 12 })}${s.img.caption ? `<figcaption class="kc-caption">${ctx.t(ctx.l(s.img.caption), { last: false })}</figcaption>` : ''}</figure>`).join('');
    return `<div class="kc-sequence kc-sequence--captioned${ctx.cls}">${cells}</div>`;
  }
  const rows = [];
  for (let i = 0; i < slots.length; i += 2) rows.push(`<div class="kc-sequence-row">${slots.slice(i, i + 2).map((s) => ctx.picture(s, { desktop: 3, phone: 6, base: 6 }, { row: slots.slice(i, i + 2), motion: 'sequence' })).join('')}</div>`);
  const cap = b.caption ? `<figcaption class="kc-caption">${ctx.t(ctx.l(b.caption))}</figcaption>` : '';
  return `<figure class="kc-sequence${ctx.cls}"><div class="kc-sequence-frames">${rows.join('')}</div>${cap}</figure>`;
}
