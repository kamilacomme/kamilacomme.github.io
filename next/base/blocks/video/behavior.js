/* Loops of the block video (variant loop, step 4.6; as the loop of the cover, blocks/hero-reveal/behavior.js).
   A loop gets its file only after the first screen (window.kcFirstScreen, next/base/load/behavior.js), when it comes near the
   window and its poster has its file; it is shown and plays only while on the screen. With «reduce motion» no file loads and
   the poster stays; when the setting changes, the loop stops and hides, or starts again. Without this script the poster stays.
   The tall videos (variant inline) load when the visitor presses play (preload none, controls). Chrome paints a dark box over
   the poster picture under a video with controls and no poster of its own, so once the picture has its file the video gets the
   same file as its poster (from the cache, no second download), as the poster of the lab. */
(function () {
  'use strict';
  [].slice.call(document.querySelectorAll('.kc-clip-tall video')).forEach(function (v) {
    var img = v.parentNode.querySelector('img.kc-frame');
    if (!img) return;
    function give() { if (img.currentSrc && !img.hasAttribute('data-src')) v.poster = img.currentSrc; }
    if (img.complete) give();
    img.addEventListener('load', give);
  });
  var loops = [].slice.call(document.querySelectorAll('video[data-loop]'));
  if (!loops.length || !window.matchMedia || typeof IntersectionObserver !== 'function') return;
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');
  var seen = new Map();
  function posterReady(v) {
    var img = v.parentNode.querySelector('img.kc-frame');
    return !img || (!img.hasAttribute('data-src') && img.complete);
  }
  function update(v) {
    if (still.matches || !seen.get(v)) { v.pause(); if (still.matches) v.removeAttribute('data-playing'); return; }
    if (!posterReady(v)) return;
    if (!v.getAttribute('src')) { v.src = v.getAttribute('data-src'); }
    var p = v.play();
    if (p && typeof p.catch === 'function') p.catch(function () {});
  }
  loops.forEach(function (v) {
    v.muted = true;
    v.addEventListener('playing', function () { v.setAttribute('data-playing', ''); });
    v.addEventListener('error', function () { v.removeAttribute('data-playing'); });
    var img = v.parentNode.querySelector('img.kc-frame');
    if (img) img.addEventListener('load', function () { update(v); });
  });
  (window.kcFirstScreen || Promise.resolve()).then(function () {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { seen.set(e.target, e.isIntersecting); update(e.target); });
    });
    loops.forEach(function (v) { io.observe(v); });
    still.addEventListener('change', function () { loops.forEach(update); });
  });
})();
