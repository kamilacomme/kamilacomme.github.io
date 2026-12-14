// Series of four frames, one caption under it (catalogue 12-12, Sequence). Two rows of two in the markup: on a phone each row
// stands at one height with every frame in its own proportion; from 500 the rows dissolve into one grid.
export function render(b, ctx) {
  const slots = ctx.slots(b);
  const rows = [];
  for (let i = 0; i < slots.length; i += 2) rows.push(`<div class="kc-sequence-row">${slots.slice(i, i + 2).map((s) => ctx.picture(s, { desktop: 3, phone: 6, base: 2 }, { row: slots.slice(i, i + 2) })).join('')}</div>`);
  const cap = b.caption ? `<figcaption class="kc-caption">${ctx.t(ctx.l(b.caption))}</figcaption>` : '';
  return `<figure class="kc-sequence${ctx.cls}"><div class="kc-sequence-frames">${rows.join('')}</div>${cap}</figure>`;
}
