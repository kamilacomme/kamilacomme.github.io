// Lead: one phrase in the largest size (role display), key words in bold upright, the rest light italic (catalogue, «lead»).
// The key words are content (keys, per language); the look is the role display, the same as the quote and «Continuer à explorer».
export function render(b, ctx) {
  const keys = (b.keys && b.keys[ctx.lang]) || [];
  return `<p class="kc-lead${ctx.cls}" data-motion="follow">${ctx.t(ctx.l(b.text), { keys, keyClass: 'kc-lead-key' })}</p>`;
}
