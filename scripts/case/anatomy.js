/*
 * Anatomy of a prompt (owner of its behaviour; task 11, Kamila 2026-12-03).
 * Markup: scripts/content/case-blocks.mjs ("prompt-anatomy"). Styles: styles/case-prompt.css.
 *
 * THE RULE: a column beside a photo never runs lower than the bottom of the photo. While the column stands beside the frame, the
 * last rows of its table are moved into the side window, in front of the full prompt, until the column is no taller than the
 * frame; the row that opens the window then stands on the bottom line of the frame. When the column stands under the frame (a
 * phone, a narrow tablet) every row stays where it is. Without this script every row and the prompt are in the page.
 */
(function () {
  "use strict";
  const roots = Array.from(document.querySelectorAll("[data-kc-anat]"));
  if (!roots.length) return;

  function fit(root) {
    const frame = root.querySelector(".kc-case-frame");
    const col = root.querySelector("[data-kc-anat-col]");
    const table = root.querySelector("[data-kc-anat-rows]");
    const extra = root.querySelector("[data-kc-anat-extra]");
    if (!frame || !col || !table || !extra) return;
    // Start from the full table: every row back in its place, in the order of the markup.
    Array.from(extra.children).forEach((row) => table.appendChild(row));
    extra.hidden = true;
    col.removeAttribute("data-kc-fit");
    col.style.removeProperty("--anat-h");
    const f = frame.getBoundingClientRect();
    const c = col.getBoundingClientRect();
    if (!(f.height > 0) || c.left < f.right - 1) return; // the column stands under the frame
    col.setAttribute("data-kc-fit", "");
    col.style.setProperty("--anat-h", "0px");
    while (col.getBoundingClientRect().height > f.height + 0.5 && table.lastElementChild) {
      extra.insertBefore(table.lastElementChild, extra.firstChild);
      extra.hidden = false;
    }
    col.style.setProperty("--anat-h", f.height + "px");
  }

  const run = () => roots.forEach(fit);
  run();
  window.addEventListener("load", run);
  window.addEventListener("resize", run);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(run);
  if (typeof ResizeObserver === "function") {
    const observer = new ResizeObserver(run);
    roots.forEach((root) => { const frame = root.querySelector(".kc-case-frame"); if (frame) observer.observe(frame); });
  }
})();
