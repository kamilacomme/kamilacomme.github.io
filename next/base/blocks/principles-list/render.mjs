// List of items «title → text». The base picks the look from the text, never the data (catalogue 12-12, PrinciplesList):
//   short: every text at most 160 signs → title left, text right on desktop, with lines;
//   long: a text over 160 signs, or the variant «summary» → title above text, no lines;
//   summary: four items as 2 × 2 on desktop.
// Signs are counted like the lab: the visible text with its spaces.
export const SHORT_MAX = 160;
export function render(b, ctx) {
  const items = b.items.map((it) => ({ title: ctx.l(it.title), text: ctx.l(it.text) }));
  const long = b.variant === 'summary' || items.some((it) => it.text.length > SHORT_MAX);
  const look = b.variant === 'summary' ? 'kc-list--summary' : long ? 'kc-list--long' : 'kc-list--short';
  const rows = items.map((it) => `<div class="kc-list-item"><dt class="kc-list-title">${ctx.t(it.title, { last: false })}</dt><dd class="kc-list-text">${ctx.t(it.text)}</dd></div>`).join('');
  return `<dl class="kc-list ${look}${ctx.cls}">${rows}</dl>`;
}
