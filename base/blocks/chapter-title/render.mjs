// Title of a chapter: number above (two digits, as in the Sommaire), name below. Not a block of the data: the build
// writes it from chapter.title. A chapter marked «unnumbered» in the data has no number, and its title is for screen readers only
// (Motion: the chapter of the cover, as in the lab; step 4.6).
export function render(chapter, ctx) {
  const num = ctx.number ? `<span class="kc-chapter-num" aria-hidden="true">${ctx.number}</span> ` : '';
  return `<h2 class="kc-chapter-title${ctx.hidden ? ' kc-chapter-title--hidden' : ''}${ctx.cls}" id="chapter-${chapter.id}-title">${num}${ctx.t(ctx.l(chapter.title))}</h2>`;
}
