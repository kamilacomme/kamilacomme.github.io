// Paragraph of a chapter (was text-6).
export const render = (b, ctx) => `<p class="kc-text${ctx.cls}">${ctx.t(ctx.l(b.text))}</p>`;
