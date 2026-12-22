// Navbar and dock of every case page (step 4.3д): one shared part of the base, so the design changes in one place.
// Navbar: a pill «Projets | logo | EN + Me recruter» at the top, on the grid; it hides when the page scrolls down and comes
// back when it scrolls up (behavior.js). Below 630 there is no «Projets» (variant A, Kamila 12-12).
// Dock: a 1 px line at the bottom of the window (the read part in black) and a tab with the number of the chapter;
// the tab opens the Sommaire from chapter 01; Esc closes it. Texts: content/cases-base/site.json.
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// ctx: { lang, l (text of the language), t (typeset), pair (link to the same page in the other language), chapters: [{ id, num, title }] }
export function nav(site, ctx) {
  const n = site.nav, other = ctx.lang === 'fr' ? 'en' : 'fr';
  return `<header class="kc-nav" data-nav>
<nav class="kc-nav-grid kc-grid" aria-label="${esc(ctx.l(n.label))}">
<div class="kc-nav-pill">
<div class="kc-nav-start"><a class="kc-nav-link" href="${esc(ctx.l(n.projectsHref))}">${esc(ctx.l(n.projects))}</a></div>
<a class="kc-nav-logo" href="${esc(ctx.l(n.home))}" aria-label="${esc(ctx.l(n.homeLabel))}"><span class="kc-nav-logo-text" aria-hidden="true">Kamila Comme<span class="kc-nav-logo-mark">®</span></span></a>
<div class="kc-nav-end"><a class="kc-nav-link" href="${esc(ctx.pair)}" lang="${other}" hreflang="${other}" aria-label="${esc(ctx.l(n.langLabel))}" data-nav-lang>${esc(ctx.l(n.lang))}</a><a class="kc-nav-hire" href="${esc(ctx.l(n.hireHref))}" aria-label="${esc(ctx.l(n.hireLabel))}"><span>${esc(ctx.l(n.hire))}</span></a></div>
</div>
</nav>
</header>`;
}

export function dock(site, ctx) {
  if (!ctx.chapters.length) return '';
  const d = site.dock, first = ctx.chapters[0];
  const items = ctx.chapters.map((c) => `<li><a class="kc-sommaire-link" href="#chapter-${c.id}"><span class="kc-sommaire-num">${c.num}</span><span class="kc-sommaire-name">${ctx.t(c.title)}</span></a></li>`).join('\n');
  return `<div class="kc-dock" data-dock data-tab-label="${esc(ctx.l(d.tab))}">
<span class="kc-dock-line" aria-hidden="true"><span class="kc-dock-read"></span></span>
<nav class="kc-dock-box" aria-label="${esc(ctx.l(d.label))}">
<div class="kc-sommaire" id="kc-sommaire" hidden>
<p class="kc-sommaire-title">${esc(ctx.l(d.title))}</p>
<ol class="kc-sommaire-list">
${items}
</ol>
</div>
<button type="button" class="kc-dock-tab" aria-expanded="false" aria-controls="kc-sommaire" aria-label="${esc(ctx.l(d.tab))} ${first.num}"><span class="kc-dock-num">${first.num}</span><svg class="kc-dock-arrow" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 10.5 8 6l4.5 4.5"/></svg></button>
</nav>
</div>`;
}
