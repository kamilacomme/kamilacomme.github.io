/* The progress of the workflow timeline (track block with `grid: true`; Greenly case, Kamila 2026-12-04, as in the lab).
 * Sole owner of the `data-on` state of the stages and of `--p` (0..1) on each stage's line: the progress runs along the lines from left to right,
 * stage after stage, as the block scrolls through the window (styles/case-conclusions.css draws it). With reduced motion everything is shown at once. */
(function () {
  "use strict";
  var track = document.querySelector(".kc-case-track[data-grid]");
  if (!track) return;
  var stages = Array.prototype.slice.call(track.querySelectorAll(".kc-case-stage"));
  if (!stages.length) return;
  var reduce = false;
  try { reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
  var ticking = false;

  function update() {
    ticking = false;
    var vh = window.innerHeight, r = track.getBoundingClientRect();
    var p = reduce ? 1 : Math.max(0, Math.min(1, (vh * 0.8 - r.top) / (0.3 * vh + r.height)));
    var n = stages.length, u = p * (n - 1);
    stages.forEach(function (stage, i) {
      var mark = stage.querySelector(".kc-case-stage-mark");
      if (mark) mark.style.setProperty("--p", Math.max(0, Math.min(1, u - i)).toFixed(3));
      if (i === 0 || u >= i - 0.001) stage.setAttribute("data-on", ""); else stage.removeAttribute("data-on");
    });
  }
  function request() { if (!ticking) { ticking = true; window.requestAnimationFrame(update); } }

  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", request);
  update();
})();
