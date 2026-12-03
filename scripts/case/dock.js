/*
 * Chapter dock of case-study pages (owner of its behavior; task 28).
 * Markup: scripts/content/case-render.mjs. Styles: styles/case-dock.css. Setting: "dock" in content/cases.json.
 *
 * - Shows the dock once the page is scrolled by more than 45% of the window height; hides it when the top of the
 *   Footer comes within 80px of the bottom edge (no dock in the Footer).
 * - Keeps the top Navbar out of the way while the dock is shown, by the setting data-nav-mode:
 *   "hide" (default: it leaves while the dock is shown), "keep" (always on top), "down" (hidden only while scrolling down).
 *   The state is one attribute on <html> (data-kc-nav-hidden); the rule is in styles/case-dock.css.
 * - Current chapter: the last chapter whose top is at most 200px from the top of the window (the first one before that).
 * - Chapter list: opens above the dock; closes on Escape (focus back on the chapter button), a click outside, focus
 *   leaving it, a page scroll of more than 40px, or a choice. A choice scrolls smoothly to the chapter (instantly with
 *   prefers-reduced-motion); the chapter's scroll-margin-top is --kc-case-anchor-top, published here.
 * - Language link: shared with the page (a[data-kc-language-switch], handled by static-page.js); from the dock it also
 *   carries the current chapter as an anchor, so the paired page opens on it.
 * Without this script the dock stays hidden and the list is a set of plain anchor links.
 */
