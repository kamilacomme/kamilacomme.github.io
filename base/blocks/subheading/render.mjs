// Subheading of a section inside a chapter.
export const render = (b, ctx) => `<h3 class="kc-subheading${ctx.cls}">${ctx.t(ctx.l(b.title))}</h3>`;
