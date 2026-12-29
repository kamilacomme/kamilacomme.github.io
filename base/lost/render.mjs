// Page 404 (28-12, docs/catalog-vs-lab.md No 157): the phrase in the look of the block «lead», the way to the home page, the navbar and the footer of every page.
// ctx: { l, t (typeset), esc, home: the address of the home page, media: the folder of the drawing }
import { roll } from '../parts/roll/render.mjs';
export const blocks = ['lead'];   // the look of the phrase is the block of the cases, base/blocks/lead/
export const drawing = 'drop-mic.svg';   // «drop the mic», drawn by Kamila (29-12)
export const lost = (d, { l, t, esc, home, media }) => `<main class="kc-case kc-grid kc-lost" id="page">
<div class="kc-lost-text">
<p class="kc-lost-code">${esc(l(d.code))}</p>
<h1 class="kc-lead">${d.phrase.map((x) => `${t(l(x.text), { last: false })} <span class="kc-lead-key">${t(l(x.accent), { last: false })}</span>`).join('<br>')}</h1>
<a class="kc-lost-home" href="${home}">${roll(l(d.home), esc)}</a>
</div>
<img class="kc-lost-drawing" src="${media}${drawing}" alt="">
</main>`;
