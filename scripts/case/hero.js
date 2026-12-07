/* Cover of a case page (block "hero-reveal", styles/case-blocks.css) and the cards of "keep exploring". Three small behaviours, all optional:
   1. Discipline tags: at most two rows show (three on a tablet of 600-1099px, one in a desktop window under 761px high); the rest hide behind a "+N" chip. Pressing it shows every tag for good (no way
      back), takes the button away and moves focus to the list (tabindex="-1") so it is not lost. The count is worked out again
      when the width of the list changes and when the fonts are loaded; an opened list stays open. Without this script every
      tag shows. In the split layout the same script keeps the fixed left column inside its box: when it would overflow (a short window,
      the tags opened) it sets data-compact on the column and CSS hides the description under the title; the chapter links always stay.
   2. "Scroll" cursor: a white circle that follows a mouse or trackpad over the photo while the page is not scrolled (up to 40px);
      a click scrolls down by the window height minus 160px. Never for touch or pen, never for keyboard users (the photo is not
      focusable and carries no role).
   3. A short silent loop over the cover photo (Motion, task 22; `video[data-kc-hero-loop]`): only ONE file loads, by the window width of the
      photo's own art direction (wide from 1100px, the 4:5 file below); with prefers-reduced-motion there is no loop, the photo stays.
   4. The same round cursor over a card of "keep exploring" with the card's own label ("Voir le projet"); a click follows the link. */
