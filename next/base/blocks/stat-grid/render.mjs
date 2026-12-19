// Figures (step 4.5): a title, a paragraph, then the figures on grey plates, a large value over its label (catalogue, «stat-grid»).
export function render(b, ctx) {
  const items = b.items.map((x) => `<li class="kc-figure" data-motion="pop"><p class="kc-figure-value">${ctx.t(ctx.l(x.value), { last: false })}</p><p class="kc-figure-label">${ctx.t(ctx.l(x.label))}</p></li>`).join('');
  const text = b.text ? `<p class="kc-figures-text">${ctx.t(ctx.l(b.text))}</p>` : '';
  return `<div class="kc-figures${ctx.cls}"><h3 class="kc-figures-title">${ctx.t(ctx.l(b.title))}</h3>${text}<ul class="kc-figures-list">${items}</ul></div>`;
}
