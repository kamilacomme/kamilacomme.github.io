// Code (step 4.5): an excerpt of code or of a prompt and its caption. The typography of the build in its mode for prompts and
// code (raw: the straight ' of code kept, no glued last word), as in the lab: no-break spaces after short words, before « : »
// and inside « »; a script without such spaces is left as it is (docs/catalog-vs-lab.md No 74).
export function render(b, ctx) {
  const cap = b.caption ? `<figcaption class="kc-caption">${ctx.t(ctx.l(b.caption))}</figcaption>` : '';
  return `<figure class="kc-code${ctx.cls}"><pre class="kc-code-text"><code>${ctx.t(b.code, { raw: true, last: false })}</code></pre>${cap}</figure>`;
}
