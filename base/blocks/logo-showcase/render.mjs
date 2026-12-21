// Three versions of the logo on grey frames, a caption under each (catalogue 12-12, LogoShowcase). The size of a logo in its
// frame comes from its shape (vertical / horizontal / symbol), never from a number in the data.
export function render(b, ctx) {
  const cells = b.images.map((img) => `<figure class="kc-logo"><div class="kc-logo-frame">${ctx.svg(img.src, ctx.l(img.alt), `kc-logo-art kc-logo-art--${img.shape}`)}</div>`
    + (img.caption ? `<figcaption class="kc-caption">${ctx.t(ctx.l(img.caption))}</figcaption>` : '') + '</figure>');
  return `<div class="kc-logos${ctx.cls}">${cells.join('')}</div>`;
}
