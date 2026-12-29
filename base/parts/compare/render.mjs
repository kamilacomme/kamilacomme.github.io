// Curtain «before / after» (part compare, step 4.5): the markup shared by ai-episode (below 500) and image-pair, variant slider.
// before, after: slots of scripts/cases/media.mjs; ui: the words of the plates and of the range in the language of the page;
// ctx: picture and tone of scripts/cases/build.mjs. Tone (step 4.6, Kamila 14-12, No 69): a plate follows the brightness of its
// own picture, the handle and the line follow both pictures together; measured by scripts/cases/images.mjs, no field in the data.
export const HANDLE = '<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false"><path d="M3 10h14M6 7l-3 3 3 3M14 7l3 3-3 3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
export const UI = {
  fr: { before: 'Avant', after: 'Après', curtain: 'Avant / après' },
  en: { before: 'Before', after: 'After', curtain: 'Before / after' },
};
export function compare(before, after, ui, ctx, spans) {
  const pic = (s) => ctx.picture(s, spans, { outline: false });    // no outline in the curtain (as in the lab, No 78)
  return `<div class="kc-compare kc-tone-${ctx.tone(before, after)}">
<div class="kc-compare-stage">
<figure class="kc-compare-layer kc-compare-before kc-tone-${ctx.tone(before)}">${pic(before)}<p class="kc-tag kc-compare-tag">${ui.before}</p></figure>
<figure class="kc-compare-layer kc-compare-after kc-tone-${ctx.tone(after)}">${pic(after)}<p class="kc-tag kc-compare-tag">${ui.after}</p></figure>
<span class="kc-compare-line" aria-hidden="true"><span class="kc-compare-handle">${HANDLE}</span></span>
</div>
<input class="kc-compare-range" type="range" min="0" max="100" value="50" aria-label="${ui.curtain}">
</div>`;
}
