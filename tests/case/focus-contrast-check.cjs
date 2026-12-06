// Focus ring against the background it stands on (task 11, 2026-12-06). Usage: `node tests/case/focus-contrast-check.cjs` (own static server; BASE_URL uses one).
// Env: CHROMIUM_PATH / CHROME_PATH, BREAK=1 (self-test: the ring is made white everywhere; it must FAIL on a light surface).
// On the homepage (FR, EN) and the case pages greenly, jane, example (FR) at 1440 and 390 wide, the page is walked with the Tab key (until the focus comes round, at most 300 stops).
// For every focus stop: the computed ring colour (outline-color, style solid, width > 0) against the colour painted behind the element (the first
// opaque element under its centre that is not the element or one of its descendants) must be at least 3:1. A two-tone ring (Ink ring with a white
// halo in box-shadow) passes when the ring and the halo differ by at least 3:1 (it is seen on any surface). Over an image, canvas or video (no colour
// to read) only a two-tone ring passes. An element inside a container with its own colour (Footer, dock bar, sheet, plate) is judged on that colour. A focus stop with no ring is red.
const pw = require('playwright');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const BREAK = process.env.BREAK || '';
const PAGES = ['/', '/en/', '/cases/greenly/', '/cases/jane/', '/cases/example/'];
const SIZES = [[1440, 900], [390, 844]];

async function startServer() {
  if (process.env.BASE_URL) return { base: process.env.BASE_URL, stop() {} };
  const port = 18000 + Math.floor(Math.random() * 1000);
  const child = spawn(process.execPath, [path.join(__dirname, '../runtime/server.mjs')], { env: { ...process.env, PORT: String(port) }, stdio: 'ignore' });
  const base = `http://127.0.0.1:${port}`;
  for (let i = 0; i < 50; i += 1) { try { const r = await fetch(`${base}/`); if (r.ok) break; } catch {} await new Promise(r => setTimeout(r, 100)); }
  return { base, stop() { child.kill(); } };
}
async function launch() {
  const c = [process.env.CHROMIUM_PATH, process.env.CHROME_PATH, '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(x => x && fs.existsSync(x));
  return pw.chromium.launch(c ? { executablePath: c, args: ['--no-sandbox'] } : {});
}
const rgb = c => { const m = c.match(/[\d.]+/g).map(Number); return { r: m[0], g: m[1], b: m[2], a: m.length > 3 ? m[3] : 1 }; };
const lin = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
const L = c => 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b);
const ratio = (a, b) => { const x = L(a), y = L(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

// Runs in the page after a Tab: what is focused, its ring and what is behind it.
const probe = (brk) => {
  const el = document.activeElement;
  if (!el || el === document.body || el === document.documentElement) return null;
  if (el.hasAttribute('data-fc-seen')) return { cycle: true };
  el.setAttribute('data-fc-seen', '');
  if (brk === '1') document.documentElement.style.setProperty('--focus-ring', '#fff');
  let target = el;
  const s0 = getComputedStyle(el);
  // the cross of the side window draws its ring on its span
  if (el.matches('.kc-drawer-close')) target = el.querySelector('span') || el;
  // the compare slider draws its ring on the frame next to the range input
  if (el.matches('[data-kc-compare-range]') && el.nextElementSibling) target = el.nextElementSibling;
  const s = getComputedStyle(target);
  const r = el.getBoundingClientRect();
  const out = { tag: el.tagName.toLowerCase() + (typeof el.className === 'string' && el.className ? '.' + el.className.split(' ')[0] : ''), text: (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 24), visible: r.width > 0 && r.height > 0,
    ringStyle: s.outlineStyle, ringWidth: parseFloat(s.outlineWidth), ring: s.outlineColor, shadow: s.boxShadow, bg: null, image: false };
  if (!out.visible) return out;
  // the background of the container the element stands in (an ancestor with its own opaque colour, not the page); else what is painted under it
  for (let e = el.parentElement; e && e !== document.body && e !== document.documentElement; e = e.parentElement) {
    const c = getComputedStyle(e).backgroundColor, m = c.match(/[\d.]+/g).map(Number);
    if (m.length > 3 && m[3] < 0.5) continue;
    out.bg = c; out.bgFrom = e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className ? '.' + e.className.split(' ')[0] : '');
    return out;
  }
  // the ring is drawn just OUTSIDE the element: read what is painted there (left, right, above, below; the first point inside the window)
  const pts = [[r.left - 6, r.top + r.height / 2], [r.right + 6, r.top + r.height / 2], [r.left + r.width / 2, r.top - 6], [r.left + r.width / 2, r.bottom + 6]].filter(([x, y]) => x >= 0 && y >= 0 && x < innerWidth && y < innerHeight);
  const [x, y] = pts[0] || [Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2))];
  for (const e of document.elementsFromPoint(x, y)) {
    if (e === el || el.contains(e) || e === target || target.contains(e)) continue;
    if (['CANVAS', 'VIDEO', 'IMG', 'PICTURE'].includes(e.tagName)) { out.image = true; break; }
    const c = getComputedStyle(e).backgroundColor, m = c.match(/[\d.]+/g).map(Number);
    if (m.length > 3 && m[3] < 0.5) continue;
    out.bg = c; out.bgFrom = e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className ? '.' + e.className.split(' ')[0] : '');
    break;
  }
  return out;
};

