// Title of a chapter: number above (two digits, as in the Sommaire), name below. Not a block of the data: the build
// writes it from chapter.title. A chapter listed in «unnumbered» of the case has no number.
export function render(chapter, ctx) {
  const num = ctx.number ? `<span class="kc-chapter-num" aria-hidden="true">${ctx.number}</span> ` : '';
  return `<h2 class="kc-chapter-title${ctx.cls}" id="chapter-${chapter.id}-title">${num}${ctx.t(ctx.l(chapter.title))}</h2>`;
}
