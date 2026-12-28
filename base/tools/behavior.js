/* Tools shared by the navbar, the footer (every page) and the blocks of the home page (28-12, No 148, 154), from the mock (home/base/core.js, cd98613).
   The page is whole without this file: every text is in the HTML, the scripts only bring it to life.
   kcPage.block('<selector>', function (root, T) { … }): starts a block once its fonts and styles are there; a block knows nothing of the others,
   and a failure of one does not stop the rest. Durations are tokens, read when used. */
window.kcPage = (() => {
  const T = {
    calm: matchMedia('(prefers-reduced-motion:reduce)').matches,
    fine: matchMedia('(hover:hover) and (pointer:fine)').matches,      // there is a mouse: only then the games with the cursor
    ms: (name) => { const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim(); return parseFloat(v) * (/ms$/.test(v) ? 1 : 1000); },
    px: (name) => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name)),
    clamp: (x) => Math.max(0, Math.min(1, x)),
    ease: (x) => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2,
    aller(y) { scrollTo({ top: y, behavior: this.calm ? 'auto' : 'smooth' }); },
    // the light version of a video for a phone and a tablet
    src(e) { return this.fine ? e.dataset.video : e.dataset.small; },
    // PAUSE, one for the page: any button stops every movement, all the buttons show the same state
    arret: false,
    surPause(root, fn) {
      const b = root.querySelector('.pause'), maj = () => { b.setAttribute('aria-pressed', this.arret); fn(this.arret); };
      b.hidden = this.calm; b.onclick = () => { this.arret = !this.arret; dispatchEvent(new Event('arret')); }; addEventListener('arret', maj); maj();
    },
    // gives fn a new frame of the video only when it is really new (24 times a second, not 60): half the work
    frames(v, fn) {
      let fresh = false; const f = () => { fresh = true; v.requestVideoFrameCallback(f); }; if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(f);
      return () => { if (v.readyState > 1 && (fresh || !v.requestVideoFrameCallback)) { fresh = false; fn(v); } };
    },
    // is the block on the screen: a video and its sums do not run for nothing
    watch(root, v, fn) { new IntersectionObserver((e) => { const on = e.at(-1).isIntersecting; fn(on); if (!this.calm) on && !this.arret ? v.play().catch(() => {}) : v.pause(); }).observe(root); },
    // a loop of frames that runs only while the block is seen. fn(seconds since the last frame)
    loop(root, fn) {
      let on = false, last = 0; const run = (t) => { if (!on) return; const dt = Math.min(.05, last ? (t - last) / 1000 : .016); last = t; fn(dt); requestAnimationFrame(run); };
      new IntersectionObserver((e) => { const now = e.at(-1).isIntersecting; if (now && !on) { on = true; last = 0; requestAnimationFrame(run); } on = now; }).observe(root);
    },
    // SMOOTHLY AFTER THE SCROLL, both ways. pas() gives the goals (0..1), fn gets smoothed values: the clicks of a wheel are not seen
    suivre(root, pas, fn, vif = 9) {
      if (this.calm) { fn(pas().map(() => 1)); return; }
      let cur = null; const un = (dt) => { const but = pas(); if (!cur || cur.length !== but.length) cur = but.slice(); else cur = cur.map((c, i) => Math.abs(but[i] - c) < .0004 ? but[i] : c + (but[i] - c) * (1 - Math.exp(-dt * vif))); fn(cur); };
      un(0); this.loop(root, un);
    },
    // the video of a project: it gets its file when it plays for the first time
    play(shot, on) {
      if (shot._on === on) return; shot._on = on; const v = shot.querySelector('video');
      if (!on || this.calm) { v.pause(); return; }
      if (!v.src) { v.src = this.src(v); if (v.dataset.start) v.addEventListener('loadedmetadata', () => { v.currentTime = Number(v.dataset.start); }, { once: true }); }
      v.play().then(() => shot.classList.add('on')).catch(() => { shot._on = false; });      // the browser refused: it tries again
    },
  };
  // the fonts are asked for only by a laid out page: without the layout first, «ready» comes at once and the drop is measured with the fallback font
  const pret = window.kcStyled.then(() => { void document.body.offsetHeight; return document.fonts.ready; });
  return { block(sel, start) { const root = document.querySelector(sel); if (root) pret.then(() => { try { start(root, T); } catch (e) { console.error(sel, e); } }); } };
})();
