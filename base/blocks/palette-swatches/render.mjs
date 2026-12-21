// Palette: a field of colour, under it the role in bold and «name · HEX» in the caption (lab a74be87; the catalogue 12-12
// has name and role the other way round: docs/catalog-vs-lab.md No 26). The colours are content (the client's palette,
// plan decision 4): the field is an SVG filled with the colour of the data, no style= in the markup.
export function render(b, ctx) {
  const items = b.swatches.map((s) => {
    if (!/^#[0-9A-Fa-f]{6}$/.test(s.hex)) throw new Error(`palette: bad hex ${s.hex}`);
    return `<li class="kc-swatch" data-motion="sequence"><svg class="kc-swatch-chip" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true" focusable="false"><rect width="1" height="1" fill="${s.hex}"/></svg>`
      + `<p class="kc-swatch-role">${ctx.t(ctx.l(s.role))}</p>`
      + `<p class="kc-caption kc-swatch-name">${ctx.t(ctx.l(s.name), { last: false })} · ${s.hex}</p></li>`;
  });
  return `<ul class="kc-swatches${ctx.cls}">${items.join('')}</ul>`;
}
