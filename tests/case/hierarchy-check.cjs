// Heading hierarchy of the case pages (task of 2026-12-05, docs/PROJECT-STATUS.md; claude/case-layout-rules.md section 4a).
// Usage: `node tests/case/hierarchy-check.cjs` (own static server; BASE_URL uses a running one).
//        `node tests/case/hierarchy-check.cjs --report` prints the table of measured sizes per role and never fails.
// Env: CHROMIUM_PATH / CHROME_PATH, CASES (comma list, default greenly,jane,example), BREAK=1 (self-test: the check must FAIL, see below).
// On greenly, jane and example, French and English, at 1440, 1180, 1024, 820 and 390 wide, reads the computed font-size of every role:
//   chapter > subheading > item title > running text (16), the big figure and the intro text are not larger than the subheading.
// BREAK=1 forces the chapter title to the subheading size before measuring, to prove that the check catches a violation.
const pw = require('playwright');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const REPORT = process.argv.includes('--report');
const CASES = (process.env.CASES || 'greenly,jane,example').split(',');
const SIZES = [[1440, 900], [1180, 900], [1024, 800], [820, 1100], [390, 844]];
const ROLES = {
  chapter: '.kc-case-chapter-title',
  sub: '.kc-case-subhead, .kc-case-ttable-title, .kc-case-stat-title, .kc-case-group-label, .kc-case-anat-title, .kc-ai-title, .kc-case-principle--closing > .kc-case-principle-title, .kc-case-cardset-title',
  // the passport labels of the cover (12/400 capitals, like Jane) are labels, not item titles
  item: '.kc-case-item-title, .kc-case-chapter:not(.kc-case-chapter--hero) .kc-case-principle:not(.kc-case-principle--closing) > .kc-case-principle-title',
  figure: '.kc-case-figure-value',
  intro: '.kc-case-intro, .kc-case-callout, .kc-case-hero-desc',
};
const failures = [];
const rows = [];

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
  const candidates = [process.env.CHROMIUM_PATH, process.env.CHROME_PATH, '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'];
  const executablePath = candidates.find(c => c && fs.existsSync(c));
  return pw.chromium.launch(executablePath ? { executablePath, args: ['--no-sandbox'] } : {});
}

// Runs in the page: { role: { min, max, weight, n } } of the elements that take space (hidden ones are skipped).
const measure = ({ roles, brk }) => {
  if (brk) document.querySelectorAll(roles.chapter).forEach(el => { el.style.fontSize = '24px'; });
  const out = {};
  for (const [role, sel] of Object.entries(roles)) {
    const sizes = []; const weights = new Set();
    for (const el of document.querySelectorAll(sel)) {
      const r = el.getBoundingClientRect(); const s = getComputedStyle(el);
      if (!r.width || !r.height || s.visibility === 'hidden') continue;
      sizes.push(parseFloat(s.fontSize)); weights.add(s.fontWeight);
    }
    out[role] = sizes.length ? { min: Math.min(...sizes), max: Math.max(...sizes), weights: [...weights].join('/'), n: sizes.length } : null;
  }
  return out;
};

(async () => {
  const server = await startServer();
  const browser = await launch();
  for (const id of CASES) {
    for (const prefix of ['', '/en']) {
      for (const [width, height] of SIZES) {
        const page = await browser.newPage({ viewport: { width, height } });
        await page.goto(`${server.base}${prefix}/cases/${id}/`, { waitUntil: 'load' });
        await page.evaluate(() => document.fonts.ready);
        const m = await page.evaluate(measure, { roles: ROLES, brk: process.env.BREAK === '1' });
        await page.close();
        const label = `${id}${prefix ? ' en' : ' fr'} @${width}`;
        rows.push({ label, m });
        const ck = (ok, text) => { if (!ok) failures.push(`${label}: ${text}`); };
        if (m.chapter && m.sub) ck(m.chapter.min > m.sub.max, `chapter ${m.chapter.min} must be larger than subheading ${m.sub.max}`);
        if (m.sub && m.item) ck(m.sub.min > m.item.max, `subheading ${m.sub.min} must be larger than item title ${m.item.max}`);
        if (m.chapter && m.item && !m.sub) ck(m.chapter.min > m.item.max, `chapter ${m.chapter.min} must be larger than item title ${m.item.max}`);
        if (m.item) ck(m.item.min > 16, `item title ${m.item.min} must be larger than the running text (16)`);
        if (m.sub) ck(m.sub.min > 16, `subheading ${m.sub.min} must be larger than the running text (16)`);
        if (m.sub && m.figure) ck(m.figure.max <= m.sub.max, `figure ${m.figure.max} must not be larger than subheading ${m.sub.max}`);
        if (m.sub && m.intro) ck(m.intro.max <= m.sub.max, `intro text ${m.intro.max} must not be larger than subheading ${m.sub.max}`);
        if (m.chapter && m.intro) ck(m.intro.max < m.chapter.min, `intro text ${m.intro.max} must be smaller than chapter ${m.chapter.min}`);
      }
    }
  }
  await browser.close(); server.stop();
  if (REPORT) {
    const f = r => (r ? (r.min === r.max ? `${r.min}` : `${r.min}-${r.max}`) + `/${r.weights}` : '-');
    console.log('case/lang @width | chapter | sub | item | figure | intro  (size/weight)');
    for (const { label, m } of rows) console.log(`${label.padEnd(18)}| ${f(m.chapter).padEnd(8)}| ${f(m.sub).padEnd(9)}| ${f(m.item).padEnd(9)}| ${f(m.figure).padEnd(9)}| ${f(m.intro)}`);
    return;
  }
  if (failures.length) { console.error(`hierarchy-check: ${failures.length} violation(s)`); failures.forEach(f => console.error(' - ' + f)); process.exit(1); }
  console.log(`hierarchy-check: ${rows.length} pages checked, order chapter > subheading > item > text holds`);
})().catch(e => { console.error(e); process.exit(1); });
