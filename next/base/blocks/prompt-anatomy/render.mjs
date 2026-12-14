// Anatomy of a prompt (step 4.3г; lab a74be87, measured 14-12; catalogue of the base, «Anatomy of a prompt»).
// From 1080 the text on the left and the photo 4:5 on the right, the columns by the height of the window (6/6 → 7/5 → 8/4 → 9/3,
// decision of Kamila 14-12); below 1080 the text, then the photo, on the text lane. The text: title, a line, the table of rows,
// the row «Prompt complet», which opens the window with the whole prompt (next/base/parts/drawer).
export const parts = ['drawer'];
const UI = { fr: { prompt: 'Prompt', close: 'Fermer' }, en: { prompt: 'Prompt', close: 'Close' } };
// the id of the window comes from the prompt itself: the same on every build
const idOf = (s) => { let h = 0; for (const ch of s) h = (h * 31 + ch.codePointAt(0)) >>> 0; return h.toString(36); };
export function render(b, ctx) {
  const [slot] = ctx.slots(b);
  const ui = UI[ctx.lang];
  const id = `kc-prompt-${idOf(b.prompt.text)}`;
  const rows = b.rows.map((r) => `<div class="kc-anatomy-row"><dt class="kc-anatomy-name">${ctx.t(ctx.l(r.name), { last: false })}</dt><dd class="kc-anatomy-value">${ctx.t(ctx.l(r.value))}</dd></div>`).join('');
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return `<div class="kc-anatomy${ctx.cls}">
<div class="kc-anatomy-copy">
<h3 class="kc-anatomy-title">${ctx.t(ctx.l(b.title))}</h3>
<p class="kc-anatomy-text">${ctx.t(ctx.l(b.text))}</p>
<dl class="kc-anatomy-rows">${rows}</dl>
<button type="button" class="kc-action" data-drawer="${id}" aria-haspopup="dialog"><span>${ctx.t(ctx.l(b.label), { last: false })}</span></button>
</div>
<figure class="kc-anatomy-photo">${ctx.picture(slot, { desktop: 6, phone: 10, base: 4 })}<span class="kc-plate">${ctx.t(ctx.l(b.plate), { last: false })}</span></figure>
<dialog class="kc-drawer" id="${id}" aria-labelledby="${id}-title">
<div class="kc-drawer-head"><h4 class="kc-drawer-title" id="${id}-title">${ctx.t(ctx.l(b.prompt.title), { last: false })} · ${ui.prompt}</h4><button type="button" class="kc-drawer-close" aria-label="${ui.close}"><span aria-hidden="true">✕</span></button></div>
<div class="kc-drawer-body"><pre class="kc-prompt">${esc(ctx.l(b.prompt.text))}</pre></div>
</dialog>
</div>`;
}
