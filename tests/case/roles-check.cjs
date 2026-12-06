// Every visible text of a case page has a role from docs/case-typography-roles.md (task 9, 2026-12-05).
// Usage: `node tests/case/roles-check.cjs` (own static server; BASE_URL uses a running one). `--report` lists the findings and never fails.
// Env: CHROMIUM_PATH / CHROME_PATH, CASES (default greenly,jane,example), BREAK=1 (self-test: line 1.5 on a text; the check must FAIL),
//      BREAK=2 (a text element with no role in the dictionary; must FAIL).
// Red: (a) size, weight, line height or colour differs from the table; (b) a visible text element has no role in the dictionary
// (tests/case/typography-roles.cjs); (c) two elements of one role and one size have different line heights.
// Roles marked `pending` keep their present value and are printed as open decisions.
const pw = require('playwright');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { ROLES, DICTIONARY, SKIP } = require('./typography-roles.cjs');

const REPORT = process.argv.includes('--report');
const BREAK = process.env.BREAK || '';
const CASES = (process.env.CASES || 'greenly,jane,example').split(',');
const SIZES = [[360, 800], [820, 1100], [1440, 900]];
const PROFILE = { desktop: 0, tablet: 1, mobile: 2 };

const add = (map, key, example) => { const e = map.get(key); if (e) e.n += 1; else map.set(key, { n: 1, example }); };
async function startServer() {
  if (process.env.BASE_URL) return { base: process.env.BASE_URL, stop() {} };
  const port = 18000 + Math.floor(Math.random() * 1000);
  const child = spawn(process.execPath, [path.join(__dirname, '../runtime/server.mjs')], { env: { ...process.env, PORT: String(port) }, stdio: 'ignore' });
  const base = `http://127.0.0.1:${port}`;
  for (let i = 0; i < 50; i += 1) {
    try { const r = await fetch(`${base}/`); if (r.ok) break; } catch {}
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  return { base, stop() { child.kill(); } };
}
async function launch() {
  const c = [process.env.CHROMIUM_PATH, process.env.CHROME_PATH, '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(x => x && fs.existsSync(x));
  return pw.chromium.launch(c ? { executablePath: c, args: ['--no-sandbox'] } : {});
}

// Runs in the page: one record per visible text element (an element that owns a non-empty text node).
const collect = ({ dictionary, skip, brk }) => {
  const profile = document.documentElement.dataset.kcProfile;
  if (brk === '1') { const t = document.querySelector('main .kc-case-text'); if (t) t.style.lineHeight = '1.5'; }
  if (brk === '2') { const t = document.querySelector('main .kc-case-text'); if (t) { t.classList.remove('kc-case-text'); t.classList.add('kc-case-forgotten'); } }
  const out = [];
  const seen = new Set();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (!n.textContent.trim()) continue;
    const el = n.parentElement;
    if (!el || seen.has(el) || el.closest('script,style,noscript,svg')) continue;
    seen.add(el);
    if (skip.some(s => el.closest(s))) continue;
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    if (!r.width || !r.height || s.visibility === 'hidden') continue;
    let role = null;
    for (const [sel, name, only] of dictionary) { if ((!only || only === profile) && el.matches(sel)) { role = name; break; } }
    const chain = []; for (let e = el; e && e.tagName !== 'MAIN' && chain.length < 4; e = e.parentElement) chain.push(e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className ? '.' + e.className.split(' ')[0] : ''));
    out.push({ role, fs: parseFloat(s.fontSize), fw: +s.fontWeight, lh: parseFloat(s.lineHeight) / parseFloat(s.fontSize), col: s.color, where: chain.join(' < '), text: n.textContent.trim().slice(0, 28) });
  }
  return { profile: document.documentElement.dataset.kcProfile, items: out };
};

