// Quote from a prompt: a label with the source, then the phrase in the largest size; key words in the accent italic, the rest 600 (No 145).
// The phrase is the English prompt in both languages (lang="en").
export function render(b, ctx) {
  const text = typeof b.text === 'string' ? b.text : ctx.l(b.text);
  return `<figure class="kc-quote${ctx.cls}"><figcaption class="kc-quote-source">${ctx.t(ctx.l(b.source))}</figcaption>`
    + `<blockquote class="kc-quote-text" lang="en"><p data-motion="follow">${ctx.t(text, { keys: b.keys || [], keyClass: 'kc-quote-key' })}</p></blockquote></figure>`;
}
