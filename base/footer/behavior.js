/* Footer: the curtain of the old footer, carried over as it is (Kamila 22-12, No 136: the old look stays until the new home page).
   The cloth itself is curtain-cloth.js of the site (three.js, the same file the home page uses), copied by the build to media/footer/.
   Here is only what the old scripts/footer/site-footer.js did around it, with its numbers: load near the footer, close with the scroll
   (shut when 80 % of the footer is in the window), slow gusts on a touch screen. Without it, or without the network, the footer is black.
   «Reduce motion»: the cloth itself draws still frames and does not wave. */
(function () {
  var foot = document.querySelector('.kc-footer'), box = foot && foot.querySelector('[data-curtain]');
  if (!box || !('IntersectionObserver' in window)) return;
  var cloth = null, asked = false, near = false, raf = 0, time = 0, last = 0, gust = null;
  var touch = window.matchMedia('(pointer: coarse)'), reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  function close() {
    if (!cloth) return;
    var r = foot.getBoundingClientRect();
    var t = Math.min(1, Math.max(0, (window.innerHeight - r.top) / Math.max(1, r.height)));
    var p = Math.min(1, Math.max(0, (t - 0.02) / 0.78));
    cloth.progress = p * p * (3 - 2 * p);
  }
  function blow() {
    var m = cloth && cloth.mouse, r = Math.random;
    if (!m) return;
    if (!gust || time > gust.until) gust = { x: (r() * 2 - 1) * 0.8, y: (r() * 2 - 1) * 0.5, force: 0.22 + r() * 0.3, from: time, until: time + 1.6 + r() * 2.6, drift: (r() * 2 - 1) * 0.12 };
    var k = Math.min(1, (time - gust.from) / (gust.until - gust.from));
    m.x += (gust.x + gust.drift * k - m.x) * 0.12;
    m.y = gust.y + Math.sin(time * 1.7) * 0.02;
    m.force = gust.force * Math.sin(Math.PI * k) * (0.85 + 0.15 * Math.sin(time * 5.3));
    m.active = k < 1;
  }
  function frame(now) {
    raf = 0;
    if (!near || !touch.matches || reduce.matches) return;
    time += Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    blow();
    raf = requestAnimationFrame(frame);
  }
  function load() {
    asked = true;
    var url = function (name) { return new URL(box.getAttribute(name), document.baseURI).href; };
    import(url('data-curtain')).then(function (m) { cloth = m.mountCurtain(box, url('data-texture')); close(); })
      .catch(function (e) { console.warn('footer curtain not loaded', e && e.message); });
  }
  new IntersectionObserver(function (es) {
    near = es[es.length - 1].isIntersecting;
    if (near && !asked) load();
    if (near && !raf) { last = 0; raf = requestAnimationFrame(frame); }
  }, { rootMargin: getComputedStyle(document.documentElement).getPropertyValue('--media-defer-ahead').trim() || '100% 0px' }).observe(foot);
  window.addEventListener('scroll', close, { passive: true });
  window.addEventListener('resize', close);
})();
