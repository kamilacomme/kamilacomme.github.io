/* Opening statement of a case page (block "lead", styles/case-lead.css): the words follow the scroll in both
   directions. Progress is computed again on every update from the position of the paragraph: 0 when its top is at 90%
   of the window height, 1 at 35%, clamped to 0..1. Word i of N has opacity 0.5 + 0.5 x clamp(progress x N - i, 0, 1):
   scrolling down brings the words up from the first to the last, scrolling up fades them from the last to the first.
   A paragraph already above that line (restored scroll, anchor link) is complete. The page is not pinned and nothing
   but opacity changes, so the layout never moves. Does nothing with prefers-reduced-motion (the text stays complete). */
(function () {
  'use strict';
  // Every lead on the page: the opening statement and, since task 11, the quotation of a prompt (block "quote").
  var leads = Array.prototype.slice.call(document.querySelectorAll('[data-kc-lead]'));
  if (!leads.length) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduce && reduce.matches) return;
  var states = leads.map(function (lead) {
    var words = Array.prototype.slice.call(lead.querySelectorAll('.kc-case-lead-word')); // cached once
    return { lead: lead, words: words, n: words.length, shown: new Array(words.length) };
  }).filter(function (st) { return st.n; });
  if (!states.length) return;
  var queued = false, active = false;
  function paint(st, value) { // value: opacity per word, written only when it changed
    for (var i = 0; i < st.n; i += 1) {
      var o = 0.5 + 0.5 * Math.min(1, Math.max(0, value * st.n - i));
      if (st.shown[i] !== o) { st.shown[i] = o; st.words[i].style.opacity = o; }
    }
  }
  function update() {
    queued = false;
    if (!active) return;
    var h = window.innerHeight || document.documentElement.clientHeight;
    states.forEach(function (st) {
      var progress = (0.9 * h - st.lead.getBoundingClientRect().top) / (0.55 * h);
      paint(st, Math.min(1, Math.max(0, progress)));
    });
  }
  function request() { if (!queued) { queued = true; window.requestAnimationFrame(update); } }
  function start() { active = true; document.documentElement.classList.add('kc-lead-on'); update(); }
  function stop() {
    active = false;
    document.documentElement.classList.remove('kc-lead-on');
    states.forEach(function (st) { st.words.forEach(function (w) { w.style.opacity = ''; }); st.shown = new Array(st.n); });
  }
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request);
  if (reduce && reduce.addEventListener) reduce.addEventListener('change', function () { if (reduce.matches) stop(); else start(); });
  start();
})();
