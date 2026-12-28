// Dock of a case (step 4.3д): a line at the bottom of the window (the read part in black) and a tab with the number of the chapter;
// the tab opens the Sommaire from chapter 01; Esc closes it. Texts: «dock» of content/cases-base/site.json.
// ctx: { l (text of the language), t (typeset), esc, chapters: [{ id, num, title }] }
export function dock(site, ctx) {
  if (!ctx.chapters.length) return '';
  const d = site.dock, first = ctx.chapters[0];
  const items = ctx.chapters.map((c) => `<li><a class="kc-sommaire-link" href="#chapter-${c.id}"><span class="kc-sommaire-num">${c.num}</span><span class="kc-sommaire-name">${ctx.t(c.title)}</span></a></li>`).join('\n');
  return `<div class="kc-dock" data-dock data-tab-label="${ctx.esc(ctx.l(d.tab))}">
<span class="kc-dock-line" aria-hidden="true"><span class="kc-dock-read"></span></span>
<nav class="kc-dock-box" aria-label="${ctx.esc(ctx.l(d.label))}">
<div class="kc-sommaire" id="kc-sommaire" hidden>
<p class="kc-sommaire-title">${ctx.esc(ctx.l(d.title))}</p>
<ol class="kc-sommaire-list">
${items}
</ol>
</div>
<button type="button" class="kc-dock-tab" aria-expanded="false" aria-controls="kc-sommaire" aria-label="${ctx.esc(ctx.l(d.tab))} ${first.num}"><span class="kc-dock-num">${first.num}</span><svg class="kc-dock-arrow" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 10.5 8 6l4.5 4.5"/></svg></button>
</nav>
</div>`;
}
