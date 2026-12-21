/* Window «Prompt» (step 4.3г): a row with data-drawer opens the <dialog> it names; the close button, Esc and a click on
   the darkened page close it. The line under the head shows once the text is scrolled (as in the lab). */
(function () {
  document.addEventListener('click', function (e) {
    var open = e.target.closest('[data-drawer]');
    if (open) { var d = document.getElementById(open.getAttribute('data-drawer')); if (d && !d.open) d.showModal(); return; }
    var close = e.target.closest('.kc-drawer-close');
    if (close) { close.closest('dialog').close(); return; }
    if (e.target.matches && e.target.matches('dialog.kc-drawer')) e.target.close();   // a click outside the sheet lands on the dialog itself
  });
  document.querySelectorAll('.kc-drawer-body').forEach(function (b) {
    b.addEventListener('scroll', function () { b.closest('dialog').toggleAttribute('data-scrolled', b.scrollTop > 0); }, { passive: true });
  });
})();