(async () => {
  const server = await startServer();
  const browser = await launch();
  const failures = new Map(), pending = new Set(), unmapped = new Map();
  let checked = 0;
  for (const [w, h] of SIZES) {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    for (const id of CASES) for (const lang of ['', 'en/']) {
      // A page in French only has no English route (its address answers with the 404; the browser may report that as a navigation error): nothing to check there.
      const res = await page.goto(`${server.base}/${lang}cases/${id}/`, { waitUntil: 'load' }).catch(() => null);
      if (!res || !res.ok()) continue;
      await page.waitForTimeout(300);
      // Reveal what is hidden until used: the chapter dock and its list, then the side window ("Keep exploring" opener).
      await page.evaluate(() => window.scrollTo(0, Math.round(document.documentElement.scrollHeight * 0.4)));
      await page.waitForTimeout(250);
      const dockBtn = page.locator('[data-kc-dock-open]:visible').first();
      if (await dockBtn.count()) { await dockBtn.click({ timeout: 2000 }).catch(() => {}); await page.waitForTimeout(250); }
      const drawerBtn = page.locator('.kc-drawer-open:visible, [data-kc-drawer-open]:visible').first();
      if (await drawerBtn.count()) { await drawerBtn.click({ timeout: 2000 }).catch(() => {}); await page.waitForTimeout(450); }
      const { profile, items } = await page.evaluate(collect, { dictionary: DICTIONARY, skip: SKIP, brk: BREAK });
      const idx = PROFILE[profile];
      const groups = {};
      for (const it of items) {
        checked += 1;
        const tag = `${lang || 'fr/'}${id}@${w}`;
        if (!it.role) { add(unmapped, `${it.where.split(' < ').slice(0, 2).join(' < ')} ${it.fs}/${it.fw}/${it.lh.toFixed(2)}`, `"${it.text}" ${tag}`); continue; }
        const R = ROLES[it.role];
        if (R.pending) pending.add(`${it.role}: ${R.pending}`);
        const sizes = R.size === 'cover' ? null : [R.size[idx], ...(R.also || [])];
        const weights = [].concat(R.weight);
        const bad = [];
        if (sizes && !sizes.includes(it.fs)) bad.push(`size ${it.fs} (table ${sizes.join('/')})`);
        else if (!sizes && (it.fs < 32 || it.fs > 56)) bad.push(`cover size ${it.fs}`);
        if (!weights.includes(it.fw)) bad.push(`weight ${it.fw} (table ${weights.join('/')})`);
        if (!R.lh.some(v => Math.abs(v - it.lh) < 0.012)) bad.push(`line ${it.lh.toFixed(3)} (table ${R.lh.join('/')})`);
        if (!R.colors.includes(it.col)) bad.push(`colour ${it.col}`);
        if (bad.length) add(failures, `${it.role} ${it.where.split(' < ').slice(0, 2).join(' < ')}: ${bad.join(', ')}`, `"${it.text}" ${tag}`);
        (groups[`${it.role}|${it.fs}`] ||= new Set()).add(it.lh.toFixed(2));
      }
      for (const [k, v] of Object.entries(groups)) if (v.size > 1 && !k.startsWith('cover-title')) add(failures, `same role and size, different lines: ${k} -> ${[...v].join(' / ')}`, `${lang || 'fr/'}${id}@${w}`);
    }
    await page.close();
  }
  await browser.close(); server.stop();
  console.log(`roles-check: ${checked} text elements on ${CASES.length} pages x FR/EN x ${SIZES.map(s => s[0]).join('/')}`);
  for (const [k, v] of unmapped) console.log(`  NO ROLE: ${k} x${v.n} (e.g. ${v.example})`);
  for (const [k, v] of failures) console.log(`  MISMATCH: ${k} x${v.n} (e.g. ${v.example})`);
  [...pending].forEach(m => console.log(`  pending (Kamila decides): ${m}`));
  const bad = unmapped.size + failures.size;
  console.log(bad ? `FAIL: ${bad} finding(s)` : 'OK: every text has a role and matches the table');
  process.exit(bad && !REPORT ? 1 : 0);
})();
