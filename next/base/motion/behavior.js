/* Motion of every page (step 4.7; variant D, accepted by Kamila 13-12; as in the lab a74be87, lab-motion.js, and the large
   text as scripts/case/lead.js of the site). One script for the three cases; the ways of moving are in next/base/motion/style.css,
   every duration and line is a token read here from tokens.css (no number of time in this file).
   1. Appear once (data-motion = sequence, mask, settle, fill, pop): when the script starts, an element below the first screen
      is held back (data-motion-wait); an element already on the screen is never hidden. It appears when its top comes up to
      motion-reveal-line (75 %) of the window, or when the page reaches its end; it is shown at once, without a transition,
      when it was jumped over (Sommaire), when it gets the keyboard focus, before printing and when «reduce motion» is turned on.
      It never hides again. Its number in its block (--motion-order) gives its delay (the step is in the style.css of the block).
   2. Large text (data-motion = follow: the lead, the quote): the words follow the scroll in both directions. Progress 0 when the
      top of the paragraph is at motion-follow-start (90 %) of the window, 1 at motion-follow-end (35 %); word i of N gets
      motion-follow-dim + (1 − dim) × clamp(progress × N − i, 0, 1). Only the opacity of each word changes (--motion-follow).
   3. The first curtain «before / after» of the page (block image-pair, variant slider) swings once when it stands in the middle
      of the window: 50 → motion-nudge-left → motion-nudge-right → 50 at motion-nudge-out, -back, motion-nudge; a touch, a click or
      a key on it stops the swing.
   5. The stages of a track (data-motion = track; step 4.7в, as on the site now and in the lab a74be87, scripts/case/track.js): they
      follow the scroll in both directions. Progress 0 when the top of the block is at motion-track-start (80 %) of the window, 1 when
      it has gone up motion-track-span (30 %) of the window plus its own height more; u = progress × (N − 1). Stage i is reached
      (data-motion-on) when u ≥ i (the first one always), and the line after it is drawn dark by clamp(u − i, 0, 1) (--motion-track).
      The look of «not reached» exists only while the script drives the block (data-motion-live; not data-motion-wait, which is «appear once»): without the script, with «reduce
      motion» and in print every stage shows its real look.
   4. The round cursor (step 4.7в; as in the lab a74be87, scripts/case/hero.js): only for a mouse or a trackpad ((hover: hover)
      and (pointer: fine), and a pointer of the type mouse), never for touch, a pen or the keyboard. Over an element with data-cursor
      a white circle with that label (from «cursor» of site.json) follows the pointer. With data-cursor-top (the cover, «Scroll»)
      it shows only while the page is not scrolled (up to motion-scroll-away, 40 px), and a click there scrolls down by the height of the
      window minus media-window-reserve (160 px) (smoothly; at once with «reduce motion»). Over a card «Continuer» a click is left to the link.
      The circle is a picture only (aria-hidden): links, focus and keys work as without it; without this script there is none.
   With «reduce motion» nothing is held back and nothing moves; without this script nothing is held back. */
