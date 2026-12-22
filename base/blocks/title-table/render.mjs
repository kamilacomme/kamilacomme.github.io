// Table with a title (step 4.5): the title of the block, then rows «name → value». Variant «wide» (the only one used, Greenly):
// the name takes the rest of the text lane, the value its own width at the end of the row (catalogue, «title-table»).
export function render(b, ctx) {
  const rows = b.rows.map((r) => `<div class="kc-table-row"><dt class="kc-table-name">${ctx.t(ctx.l(r.name))}</dt><dd class="kc-table-value">${ctx.t(ctx.l(r.value), { last: false })}</dd></div>`).join('');
  return `<div class="kc-table-block${ctx.cls}"><h3 class="kc-table-title">${ctx.t(ctx.l(b.title))}</h3><dl class="kc-table">${rows}</dl></div>`;
}
