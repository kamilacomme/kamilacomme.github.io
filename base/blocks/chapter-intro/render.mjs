// Intro of a chapter: one paragraph right under the title of the chapter.
export const render = (b, ctx) => `<p class="kc-intro${ctx.cls}">${ctx.t(ctx.l(b.text))}</p>`;
