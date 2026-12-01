/*
 * Before/after slider (owner of its behaviour; reusable block, task 22).
 * Markup: scripts/content/case-components.mjs. Styles: styles/case-compare.css.
 *
 * - Mouse and pen: press anywhere and drag, or click.
 * - Touch: a sideways swipe moves the line (it takes the pointer only after 6px of movement that is more sideways than
 *   up or down); an up or down swipe is left to the page (touch-action: pan-y). A short tap moves the line to the
 *   tapped point, so dragging is never required (WCAG 2.2, 2.5.7).
 * - Keyboard: the range input (arrows, Page Up / Down, Home / End).
 */
(function () {
  "use strict";
  const SLOP = 6; // px a finger moves before it counts as a swipe

  function setup(root) {
    const stage = root.querySelector("[data-kc-compare-stage]");
    const range = root.querySelector("[data-kc-compare-range]");
    const line = root.querySelector("[data-kc-compare-line]");
    if (!stage || !range || !line) return;

    const set = (value) => {
      const pos = Math.min(100, Math.max(0, value));
      root.style.setProperty("--compare-pos", pos.toFixed(2) + "%");
      range.value = String(Math.round(pos));
    };
    const toPointer = (event) => {
      const box = stage.getBoundingClientRect();
      if (box.width) set(((event.clientX - box.left) / box.width) * 100);
    };

    // One pointer at a time: {id, x, y, dragging, moved}.
    let press = null;
    const end = () => { press = null; };

    stage.addEventListener("pointerdown", (event) => {
      if (press || !event.isPrimary || (event.pointerType === "mouse" && event.button !== 0)) return;
      press = { id: event.pointerId, x: event.clientX, y: event.clientY, dragging: false, moved: false };
      if (event.pointerType !== "touch") {
        event.preventDefault(); // no text selection or image drag
        press.dragging = true;
        stage.setPointerCapture(event.pointerId);
        toPointer(event);
      }
    });
    stage.addEventListener("pointermove", (event) => {
      if (!press || event.pointerId !== press.id) return;
      if (!press.dragging) {
        const dx = Math.abs(event.clientX - press.x), dy = Math.abs(event.clientY - press.y);
        if (Math.max(dx, dy) <= SLOP) return;
        press.moved = true;
        if (dx <= dy) return; // up or down: the page's gesture
        press.dragging = true;
        stage.setPointerCapture(event.pointerId);
      }
      toPointer(event);
    });
    stage.addEventListener("pointerup", (event) => {
      if (!press || event.pointerId !== press.id) return;
      if (!press.dragging && !press.moved) toPointer(event); // a short tap
      end();
    });
    stage.addEventListener("pointercancel", end);
    // A touch is first captured by the element under the finger; only the loss of the frame's own capture ends a drag.
    stage.addEventListener("lostpointercapture", (event) => { if (event.target === stage && press && event.pointerId === press.id) end(); });
    stage.addEventListener("dragstart", (event) => event.preventDefault());
    range.addEventListener("input", () => set(Number(range.value)));

    root.setAttribute("data-kc-compare-ready", "");
    range.hidden = false;
    line.hidden = false;
    set(Number(range.defaultValue || 50));
  }

  document.querySelectorAll("[data-kc-compare]").forEach(setup);
})();
