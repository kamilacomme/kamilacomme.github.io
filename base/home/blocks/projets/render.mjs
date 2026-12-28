// Projects: one record of content/home/projets.json = one card. A case of this site («case») opens in the same tab, any other address («link») in a new one.
// The video waits for the script (no request before it plays); without scripts the poster stays.
export const id = 'projets';
export const tone = 'bloc';
export const parts = ['tag'];
const NEW_TAB = ' target="_blank" rel="noopener"';
export const render = (d, { l, esc, media, pause, caseLink }) => {
  const card = (p) => `<a class="card" href="${p.case ? caseLink(p.case) : esc(l(p.link))}"${p.case ? '' : NEW_TAB}>
<span class="legende"><span class="moyen">${esc(p.name)}</span><span>${esc(l(p.text))}</span></span>
<span class="pic"><span class="shot"><img src="${media(p.poster)}" alt="" loading="lazy" decoding="async"><video muted loop playsinline preload="none" tabindex="-1" data-video="${media(p.video)}" data-small="${media(p.small)}"${p.start ? ` data-start="${p.start}"` : ''}${p.turn ? ` data-turn="${p.turn}"` : ''}></video></span><span class="tags kc-tags">${p.tags.map((t) => `<span class="kc-tag kc-tag--photo">${esc(l(t))}</span>`).join('')}</span></span>
</a>`;
  return `<h2 class="gros">${esc(l(d.page.projets.title))}</h2>
<div class="grid">
${d.projets.projects.map(card).join('\n')}
</div>
${pause({ circle: true })}`;
};
