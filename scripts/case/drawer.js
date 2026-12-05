/*
 * Side window (owner of its behaviour; reusable block, task 22).
 * Markup: scripts/content/case-components.mjs. Styles: styles/case-drawer.css.
 *
 * A native modal <dialog> (showModal: focus stays inside, the page behind is inert, Escape closes). It closes with ✕,
 * Escape or a click on the shade; focus returns to the row that opened it; the page behind does not scroll.
 * A browser without <dialog>, like a page without JavaScript, keeps the content in the page.
 */
(function () {
  "use strict";
  const dialogs = Array.from(document.querySelectorAll("dialog[data-kc-drawer]"));
  if (!dialogs.length || typeof dialogs[0].showModal !== "function") return;
  const root = document.documentElement;

  dialogs.forEach((dialog) => {
    const opener = document.querySelector('[data-kc-drawer-open][aria-controls="' + dialog.id + '"]');
    const close = dialog.querySelector("[data-kc-drawer-close]");
    const body = dialog.querySelector("[data-kc-drawer-body]");
    if (!opener || !close || !body) return;
    dialog.setAttribute("data-kc-drawer-ready", "");
    opener.hidden = false;
    close.hidden = false;

    // A content that scrolls can be reached and scrolled with the keyboard.
    const reach = () => {
      if (body.scrollHeight > body.clientHeight + 1) body.setAttribute("tabindex", "0");
      else body.removeAttribute("tabindex");
    };
    opener.addEventListener("click", (event) => {
      if (dialog.open) return;
      // event.detail is 0 for Enter / Space, more for a touch or a click: only the keyboard gets the focus ring.
      dialog.toggleAttribute("data-kc-pointer", event.detail !== 0);
      root.classList.add("kc-drawer-lock");
      dialog.showModal();
      body.scrollTop = 0;
      reach();
      close.focus();
    });
    dialog.addEventListener("keydown", () => dialog.removeAttribute("data-kc-pointer"));
    close.addEventListener("click", () => dialog.close());
    // The shade belongs to the dialog element: a press that starts and ends outside the sheet closes the window.
    const outside = (event) => {
      const box = dialog.getBoundingClientRect();
      return event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom;
    };
    let pressedOutside = false;
    dialog.addEventListener("pointerdown", (event) => { pressedOutside = event.target === dialog && outside(event); });
    dialog.addEventListener("click", (event) => {
      if (pressedOutside && event.target === dialog && outside(event)) dialog.close();
      pressedOutside = false;
    });
    dialog.addEventListener("close", () => {
      if (!dialogs.some((other) => other.open)) root.classList.remove("kc-drawer-lock");
      opener.focus({ preventScroll: true });
    });
    window.addEventListener("resize", () => { if (dialog.open) reach(); });
    // Images inside load after the window opens and make the content longer.
    body.addEventListener("load", () => { if (dialog.open) reach(); }, true);
  });
})();