(function () {
  "use strict";
  var dock = document.querySelector("[data-kc-dock]");
  if (!dock) return;
  var root = document.documentElement;
  var box = dock.querySelector(".kc-case-dock-box");
  var sheet = dock.querySelector("[data-kc-dock-sheet]");
  var openButton = dock.querySelector("[data-kc-dock-open]");
  var numEl = dock.querySelector("[data-kc-dock-num]");
  var nameEl = dock.querySelector("[data-kc-dock-name]");
  var progress = dock.querySelector(".kc-case-dock-progress i");
  var langLink = dock.querySelector("a[data-kc-language-switch]");
  var links = Array.prototype.slice.call(dock.querySelectorAll("[data-kc-dock-link]"));
  var sections = links.map(function (link) { return document.getElementById(link.getAttribute("href").slice(1)); });
  var footer = document.querySelector("[data-kc-footer-root]");
  var nextBlock = document.querySelector("[data-kc-next]"); // "keep exploring" (task 9): the dock hides when it comes into view, like in the Footer
  var navbar = document.querySelector(".kc-responsive-nav");
  // The Navbar rule is one attribute, read at every update: hide (default), keep or down.
  function modeNow() { return dock.getAttribute("data-nav-mode") || "hide"; }
  var mode = modeNow();
  var reduce = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  var SHOW_AT = 0.45;    // of the window height
  var FOOTER_GAP = 80;   // px above the bottom edge
  var LINE = 200;        // px from the top of the window: the current chapter
  var CLOSE_SCROLL = 40; // px of page scroll that close the list

  var current = -1, shown = false, navHidden = false, lastY = window.scrollY, openedAt = 0;

  // Safari does not stop on plain links with Tab: the list links are explicit tab stops (they are out of reach while it is closed).
  Array.prototype.forEach.call(sheet.querySelectorAll("a"), function (a) { a.tabIndex = 0; });

  function isOpen() { return !sheet.hidden; }
  function setOpen(open) {
    sheet.hidden = !open;
    openButton.setAttribute("aria-expanded", String(open));
    if (open) openedAt = window.scrollY;
  }

  function layout() {
    // Anchors of the chapters stop below the Navbar only when it stays on top; otherwise a small step from the edge.
    var top = mode === "keep" && navbar ? Math.max(0, navbar.getBoundingClientRect().bottom) : 0;
    root.style.setProperty("--kc-case-anchor-top", (top + 24).toFixed(0) + "px");
    update();
  }

  function setCurrent(index) {
    if (index === current) return;
    current = index;
    links.forEach(function (link, i) { if (i === index) link.setAttribute("aria-current", "location"); else link.removeAttribute("aria-current"); });
    var link = links[index];
    if (!link) return;
    numEl.textContent = link.querySelector(".kc-case-dock-num").textContent;
    nameEl.textContent = link.querySelector(".kc-case-dock-name").textContent;
    if (link.lang) nameEl.lang = link.lang; else nameEl.removeAttribute("lang");
  }

  function setNavHidden(hidden) {
    if (hidden === navHidden) return;
    navHidden = hidden;
    if (hidden) root.setAttribute("data-kc-nav-hidden", ""); else root.removeAttribute("data-kc-nav-hidden");
  }

  // Layout "split" (task 8): on a desktop the fixed column replaces the dock and the Navbar stays on top; the dock does nothing there.
  function splitNow() {
    return root.getAttribute("data-kc-layout") === "split" && root.getAttribute("data-kc-profile") === "desktop" && window.innerWidth >= 1100;
  }

  function update() {
    if (splitNow()) {
      if (shown) { shown = false; dock.removeAttribute("data-visible"); if (isOpen()) setOpen(false); }
      setNavHidden(false);
      return;
    }
    if (modeNow() !== mode) { mode = modeNow(); layout(); return; }
    var y = window.scrollY, vh = window.innerHeight;
    var atFooter = !!footer && footer.getBoundingClientRect().top < vh - FOOTER_GAP;
    var atEnd = atFooter || (!!nextBlock && nextBlock.getBoundingClientRect().top < vh - FOOTER_GAP);
    var visible = y > vh * SHOW_AT && !atEnd;
    // The Navbar (transparent) returns when the Footer reaches the top of the window: before that it would stand on the last chapter or on
    // the "keep exploring" cards (task 9).
    var navH = navbar ? navbar.offsetHeight : 72;
    var navAway = y > vh * SHOW_AT && !(!!footer && footer.getBoundingClientRect().top <= navH);
    if (visible !== shown) {
      shown = visible;
      if (visible) dock.setAttribute("data-visible", ""); else { dock.removeAttribute("data-visible"); if (isOpen()) setOpen(false); }
    }
    // Top Navbar by the setting.
    if (mode === "keep") setNavHidden(false);
    else if (!navAway) setNavHidden(false);
    else if (mode === "hide") setNavHidden(true);
    else if (y > lastY + 4) setNavHidden(true);
    else if (y < lastY - 4) setNavHidden(false);
    lastY = y;
    // Current chapter.
    var index = 0;
    sections.forEach(function (section, i) { if (section && section.getBoundingClientRect().top <= LINE) index = i; });
    setCurrent(index);
    // Reading progress.
    var max = Math.max(1, document.documentElement.scrollHeight - vh);
    progress.parentNode.style.setProperty("--kc-dock-progress", String(Math.min(1, Math.max(0, y / max))));
    if (isOpen() && Math.abs(y - openedAt) > CLOSE_SCROLL) setOpen(false);
  }

  openButton.addEventListener("click", function (e) {
    setOpen(!isOpen());
    // Opened from the keyboard (no pointer): the focus goes to the current chapter, the next stop of the list.
    if (isOpen() && e.detail === 0 && links[current]) links[current].focus();
  });
  links.forEach(function (link, i) {
    link.addEventListener("click", function (e) {
      var section = sections[i];
      if (!section) return;
      e.preventDefault();
      setOpen(false);
      section.scrollIntoView({ behavior: reduce.matches ? "auto" : "smooth", block: "start" });
      openButton.focus({ preventScroll: true });
    });
  });
  var topLink = dock.querySelector("[data-kc-dock-top]");
  if (topLink) topLink.addEventListener("click", function (e) {
    e.preventDefault();
    setOpen(false);
    window.scrollTo({ top: 0, behavior: reduce.matches ? "auto" : "smooth" });
    openButton.focus({ preventScroll: true });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && isOpen()) { setOpen(false); openButton.focus(); }
  });
  document.addEventListener("click", function (e) { if (isOpen() && !box.contains(e.target)) setOpen(false); });
  dock.addEventListener("focusout", function (e) { if (isOpen() && e.relatedTarget && !box.contains(e.relatedTarget)) setOpen(false); });
  if (langLink) langLink.addEventListener("click", function () {
    // static-page.js has already set the href (with #contact at the Footer); otherwise add the current chapter.
    if (/#contact$/.test(langLink.getAttribute("href") || "")) return;
    var link = links[current];
    if (link && langLink.dataset.kcSwitchTo) langLink.setAttribute("href", langLink.dataset.kcSwitchTo + link.getAttribute("href"));
  });

  var raf = 0;
  window.addEventListener("scroll", function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; update(); }); }, { passive: true });
  window.addEventListener("resize", layout);
  document.addEventListener("kc:profile", layout);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
  layout();
})();
