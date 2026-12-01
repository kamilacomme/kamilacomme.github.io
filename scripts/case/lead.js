/* Opening statement of a case page (block "lead", styles/case-lead.css): the words come up one by one with the scroll.
   Page not pinned; a word that has come up stays; progress = how far the paragraph has travelled from the lower part
   of the window towards its upper third. Does nothing with prefers-reduced-motion (the text stays complete). */
(function () {
  'use strict';
  var lead = document.querySelector('[data-kc-lead]');
  if (!lead) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduce && reduce.matches) return;
  var words = Array.prototype.slice.call(lead.querySelectorAll('.kc-case-lead-word'));
  if (!words.length) return;
  document.documentElement.classList.add('kc-lead-on');
  var shown = 0, queued = false;
  function update() {
    queued = false;
    var rect = lead.getBoundingClientRect();
    var h = window.innerHeight || document.documentElement.clientHeight;
    var start = h * 0.9, end = h * 0.35; // the top of the paragraph moves from 90% to 35% of the window height
    var progress = Math.min(1, Math.max(0, (start - rect.top) / Math.max(1, start - end + rect.height * 0.5)));
    var count = Math.round(progress * words.length);
    for (; shown < count; shown += 1) words[shown].setAttribute('data-on', '');
  }
  function request() { if (!queued) { queued = true; window.requestAnimationFrame(update); } }
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request);
  if (reduce && reduce.addEventListener) reduce.addEventListener('change', function () {
    if (reduce.matches) { document.documentElement.classList.remove('kc-lead-on'); }
    else { document.documentElement.classList.add('kc-lead-on'); request(); }
  });
  update();
})();
