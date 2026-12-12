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
  var STILL = '.kc-lead-on .kc-case-lead-word{opacity:1!important}.kc-case-bar-fill{animation:none!important}*,*::before,*::after{transition:none!important;animation:none!important}';

  function mode() { return window.__motionCheck ? 'none' : sel.value; }
  function reduced(w) { return w.matchMedia('(prefers-reduced-motion: reduce)').matches; }
  function release(el) { el.removeAttribute('data-lab-wait'); el.removeAttribute('data-lab-m'); el.removeAttribute('data-lab-shift'); }
  function reset(d) { d.querySelectorAll('[data-lab-m]').forEach(release); d.querySelectorAll('[data-lab-seen]').forEach(function (e) { e.removeAttribute('data-lab-seen'); }); var s = d.getElementById('lab-motion'); if (s) s.remove(); }
  function show(el) { if (!el.hasAttribute('data-lab-wait')) return; el.removeAttribute('data-lab-wait'); setTimeout(function () { release(el); }, 900); }
  function scan(d) {
    var w = d.defaultView, h = w.innerHeight;
    d.querySelectorAll('[data-lab-wait]').forEach(function (el) {
      var r = el.getBoundingClientRect(); if (!r.height) return;
      if (r.bottom <= 0) release(el);            /* перепрыгнули по Sommaire: сразу видно */
      else if (r.top < h * 0.9) show(el);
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
      st.textContent = m === 'none' ? STILL : ROOT + QUIET + (m === 'a' ? '' : REVEAL);
      d.head.appendChild(st);
    }
    if (m === 'none' || m === 'a' || reduced(w)) return;
    if (!d.__labMotionOn) {
      d.__labMotionOn = 1;
      w.addEventListener('scroll', function () { scan(d); }, { passive: true });
      d.addEventListener('focusin', function (e) { var el = e.target.closest && e.target.closest('[data-lab-m]'); if (el) release(el); });
      w.addEventListener('beforeprint', function () { d.querySelectorAll('[data-lab-m]').forEach(release); });
    }
    if (Date.now() - d.__labMotionAt > 1500) { arm(d, m); scan(d); } /* ждём, пока лаба разложит блоки */
  }
  setInterval(tick, 300);
  sel.addEventListener('change', function () { window.__motionCheck = false; tick(); });
  var open = window.__labOpen;
  if (open) window.__labOpen = function (cs) { window.__motionCheck = true; tick(); return open(cs); };
  var all = window.__all;
  if (all) window.__all = async function () { try { return await all(); } finally { window.__motionCheck = false; } };
})();
