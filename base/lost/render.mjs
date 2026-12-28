// Page 404 (28-12, docs/catalog-vs-lab.md No 157): the phrase in the look of the block «lead», the way to the home page, the navbar and the footer of every page.
// ctx: { l, t (typeset), esc, home: the address of the home page }
export const blocks = ['lead'];   // the look of the phrase is the block of the cases, base/blocks/lead/
export const lost = (d, { l, t, esc, home }) => `<main class="kc-case kc-lost" id="page">
<div class="kc-grid">
<p class="kc-lost-code" aria-hidden="true">404</p>
<h1 class="kc-lead">${d.phrase.map((x) => `${t(l(x.text), { last: false })} <span class="kc-lead-key">${t(l(x.accent), { last: false })}</span>`).join('<br>')}</h1>
<p class="kc-lost-home"><a href="${home}">${esc(l(d.home))}</a></p>
</div>
</main>`;
