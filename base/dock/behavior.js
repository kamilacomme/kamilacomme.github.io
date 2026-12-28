/* Dock of a case (step 4.3д, as in the lab a74be87). Every distance is a token (step 4.7г, No 127): motion-dock-show 45 %, motion-dock-end 80,
   motion-chapter-line 200, motion-scroll-away 40.
   Shown once the page is scrolled past dock-show of the window, hidden again once the cards «Continuer» come dock-end into it; the tab shows
   the chapter whose top is above chapter-line; the line shows the read part of the page. The tab opens and closes the Sommaire; Esc, a click
   outside, a move of the focus outside or a scroll of more than scroll-away closes it. */
(function () {
  var root = document.documentElement, dock = document.querySelector('[data-dock]');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  // read when used, not when the script starts: on a first visit Safari can run this script before style.css is applied (No 119)
  function px(name) { return parseFloat(getComputedStyle(root).getPropertyValue(name)); }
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
    if (!sheet.hidden && Math.abs(y - openY) > px('--motion-scroll-away')) setOpen(false);   // the same «moved away» as the cursor of the cover (No 126)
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
