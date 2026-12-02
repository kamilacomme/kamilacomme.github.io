/*
 * Carousel of case-study pages (sole owner of its behavior).
 * Markup: scripts/content/case-blocks.mjs ("carousel"). Styles: styles/case-blocks.css ("carousel").
 * Pattern: W3C WAI-ARIA Authoring Practices, Carousel (no rotation): a region with previous / next buttons
 * and frames labelled "N of M".
 *
 * - The row scrolls natively (overflow and scroll snap in CSS): touch, trackpad and Shift + wheel are the
 *   browser's own; the vertical wheel always scrolls the page. Nothing here moves the row on its own: no
 *   autoplay, no loop.
 * - Previous / next buttons step one frame; Arrow Left / Right step one frame and Home / End go to the ends
 *   while the row has focus. Buttons keep the focus; at an edge a button is aria-disabled (still focusable).
 * - A step scrolls with the case motion tokens (--kc-case-motion-duration, --kc-case-motion-ease); with
 *   prefers-reduced-motion it is instant. Any touch, wheel or pointer on the row stops a running step.
 * - After the row settles, a polite live region says "Image N sur M" / "Image N of M" (N = first whole frame).
 * - Without this script the row still scrolls and the buttons stay hidden; they stay hidden when every frame fits.
 */
