// Markup of three reusable interface blocks of the case pages (task 22): the before/after slider, the accordion and
// the side window. Nothing here knows which case block uses them: texts, images and ids come from the caller.
// Each block has its own stylesheet (styles/case-<name>.css) and, for behaviour, its own script
// (scripts/case/<name>.js), loaded only by pages that use it (scripts/content/build.mjs).
// The markup is complete without JavaScript: both photos, every text and the window's content are on the page; the
// scripts add the line, the folding rows and the window.

const ARROWS = '<svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M3 10h14M7 6l-4 4 4 4M13 6l4 4-4 4"/></svg>';

/**
 * Before/after slider: one 3:4 frame (`ratio: "16:9"` makes it a horizontal frame; Greenly, 2026-12-04), "before" left of the line, "after" right of it.
 * `before` and `after` are the finished contents of each layer (an <img> or a placeholder), `labels` the two visible
 * words, `name` the accessible name of the range input, `style` extra custom properties of the root (--cmp-cap, the
 * focus points).
 */
export function compareMarkup({ before, after, labels, name, style = '', ratio, rootAttrs = '', esc, attr }) {
  const layer = (key, side) => `<div class="kc-compare-layer kc-compare-layer--${key}"${side.attrs ?? ''}${side.style ? ` style="${side.style}"` : ''}>${side.html}`
    + `<p class="kc-compare-tag"${side.lang ? ` lang="${side.lang}"` : ''}>${esc(labels[key])}</p></div>`;
  return `<div class="kc-compare"${ratio ? ` data-ratio="${ratio}"` : ''}${rootAttrs}${style ? ` style="${style}"` : ''} data-kc-compare>`
    + `<input type="range" class="kc-compare-range" min="0" max="100" step="1" value="50" aria-label="${attr(name)}" data-kc-compare-range hidden>`
    + `<div class="kc-compare-stage" data-kc-compare-stage>${layer('before', before)}${layer('after', after)}`
    + `<span class="kc-compare-line" aria-hidden="true" data-kc-compare-line hidden><span class="kc-compare-handle">${ARROWS}</span></span>`
    + `</div></div>`;
}

/**
 * Accordion: rows of a heading and a panel. In the markup every panel is open and the heading is plain text; the
 * script turns a heading into a button where the layout asks for folding rows (custom property --kc-accordion).
 * `items` = [{id, head: html, headAttrs, panel: html}].
 */
export function accordionMarkup(items) {
  return items.map(item => `<div class="kc-acc-item" data-kc-acc-item>`
    + `<p class="kc-case-label kc-acc-head"${item.headAttrs ?? ''} data-kc-acc-head>${item.head}</p>`
    + `<div class="kc-acc-panel" id="${item.id}" data-kc-acc-panel>${item.panel}</div></div>`).join('');
}

/**
 * Side window: a row that opens it and the <dialog> itself. Without JavaScript the row is hidden and the dialog's
 * content stands in the page. `label` is the row's visible word, `title` the window's heading (html), `closeName`
 * the accessible name of the close button, `body` the content (html).
 */
export function drawerMarkup({ id, label, labelAttrs = '', title, closeName, body, attr }) {
  return `<button type="button" class="kc-acc-row kc-drawer-row" aria-haspopup="dialog" aria-controls="${id}" data-kc-drawer-open hidden>`
    + `<span${labelAttrs}>${label}</span><span class="kc-acc-sign" aria-hidden="true"></span></button>`
    + `<dialog class="kc-drawer" id="${id}" aria-labelledby="${id}-title" data-kc-drawer>`
    + `<div class="kc-drawer-sheet"><div class="kc-drawer-head"><h4 class="kc-drawer-title" id="${id}-title">${title}</h4>`
    + `<button type="button" class="kc-drawer-close" aria-label="${attr(closeName)}" data-kc-drawer-close hidden><span aria-hidden="true">✕</span></button></div>`
    + `<div class="kc-drawer-body" data-kc-drawer-body>${body}</div></div></dialog>`;
}
