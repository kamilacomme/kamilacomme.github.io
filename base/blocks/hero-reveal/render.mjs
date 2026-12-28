// Cover of a case (catalogue of the base, «The cover»; measured in the lab a74be87 14-12 on 1920…390).
// Tags (all in one line, as many as fit: the others are hidden from the end), the title in two lines (the name bold,
// the second line light italic), the description, the loop over its poster, the passport of four rows.
// The poster is the photo of the cover: below 500 the vertical file in 4:5, from 500 the horizontal one in 16:9
// (scripts/cases/media.mjs). The second line of the title is not glued by rule A: its last word is already held by a short word
// («son sac», «its bag»), and gluing the chain to the word before it («marque et son sac») would not wrap on 630–1079 (the lab
// breaks after «marque» there). The loop (behavior.js) plays over it, one file by the width of the window, only while it is on the screen.
// Over the picture a mouse sees the round cursor «Scroll» while the page is not scrolled (data-cursor, data-cursor-top; the label from
// «cursor» of site.json; base/motion/behavior.js, step 4.7в, as in the lab a74be87, scripts/case/hero.js).
const UI = { fr: { tags: 'Disciplines', passport: 'Le projet en bref' }, en: { tags: 'Disciplines', passport: 'The project at a glance' } };
export const parts = ['tag'];
export function render(b, ctx) {
  const [slot] = ctx.slots(b);
  const ui = UI[ctx.lang];
  const tags = b.tags.map((x) => `<li class="kc-tag">${ctx.t(ctx.l(x), { last: false })}</li>`).join('');
  const rows = b.passport.map((r) => `<div class="kc-passport-row"><dt class="kc-passport-label">${ctx.t(ctx.l(r.label), { last: false })}</dt><dd class="kc-passport-value">${ctx.t(ctx.l(r.value))}</dd></div>`).join('');
  return `<header class="kc-cover${ctx.cls}">
<ul class="kc-tags kc-cover-tags" aria-label="${ui.tags}">${tags}</ul>
<h1 class="kc-cover-title">${ctx.t(ctx.l(b.title))} <br><span class="kc-cover-line2">${ctx.t(ctx.l(b.titleLine2), { last: false })}</span></h1>
<p class="kc-cover-desc">${ctx.t(ctx.l(b.description))}</p>
<div class="kc-cover-media" data-cursor="${ctx.l(ctx.site.cursor.scroll)}" data-cursor-top>${ctx.picture(slot, { desktop: 12, phone: 12, base: 12 }, { eager: true, outline: false })}${b.loop ? ctx.video(b.loop, 'kc-cover-loop') : ''}</div>
<dl class="kc-passport" aria-label="${ui.passport}">${rows}</dl>
</header>`;
}