(async () => {
  const server = await startServer(); const browser = await launch();
  const failures = new Map(); const seenRows = new Map(); let stops = 0, pages = 0;
  const add = (map, k, ex) => { const e = map.get(k); if (e) e.n += 1; else map.set(k, { n: 1, ex }); };
  for (const [w, h] of SIZES) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h } }); const page = await ctx.newPage();
    for (const url of PAGES) {
      await page.goto(server.base + url, { waitUntil: 'load' }); await page.waitForTimeout(600); pages += 1;
      for (let i = 0; i < 300; i += 1) {
        await page.keyboard.press('Tab'); await page.waitForTimeout(60);
        const o = await page.evaluate(probe, BREAK);
        if (!o) continue;
        if (o.cycle) break;
        if (!o.visible) continue;
        stops += 1;
        const tag = `${url}@${w}`;
        if (o.tag === 'iframe') continue; // the desktop Projects rail: its document has its own focus rules
        if (o.ringStyle === 'none' || !(o.ringWidth > 0) || o.ringStyle === 'hidden') { add(failures, `no ring: ${o.tag}`, `"${o.text}" ${tag}`); continue; }
        const ring = rgb(o.ring);
        const halo = (o.shadow.match(/rgba?\([^)]*\)/) || [])[0];
        const twoTone = halo && ratio(ring, rgb(halo)) >= 3;
        let note;
        if (twoTone) note = 'two-tone';
        else if (o.image) { add(failures, `${o.tag}: single ring over an image/canvas (needs the two-tone ring)`, `"${o.text}" ${tag}`); continue; }
        else if (o.bg) {
          const c = ratio(ring, rgb(o.bg));
          note = `${c.toFixed(1)}:1 on ${o.bgFrom}`;
          if (c < 3) { add(failures, `${o.tag}: ring ${o.ring} on ${o.bg} (${o.bgFrom}) is ${c.toFixed(2)}:1`, `"${o.text}" ${tag}`); continue; }
        } else note = 'no painted background found: page white';
        add(seenRows, `${o.tag} -> ${o.ring} ${note.replace(/^[\d.]+:1/, '>=3:1')}`, tag);
      }
    }
    await ctx.close();
  }
  await browser.close(); server.stop();
  console.log(`focus-contrast-check: ${stops} focus stops on ${pages} pages (home FR/EN, greenly, jane, example at 1440 and 390)`);
  if (process.argv.includes('--list')) for (const [k, v] of seenRows) console.log(`  ok: ${k} x${v.n}`);
  for (const [k, v] of failures) console.log(`  RED: ${k} x${v.n} (e.g. ${v.ex})`);
  console.log(failures.size ? `FAIL: ${failures.size} finding(s)` : 'OK: every focus ring is seen on its background (>= 3:1 or two-tone)');
  process.exit(failures.size ? 1 : 0);
})();
