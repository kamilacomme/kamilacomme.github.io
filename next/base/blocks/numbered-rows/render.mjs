// Numbered rows (step 4.5): items «title → text» in their order; the number («1.», «2.») is written by the base before the
// title, never in the data (catalogue, «numbered-rows»).
export function render(b, ctx) {
  const rows = b.items.map((it) => `<li class="kc-rows-item"><h3 class="kc-rows-title">${ctx.t(ctx.l(it.title), { last: false })}</h3><p class="kc-rows-text">${ctx.t(ctx.l(it.text))}</p></li>`).join('');
  return `<ol class="kc-rows${ctx.cls}">${rows}</ol>`;
}