(function () {
  'use strict';
  var MAX_ROWS = 2;
  // A tablet window of 600-1099px has room for three rows (the tags stand in the left half of the 6 + 6 cover); a short desktop window
  // (under 761px high) folds to one row with "+N" instead of dropping the tags; everywhere else two rows.
  function maxRows() {
    if (window.innerWidth >= 600 && window.innerWidth <= 1099) return 3;
    if (window.innerWidth >= 1100 && window.innerHeight <= 760) return 1;
    return MAX_ROWS;
  }

  function initTags(list) {
    var items = Array.prototype.slice.call(list.children);
    if (items.length < 2) return;
    var expanded = false;
    var width = -1, shownRows = 0;
    function rows() {
      var tops = {};
      for (var i = 0; i < items.length; i += 1) if (!items[i].hidden) tops[items[i].offsetTop] = true;
      var more = list.querySelector('.kc-case-tags-more');
      if (more) tops[more.offsetTop] = true;
      return Object.keys(tops).length;
    }
    function label(n) { return n === 1 ? list.getAttribute('data-more-one') : (list.getAttribute('data-more') || '').replace('{n}', n); }
    function clear() {
      var old = list.querySelector('.kc-case-tags-more');
      if (old) old.remove();
      items.forEach(function (li) { li.hidden = false; });
    }
    // The fixed left column of the split layout shows all chapter links and never scrolls: when it would overflow, the description goes.
    function fitColumn() {
      var col = list.closest && list.closest('.kc-case-hero-text');
      if (!col) return;
      col.removeAttribute('data-compact');
      var root = document.documentElement;
      if (root.getAttribute('data-kc-layout') !== 'split' || root.getAttribute('data-kc-profile') !== 'desktop' || window.innerWidth < 1100) return;
      if (col.scrollHeight > col.clientHeight + 1) col.setAttribute('data-compact', '');
    }
    function fit() {
      fitTags();
      fitColumn();
    }
    window.addEventListener('resize', fitColumn);
    function fitTags() {
      width = list.clientWidth;
      shownRows = maxRows();
      clear();
      if (expanded || rows() <= maxRows()) return;
      var li = document.createElement('li');
      li.className = 'kc-case-tags-more';
      var button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-expanded', 'false');
      li.appendChild(button);
      list.appendChild(li);
      var hidden = 0;
      button.textContent = '+0';
      while (rows() > maxRows() && hidden < items.length - 1) {
        items[items.length - 1 - hidden].hidden = true;
        hidden += 1;
        button.textContent = '+' + hidden;
      }
      button.setAttribute('aria-label', label(hidden));
      button.addEventListener('click', function () {
        expanded = true;
        button.setAttribute('aria-expanded', 'true');
        clear();
        list.setAttribute('tabindex', '-1');
        list.focus();
        fitColumn();
      });
    }
    fit();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    // The tags' parent has no box on a tablet (display: contents), so the observer cannot see it: a resize or a turn of the tablet refolds too.
    window.addEventListener('resize', function () { if (list.clientWidth !== width || maxRows() !== shownRows) fit(); });
    if (window.ResizeObserver) {
      // The tags are folded on the next frame, outside the observer's callback: folding changes the height, and doing that inside
      // the callback ends the loop with "ResizeObserver loop completed with undelivered notifications" in Safari.
      var queued = false;
      new ResizeObserver(function () {
        if (queued || list.clientWidth === width) return;
        queued = true;
        window.requestAnimationFrame(function () { queued = false; if (list.clientWidth !== width) fit(); });
      }).observe(list.parentElement || list);
    } else window.addEventListener('resize', fit);
  }

  // The white round cursor (a mouse or trackpad only). `options.top`: only while the page is not scrolled (up to 40px) and a click scrolls
  // down by the window height minus 160px (the cover's "Scroll"); without it the cursor follows the pointer over the whole target and a click
  // is left to the target (a card of "keep exploring", whose label is its data-cursor-label).
  function initCursor(media, options) {
    if (!window.matchMedia || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    var top = !!(options && options.top);
    var cursor = document.createElement('div');
    cursor.className = 'kc-case-cursor';
    cursor.setAttribute('aria-hidden', 'true');
    cursor.textContent = media.getAttribute('data-cursor-label') || 'Scroll';
    document.body.appendChild(cursor);
    function hide() { cursor.removeAttribute('data-on'); }
    media.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse' || (top && window.scrollY > 40)) return hide();
      cursor.style.transform = 'translate3d(' + e.clientX + 'px,' + e.clientY + 'px,0)';
      cursor.setAttribute('data-on', '');
    });
    media.addEventListener('pointerleave', hide);
    window.addEventListener('scroll', function () { if (!top || window.scrollY > 40) hide(); }, { passive: true });
    if (!top) return;
    media.addEventListener('click', function (e) {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      if (window.scrollY > 40) return;
      var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: window.innerHeight - 160, behavior: reduce ? 'auto' : 'smooth' });
    });
  }

  // The cover loop. The photo is its poster and its fallback: a refused play() or a failed file leaves the photo showing.
  function initHeroLoop(video) {
    var still = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (still.matches) { video.remove(); return; }
    var wide = window.matchMedia('(min-width: 1100px)');
    // One file loads, by the window width: <source> webm first (when the browser plays it), then mp4. A bare "data-wide" is a single mp4.
    function load() {
      var key = wide.matches ? 'wide' : 'tall';
      var mp4 = video.getAttribute('data-' + key);
      var webm = video.getAttribute('data-' + key + '-webm');
      if (video.getAttribute('data-kc-loaded') === mp4) return;
      video.setAttribute('data-kc-loaded', mp4);
      while (video.firstChild) video.removeChild(video.firstChild);
      if (!webm) { video.setAttribute('src', mp4); } else {
        video.removeAttribute('src');
        [[webm, 'video/webm'], [mp4, 'video/mp4']].forEach(function (pair) {
          var source = document.createElement('source');
          source.src = pair[0]; source.type = pair[1];
          video.appendChild(source);
        });
        video.load();
      }
      var started = video.play();
      if (started && typeof started.catch === 'function') started.catch(function () {});
    }
    video.muted = true;
    video.addEventListener('error', function () { video.remove(); }, true);
    load();
    if (typeof wide.addEventListener === 'function') wide.addEventListener('change', load);
    if (typeof still.addEventListener === 'function') still.addEventListener('change', function () { if (still.matches) video.pause(); else video.play().catch(function () {}); });
  }
  var heroLoop = document.querySelector('video[data-kc-hero-loop]');
  if (heroLoop) initHeroLoop(heroLoop);

  // The loop in a card of "keep exploring" (task 27): no source until the card is near the screen, paused when it leaves; with prefers-reduced-motion the photo stays.
  function initCardVideo(video) {
    var still = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (still.matches || typeof IntersectionObserver !== 'function') { video.remove(); return; }
    var ready = false;
    video.muted = true;
    video.addEventListener('error', function () { video.remove(); }, true);
    function attach() {
      ready = true;
      var webm = video.getAttribute('data-webm');
      [[webm, 'video/webm'], [video.getAttribute('data-mp4'), 'video/mp4']].forEach(function (pair) {
        if (!pair[0]) return;
        var source = document.createElement('source');
        source.src = pair[0]; source.type = pair[1];
        video.appendChild(source);
      });
      video.load();
    }
    function play() { var p = video.play(); if (p && typeof p.catch === 'function') p.catch(function () {}); }
    var near = false;
    new IntersectionObserver(function (entries) {
      near = entries[entries.length - 1].isIntersecting;
      if (near && !still.matches) { if (!ready) attach(); play(); } else video.pause();
    }, { rootMargin: '200px 0px' }).observe(video);
    if (typeof still.addEventListener === 'function') still.addEventListener('change', function () { if (still.matches) video.pause(); else if (near) play(); });
  }
  Array.prototype.forEach.call(document.querySelectorAll('video[data-kc-next-video]'), initCardVideo);

  // "Keep exploring" cards (every layout, also a page without a cover).
  Array.prototype.forEach.call(document.querySelectorAll('[data-kc-next-card]'), function (card) { initCursor(card, { top: false }); });

  var hero = document.querySelector('[data-kc-hero]');
  if (!hero) return;
  var tags = hero.querySelector('[data-kc-tags]');
  if (tags) initTags(tags);
  var media = hero.querySelector('[data-kc-hero-media]');
  if (media) initCursor(media, { top: true });
})();
