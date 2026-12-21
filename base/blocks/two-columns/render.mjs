// Two columns (step 4.5): two groups side by side, each with its label and its items «title → text»
// (variant «compare»: what one side does against the other; catalogue, «two-columns»).
export function render(b, ctx) {
  const groups = b.groups.map((g) => {
    const items = g.items.map((it) => `<li class="kc-columns-item"><h4 class="kc-columns-title">${ctx.t(ctx.l(it.title), { last: false })}</h4><p class="kc-columns-text">${ctx.t(ctx.l(it.text))}</p></li>`).join('');
    return `<section class="kc-columns-group"><h3 class="kc-columns-label">${ctx.t(ctx.l(g.label), { last: false })}</h3><ol class="kc-columns-list">${items}</ol></section>`;
  }).join('');
  // the line under the two labels when they stand side by side: one line over both columns and the gutter (as the lab)
  return `<div class="kc-columns${ctx.cls}"><span class="kc-columns-rule" aria-hidden="true"></span>${groups}</div>`;
}
