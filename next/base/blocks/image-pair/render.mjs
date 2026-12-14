// Two frames side by side from 500, one under the other below (catalogue 12-12, ImagePair). Each frame has its caption, or none.
export function render(b, ctx) {
  const cells = ctx.slots(b).map((s) => {
    const cap = s.img.caption ? `<figcaption class="kc-caption">${ctx.t(ctx.l(s.img.caption))}</figcaption>` : '';
    return `<figure class="kc-photo-pair-cell">${ctx.picture(s, { desktop: 6, phone: 6, base: 4 })}${cap}</figure>`;
  });
  return `<div class="kc-photo-pair${ctx.cls}">${cells.join('')}</div>`;
}
