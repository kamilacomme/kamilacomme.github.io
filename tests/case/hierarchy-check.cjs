// Heading hierarchy of the case pages (task of 2026-12-05, docs/PROJECT-STATUS.md; claude/case-layout-rules.md section 4a).
// Usage: `node tests/case/hierarchy-check.cjs` (own static server; BASE_URL uses a running one).
//        `node tests/case/hierarchy-check.cjs --report` prints the table of measured sizes per role and never fails.
// Env: CHROMIUM_PATH / CHROME_PATH, CASES (comma list, default greenly,jane,example), BREAK=1 (self-test: the check must FAIL, see below).
// On greenly, jane and example, French and English, at 1440, 1180, 1024, 820 and 390 wide, reads the computed font-size of every role:
//   chapter > subheading > item title > running text (16), the big figure and the intro text are not larger than the subheading.
// Task 2 (2026-12-05): (a) a named block (compare, track, cardset) shows at most 3 visible levels (size + weight) - its name, the title of an
// item and the text; the name is larger than the item title, the item title is not smaller than the text; (b) the step between neighbouring
// sizes is at least 16% (Kamila's rule says about 25% with a 20% tolerance and names 24 -> 20 as fitting, 16.7%; 20 -> 18 and 18 -> 16 fail); (c) an item title as large as the text (16) is told apart by weight
// (600 against 400) and by a darker colour than the text.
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
  sub: '.kc-case-subhead, .kc-case-ttable-title, .kc-case-stat-title, .kc-case-anat-title, .kc-ai-title, .kc-case-principle--closing > .kc-case-principle-title',
  // the passport labels of the cover (12/400 capitals, like Jane) are labels, not item titles
  // regular item titles; the compact ones of the named blocks (compare, track, cardset) are checked with their block
  item: '.kc-case-item-title:not(.kc-case-compare-row > *):not(.kc-case-stage-body > *):not(.kc-case-cardset *), .kc-case-chapter:not(.kc-case-chapter--hero) .kc-case-principle:not(.kc-case-principle--closing) > .kc-case-principle-title',
  figure: '.kc-case-figure-value',
  intro: '.kc-case-intro, .kc-case-callout, .kc-case-hero-desc',
};
const failures = [];
const warnings = [];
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
const measure = ({ roles, brk, brk2 }) => {
  if (brk) document.querySelectorAll(roles.chapter).forEach(el => { el.style.fontSize = '24px'; });
  if (brk2) document.querySelectorAll('.kc-case-item-title').forEach(el => { el.style.fontWeight = '400'; el.style.fontSize = '16px'; el.style.color = '#666'; });
  const out = {};
  const shown = el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden'; };
  const lum = c => { const m = c.match(/[\d.]+/g).map(Number); return 0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]; };
  const look = el => { const s = getComputedStyle(el); return { size: parseFloat(s.fontSize), weight: +s.fontWeight, lum: lum(s.color) }; };
  // Named blocks: the name, the item titles and the texts of the items.
  out.blocks = [...document.querySelectorAll('.kc-case-compare, .kc-case-track, .kc-case-cardset')].map(b => {
    const name = [...b.querySelectorAll('.kc-case-group-label, .kc-case-cardset-title')].filter(shown).map(look);
    const items = [...b.querySelectorAll('.kc-case-item-title')].filter(shown).map(look);
    const texts = [...b.querySelectorAll('.kc-case-text')].filter(shown).map(look);
    return { cls: b.className.split(' ')[0], name, items, texts };
  }).filter(b => b.items.length);
  // Every item title: is it as large as the text, and does it differ by weight and colour?
  const textLook = (() => { const t = [...document.querySelectorAll('.kc-case-text')].filter(shown)[0]; return t ? look(t) : null; })();
  out.textLook = textLook;
  out.itemLooks = [...document.querySelectorAll(roles.item + ', .kc-case-compare-row > .kc-case-item-title, .kc-case-stage-body > .kc-case-item-title, .kc-case-cardset .kc-case-item-title')].filter(shown).map(el => {
    const t = el.nextElementSibling && el.nextElementSibling.classList.contains('kc-case-text') ? look(el.nextElementSibling) : null;
    return { ...look(el), text: t };
  });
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
        const m = await page.evaluate(measure, { roles: ROLES, brk: process.env.BREAK === '1', brk2: process.env.BREAK === '2' });
        await page.close();
        const label = `${id}${prefix ? ' en' : ' fr'} @${width}`;
        rows.push({ label, m });
        const ck = (ok, text) => { if (!ok) failures.push(`${label}: ${text}`); };
        if (m.chapter && m.sub) ck(m.chapter.min > m.sub.max, `chapter ${m.chapter.min} must be larger than subheading ${m.sub.max}`);
        if (m.sub && m.item) ck(m.sub.min > m.item.max, `subheading ${m.sub.min} must be larger than item title ${m.item.max}`);
        if (m.chapter && m.item && !m.sub) ck(m.chapter.min > m.item.max, `chapter ${m.chapter.min} must be larger than item title ${m.item.max}`);
        if (m.item) ck(m.item.min >= 16, `item title ${m.item.min} must not be smaller than the running text (16)`);
        if (m.sub) ck(m.sub.min > 16, `subheading ${m.sub.min} must be larger than the running text (16)`);
        if (m.sub && m.figure) ck(m.figure.max <= m.sub.max, `figure ${m.figure.max} must not be larger than subheading ${m.sub.max}`);
        if (m.sub && m.intro) ck(m.intro.max <= m.sub.max, `intro text ${m.intro.max} must not be larger than subheading ${m.sub.max}`);
        if (m.chapter && m.intro) ck(m.intro.max < m.chapter.min, `intro text ${m.intro.max} must be smaller than chapter ${m.chapter.min}`);
        // (b) the step between neighbouring sizes is at least 20% (tablet: reported only)
        const step = (a, b, what) => { if (a && b) { const drop = (a - b) / a; if (drop < 0.16) ck(false, `${what} ${a} -> ${b} is a step of ${(drop * 100).toFixed(1)}% (at least 16%: 24 -> 20 passes, 20 -> 18 does not)`); else if (drop < 0.2 && width >= 768 && width < 1080) warnings.push(`${what} ${a} -> ${b} on a tablet is a step of ${(drop * 100).toFixed(1)}% (passes, but weak: Kamila decides)`); } };
        if (m.chapter && m.sub) step(m.chapter.min, m.sub.max, 'chapter -> subheading');
        if (m.sub && m.item) step(m.sub.min, m.item.max, 'subheading -> item title');
        // (c) an item title as large as the text: told apart by weight and a darker colour
        for (const it of m.itemLooks) if (it.text && it.size <= it.text.size + 0.01) {
          ck(it.weight >= 600 && it.weight > it.text.weight, `item title ${it.size}px weight ${it.weight} must be bolder than its text (${it.text.weight}) when it is as large as the text`);
          ck(it.lum < it.text.lum, `item title ${it.size}px must be darker than its text (colour ${it.lum.toFixed(0)} against ${it.text.lum.toFixed(0)})`);
        }
        // (a) named blocks: at most 3 visible levels; name > item title >= text
        for (const b of m.blocks) {
          const key = x => `${x.size}/${x.weight}`;
          const levels = new Set([...b.name, ...b.items, ...b.texts].map(key));
          ck(levels.size <= 3, `${b.cls}: ${levels.size} levels (${[...levels].join(', ')}), at most 3`);
          if (b.name.length) {
            const n = Math.min(...b.name.map(x => x.size)), i = Math.max(...b.items.map(x => x.size));
            ck(n > i, `${b.cls}: block name ${n} must be larger than the item title ${i}`);
            step(n, i, `${b.cls}: name -> item title`);
          }
          const t = Math.max(...b.texts.map(x => x.size)), i2 = Math.min(...b.items.map(x => x.size));
          ck(i2 >= t, `${b.cls}: item title ${i2} must not be smaller than the text ${t}`);
        }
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
  for (const w of [...new Set(warnings)]) console.log('note: ' + w);
  console.log(`hierarchy-check: ${rows.length} pages checked, order chapter > subheading > item > text holds`);
})().catch(e => { console.error(e); process.exit(1); });
