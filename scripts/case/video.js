/*
 * Silent loops of the `video` block (mode "loop", task 21; markup scripts/content/case-blocks.mjs, styles styles/case-video.css).
 * A loop plays only while it is in view and pauses when it leaves. With prefers-reduced-motion it never plays: the poster stays.
 * Sound is never switched on here (the loops are muted); the other modes (link, inline) need no script.
 */
(function () {
  "use strict";
  const loops = Array.from(document.querySelectorAll("video[data-kc-loop]"));
  if (!loops.length || typeof IntersectionObserver !== "function") return;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)");
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const video = entry.target;
      if (entry.isIntersecting && !still.matches) {
        const started = video.play();
        if (started && typeof started.catch === "function") started.catch(() => {});
      } else {
        video.pause();
      }
    });
  }, { threshold: 0.25 });
  loops.forEach((video) => { video.muted = true; observer.observe(video); });
  // Reduced motion switched on while the page is open: stop the loops at once (the poster stays only before the first play).
  if (typeof still.addEventListener === "function") still.addEventListener("change", () => { if (still.matches) loops.forEach((video) => video.pause()); });
})();