(function () {
  "use strict";
  const roots = Array.from(document.querySelectorAll("[data-kc-carousel]"));
  if (!roots.length) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  /** Duration in ms and a cubic-bezier easing function, read from the case motion tokens. */
  function motion() {
    const style = getComputedStyle(document.documentElement);
    const raw = style.getPropertyValue("--kc-case-motion-duration").trim();
    const duration = raw.endsWith("ms") ? parseFloat(raw) : raw.endsWith("s") ? parseFloat(raw) * 1000 : 0;
    const m = style.getPropertyValue("--kc-case-motion-ease").match(/cubic-bezier\(([^)]+)\)/);
    const p = m ? m[1].split(",").map(Number) : null;
    return { duration: Number.isFinite(duration) ? duration : 0, ease: p && p.length === 4 && p.every(Number.isFinite) ? bezier(p[0], p[1], p[2], p[3]) : (t) => t };
  }
  function bezier(x1, y1, x2, y2) {
    const at = (a, b, t) => ((1 - 3 * b + 3 * a) * t + (3 * b - 6 * a)) * t * t + 3 * a * t;
    const slope = (a, b, t) => 3 * (1 - 3 * b + 3 * a) * t * t + 2 * (3 * b - 6 * a) * t + 3 * a;
    return (x) => {
      if (x <= 0) return 0;
      if (x >= 1) return 1;
      let t = x;
      for (let i = 0; i < 8; i++) {
        const d = at(x1, x2, t) - x, s = slope(x1, x2, t);
        if (Math.abs(d) < 1e-5 || !s) break;
        t -= d / s;
      }
      return at(y1, y2, Math.min(1, Math.max(0, t)));
    };
  }

  roots.forEach((root) => {
    const track = root.querySelector("[data-kc-carousel-track]");
    const controls = root.querySelector("[data-kc-carousel-controls]");
    const prev = root.querySelector("[data-kc-carousel-prev]");
    const next = root.querySelector("[data-kc-carousel-next]");
    const status = root.querySelector("[data-kc-carousel-status]");
    const items = Array.from(track.querySelectorAll("[data-kc-carousel-item]"));
    if (!items.length) return;
    let run = null; // running step: {frame, snap, target}
    let lastSaid = "";
    let settleTimer = 0;

    const max = () => Math.max(0, track.scrollWidth - track.clientWidth);
    const starts = () => items.map((item) => Math.min(item.offsetLeft, max()));
    const atStart = () => track.scrollLeft <= 1;
    const atEnd = () => track.scrollLeft >= max() - 1;

    function stop() {
      if (!run) return;
      cancelAnimationFrame(run.frame);
      track.style.scrollSnapType = run.snap;
      run = null;
    }
    function scrollToX(x) {
      stop();
      const from = track.scrollLeft, to = Math.max(0, Math.min(max(), Math.round(x)));
      if (Math.abs(to - from) < 1) return;
      const { duration, ease } = motion();
      if (reduce.matches || duration <= 0) { track.scrollLeft = to; return; }
      // Snap is paused during the step (it would pull the row back after every frame) and restored at the end,
      // on a frame start, so the row stays where snap would put it.
      run = { frame: 0, snap: track.style.scrollSnapType, target: to };
      track.style.scrollSnapType = "none";
      const t0 = performance.now();
      const tick = (now) => {
        const k = Math.min(1, (now - t0) / duration);
        track.scrollLeft = from + (to - from) * ease(k);
        if (k < 1) run.frame = requestAnimationFrame(tick);
        else { track.scrollLeft = to; stop(); }
      };
      run.frame = requestAnimationFrame(tick);
    }
    function step(dir) {
      const x = run ? run.target : track.scrollLeft;
      const list = starts();
      const target = dir > 0 ? list.find((s) => s > x + 1) : [...list].reverse().find((s) => s < x - 1);
      scrollToX(target === undefined ? (dir > 0 ? max() : 0) : target);
    }
    const edge = (end) => scrollToX(end ? max() : 0);

    function setDisabled(button, off) {
      if (off) button.setAttribute("aria-disabled", "true"); else button.removeAttribute("aria-disabled");
    }
    function update() {
      const scrolls = max() > 1;
      controls.hidden = !scrolls;
      // A row of AI episodes (data-kc-carousel-tab) is a tab stop only while it scrolls, so a layout where it does not
      // (a tablet, a phone) keeps its own focus order.
      if (track.hasAttribute("data-kc-carousel-tab")) { if (scrolls) track.setAttribute("tabindex", "0"); else track.removeAttribute("tabindex"); }
      setDisabled(prev, atStart());
      setDisabled(next, atEnd());
    }
    function announce() {
      if (!status || max() <= 1) return;
      const x = track.scrollLeft;
      const list = starts();
      let index = list.findIndex((s) => s >= x - 1);
      if (index < 0) index = items.length - 1;
      const said = status.dataset.template.replace("{n}", String(index + 1)).replace("{m}", String(items.length));
      if (said !== lastSaid) { status.textContent = said; lastSaid = said; }
    }
    function settled() { update(); announce(); }

    // An aria-disabled button at an edge does nothing (and keeps the focus).
    prev.addEventListener("click", () => { if (prev.getAttribute("aria-disabled") !== "true") step(-1); });
    next.addEventListener("click", () => { if (next.getAttribute("aria-disabled") !== "true") step(1); });
    track.addEventListener("keydown", (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      // Only the row itself takes the keys: the slider, buttons and rows inside an episode keep theirs (arrow keys move the slider).
      if (event.target !== track) return;
      const keys = { ArrowLeft: () => step(-1), ArrowRight: () => step(1), Home: () => edge(false), End: () => edge(true) };
      if (!keys[event.key]) return;
      event.preventDefault();
      keys[event.key]();
    });
    // The reader's own scrolling always wins over a running step.
    ["wheel", "touchstart", "pointerdown"].forEach((type) => track.addEventListener(type, stop, { passive: true }));

    let pending = 0;
    track.addEventListener("scroll", () => {
      if (!pending) pending = requestAnimationFrame(() => { pending = 0; update(); });
      clearTimeout(settleTimer);
      settleTimer = setTimeout(() => { if (!run) settled(); }, 150);
    }, { passive: true });
    if ("onscrollend" in window) track.addEventListener("scrollend", () => { if (!run) { clearTimeout(settleTimer); settled(); } });
    if ("ResizeObserver" in window) new ResizeObserver(update).observe(track);
    window.addEventListener("load", update);
    update();
  });
})();
