/* Navbar and dock (step 4.3д, as in the lab a74be87 «navbar and dock 6»).
   Every distance is a token (step 4.7г, No 127; no number in this file): motion-scroll-top 8, motion-scroll-step 4, motion-dock-show
   45 %, motion-dock-end 80, motion-chapter-line 200, motion-scroll-away 40.
   Navbar: shown at the top of the page (scroll-top); hides when the page scrolls down more than scroll-step, comes back when it scrolls up
   more than scroll-step or when a link in it gets the focus; it does not hide while a link in it has the keyboard focus. A jump from the Sommaire keeps it hidden.
   Dock: shown once the page is scrolled past dock-show of the window, hidden again once the cards «Continuer» come dock-end into it; the tab shows the chapter whose top is above chapter-line;
   the line shows the read part of the page. The tab opens and closes the Sommaire; Esc, a click outside, a move of the
   focus outside or a scroll of more than motion-scroll-away (40 px) closes it. The language link keeps the current chapter. */
(function () {
  var root = document.documentElement, nav = document.querySelector('[data-nav]'), dock = document.querySelector('[data-dock]');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var lastY = window.scrollY, lock = 0, lockTimer = 0;
  // durations are tokens (step 4.7: no duration outside tokens.json): the scroll counts as ended after motion-scroll-settle
  // without a new event; after a jump from the Sommaire the navbar stays hidden motion-jump-lock. Read when used, not when the
  // script starts: on a first visit Safari can run this script before style.css is applied, and the token is then empty (No 119)
  function ms(name) { return parseFloat(getComputedStyle(root).getPropertyValue(name)); }
  var px = ms;   // the same reading for a distance (px) or a share (%) of a token, read when used
  var chapters = [].slice.call(document.querySelectorAll('.kc-chapter'));

  function current() {
    var cur = null;
    chapters.forEach(function (s) { if (s.getBoundingClientRect().top <= px('--motion-chapter-line')) cur = s; });
    return cur || chapters[0];
  }

  if (nav) {
    window.addEventListener('scroll', function () {
      var y = window.scrollY;
      if (lock) { lastY = y; clearTimeout(lockTimer); lockTimer = setTimeout(function () { lock = 0; }, ms('--motion-scroll-settle')); return; }
      var step = px('--motion-scroll-step');
      if (y <= px('--motion-scroll-top')) root.removeAttribute('data-nav-hidden');
      else if (y > lastY + step) { if (!nav.querySelector(':focus-visible')) root.setAttribute('data-nav-hidden', ''); }   // not while a link in it has the keyboard focus (step 4.4б: a scroll event that came after the focus hid it)
      else if (y < lastY - step) root.removeAttribute('data-nav-hidden');
      else return;
      lastY = y;
    }, { passive: true });
    nav.addEventListener('focusin', function () { root.removeAttribute('data-nav-hidden'); });
    var lang = nav.querySelector('[data-nav-lang]');
    if (lang) lang.addEventListener('click', function () {
      var s = current();
      if (s && window.scrollY > 0) lang.setAttribute('href', lang.getAttribute('href').split('#')[0] + '#' + s.id);
    });
  }

  if (!dock) return;
  var tab = dock.querySelector('.kc-dock-tab'), sheet = dock.querySelector('.kc-sommaire'), box = dock.querySelector('.kc-dock-box');
  var read = dock.querySelector('.kc-dock-read'), num = tab.querySelector('.kc-dock-num');
  var links = [].slice.call(sheet.querySelectorAll('.kc-sommaire-link'));
  var targets = links.map(function (a) { return document.getElementById(a.hash.slice(1)); });
  var at = -1, openY = 0, next = document.querySelector('[data-next]');

  function setOpen(o) { sheet.hidden = !o; tab.setAttribute('aria-expanded', String(o)); if (o) openY = window.scrollY; }
  function close(focus) { if (!sheet.hidden) { setOpen(false); if (focus) tab.focus(); } }
  function update() {
    var y = window.scrollY, vh = window.innerHeight;
    var end = next && next.getBoundingClientRect().top < vh - px('--motion-dock-end');   // the cards «Continuer» are on the screen: the dock goes (as in the lab)
    if (y > vh * px('--motion-dock-show') / 100 && !end) dock.setAttribute('data-visible', ''); else { dock.removeAttribute('data-visible'); setOpen(false); }
    var i = 0;
    targets.forEach(function (s, k) { if (s && s.getBoundingClientRect().top <= px('--motion-chapter-line')) i = k; });
    if (i !== at) {
      at = i;
      links.forEach(function (a, k) { if (k === i) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current'); });
      num.textContent = links[i].querySelector('.kc-sommaire-num').textContent;
      tab.setAttribute('aria-label', dock.getAttribute('data-tab-label') + ' ' + num.textContent + ' : ' + links[i].querySelector('.kc-sommaire-name').textContent);
    }
    var share = Math.min(1, Math.max(0, y / Math.max(1, root.scrollHeight - vh)));
    read.style.setProperty('--media-progress', String(share));
    if (!sheet.hidden && Math.abs(y - openY) > ms('--motion-scroll-away')) setOpen(false);   // the same «moved away» as the cursor of the cover (No 126)
  }

  tab.addEventListener('click', function (e) {
    setOpen(sheet.hidden);
    if (!sheet.hidden && e.detail === 0 && links[at]) links[at].focus();   // opened from the keyboard: focus the current chapter
  });
  links.forEach(function (a, k) {
    a.addEventListener('click', function (e) {
      var s = targets[k];
      if (!s) return;
      e.preventDefault();
      setOpen(false);
      lock = 1; clearTimeout(lockTimer); lockTimer = setTimeout(function () { lock = 0; }, ms('--motion-jump-lock'));
      root.setAttribute('data-nav-hidden', '');
      s.scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth', block: 'start' });
      history.replaceState(null, '', a.hash);
      tab.focus({ preventScroll: true });
    });
  });
  box.addEventListener('focusout', function (e) { if (e.relatedTarget && !box.contains(e.relatedTarget)) setOpen(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(true); });
  document.addEventListener('click', function (e) { if (!box.contains(e.target)) close(false); });
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
})();
