/*
 * Accordion (owner of its behaviour; reusable block, task 22).
 * Markup: scripts/content/case-components.mjs. Styles: styles/case-accordion.css.
 *
 * The page's layout says what it wants with the custom property --kc-accordion: `text` leaves a heading over its open
 * text; anything else makes folding rows (heading = button with aria-expanded, the pattern of W3C WAI-ARIA APG,
 * Accordion). Every row starts closed, rows open independently, and a row keeps its state when the layout changes
 * back and forth. Checked whenever the item changes width.
 */
(function () {
  "use strict";
  const items = Array.from(document.querySelectorAll("[data-kc-acc-item]")).map((item) => ({
    item,
    head: item.querySelector("[data-kc-acc-head]"),
    panel: item.querySelector("[data-kc-acc-panel]"),
    button: null,
    open: false,
  })).filter((entry) => entry.head && entry.panel);
  if (!items.length) return;

  function fold(entry) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "kc-acc-row";
    button.setAttribute("aria-controls", entry.panel.id);
    const words = document.createElement("span");
    words.append(...entry.head.childNodes);
    const sign = document.createElement("span");
    sign.className = "kc-acc-sign";
    sign.setAttribute("aria-hidden", "true");
    button.append(words, sign);
    button.addEventListener("click", () => { entry.open = !entry.open; show(entry); });
    entry.head.append(button);
    entry.button = button;
    entry.item.setAttribute("data-kc-acc-folds", "");
    show(entry);
  }
  function show(entry) {
    entry.button.setAttribute("aria-expanded", String(entry.open));
    entry.panel.hidden = !entry.open;
  }
  function unfold(entry) {
    const words = entry.button.firstElementChild;
    entry.head.replaceChildren(...words.childNodes);
    entry.button = null;
    entry.item.removeAttribute("data-kc-acc-folds");
    entry.panel.hidden = false;
  }
  function apply() {
    items.forEach((entry) => {
      const rows = getComputedStyle(entry.item).getPropertyValue("--kc-accordion").trim() !== "text";
      if (rows && !entry.button) fold(entry);
      else if (!rows && entry.button) unfold(entry);
    });
  }

  // A layout change shows as a change of width (the layouts are chosen by container width) or of the page profile.
  if (window.ResizeObserver) {
    const observer = new ResizeObserver(apply);
    items.forEach((entry) => observer.observe(entry.item));
  }
  window.addEventListener("resize", apply);
  document.addEventListener("kc:profile", apply);
  apply();
})();
