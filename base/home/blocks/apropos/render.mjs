// «À propos»: the phrase and the folders. One record of «stages» = one folder: the year on the tab, the place, the role, two phrases.
// The tab of folder n stands on its own place in the row: empty places before and after it, all of one width.
export const id = 'apropos';
export const tone = 'bloc';
export const parts = ['tone'];
export const render = (d, { l, esc }) => {
  const { phrase, stages } = d.apropos;
  const words = esc(l(phrase)).replace(/_([^_]+)_/g, '<span class="it">$1</span>');
  const folder = (s, n) => {
    const el = s.contact ? 'a' : 'div', places = (k) => '<span></span>'.repeat(k), ton = `kc-tone-${s.color}`;
    return `<${el} class="dossier"${s.contact ? ' href="#contact"' : ''}>
<span class="rang">${places(n)}<span class="onglet petit ${ton}">${esc(s.year)}</span>${places(stages.length - 1 - n)}</span>
<span class="feuille ${ton}"><span class="moyen">${esc(l(s.name))}</span><span>${esc(l(s.role))}</span><span class="texte">${s.text.map((t) => `<span>${esc(l(t))}</span>`).join(' ')}</span></span>
</${el}>`;
  };
  return `<h2 class="lu">${esc(l(d.site.nav.sections.apropos))}</h2>
<p class="gros">${words}</p>
<div class="pile">
${stages.map(folder).join('\n')}
</div>`;
};
