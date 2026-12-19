// Bars (step 4.5): a title, then one bar per value, the longest «max» filling the width (catalogue, «stat-bars»).
// min and max are data: a bar fills to its max; with a min (a range) it is full to the min and light from the min to the max.
// The base colours the last bar as the result (bar-accent) and the bars before it as the reference (bar-base): docs/catalog-vs-lab.md No 67.
// The lengths are attributes of <progress> (no style= in the markup); the bars are drawn, the value is the text next to them.
export function render(b, ctx) {
  const top = Math.max(...b.bars.map((x) => x.max));
  const bars = b.bars.map((x, i) => {
    const tone = i === b.bars.length - 1 ? 'kc-bar--result' : 'kc-bar--reference';
    const range = x.min != null ? `<progress class="kc-bar-range" max="${top}" value="${x.max}"></progress>` : '';
    const fill = `<progress class="kc-bar-fill${x.min != null ? ' kc-bar-fill--start' : ''}" max="${top}" value="${x.min ?? x.max}"></progress>`;
    return `<li class="kc-bar ${tone}" data-motion="fill"><p class="kc-bar-label">${ctx.t(ctx.l(x.label), { last: false })}</p><p class="kc-bar-value">${ctx.t(ctx.l(x.value), { last: false })}</p><span class="kc-bar-track" aria-hidden="true">${range}${fill}</span></li>`;
  }).join('');
  return `<div class="kc-bars${ctx.cls}"><h3 class="kc-bars-title">${ctx.t(ctx.l(b.title))}</h3><ul class="kc-bars-list">${bars}</ul></div>`;
}
