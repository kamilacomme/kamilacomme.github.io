/* LAB COPY of scripts/case/hero.js: only maxRows() differs (see LAB PATCH). Regenerated from the repository file by the lab's build step. */
/* Cover of a case page (block "hero-reveal", styles/case-blocks.css) and the cards of "keep exploring". Three small behaviours, all optional:
   1. Discipline tags: at most two rows show; the rest hide behind a "+N" chip. Pressing it shows every tag for good (no way
      back), takes the button away and moves focus to the list (tabindex="-1") so it is not lost. The count is worked out again
      when the width of the list changes and when the fonts are loaded; an opened list stays open. Without this script every
      tag shows.
   2. "Scroll" cursor: a white circle that follows a mouse or trackpad over the photo while the page is not scrolled (up to 40px);
      a click scrolls down by the window height minus 160px. Never for touch or pen, never for keyboard users (the photo is not
      focusable and carries no role).
   3. The same round cursor over a card of "keep exploring" with the card's own label ("Voir le projet"); a click follows the link. */
(function () {
  'use strict';
  var MAX_ROWS = 2;
  // A tablet held upright shows the tags in one row under the photo (styles/case-blocks.css); everywhere else two rows.
  function maxRows() {
    var root = document.documentElement;
    // LAB PATCH (Kamila 2026-12-03): tablets 600-1099 show three rows; a short desktop window (under 760px high) shows one row; else two.
    if (root.hasAttribute('data-lab-patch')) {
      if (window.innerWidth >= 600 && window.innerWidth <= 1099) return 3;
      if (window.innerWidth >= 1100 && window.innerHeight <= 760) return 1;
      return MAX_ROWS;
    }
    var upright = window.matchMedia && window.matchMedia('(min-width: 600px) and (max-width: 1099px) and (orientation: portrait)').matches;
    return upright && root.getAttribute('data-kc-profile') === 'tablet' ? 1 : MAX_ROWS;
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
    // LAB PATCH 2026-12-03: the fixed left column must show all chapter links and never scroll. When it would overflow (a short window, tags
    // opened), the description under the title is hidden (data-compact); see patches.css [P13].
    function fitColumn() {
      var col = list.closest && list.closest('.kc-case-hero-text');
      if (!col) return;
      col.removeAttribute('data-compact');
      var root = document.documentElement;
      if (!root.hasAttribute('data-lab-patch') || root.getAttribute('data-kc-layout') !== 'split') return;
      if (col.scrollHeight > col.clientHeight + 1) col.setAttribute('data-compact', '');
    }
    function fit() { fitTags(); fitColumn(); }
    window.addEventListener('resize', fitColumn);
    function fitTags() {
      width = list.clientWidth;
      shownRows = maxRows();
      clear();
      if (expanded) return;
      if (rows() <= maxRows()) return;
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
        fit(); /* LAB PATCH: re-checks that the fixed column still fits */
        list.setAttribute('tabindex', '-1');
        list.focus();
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

  // "Keep exploring" cards (every layout, also a page without a cover).
  Array.prototype.forEach.call(document.querySelectorAll('[data-kc-next-card]'), function (card) { initCursor(card, { top: false }); });

  var hero = document.querySelector('[data-kc-hero]');
  if (!hero) return;
  var tags = hero.querySelector('[data-kc-tags]');
  if (tags) initTags(tags);
  var media = hero.querySelector('[data-kc-hero-media]');
  if (media) initCursor(media, { top: true });
})();
