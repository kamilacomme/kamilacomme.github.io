// Navbar: the name, the sections, the other language, «Contact». A section stands in it only while its block is on the page.
export const tag = 'header';
export const id = 'nav';
export const tone = 'petit';
export const render = (d, { l, esc, pair, lang }) => {
  const other = lang === 'fr' ? 'en' : 'fr';
  const links = ['projets', 'apropos'].filter((b) => d.page.blocks.includes(b)).map((b) => `<a href="#${b}">${esc(l(d.page[b].menu))}</a>`).join('');
  return `<a class="me" href="#page">${esc(d.page.name)}</a>
<nav aria-label="${esc(l(d.page.menu))}">${links}</nav>
<div class="end"><a href="${pair}" lang="${other}" hreflang="${other}" aria-label="${esc(l(d.page.lang.text))}, ${esc(l(d.page.lang.name))}" data-lang>${esc(l(d.page.lang.text))}</a><a class="ct" href="#contact">${esc(l(d.page.contact))}</a></div>`;
};
