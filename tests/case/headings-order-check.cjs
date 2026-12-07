// Heading structure of a case page in document order (task 10, 2026-12-05; docs/case-typography-roles.md, column "level").
// Usage: `node tests/case/headings-order-check.cjs` (own static server; BASE_URL uses a running one). `--report` never fails.
// Env: CHROMIUM_PATH / CHROME_PATH, CASES (default greenly,jane,example), BREAK=1 (self-test: `.kc-ai-title` goes back to the subheading size).
// On greenly, jane and example, FR and EN, at 360, 820 and 1440 wide: every visible heading (h1-h4 and the heading classes) is taken in document
// order; its level comes from the role table (chapter 1, subheading 2, group 3, item 4). Red: (a) a heading with no level; (b) a heading that is not
// smaller than the nearest earlier heading of a smaller level number by at least 16% (the step the system accepts: 24 -> 20 is 16.7%), unless the
// size is equal and the weight is 600 or more and the colour is darker than the parent's (the rule for an item against its text); (c) a heading larger than its parent.
// A group or an item is the child of an earlier heading only inside the same block (a group in another block is a sibling, not a parent).
// Hidden headings (the title of an episode in desktop tabs, closed dialogs) are not counted.
const pw = require('playwright');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { ROLES, DICTIONARY, SKIP, LEVEL, HEADINGS } = require('./typography-roles.cjs');

const REPORT = process.argv.includes('--report');
const BREAK = process.env.BREAK || '';
const CASES = (process.env.CASES || 'greenly,jane,example').split(',');
const SIZES = [[360, 800], [820, 1100], [1440, 900]];
const MIN_STEP = 0.16;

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
const collect = ({ headings, dictionary, skip, brk }) => {
  if (brk === '1') document.querySelectorAll('.kc-ai-title').forEach(el => { el.style.fontSize = getComputedStyle(document.documentElement).getPropertyValue('--kc-case-h-sub'); });
  const profile = document.documentElement.dataset.kcProfile;
  const lum = c => { const m = c.match(/[\d.]+/g).map(Number); return 0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]; };
  const out = [];
  for (const el of document.querySelectorAll(headings)) {
    if (skip.some(s => el.closest(s) || el.matches(s))) continue;
    if (el.closest('dialog:not([open])')) continue;
    const r = el.getBoundingClientRect(); const s = getComputedStyle(el);
    if (r.width <= 2 || r.height <= 2 || s.visibility === 'hidden' || !el.textContent.trim()) continue;
    let role = null;
    for (const [sel, name, only] of dictionary) { if ((!only || only === profile) && el.matches(sel)) { role = name; break; } }
    out.push({ role, size: parseFloat(s.fontSize), weight: +s.fontWeight, lum: lum(s.color), text: el.textContent.trim().slice(0, 30), block: (el.closest('.kc-case-block') || {}).id || (() => { const b = el.closest('.kc-case-block'); return b ? [...document.querySelectorAll('.kc-case-block')].indexOf(b) : -1; })(), cls: (typeof el.className === 'string' && el.className.split(' ')[0]) || el.tagName.toLowerCase() });
  }
  return out;
};
(async () => {
  const server = await startServer(); const browser = await launch();
  const failures = new Map(); let checked = 0, pages = 0;
  const add = (k, ex) => { const e = failures.get(k); if (e) e.n += 1; else failures.set(k, { n: 1, ex }); };
  for (const [w, h] of SIZES) {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    for (const id of CASES) for (const lang of ['', 'en/']) {
      const res = await page.goto(`${server.base}/${lang}cases/${id}/`, { waitUntil: 'load' }).catch(() => null); // a French-only page has no English route
      if (!res || !res.ok()) continue;
      await page.waitForTimeout(300); pages += 1;
      const list = await page.evaluate(collect, { headings: HEADINGS, dictionary: DICTIONARY, skip: SKIP, brk: BREAK });
      const tag = `${lang || 'fr/'}${id}@${w}`;
      const stack = []; // earlier headings with a level
      for (const it of list) {
        checked += 1;
        if (it.role === 'cover-title' || it.role === 'cover-phrase') continue;
        const level = LEVEL[it.role];
        if (!level) { add(`heading without a level: ${it.cls} (role ${it.role || 'none'})`, `"${it.text}" ${tag}`); continue; }
        let parent = null;
        for (let i = stack.length - 1; i >= 0; i -= 1) if (stack[i].level < level && (stack[i].level < 3 || stack[i].block === it.block)) { parent = stack[i]; break; }
        if (parent) {
          const ratio = it.size / parent.size;
          const equalOk = it.size === parent.size && it.weight >= 600 && it.lum < parent.lum - 0.5;
          if (it.size > parent.size) add(`${it.cls} (${it.size}) is larger than its parent ${parent.cls} (${parent.size})`, `"${it.text}" under "${parent.text}" ${tag}`);
          else if (ratio > 1 - MIN_STEP && !equalOk) add(`${it.cls} ${it.size}px under ${parent.cls} ${parent.size}px: step ${((1 - ratio) * 100).toFixed(1)}% (< ${MIN_STEP * 100}%)`, `"${it.text}" under "${parent.text}" ${tag}`);
        }
        stack.push({ block: it.block, level, size: it.size, lum: it.lum, cls: it.cls, text: it.text });
      }
    }
    await page.close();
  }
  await browser.close(); server.stop();
  console.log(`headings-order-check: ${checked} headings on ${pages} pages (${CASES.length} x FR/EN x ${SIZES.map(s => s[0]).join('/')})`);
  for (const [k, v] of failures) console.log(`  RED: ${k} x${v.n} (e.g. ${v.ex})`);
  console.log(failures.size ? `FAIL: ${failures.size} finding(s)` : 'OK: every heading is smaller than its parent by at least 16%');
  process.exit(failures.size && !REPORT ? 1 : 0);
})();
