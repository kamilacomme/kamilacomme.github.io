// Callout: a label with a colon (the build adds it) and one sentence; a 2px line on the left.
export function render(b, ctx) {
  const label = ctx.t(`${ctx.l(b.label)}${ctx.lang === 'fr' ? ' :' : ':'}`, { last: false });
  return `<p class="kc-callout${ctx.cls}"><strong class="kc-callout-label">${label}</strong> ${ctx.t(ctx.l(b.text))}</p>`;
}
