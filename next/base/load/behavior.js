/* Loading order of every page (step 4.4б, decisions of Kamila 14-12; one rule of the base for every case).
   1. The first screen first: the poster of the cover (the one image with fetchpriority="high") loads and is painted;
      only then window.kcFirstScreen resolves. A page without such an image resolves at once.
   2. Images below the first screen: the build writes them with a placeholder of the same proportion and the real
      files in data-src / data-srcset (next/scripts/build.mjs, picture). After the first screen, an image gets its files
      when it comes within --media-defer-ahead of the window (tokens.json). Without scripts the <noscript> copy shows.
   The loop of the cover waits for window.kcFirstScreen too (blocks/hero-reveal/behavior.js).
   3. window.kcStyled resolves when every stylesheet of the page is loaded (No 119, 19-12): on a first visit Safari can run
      the deferred script.js before style.css is applied; a script that reads a token or measures the layout waits for it
      (next/base/motion/behavior.js). This script comes before motion/behavior.js in script.js (next/scripts/build.mjs). */
(function () {
  'use strict';
  window.kcStyled = new Promise(function (done) {
    var left = [].slice.call(document.querySelectorAll('link[rel="stylesheet"]')).filter(function (l) { return !l.sheet; });
    if (!left.length) { done(); return; }
    left.forEach(function (l) {
      function one() { left = left.filter(function (x) { return x !== l; }); if (!left.length) done(); }
      l.addEventListener('load', one, { once: true });
      l.addEventListener('error', one, { once: true });
    });
  });
  var poster = document.querySelector('img[fetchpriority="high"]');
  window.kcFirstScreen = new Promise(function (done) {
    function painted() { requestAnimationFrame(function () { requestAnimationFrame(done); }); }
    function ready() { if (poster.decode) poster.decode().then(painted, painted); else painted(); }
    if (!poster) { done(); return; }
    if (poster.complete) ready();
    else { poster.addEventListener('load', ready); poster.addEventListener('error', painted); }
  });

  var later = [].slice.call(document.querySelectorAll('img[data-src]'));
  if (!later.length) return;
  function show(img) {
    var pic = img.parentNode;
    if (pic && pic.nodeName === 'PICTURE') [].slice.call(pic.querySelectorAll('source[data-srcset]')).forEach(function (s) {
      s.srcset = s.getAttribute('data-srcset'); s.removeAttribute('data-srcset');
    });
    if (img.hasAttribute('data-srcset')) { img.srcset = img.getAttribute('data-srcset'); img.removeAttribute('data-srcset'); }
    img.src = img.getAttribute('data-src'); img.removeAttribute('data-src');
  }
  Promise.all([window.kcFirstScreen, window.kcStyled]).then(function () {
    if (typeof IntersectionObserver !== 'function') { later.forEach(show); return; }
    var ahead = getComputedStyle(document.documentElement).getPropertyValue('--media-defer-ahead').trim();
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); show(e.target); } });
    }, { rootMargin: ahead });
    later.forEach(function (img) { io.observe(img); });
  });
})();
