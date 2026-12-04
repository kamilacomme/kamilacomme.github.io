/*
 * Fixed column of a case page in the split layout (owner of its behavior; task 8, 2026-12-03).
 * Markup: scripts/content/case-render.mjs and case-blocks.mjs ("hero-reveal"). Styles: styles/case-split.css.
 * Setting: "layout" in content/cases.json ("split", the default; "dock" has no column).
 *
 * - Publishes the Navbar's real height as --kc-split-nav; the top of the first tag and of the first photo is set from it.
 * - Marks the current chapter in the chapter list with aria-current="location": the last chapter whose top is above 40% of the
 *   window height (the first one before that).
 * - Moves the column up when the last block of the last chapter has come level with the contents list (--kc-side-lift): when the bottom of that
 *   block (text or picture) is as high as the bottom of the last row of the list, the column goes on with the content (Kamila 2026-12-04; it
 *   no longer looks at "keep exploring" or the Footer, so it works without them too).
 * Only on the desktop profile from a 1100px window; elsewhere it does nothing and the column's list stays hidden (CSS).
 * The links are plain anchors: without this script they still work, the current chapter is just not marked.
 */
(function () {
  "use strict";
  var root = document.documentElement;
  if (root.getAttribute("data-kc-layout") !== "split") return;
  var links = Array.prototype.slice.call(document.querySelectorAll("[data-kc-side-link]"));
  var sections = links.map(function (link) { return document.getElementById(link.getAttribute("href").slice(1)); });
  var navbar = document.querySelector(".kc-responsive-nav");
  var lastLink = links[links.length - 1];
  var chapters = document.querySelectorAll("[data-kc-chapter]");
  var lastChapter = chapters[chapters.length - 1];
  var current = -1, raf = 0;
  // Safari does not stop on plain links with Tab: the chapter links are explicit tab stops (as in the dock).
  links.forEach(function (link) { link.tabIndex = 0; });

  function active() { return root.getAttribute("data-kc-profile") === "desktop" && window.innerWidth >= 1100; }

  function measure() {
    if (navbar) root.style.setProperty("--kc-split-nav", navbar.offsetHeight + "px");
  }

  function setCurrent(index) {
    if (index === current) return;
    current = index;
    links.forEach(function (link, i) {
      if (i === index) link.setAttribute("aria-current", "location"); else link.removeAttribute("aria-current");
    });
  }

  // The last block of the last chapter that has a size (a hidden or empty one does not count).
  function lastBlock() {
    if (!lastChapter) return null;
    for (var i = lastChapter.children.length - 1; i >= 0; i--) {
      var el = lastChapter.children[i];
      if (el.getBoundingClientRect().height > 0 && window.getComputedStyle(el).display !== "none") return el;
    }
    return null;
  }

  function update() {
    raf = 0;
    if (!active()) { root.style.removeProperty("--kc-side-lift"); return; }
    var line = window.innerHeight * 0.4, index = 0;
    sections.forEach(function (section, i) { if (section && section.getBoundingClientRect().top < line) index = i; });
    setCurrent(index);
    // lift = min(0, bottom of the last block - (bottom of the last link without the lift)); at lift < 0 the two bottoms are the same line.
    var block = lastBlock(), applied = parseFloat(root.style.getPropertyValue("--kc-side-lift")) || 0, lift = 0;
    if (block && lastLink) lift = Math.min(0, block.getBoundingClientRect().bottom - (lastLink.getBoundingClientRect().bottom - applied));
    root.style.setProperty("--kc-side-lift", lift.toFixed(1) + "px");
  }
  function request() { if (!raf) raf = window.requestAnimationFrame(update); }
  function layout() { measure(); update(); }

  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", layout);
  document.addEventListener("kc:profile", layout);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
  layout();
})();
