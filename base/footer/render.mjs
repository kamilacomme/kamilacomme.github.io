// Footer of every page, the home page and the cases (Kamila 28-12, docs/catalog-vs-lab.md No 154): the phrase (its second line in italic),
// the contacts as plates that fall, the last line. Texts and contacts: content/cases-base/footer.json; one record of «contacts» = one plate.
// id="contact": «Contact» of the navbar and the old addresses (/#contact, /cases/jane/#contact) lead here.
// ctx: { l, esc, up: the way to the root of the site }
export const parts = ['tone'];
export const files = { 'matter.js': 'base/footer/matter.js' };   // copied to media/footer/, loaded near the footer only
export const footer = (data, { l, esc, up }) => {
  const plate = (x) => `<a class="kc-contact kc-tone-${x.color}" data-id="${esc(x.id)}" href="${esc(x.href)}" draggable="false"${/^http/.test(x.href) ? ' target="_blank" rel="noopener"' : ''}>${esc(x.text)}</a>`;
  return `<footer class="kc-footer" id="contact">
<h2 class="kc-footer-phrase"><span>${esc(l(data.phrase[0]))}</span><span class="kc-footer-accent">${esc(l(data.phrase[1]))}</span></h2>
<div class="kc-contacts" data-engine="${up}media/footer/matter.js">
${data.contacts.map(plate).join('\n')}
</div>
<div class="kc-footer-end">${data.legal.map((x) => `<button type="button" data-drawer="${x.id}" aria-haspopup="dialog">${esc(l(x.title))}</button>`).join('')}<a href="#top" class="kc-footer-top">${esc(l(data.top))}</a></div>
</footer>`;
};
