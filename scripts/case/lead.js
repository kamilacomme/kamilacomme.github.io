/* Opening statement of a case page (block "lead", styles/case-lead.css): the words follow the scroll in both
   directions. Progress is computed again on every update from the position of the paragraph: 0 when its top is at 90%
   of the window height, 1 at 35%, clamped to 0..1. Word i of N has opacity 0.5 + 0.5 x clamp(progress x N - i, 0, 1):
   scrolling down brings the words up from the first to the last, scrolling up fades them from the last to the first.
   A paragraph already above that line (restored scroll, anchor link) is complete. The page is not pinned and nothing
   but opacity changes, so the layout never moves. Does nothing with prefers-reduced-motion (the text stays complete). */
(function () {
  'use strict';
  var lead = document.querySelector('[data-kc-lead]');
  if (!lead) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduce && reduce.matches) return;
  var words = Array.prototype.slice.call(lead.querySelectorAll('.kc-case-lead-word')); // cached once
  var n = words.length;
  if (!n) return;
  var shown = new Array(n), queued = false, active = false;
  function paint(value) { // value: opacity per word, written only when it changed
    for (var i = 0; i < n; i += 1) {
      var o = 0.5 + 0.5 * Math.min(1, Math.max(0, value * n - i));
      if (shown[i] !== o) { shown[i] = o; words[i].style.opacity = o; }
    }
  }
  function update() {
    queued = false;
    if (!active) return;
    var h = window.innerHeight || document.documentElement.clientHeight;
    var progress = (0.9 * h - lead.getBoundingClientRect().top) / (0.55 * h);
    paint(Math.min(1, Math.max(0, progress)));
  }
  function request() { if (!queued) { queued = true; window.requestAnimationFrame(update); } }
  function start() { active = true; document.documentElement.classList.add('kc-lead-on'); update(); }
  function stop() {
    active = false;
    document.documentElement.classList.remove('kc-lead-on');
    words.forEach(function (w) { w.style.opacity = ''; });
    shown = new Array(n);
  }
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request);
  if (reduce && reduce.addEventListener) reduce.addEventListener('change', function () { if (reduce.matches) stop(); else start(); });
  start();
})();
