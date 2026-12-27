// Footer: the phrase (its second line in italic), the contacts as plates, the last line. One record of «contacts» = one plate.
export const tag = 'footer';
export const id = 'contact';
export const tone = 'fonce';
export const files = { 'matter.js': 'base/home/blocks/pied/matter.js' };   // loaded near the footer only
export const render = (d, { l, esc, media }) => {
  const c = d.contacts;
  const plate = (x) => `<a class="tag gros ton-${x.color}" data-id="${esc(x.id)}" href="${esc(x.href)}" draggable="false"${/^http/.test(x.href) ? ' target="_blank" rel="noopener"' : ''}>${esc(x.text)}</a>`;
  return `<h2 class="gros"><span>${esc(l(c.phrase[0]))}</span><span class="it">${esc(l(c.phrase[1]))}</span></h2>
<div class="tas" data-engine="${media('matter.js')}">
${c.contacts.map(plate).join('\n')}
</div>
<div class="petit">${c.legal.map((x) => `<a href="#">${esc(l(x))}</a>`).join('')}<a href="#page" class="haut-page">${esc(l(d.page.top))}</a></div>`;
};
