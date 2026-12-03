/*
 * Tabs of the AI episodes in the split layout (owner of their behavior; task 8, 2026-12-03).
 * Markup: scripts/content/case-render.mjs (.kc-case-ai: a hidden tab list and the episodes). Styles: styles/case-split.css.
 *
 * - Desktop profile from a 1100px window, under 1600px: the four episodes are tabs, one shown (WAI-ARIA tabs with automatic
 *   activation: Arrow Left / Right move and show, Home / End go to the first / last; one tab stop for the list, the shown
 *   episode follows it in the reading order).
 * - From 1600px: all four episodes are shown in a 2 x 2 grid and the tab list is hidden.
 * - Everywhere else (tablet, phone, under 1100px) and without this script: the tab list is hidden and every episode is shown.
 * The mode follows the window width and the profile live, without a reload; the chosen tab is kept.
 */
(function () {
  "use strict";
  var root = document.documentElement;
  var groups = Array.prototype.slice.call(document.querySelectorAll("[data-kc-ai]"));
  if (!groups.length || root.getAttribute("data-kc-layout") !== "split") return;

  function mode() {
    if (root.getAttribute("data-kc-profile") !== "desktop" || window.innerWidth < 1100) return "off";
    return window.innerWidth >= 1600 ? "grid" : "tabs";
  }

  groups.forEach(function (group) {
    var list = group.querySelector("[data-kc-ai-tablist]");
    var tabs = Array.prototype.slice.call(group.querySelectorAll("[data-kc-ai-tab]"));
    var panels = tabs.map(function (tab) { return document.getElementById(tab.getAttribute("aria-controls")); });
    if (!list || !tabs.length || panels.some(function (panel) { return !panel; })) return;
    var selected = 0, applied = "";

    function show(index, focus) {
      selected = index;
      tabs.forEach(function (tab, i) {
        tab.setAttribute("aria-selected", String(i === index));
        tab.tabIndex = i === index ? 0 : -1;
        panels[i].hidden = i !== index;
      });
      // The accordion (scripts/case/accordion.js) measures an episode only while it is shown: tell it now, before the next paint.
      window.dispatchEvent(new Event("resize"));
      if (focus) tabs[index].focus();
    }

    function apply() {
      var next = mode();
      if (next === applied) return;
      applied = next;
      group.setAttribute("data-kc-ai-mode", next);
      if (next === "tabs") {
        list.hidden = false;
        panels.forEach(function (panel, i) {
          panel.setAttribute("role", "tabpanel");
          panel.setAttribute("aria-labelledby", tabs[i].id);
        });
        show(selected, false);
      } else {
        list.hidden = true;
        panels.forEach(function (panel) {
          panel.hidden = false;
          panel.removeAttribute("role");
          panel.removeAttribute("aria-labelledby");
        });
        window.dispatchEvent(new Event("resize"));
      }
    }

    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () { show(i, false); });
      tab.addEventListener("keydown", function (e) {
        var to = -1;
        if (e.key === "ArrowRight") to = (i + 1) % tabs.length;
        else if (e.key === "ArrowLeft") to = (i + tabs.length - 1) % tabs.length;
        else if (e.key === "Home") to = 0;
        else if (e.key === "End") to = tabs.length - 1;
        if (to < 0) return;
        e.preventDefault();
        show(to, true);
      });
    });
    window.addEventListener("resize", apply);
    document.addEventListener("kc:profile", apply);
    apply();
  });
})();
