/* Episodes of AI (step 4.3г): tabs (click, arrows, Home, End) show one episode at a time; the chosen one fades in (step 4.7). The curtain «Avant / Après»
   below 500 is the part compare (next/base/parts/compare/behavior.js, step 4.5). */
(function () {
  document.querySelectorAll('.kc-episode-tabs').forEach(function (list) {
    var tabs = [].slice.call(list.querySelectorAll('[role="tab"]'));
    function pick(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab, panel = document.getElementById(t.getAttribute('aria-controls'));
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        panel.hidden = !on;
        panel.toggleAttribute('data-motion-in', on);   // step 4.7: the episode chosen by the visitor fades in (style.css); never on load
      });
      if (focus) tab.focus();
    }
    list.addEventListener('click', function (e) { var t = e.target.closest('[role="tab"]'); if (t) pick(t, false); });
    list.addEventListener('keydown', function (e) {
      var i = tabs.indexOf(document.activeElement); if (i < 0) return;
      var k = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (k === undefined) return;
      e.preventDefault();
      pick(tabs[(k + tabs.length) % tabs.length], true);
    });
  });
})();
