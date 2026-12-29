// Navbar of every page, the home page and the cases (Kamila 28-12, docs/catalog-vs-lab.md No 154): the name, the sections, the other language, «Contact».
// Look: style.css here; texts: «nav» of content/cases-base/site.json. A section stands in it only while its block is on the home page.
// ctx: { l, esc, lang, pair: the same page in the other language, home: the address of the home page, '' on the home page itself,
//        sections: the sections the home page has, plate: true on a white page, where the navbar stands on its plate from the start }
import { roll } from '../parts/roll/render.mjs';
export const parts = ['roll'];
export const nav = (site, { l, esc, lang, pair, home, sections, plate }) => {
  const n = site.nav, other = lang === 'fr' ? 'en' : 'fr';
  const links = Object.keys(n.sections).filter((id) => sections.includes(id)).map((id) => `<a href="${home}#${id}">${esc(l(n.sections[id]))}</a>`).join('');
  return `<header class="kc-nav${plate ? '' : ' kc-nav--dark'}">
<a class="kc-nav-name" href="${home || '#top'}">${esc(site.name)}</a>
<nav class="kc-nav-sections" aria-label="${esc(l(n.label))}">${links}</nav>
<div class="kc-nav-end"><a href="${pair}" lang="${other}" hreflang="${other}" aria-label="${esc(l(n.lang))}, ${esc(l(n.langName))}" data-lang>${esc(l(n.lang))}</a><a class="kc-nav-contact" href="#contact">${roll(l(n.contact), esc)}</a></div>
</header>`;
};
