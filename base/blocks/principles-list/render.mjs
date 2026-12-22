// List of items «title → text». The base picks the look from the text, never the data (catalogue 12-12, PrinciplesList):
//   short: every text at most 160 signs → title left, text right on desktop, with lines;
//   long: a text over 160 signs, or the variant «summary» → title above text, no lines;
//   summary: four items as 2 × 2 on desktop;
//   process with more than three items (step 4.5, lab a74be87, Greenly «Règles et blocs»: six rules) looks as summary, 2 × 3 on desktop;
//   process with three items stays short or long by its texts (docs/catalog-vs-lab.md No 72).
// Signs are counted like the lab: the visible text with its spaces.
import { item } from '../../motion/accent.mjs';
export const SHORT_MAX = 160;
export function render(b, ctx) {
  const items = b.items.map((it) => ({ title: ctx.l(it.title), text: ctx.l(it.text) }));
  const grid = b.variant === 'summary' || (b.variant === 'process' && items.length > 3);
  const long = grid || items.some((it) => it.text.length > SHORT_MAX);
  const look = grid ? 'kc-list--summary' : long ? 'kc-list--long' : 'kc-list--short';
  const rows = items.map((it) => `<div class="kc-list-item"${item(b)}><dt class="kc-list-title">${ctx.t(it.title, { last: false })}</dt><dd class="kc-list-text">${ctx.t(it.text)}</dd></div>`).join('');
  const process = b.variant === 'process' ? ' kc-list--process' : '';   // the step of the accent «sequence» goes by the variant (style.css, step 4.7)
  return `<dl class="kc-list ${look}${process}${ctx.cls}">${rows}</dl>`;
}
