// Lead: one phrase in the largest size (role phrase), 600, key words in the accent italic (No 145).
// The key words are content (keys, per language); the look is the role phrase, the same as the quote.
export function render(b, ctx) {
  const keys = (b.keys && b.keys[ctx.lang]) || [];
  return `<p class="kc-lead${ctx.cls}" data-motion="follow">${ctx.t(ctx.l(b.text), { keys, keyClass: 'kc-lead-key' })}</p>`;
}
