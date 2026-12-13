/* Этап 3 (12-12): варианты лёгких анимаций. Переключатель «Движение». Меняет только opacity, translate и scale: раскладка не двигается.
   off = как сейчас на сайте · a = тихий · b = медиа (по умолчанию) · c = заметный · none = как при «уменьшить движение».
   При системном «уменьшить движение», в печати и без скрипта всё видно сразу. Проверки лабы (__labOpen) идут без движения. */
(function () {
  'use strict';
  var frame = document.getElementById('fr_'), sel = document.getElementById('v-motion');
  if (!frame || !sel) return;
  var MEDIA = '.kc-case-chapter .kc-case-frame, .kc-case-chapter .kc-compare, .kc-case-chapter .kc-video-frame';
  var CELLS = '.kc-case-chapter .kc-case-figure';
  var ROOT = ':root{--kc-case-motion-reveal:400ms;}';
  var QUIET = /* A: состояния и наведение */
    '@media (prefers-reduced-motion:no-preference){' +
    '@keyframes lab-in{from{opacity:0}to{opacity:1}}' +
    '.kc-acc-panel,.kc-case-block--ai-episode [role="tabpanel"]{animation:lab-in var(--kc-case-motion-duration,240ms) var(--kc-case-motion-ease,ease) both}' +
    '@media (hover:hover) and (pointer:fine){.kc-case-next-media{overflow:hidden}' +
    '.kc-case-next-media img,.kc-case-next-media video{transition:scale var(--kc-case-motion-reveal) var(--kc-case-motion-ease,ease)}' +
    '.kc-case-next-card:hover .kc-case-next-media :is(img,video),.kc-case-next-card:focus-visible .kc-case-next-media :is(img,video){scale:1.03}}}';
  var REVEAL = /* B, C: появление один раз */
    '@media screen and (prefers-reduced-motion:no-preference){' +
    '[data-lab-m]{transition:opacity var(--m-dur) var(--kc-case-motion-ease,ease) var(--m-delay,0ms),translate var(--m-dur) var(--kc-case-motion-ease,ease) var(--m-delay,0ms)!important}' +
    '[data-lab-m="media"]{--m-dur:var(--kc-case-motion-reveal)}[data-lab-m="cell"]{--m-dur:var(--kc-case-motion-duration,240ms)}' +
    '[data-lab-m][data-lab-wait]{opacity:0}[data-lab-shift][data-lab-wait]{translate:0 var(--space-2)}}';
  /* D: акценты (13-12). Мало мест и разные приёмы: маска, отъезд, заполнение, «выскакивание», по очереди. */
  var ACCENT = '@media (hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference){[data-lab-zoom] img{transition:scale 300ms ease}[data-lab-zoom]{overflow:hidden}[data-lab-zoom]:hover img{scale:1.05}}' +
    '@media screen and (prefers-reduced-motion:no-preference){' +
    '.kc-case-bar-fill{animation:none!important;transform-origin:left center}' +
    '[data-lab-m="mask"]{clip-path:inset(0 0 0 0);transition:clip-path 1000ms cubic-bezier(.65,0,.35,1) var(--m-delay,0ms)!important}[data-lab-m="mask"][data-lab-wait]{clip-path:inset(0 100% 0 0)}' +
    '[data-lab-m="settle"]{overflow:hidden}[data-lab-m="settle"] img{transition:scale 1600ms cubic-bezier(.165,.84,.44,1)!important}[data-lab-m="settle"][data-lab-wait] img{scale:1.15}' +
    '[data-lab-m="bar"] .kc-case-bar-fill{transition:scale 1100ms cubic-bezier(.65,0,.35,1) var(--m-delay,0ms)!important}[data-lab-m="bar"][data-lab-wait] .kc-case-bar-fill{scale:0 1}' +
    '[data-lab-m="pop"]{transition:opacity 300ms ease-out var(--m-delay,0ms),translate 550ms cubic-bezier(.34,1.25,.64,1) var(--m-delay,0ms),scale 550ms cubic-bezier(.34,1.25,.64,1) var(--m-delay,0ms)!important}[data-lab-m="pop"][data-lab-wait]{opacity:0;translate:0 var(--space-4);scale:.95}' +
    '[data-lab-m="seq"]{transition:opacity 500ms cubic-bezier(.165,.84,.44,1) var(--m-delay,0ms),translate 500ms cubic-bezier(.165,.84,.44,1) var(--m-delay,0ms)!important}[data-lab-m="seq"][data-lab-wait]{opacity:0;translate:0 var(--space-2)}}';
  function frames(d, names) { return names.map(function (n) { var i = d.querySelector('.kc-case-chapter img[src*="' + n + '"]'); return i && i.closest('.kc-case-frame'); }).filter(Boolean); }
  function qsa(d, sel) { return Array.prototype.slice.call(d.querySelectorAll(sel)); }
  function accents(d) {
    var steps = d.querySelector('.kc-case-block--columns-3');
    var groups = [
      ['mask', frames(d, ['jane-nature-to-form-image-vines-', 'jane-nature-to-form-image-vines-bag', 'jane-nature-to-form-sketch']), 200],
      /* 13-12: кулон и печать только увеличиваются при наведении (маска рядом с лианами повторялась) */
      ['mask', frames(d, ['jane-outcome-photo-forest-standing', 'jane-outcome-photo-bag-on-heel']), 250],
      ['seq', qsa(d, '.kc-case-block--palette-swatches .kc-case-swatch'), 120],
      ['seq', qsa(d, '#chapter-probleme .kc-case-block--principles-list .kc-case-principle'), 180],
      ['seq', qsa(d, '.kc-case-block--sequence .kc-case-cell'), 90],
      ['settle', frames(d, ['jane-campaign-photo-tree-roots']), 0],
      ['seq', qsa(d, '#chapter-outcome .kc-case-block--principles-list .kc-case-principle'), 150],
      ['seq', steps ? qsa(steps, '.kc-case-card') : [], 250],
      ['bar', qsa(d, '.kc-case-bar'), 600],
      ['pop', qsa(d, '.kc-case-block--stat-grid .kc-case-figure'), 120]
    ];
    var h = d.defaultView.innerHeight;
    frames(d, ['jane-identity-detail-charm', 'jane-identity-detail-paper-wax-seal', 'jane-multiple-forms-photo-one-shoulder', 'jane-multiple-forms-photo-backpack']).forEach(function (el) { el.setAttribute('data-lab-zoom', ''); });
    groups.forEach(function (g) {
      g[1].forEach(function (el, i) {
        if (el.hasAttribute('data-lab-seen')) return;
        var r = el.getBoundingClientRect(); if (!r.height) return;
        el.setAttribute('data-lab-seen', '');
        if (r.top < h) return;
        el.style.setProperty('--m-delay', i * g[2] + 'ms');
        el.setAttribute('data-lab-m', g[0]); el.setAttribute('data-lab-wait', '');
      });
    });
  }
  /* 13-12: первый слайдер «avant / après» один раз качается, чтобы было видно, что его тянут */
  function nudge(d) {
    var w = d.defaultView, c = d.querySelector('#chapter-reveal .kc-compare'), inp = c && c.querySelector('input[type=range]');
    if (!inp || c.__nudge || w.getComputedStyle(inp).display === 'none') return;
    var r = c.getBoundingClientRect(); if (!r.height || r.top > w.innerHeight * 0.55 || r.bottom < w.innerHeight * 0.4) return;
    c.__nudge = 1;
    var keys = [[0, 50], [500, 30], [1300, 70], [1900, 50]], t0 = null, stop = false;
    ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) { c.addEventListener(ev, function () { stop = true; }, { once: true, passive: true }); });
    function step(t) {
      if (stop) return; if (t0 === null) t0 = t; var x = Math.min(t - t0, 1900), k = 1; while (keys[k][0] < x) k++;
      var a = keys[k - 1], b = keys[k], u = (x - a[0]) / (b[0] - a[0]); u = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
      inp.value = Math.round(a[1] + (b[1] - a[1]) * u); inp.dispatchEvent(new w.Event('input', { bubbles: true }));
      if (x < 1900) w.requestAnimationFrame(step);
    }
    w.setTimeout(function () { w.requestAnimationFrame(step); }, 300);
  }
  var STILL = '.kc-lead-on .kc-case-lead-word{opacity:1!important}.kc-case-bar-fill{animation:none!important}*,*::before,*::after{transition:none!important;animation:none!important}';

  function mode() { return window.__motionCheck ? 'none' : sel.value; }
  function reduced(w) { return w.matchMedia('(prefers-reduced-motion: reduce)').matches; }
  function release(el) { el.removeAttribute('data-lab-wait'); el.removeAttribute('data-lab-m'); el.removeAttribute('data-lab-shift'); }
  function reset(d) { d.querySelectorAll('[data-lab-m]').forEach(release); d.querySelectorAll('[data-lab-zoom]').forEach(function (e) { e.removeAttribute('data-lab-zoom'); }); d.querySelectorAll('[data-lab-seen]').forEach(function (e) { e.removeAttribute('data-lab-seen'); }); var s = d.getElementById('lab-motion'); if (s) s.remove(); }
  function show(el) { if (!el.hasAttribute('data-lab-wait')) return; el.removeAttribute('data-lab-wait'); setTimeout(function () { release(el); }, 2600); }
  function scan(d) {
    var w = d.defaultView, h = w.innerHeight;
    d.querySelectorAll('[data-lab-wait]').forEach(function (el) {
      var r = el.getBoundingClientRect(); if (!r.height) return;
      if (r.bottom <= 0) release(el);            /* перепрыгнули по Sommaire: сразу видно */
      else if (r.top < h * (mode() === 'd' ? 0.75 : 0.9)) show(el);
      else if (d.defaultView.scrollY + h >= d.documentElement.scrollHeight - 2) show(el); /* низ страницы */
    });
  }
  function arm(d, m) {
    var w = d.defaultView, h = w.innerHeight;
    if (m === 'b' && w.innerWidth < 630) return; /* B: на телефоне фото не появляются */
    var list = Array.prototype.slice.call(d.querySelectorAll(m === 'c' ? MEDIA + ', ' + CELLS : MEDIA));
    list.forEach(function (el) {
      if (el.hasAttribute('data-lab-seen') || el.closest('.kc-case-hero, .kc-case-chapter--hero')) return;
      if (el.parentElement.closest(MEDIA)) return;
      var r = el.getBoundingClientRect(); if (!r.height) return;
      el.setAttribute('data-lab-seen', '');
      if (r.top < h) return;                     /* уже на экране: не прячем */
      var cell = el.matches('.kc-case-figure');
      el.setAttribute('data-lab-m', cell ? 'cell' : 'media');
      if (m === 'c') el.setAttribute('data-lab-shift', '');
      if (cell) el.style.setProperty('--m-delay', Array.prototype.indexOf.call(el.parentElement.children, el) * 60 + 'ms');
      el.setAttribute('data-lab-wait', '');
    });
  }
  function tick() {
    var d; try { d = frame.contentDocument; } catch (e) { return; }
    if (!d || !d.body || !d.head) return;
    var m = mode(), w = d.defaultView;
    if (d.__labMotion !== m + ':' + (w.innerWidth < 630)) { reset(d); d.__labMotion = m + ':' + (w.innerWidth < 630); d.__labMotionAt = Date.now(); }
    if (m === 'off') return;
    if (!d.getElementById('lab-motion')) {
      var st = d.createElement('style'); st.id = 'lab-motion';
      st.textContent = m === 'none' ? STILL : ROOT + QUIET + (m === 'd' ? ACCENT : m === 'a' ? '' : REVEAL);
      d.head.appendChild(st);
    }
    if (m === 'none' || m === 'a' || reduced(w)) return;
    if (!d.__labMotionOn) {
      d.__labMotionOn = 1;
      w.addEventListener('scroll', function () { scan(d); if (mode() === 'd' && !reduced(w)) nudge(d); }, { passive: true });
      d.addEventListener('focusin', function (e) { var el = e.target.closest && e.target.closest('[data-lab-m]'); if (el) release(el); });
      w.addEventListener('beforeprint', function () { d.querySelectorAll('[data-lab-m]').forEach(release); });
    }
    if (Date.now() - d.__labMotionAt > 1500) { if (m === 'd') accents(d); else arm(d, m); scan(d); } /* ждём, пока лаба разложит блоки */
  }
  setInterval(tick, 300);
  sel.addEventListener('change', function () { window.__motionCheck = false; tick(); });
  var open = window.__labOpen;
  if (open) window.__labOpen = function (cs) { window.__motionCheck = true; tick(); return open(cs); };
  /* 13-12: __gaps открывает кейс сам, мимо __labOpen: без этого мерил элементы посреди анимации и давал ложные замечания */
  var gaps = window.__gaps;
  if (gaps) window.__gaps = async function (cs) { var prev = window.__motionCheck; window.__motionCheck = true; tick(); try { return await gaps(cs); } finally { window.__motionCheck = prev; } };
  var all = window.__all;
  if (all) window.__all = async function () { try { return await all(); } finally { window.__motionCheck = false; } };
})();
