// Episodes of AI (step 4.3г; lab a74be87, variant 2, measured 14-12; catalogue of the base, «Episodes of AI»).
// The episodes that stand one after another in a chapter make one block: tabs (number and title), under them one episode at a time.
// An episode: «Problème» and «Méthode», the row «Prompt» (the window with the prompts of its steps and their references,
// base/parts/drawer), «Avant» and «Après» side by side from 500; below 500 one frame 3:4 with a curtain to move (behavior.js).
// One order on every screen (Kamila 14-12, docs/catalog-vs-lab.md No 37): the text first, then the frames — in the markup
// and on the screen. From 1000 the text in columns 1–4 and the frames in 5–12; below 1000 the text above the frames.
import { compare } from '../../parts/compare/render.mjs';
export const parts = ['drawer', 'tag', 'compare'];
export const group = true;              // consecutive episodes render once, together (scripts/cases/build.mjs)
const UI = {
  fr: { tabs: 'Épisodes', problem: 'Problème', method: 'Méthode', prompt: 'Prompt', close: 'Fermer', before: 'Avant', after: 'Après', curtain: 'Avant / après' },
  en: { tabs: 'Episodes', problem: 'Problem', method: 'Method', prompt: 'Prompt', close: 'Close', before: 'Before', after: 'After', curtain: 'Before / after' },
};
const idOf = (s) => { let h = 0; for (const ch of s) h = (h * 31 + ch.codePointAt(0)) >>> 0; return h.toString(36); };
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export function render(list, ctx) {
  const ui = UI[ctx.lang];
  const ids = list.map((b) => `kc-episode-${idOf(b.steps.map((s) => s.prompt).join('\n'))}`);
  const tabs = list.map((b, i) => `<button type="button" class="kc-episode-tab" role="tab" id="${ids[i]}-tab" aria-controls="${ids[i]}" aria-selected="${i === 0}"${i ? ' tabindex="-1"' : ''}><span class="kc-episode-num">${String(i + 1).padStart(2, '0')}</span><span class="kc-episode-name">${ctx.t(ctx.l(b.title), { last: false })}</span></button>`).join('');
  const panels = list.map((b, i) => {
    const [before, after, ...refs] = ctx.slots(b);
    let r = 0;
    const steps = b.steps.map((st) => {
      const own = (st.refs || []).map(() => refs[r++]);
      const figs = own.map((s) => `<figure class="kc-ref">${ctx.picture(s, { desktop: 2, phone: 2, base: 3 }, { outline: false })}</figure>`).join('');
      return `<div class="kc-step"><pre class="kc-prompt">${esc(st.prompt)}</pre>${figs ? `<div class="kc-refs">${figs}</div>` : ''}</div>`;
    }).join('');
    const d = `${ids[i]}-prompt`;
    return `<div class="kc-episode" role="tabpanel" id="${ids[i]}" aria-labelledby="${ids[i]}-tab"${i ? ' hidden' : ''}>
<div class="kc-episode-copy">
<div class="kc-episode-note"><p class="kc-episode-label">${ui.problem}</p><p class="kc-episode-text">${ctx.t(ctx.l(b.problem))}</p></div>
<div class="kc-episode-note"><p class="kc-episode-label">${ui.method}</p><p class="kc-episode-text">${ctx.t(ctx.l(b.method))}</p></div>
<button type="button" class="kc-action" data-drawer="${d}" aria-haspopup="dialog"><span>${ui.prompt}</span></button>
</div>
${compare(before, after, ui, ctx, { desktop: 4, phone: 6, base: 12 })}
<dialog class="kc-drawer" id="${d}" aria-labelledby="${d}-title">
<div class="kc-drawer-head"><h4 class="kc-drawer-title" id="${d}-title">${ctx.t(ctx.l(b.title), { last: false })} · ${ui.prompt}</h4><button type="button" class="kc-drawer-close" aria-label="${ui.close}"><span aria-hidden="true">✕</span></button></div>
<div class="kc-drawer-body">${steps}</div>
</dialog>
</div>`;
  }).join('\n');
  return `<div class="kc-episodes${ctx.cls}">
<div class="kc-episode-tabs" role="tablist" aria-label="${ui.tabs}">${tabs}</div>
${panels}
</div>`;
}
