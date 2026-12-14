// Curtain «before / after» (part compare, step 4.5): the markup shared by ai-episode (below 500) and image-pair, variant slider.
// before, after: slots of next/scripts/media.mjs; ui: the words of the plates and of the range in the language of the page.
export const HANDLE = '<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false"><path d="M3 10h14M6 7l-3 3 3 3M14 7l3 3-3 3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
export const UI = {
  fr: { before: 'Avant', after: 'Après', curtain: 'Avant / après' },
  en: { before: 'Before', after: 'After', curtain: 'Before / after' },
};
export function compare(before, after, ui, picture, spans) {
  return `<div class="kc-compare">
<div class="kc-compare-stage">
<figure class="kc-compare-layer kc-compare-before">${picture(before, spans)}<p class="kc-compare-tag">${ui.before}</p></figure>
<figure class="kc-compare-layer kc-compare-after">${picture(after, spans)}<p class="kc-compare-tag">${ui.after}</p></figure>
<span class="kc-compare-line" aria-hidden="true"><span class="kc-compare-handle">${HANDLE}</span></span>
</div>
<input class="kc-compare-range" type="range" min="0" max="100" value="50" aria-label="${ui.curtain}">
</div>`;
}
