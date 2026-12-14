/* Episodes of AI (step 4.3г): tabs (click, arrows, Home, End) show one episode at a time; below 500 the range over
   «Avant / Après» moves the curtain (it overrides --media-compare-start on its stage). */
(function () {
  document.querySelectorAll('.kc-episode-tabs').forEach(function (list) {
    var tabs = [].slice.call(list.querySelectorAll('[role="tab"]'));
    function pick(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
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
  document.querySelectorAll('.kc-compare-range').forEach(function (r) {
    var stage = r.parentElement.querySelector('.kc-compare-stage');
    r.addEventListener('input', function () { stage.style.setProperty('--media-compare-start', r.value + '%');   // the token of the start, overridden on this stage only });
  });
})();