(function () {
  'use strict';
  // Start only when style.css is applied (window.kcStyled, next/base/load/behavior.js; No 119, 19-12). On a first visit Safari
  // can run the deferred script.js before the stylesheet: the tokens read empty (the line 75 % became NaN, so nothing appeared
  // at the line, only once it was scrolled past) and the first screen was measured on the page without its styles.
  (window.kcStyled || Promise.resolve()).then(start);
  function start() {
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var css = getComputedStyle(root);
  var line = parseFloat(css.getPropertyValue('--motion-reveal-line')) / 100;
  var fStart = parseFloat(css.getPropertyValue('--motion-follow-start')) / 100;
  var fEnd = parseFloat(css.getPropertyValue('--motion-follow-end')) / 100;
  var fDim = parseFloat(css.getPropertyValue('--motion-follow-dim'));
  var nWait = parseFloat(css.getPropertyValue('--motion-nudge-wait'));
  var nOut = parseFloat(css.getPropertyValue('--motion-nudge-out'));
  var nBack = parseFloat(css.getPropertyValue('--motion-nudge-back'));
  var nAll = parseFloat(css.getPropertyValue('--motion-nudge'));
  var nLeft = parseFloat(css.getPropertyValue('--motion-nudge-left'));
  var nRight = parseFloat(css.getPropertyValue('--motion-nudge-right'));
  var nTop = parseFloat(css.getPropertyValue('--motion-nudge-top')) / 100;
  var nBottom = parseFloat(css.getPropertyValue('--motion-nudge-bottom')) / 100;
  var tStart = parseFloat(css.getPropertyValue('--motion-track-start')) / 100;
  var tSpan = parseFloat(css.getPropertyValue('--motion-track-span')) / 100;

  // ---- 1. appear once ----
  var items = [].slice.call(document.querySelectorAll('[data-motion]:not([data-motion="follow"]):not([data-motion="track"])'));
  var blocks = new Map();
  items.forEach(function (el) {   // the number of an element among the moving elements of its block
    var block = el.closest('.kc-chapter > *') || el.parentNode;
    var list = blocks.get(block) || [];
    el.style.setProperty('--motion-order', String(list.length));
    list.push(el);
    blocks.set(block, list);
  });
  function show(el, now) {
    if (!el.hasAttribute('data-motion-wait')) return;
    if (now) el.setAttribute('data-motion-now', '');
    el.removeAttribute('data-motion-wait');
  }
  function arm() {
    var h = window.innerHeight;
    items.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.height && r.top >= h) el.setAttribute('data-motion-wait', '');   // the first screen is never hidden
    });
  }
  // the top of an element in the layout: without the shift and the scale of its waiting state (No 119: an element whose top was
  // already at the line, but drawn 16 or 32 px lower while it waited, stayed held back until the next scroll)
  function layoutTop(el, r) {
    var cs = getComputedStyle(el), t = cs.translate, sc = parseFloat(cs.scale);
    var dy = t && t !== 'none' ? parseFloat(t.split(' ')[1] || 0) : 0;
    if (!(sc > 0)) sc = 1;
    return r.top - dy - (r.height / sc) * (1 - sc) / 2;   // the scale grows from the middle (transform-origin of the base)
  }
  function scan(first) {
    var h = window.innerHeight, end = window.scrollY + h >= root.scrollHeight - 2;
    items.forEach(function (el) {
      if (!el.hasAttribute('data-motion-wait')) return;
      var r = el.getBoundingClientRect();
      if (!r.height) return;
      var top = layoutTop(el, r);
      if (r.bottom <= 0 || (first && top < h)) show(el, true);   // jumped over, or on the screen of a page restored scrolled
      else if (top < h * line || end) show(el, false);
    });
  }
  function showAll() { items.forEach(function (el) { show(el, true); }); }

  // ---- 2. large text follows the scroll ----
  var follow = [];
  function words(p) {
    var walk = document.createTreeWalker(p, NodeFilter.SHOW_TEXT), texts = [], n;
    while ((n = walk.nextNode())) texts.push(n);
    texts.forEach(function (t) {
      var parts = t.nodeValue.split(/([ \t\n]+)/), frag = document.createDocumentFragment();
      parts.forEach(function (x) {
        if (!x) return;
        if (/^[ \t\n]+$/.test(x)) { frag.appendChild(document.createTextNode(x)); return; }
        var s = document.createElement('span');
        s.className = 'kc-word';
        s.textContent = x;
        frag.appendChild(s);
      });
      t.parentNode.replaceChild(frag, t);
    });
    var list = [].slice.call(p.querySelectorAll('.kc-word'));
    return { p: p, words: list, shown: [] };
  }
  function paint() {
    var h = window.innerHeight;
    follow.forEach(function (st) {
      var top = st.p.getBoundingClientRect().top;
      var progress = Math.min(1, Math.max(0, (fStart * h - top) / ((fStart - fEnd) * h)));
      var n = st.words.length;
      for (var i = 0; i < n; i += 1) {
        var o = fDim + (1 - fDim) * Math.min(1, Math.max(0, progress * n - i));
        if (st.shown[i] !== o) { st.shown[i] = o; st.words[i].style.setProperty('--motion-follow', String(o)); }
      }
    });
  }
  function startFollow() {
    if (follow.length) return;
    follow = [].slice.call(document.querySelectorAll('[data-motion="follow"]')).map(words).filter(function (st) { return st.words.length; });
    paint();
  }

  // ---- 5. the stages of a track follow the scroll ----
  var tracks = [].slice.call(document.querySelectorAll('[data-motion="track"]')).map(function (t) {
    return { el: t, stages: [].slice.call(t.querySelectorAll('.kc-stage')), shown: [] };
  });
  function holdTracks(on) { tracks.forEach(function (t) { if (on) t.el.setAttribute('data-motion-live', ''); else t.el.removeAttribute('data-motion-live'); }); }
  function paintTracks() {
    var h = window.innerHeight;
    tracks.forEach(function (t) {
      var r = t.el.getBoundingClientRect(), n = t.stages.length;
      var progress = Math.min(1, Math.max(0, (tStart * h - r.top) / (tSpan * h + r.height)));
      var u = progress * (n - 1);
      t.stages.forEach(function (s, i) {
        var fill = Math.min(1, Math.max(0, u - i)).toFixed(3), on = i === 0 || u >= i - 0.001;
        if (t.shown[i] === fill + on) return;
        t.shown[i] = fill + on;
        var line = s.querySelector('.kc-stage-line');
        if (line) line.style.setProperty('--motion-track', fill);
        if (on) s.setAttribute('data-motion-on', ''); else s.removeAttribute('data-motion-on');
      });
    });
  }

  // ---- 3. the first curtain swings once ----
  var slider = document.querySelector('.kc-slider .kc-compare'), range = slider && slider.querySelector('.kc-compare-range');
  var swung = false, stopSwing = false;
  if (slider) ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) { slider.addEventListener(ev, function () { stopSwing = true; }, { once: true, passive: true }); });
  function swing() {
    if (!range || swung || stopSwing || getComputedStyle(range).display === 'none') return;
    var r = slider.getBoundingClientRect(), h = window.innerHeight;
    if (!r.height || r.top > h * nTop || r.bottom < h * nBottom) return;
    swung = true;
    var mid = Number(range.value), keys = [[0, mid], [nOut, nLeft], [nBack, nRight], [nAll, mid]], t0 = null;
    function step(t) {
      if (stopSwing || reduce.matches) return;
      if (t0 === null) t0 = t;
      var x = Math.min(t - t0, nAll), k = 1;
      while (keys[k][0] < x) k += 1;
      var a = keys[k - 1], b = keys[k], u = (x - a[0]) / (b[0] - a[0]);
      u = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;   // ease in and out between two keys, as in the lab
      range.value = String(Math.round(a[1] + (b[1] - a[1]) * u));
      range.dispatchEvent(new Event('input', { bubbles: true }));
      if (x < nAll) requestAnimationFrame(step);
    }
    setTimeout(function () { requestAnimationFrame(step); }, nWait);
  }

  // ---- 4. the round cursor ----
  // the two distances of the lab (a74be87, scripts/case/hero.js) are tokens shared with the Sommaire (decision of Kamila 21-12, No 126):
  // motion-scroll-away (40: the page is moved away; the Sommaire closes) and media-window-reserve (160: the room the Sommaire leaves)
  function px(name) { return parseFloat(getComputedStyle(root).getPropertyValue(name)); }
  function cursor(target) {
    var top = target.hasAttribute('data-cursor-top');
    var el = document.createElement('div');
    el.className = 'kc-cursor';
    el.setAttribute('aria-hidden', 'true');
    el.textContent = target.getAttribute('data-cursor');
    document.body.appendChild(el);
    function hide() { el.removeAttribute('data-on'); }
    target.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse' || (top && window.scrollY > px('--motion-scroll-away'))) { hide(); return; }
      el.style.translate = e.clientX + 'px ' + e.clientY + 'px';
      el.setAttribute('data-on', '');
    }, { passive: true });
    target.addEventListener('pointerleave', hide, { passive: true });
    window.addEventListener('scroll', function () { if (!top || window.scrollY > px('--motion-scroll-away')) hide(); }, { passive: true });
    if (top) target.addEventListener('click', function (e) {
      if ((e.pointerType && e.pointerType !== 'mouse') || window.scrollY > px('--motion-scroll-away')) return;
      window.scrollTo({ top: window.innerHeight - px('--media-window-reserve'), behavior: reduce.matches ? 'auto' : 'smooth' });
    });
  }
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) [].slice.call(document.querySelectorAll('[data-cursor]')).forEach(cursor);

  // ---- start ----
  var queued = false;
  function frame() {
    queued = false;
    if (reduce.matches) return;
    scan(false);
    paint();
    paintTracks();
    swing();
  }
  function request() { if (!queued) { queued = true; requestAnimationFrame(frame); } }
  if (!reduce.matches) { arm(); startFollow(); paintTracks(); holdTracks(true); }
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request);
  if (document.readyState === 'complete') { if (!reduce.matches) scan(true); }
  else window.addEventListener('load', function () { if (!reduce.matches) scan(true); });
  window.addEventListener('beforeprint', function () { showAll(); holdTracks(false); });
  document.addEventListener('focusin', function (e) {
    var el = e.target.closest && e.target.closest('[data-motion-wait]');
    if (el) show(el, true);
    if (e.target.querySelectorAll) [].slice.call(e.target.querySelectorAll('[data-motion-wait]')).forEach(function (x) { show(x, true); });
  });
  reduce.addEventListener('change', function () { if (reduce.matches) { showAll(); holdTracks(false); } else { startFollow(); paintTracks(); holdTracks(true); request(); } });
  request();
  }
})();
