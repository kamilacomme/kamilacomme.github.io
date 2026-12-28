// Footer: the phrase (its second line in italic), the contacts as plates, the last line. One record of «contacts» = one plate.
// The legal texts are those of the footer of the cases, in the same side window (part «legal», scripts/cases/home.mjs): a text changes in one place.
export const tag = 'footer';
export const id = 'contact';
export const tone = 'fonce';
export const parts = ['legal'];
export const files = { 'matter.js': 'base/home/blocks/pied/matter.js' };   // loaded near the footer only
export const render = (d, { l, esc, media, legal }) => {
  const c = d.contacts;
  const plate = (x) => `<a class="tag gros ton-${x.color}" data-id="${esc(x.id)}" href="${esc(x.href)}" draggable="false"${/^http/.test(x.href) ? ' target="_blank" rel="noopener"' : ''}>${esc(x.text)}</a>`;
  return `<h2 class="gros"><span>${esc(l(c.phrase[0]))}</span><span class="it">${esc(l(c.phrase[1]))}</span></h2>
<div class="tas" data-engine="${media('matter.js')}">
${c.contacts.map(plate).join('\n')}
</div>
<div class="fin petit clair">${legal.map((x) => `<button type="button" data-drawer="${x.id}" aria-haspopup="dialog">${esc(l(x.title))}</button>`).join('')}<a href="#page" class="haut-page">${esc(l(d.page.top))}</a></div>`;
};
