/* Loops on the cards «Continuer» (step 4.7, decision of Kamila 16-12, No 55): a card of a case plays the loop of the cover of
   that case, the very files of that cover (one file by the width of the window: the wide one from data-wide-from, 500 from
   tokens.json, the tall one below; a .webm first and a .mp4 after it), so nothing new is downloaded when the visitor has seen
   that cover. A loop loads only after the first screen (window.kcFirstScreen), when its card comes within
   --media-defer-ahead of the window, as the images below the first screen; it plays only while the card is on the screen.
   With «reduce motion» no file loads and the picture stays; when the setting changes, the loop stops and hides, or starts
   again. Without this script the picture stays. A card without a case page (Tour de parole) has no loop. */
(function () {
  'use strict';
  var loops = [].slice.call(document.querySelectorAll('video[data-card-loop]'));
  if (!loops.length || !window.matchMedia || typeof IntersectionObserver !== 'function') return;
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');
  var near = new Map(), seen = new Map(), kind = new Map();
  function load(v) {
    var k = window.matchMedia(v.getAttribute('data-wide-from')).matches ? 'wide' : 'tall';
    if (kind.get(v) === k) return;
    kind.set(v, k);
    while (v.firstChild) v.removeChild(v.firstChild);
    [['webm', 'video/webm'], ['mp4', 'video/mp4']].forEach(function (x) {
      var s = document.createElement('source');
      s.src = v.getAttribute('data-' + k + '-' + x[0]);
      s.type = x[1];
      v.appendChild(s);
    });
    v.load();
  }
  function update(v) {
    if (still.matches) { v.pause(); v.removeAttribute('data-playing'); return; }
    if (near.get(v)) load(v);
    if (!seen.get(v) || !kind.get(v)) { v.pause(); return; }
    var p = v.play();
    if (p && typeof p.catch === 'function') p.catch(function () {});
  }
  loops.forEach(function (v) {
    v.muted = true;
    v.addEventListener('playing', function () { v.setAttribute('data-playing', ''); });
    v.addEventListener('error', function () { v.removeAttribute('data-playing'); }, true);
  });
  (window.kcFirstScreen || Promise.resolve()).then(function () {
    var ahead = getComputedStyle(document.documentElement).getPropertyValue('--media-defer-ahead').trim();
    var ioNear = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { near.set(e.target, true); update(e.target); } });
    }, { rootMargin: ahead });
    var ioSeen = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { seen.set(e.target, e.isIntersecting); update(e.target); });
    });
    loops.forEach(function (v) { ioNear.observe(v); ioSeen.observe(v); });
    still.addEventListener('change', function () { loops.forEach(update); });
  });
})();
