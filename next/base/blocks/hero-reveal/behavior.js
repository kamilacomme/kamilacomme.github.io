/* Loop of the cover (block hero-reveal, step 4.3г; as the loop of the lab and of the site now).
   One file loads, by the width of the window: the wide one from the media query of data-wide-from (500, from tokens.json),
   the tall one below; a .webm first and a .mp4 after it. The file loads only after the poster of the cover is shown (next/base/load/behavior.js, step 4.4б) and when the cover is on the screen, and the loop plays
   only there. With «reduce motion» no file loads and the poster (the photo under the video) stays; when the setting changes,
   the loop stops and hides, or starts again. Without this script the poster stays. */
(function () {
  'use strict';
  var video = document.querySelector('video[data-wide-from]');
  if (!video || !window.matchMedia || typeof IntersectionObserver !== 'function') return;
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');
  var wide = window.matchMedia(video.getAttribute('data-wide-from'));
  var seen = false, kind = '';
  function load() {
    var k = wide.matches ? 'wide' : 'tall';
    if (k === kind) return;
    kind = k;
    while (video.firstChild) video.removeChild(video.firstChild);
    [['webm', 'video/webm'], ['mp4', 'video/mp4']].forEach(function (x) {
      var s = document.createElement('source');
      s.src = video.getAttribute('data-' + k + '-' + x[0]);
      s.type = x[1];
      video.appendChild(s);
    });
    video.load();
  }
  function update() {
    video.hidden = still.matches;
    if (still.matches || !seen) { video.pause(); return; }
    load();
    var p = video.play();
    if (p && typeof p.catch === 'function') p.catch(function () {});
  }
  video.muted = true;
  video.addEventListener('error', function () { video.hidden = true; }, true);
  // the loop loads only after the poster (step 4.4б, decision of Kamila 14-12): the poster is the first screen, the loop comes after it
  (window.kcFirstScreen || Promise.resolve()).then(function () {
    new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; update(); }).observe(video);
    wide.addEventListener('change', update);
    still.addEventListener('change', update);
    update();
  });
})();
