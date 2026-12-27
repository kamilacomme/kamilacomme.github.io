// First screen: the name, the profession of the project in the drop, the drop (a canvas over the block), the description.
export const id = 'hero';
export const tone = 'fonce';
export const render = (d, { l, esc, media, pause }) => {
  const { projects, film } = d.projets;
  const roles = film.order.map((k) => { const p = projects.find((x) => x.id === k); return p ? l(p.role) : ''; });   // in the order of the film
  return `<div class="titre"><h1 class="nom">${esc(d.page.name)}</h1><p class="role gros it"><span>${esc(l(projects[0].role))}</span></p></div>
<div class="goutte"></div>
<p class="intro petit">${esc(l(d.page.intro))}</p>
${pause()}
<canvas aria-hidden="true" data-poster="${media(film.poster)}" data-video="${media(film.video)}" data-small="${media(film.small)}" data-roles="${esc(JSON.stringify(roles))}"></canvas>`;
};
