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
// Task 3, edition 3 (2026-12-05): (d) lead text (chapter intro, text-6, callout, the description in the fixed column) is ONE size from the token
// --kc-case-lead-size on every screen: 16, weight 400, muted colour, equal to the running text and never larger than the subheading;
// (e) group names are 24 / 20 / 20 (desktop / tablet / phone) at weight 600 (--kc-case-h-group); (f) open items (an item title
// with a text and no group name above it) are 20 / 20 / 16 and compact items (a group name above them) 16 on every screen - one structure,
// one size, whatever the block is called; (g) phone ladder chapter 32 > subheading 24 > group 20 > item 16 >= text, steps of at least 20%; (h) no tile or
// card lets its text out of its frame (360, 390, 414, 820). BREAK=1..5 prove that the checks catch a violation (see below).
// BREAK=1 forces the chapter title to the subheading size before measuring, to prove that the check catches a violation.
const pw = require('playwright');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const REPORT = process.argv.includes('--report');
const CASES = (process.env.CASES || 'greenly,jane,example').split(',');
const SIZES = [[1440, 900], [1180, 900], [1024, 800], [820, 1100], [414, 896], [390, 844], [360, 800], [350, 800]];
const ROLES = {
  chapter: '.kc-case-chapter-title',
  sub: '.kc-case-subhead, .kc-case-ttable-title, .kc-case-stat-title, .kc-case-anat-title, .kc-case-principle--closing > .kc-case-principle-title',
  // the passport labels of the cover (12/400 capitals, like Jane) are labels, not item titles
  // regular item titles; the compact ones of the named blocks (compare, track, cardset) are checked with their block
  item: '.kc-case-item-title:not(.kc-case-compare-row > *):not(.kc-case-stage-body > *):not(.kc-case-cardset *), .kc-case-chapter:not(.kc-case-chapter--hero) .kc-case-principle:not(.kc-case-principle--closing) > .kc-case-principle-title',
  figure: '.kc-case-figure-value',
  intro: '.kc-case-intro, .kc-case-callout, .kc-case-hero-desc, .kc-case-text6 .kc-case-text',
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
const measure = ({ roles, brk, brk2, brk3, brk4, brk5, brk6, brk7 }) => {
  if (brk) document.querySelectorAll(roles.chapter).forEach(el => { el.style.fontSize = '24px'; });
  if (brk2) document.querySelectorAll('.kc-case-item-title').forEach(el => { el.style.fontWeight = '400'; el.style.fontSize = '16px'; el.style.color = '#666'; });
  if (brk3) document.querySelectorAll('.kc-case-intro, .kc-case-text6 .kc-case-text').forEach(el => { el.style.fontSize = '20px'; });
  if (brk4) document.querySelectorAll('.kc-case-track > .kc-case-stages .kc-case-item-title').forEach(el => { el.style.fontSize = '16px'; });
  if (brk6) document.querySelectorAll('.kc-case-bar-value, .kc-case-figure-value').forEach(el => { el.style.marginRight = '-30px'; });
  if (brk5) document.querySelectorAll('.kc-case-figure').forEach(el => { el.style.minBlockSize = '0'; el.style.blockSize = '110px'; el.querySelectorAll('.kc-case-figure-label').forEach(l => { l.style.fontSize = '20px'; }); });
  const out = {};
  const shown = el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden'; };
  const lum = c => { const m = c.match(/[\d.]+/g).map(Number); return 0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]; };
  // Task 5: a plate (grey, blue, pink or any filled background) carries Ink text only; weight, not colour, tells the levels apart there.
  const onPlate = el => { for (let e = el; e && e !== document.body; e = e.parentElement) { const b = getComputedStyle(e).backgroundColor; if (b && b !== 'transparent' && !/rgba\(.*, 0\)$/.test(b)) return true; } return false; };
  const look = el => { const s = getComputedStyle(el); return { size: parseFloat(s.fontSize), weight: +s.fontWeight, lum: lum(s.color), plate: onPlate(el) }; };
  // Tiles and cards: nothing of their content leaves their frame.
  out.overflow = [];
  for (const f of document.querySelectorAll('.kc-case-figure, .kc-case-card, .kc-case-compare-row, .kc-case-compare-group, .kc-case-callout, .kc-case-nrow, .kc-case-principle')) {
    const R = f.getBoundingClientRect(); if (!R.width || !R.height) continue;
    for (const c of f.querySelectorAll('*')) {
      const r = c.getBoundingClientRect(); if (!r.width || !r.height) continue;
      if (r.bottom > R.bottom + 0.5 || r.right > R.right + 0.5 || r.left < R.left - 0.5) out.overflow.push(`${f.className.split(' ')[0]} > ${c.className || c.tagName}: ${(r.bottom - R.bottom).toFixed(1)}px below, ${(r.right - R.right).toFixed(1)}px right`);
    }
  }
  // Values at the right of a row (stat-bar figures, right-aligned table values): number of lines they occupy.
  out.rightValues = [...document.querySelectorAll('.kc-case-bar-value, .kc-case-table-value')].filter(el => shown(el) && getComputedStyle(el).textAlign === 'right').map(el => {
    const cs = getComputedStyle(el), lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.2;
    return { text: el.textContent.trim().slice(0, 30), lines: Math.round(el.getBoundingClientRect().height / lh), ws: cs.whiteSpace, nowrap: cs.whiteSpace === 'nowrap' };
  });
  // Task 5: nothing sticks out of the content column (page margins), and a number never stands apart from its unit.
  out.bars = [...document.querySelectorAll('.kc-case-bar')].filter(shown).map(b => { const r = b.getBoundingClientRect(), v = b.querySelector('.kc-case-bar-value').getBoundingClientRect(), l = b.querySelector('.kc-case-bar-label').getBoundingClientRect(); return `bar ${r.left | 0}-${r.right | 0} label ${l.left | 0}-${l.right | 0} value ${v.left | 0}-${v.right | 0} vw ${innerWidth} chapter ${[...document.querySelectorAll('.kc-case-chapter')].map(c => c.getBoundingClientRect().right | 0)}`; });
  // Task 6: in a block the heading is larger than the text under it (pairs, outermost first).
  out.pairs = [];
  { const PAIRS = [['.kc-case-next-title', '.kc-case-next-name'], ['.kc-case-next-name', '.kc-case-next-desc'], ['.kc-drawer-title', '.kc-drawer-body .kc-case-text, .kc-drawer-body p, .kc-drawer-body li']];
    const sz = el => { const c = getComputedStyle(el); return { size: parseFloat(c.fontSize), weight: +c.fontWeight, lum: lum(c.color) }; };
    if (brk7) document.querySelectorAll('.kc-case-next-title').forEach(el => { el.style.fontSize = getComputedStyle(document.querySelector('.kc-case-next-name') || el).fontSize; });
    for (const [a, b] of PAIRS) {
      const A = document.querySelector(a), B = document.querySelector(b);
      if (A && B) out.pairs.push({ a, b, A: sz(A), B: sz(B) });
    }
  }
  out.names = [...document.querySelectorAll('.kc-case-next-name')].filter(shown).map(e => { const c = getComputedStyle(e); return `${e.textContent.trim().slice(0, 28)}:${Math.round(e.getBoundingClientRect().height / parseFloat(c.lineHeight))}l${e.scrollWidth > e.clientWidth + 1 ? ' CLIPPED' : ''}`; });
  out.protrude = [];
  { const ch = [...document.querySelectorAll('.kc-case-chapter')].filter(shown);
    if (ch.length) {
      const limit = Math.max(...ch.map(c => c.getBoundingClientRect().right - parseFloat(getComputedStyle(c).paddingRight)));
      const skip = el => el.closest('.kc-case-carousel-track, .kc-case-visually-hidden, [hidden], .kc-case-dock, .kc-drawer, nav, pre, code') || getComputedStyle(el).position === 'fixed';
      for (const el of document.querySelectorAll('.kc-case-chapter *')) {
        if (!shown(el) || skip(el)) continue;
        const own = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
        if (!own) continue;
        const rg = document.createRange(); rg.selectNodeContents(el);
        const r = { right: Math.max(el.getBoundingClientRect().right, rg.getBoundingClientRect().right) };
        if (r.right > limit + 0.5) out.protrude.push(`${(el.className || el.tagName).toString().split(' ')[0]} "${el.textContent.trim().slice(0, 24)}" ${(r.right - limit).toFixed(1)}px past the margin`);
      }
    }
    const walker = document.createTreeWalker(document.querySelector('.kc-case') || document.body, NodeFilter.SHOW_TEXT);
    out.looseUnits = [];
    for (let n; (n = walker.nextNode());) {
      if (n.parentElement.closest('pre, code, script, style, .kc-ai-prompt, .kc-case-quote-text, .kc-case-code')) continue;
      const m = n.textContent.match(/\d \s?(?:h|min|s|ms|j|px|pt|Go|Mo|€|\$|£|mm|cm|km|kg|K|°|%)(?![\p{L}])/u);
      if (m) out.looseUnits.push(n.textContent.slice(Math.max(0, m.index - 6), m.index + 10));
    }
  }
  // Lead text: size, weight and colour of every paragraph, and the token itself.
  out.profile = document.documentElement.dataset.kcProfile;
  out.leadToken = getComputedStyle(document.documentElement).getPropertyValue('--kc-case-lead-size').trim();
  // the description of the cover is lead text only in the fixed column of the split layout (desktop)
  const leadSel = roles.intro.replace('.kc-case-hero-desc, ', document.documentElement.dataset.kcLayout === 'split' && out.profile === 'desktop' ? '.kc-case-hero-desc, ' : '');
  out.leads = [...document.querySelectorAll(leadSel)].filter(shown).map(look);
  out.mutedLum = (() => { const p = document.createElement('i'); p.style.color = 'var(--text-muted)'; document.body.append(p); const l = lum(getComputedStyle(p).color); p.remove(); return l; })();
  out.inkLum = (() => { const p = document.createElement('i'); p.style.color = 'var(--text-default)'; document.body.append(p); const l = lum(getComputedStyle(p).color); p.remove(); return l; })();
  out.platedText = [...document.querySelectorAll('.kc-case-chapter :is(.kc-case-text, .kc-case-intro, .kc-case-callout, .kc-case-code-note)')].filter(shown).filter(el => onPlate(el) && !el.closest('.kc-case-frame, .kc-case-figure-wrap')).filter(el => Math.abs(lum(getComputedStyle(el).color) - out.inkLum) > 0.01).map(el => `${(el.className || el.tagName).toString().split(' ')[0]} "${el.textContent.trim().slice(0, 20)}"`);
  out.bodyLook = (() => { const t = [...document.querySelectorAll('.kc-case-chapter .kc-case-text')].filter(el => !el.closest('.kc-case-text6, .kc-case-principle--closing')).filter(shown)[0]; return t ? look(t) : null; })();
  out.groups = [...document.querySelectorAll('.kc-case-group-label, .kc-case-cardset-title, .kc-ai-title')].filter(shown).map(look);
  // Every item title with a text, by structure: a group name in the same block above it = compact, none = open.
  out.itemsByStructure = [...document.querySelectorAll('.kc-case-item-title, .kc-case-principle-title')].filter(shown).filter(el => !el.closest('.kc-case-chapter--hero, .kc-case-principle--closing')).filter(el => el.nextElementSibling && el.nextElementSibling.classList.contains('kc-case-text')).map(el => {
    const block = el.closest('.kc-case-track, .kc-case-cardset, .kc-case-compare-group, .kc-case-compare');
    const named = !!(block && block.querySelector(':scope > .kc-case-group-label, :scope > .kc-case-cardset-title'));
    const principle = el.classList.contains('kc-case-principle-title');
    return { ...look(el), named, principle, where: block ? block.className.split(' ')[0] : 'plain' };
  });
  // Timeline: in a vertical track the dot is centred on the cap height of the first line of the stage title (any title size).
  out.dots = [...document.querySelectorAll('.kc-case-stage')].filter(shown).map(st => {
    const d = st.querySelector('.kc-case-stage-dot').getBoundingClientRect(), t = st.querySelector('.kc-case-item-title'), tr = t.getBoundingClientRect(), sz = parseFloat(getComputedStyle(t).fontSize);
    if (d.bottom <= tr.top + 1) return null; // horizontal track: the dot and the line stand above the title
    return Math.abs(d.top + d.height / 2 - (tr.top + 0.35 * sz));
  }).filter(v => v !== null);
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

// Task 6: the blocks of a case page take their sizes from the case tokens (--kc-case-*). The tokens of the homepage (--kc-type-heading-*,
// --kc-type-project-*) are allowed only for the cover and its big phrase (.kc-case-title, .kc-case-lead; case-lead.css) until there is one base.
for (const f of fs.readdirSync(path.join(__dirname, '../../styles')).filter(n => /^case.*\.css$/.test(n) && n !== 'case-lead.css')) {
  fs.readFileSync(path.join(__dirname, '../../styles', f), 'utf8').split('\n').forEach((line, i, all) => {
    if (!/font-size:\s*var\(--kc-type-(heading|project)-/.test(line)) return;
    const ctx = all.slice(Math.max(0, i - 8), i + 1).join(' ');
    if (!/\.kc-case-title|\.kc-case-lead\b/.test(ctx)) failures.push(`styles/${f}:${i + 1} uses a homepage token for a case block: ${line.trim().slice(0, 90)}`);
  });
}

(async () => {
  const server = await startServer();
  const browser = await launch();
  for (const id of CASES) {
    for (const prefix of ['', '/en']) {
      for (const [width, height] of SIZES) {
        const page = await browser.newPage({ viewport: { width, height } });
        // A French-only page (`locales: ["fr"]`) has no English route: nothing to measure there.
        const res = await page.goto(`${server.base}${prefix}/cases/${id}/`, { waitUntil: 'load' }).catch(() => null);
        if (!res || !res.ok()) { await page.close(); continue; }
        await page.evaluate(() => document.fonts.ready);
        const m = await page.evaluate(measure, { roles: ROLES, brk: process.env.BREAK === '1', brk2: process.env.BREAK === '2', brk3: process.env.BREAK === '3', brk4: process.env.BREAK === '4', brk5: process.env.BREAK === '5', brk6: process.env.BREAK === '6', brk7: process.env.BREAK === '7' });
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
        for (const it of m.itemLooks) if (it.text && it.size <= it.text.size + 0.01 && !it.plate) {
          ck(it.weight >= 600 && it.weight > it.text.weight, `item title ${it.size}px weight ${it.weight} must be bolder than its text (${it.text.weight}) when it is as large as the text`);
          ck(it.lum < it.text.lum, `item title ${it.size}px must be darker than its text (colour ${it.lum.toFixed(0)} against ${it.text.lum.toFixed(0)})`);
        }
        // (d) lead text: one token, one look, on every screen
        if (m.leads.length) {
          ck(m.leadToken === '16px', `the lead token is ${m.leadToken}, expected 16px`);
          const sizes = new Set(m.leads.map(x => x.size));
          ck(sizes.size === 1 && [...sizes][0] === parseFloat(m.leadToken), `lead text sizes ${[...sizes].join('/')} must all be the token ${m.leadToken}`);
          ck(m.leads.every(x => x.weight === 400), `lead text must be weight 400`);
          ck(m.leads.every(x => x.plate || Math.abs(x.lum - m.mutedLum) < 0.01), `lead text must be the muted text colour`);
          ck(m.leads.every(x => !x.plate || Math.abs(x.lum - m.inkLum) < 0.01), `lead text on a plate must be Ink (--text-default)`);
          if (m.bodyLook) ck(m.leads.every(x => x.size === m.bodyLook.size), `lead text ${[...sizes].join('/')} must equal the running text ${m.bodyLook.size}`);
        }
        // (g) phone ladder
        if (m.profile === 'mobile') {
          if (m.chapter) ck(m.chapter.min === 32 && m.chapter.max === 32, `phone chapter ${m.chapter.min}-${m.chapter.max} must be 32`);
          if (m.sub) ck(m.sub.min === 24 && m.sub.max === 24, `phone subheading ${m.sub.min}-${m.sub.max} must be 24`);
          if (m.chapter && m.sub) ck((m.chapter.min - m.sub.max) / m.chapter.min >= 0.2, `phone step chapter -> subheading is under 20%`);
          if (m.sub && m.item) ck((m.sub.min - m.item.max) / m.sub.min >= 0.2, `phone step subheading -> item is under 20%`);
        }
        // (i) a value at the right never breaks onto a second line on a phone (the label at the left wraps instead)
        if (m.profile === 'mobile') for (const v of m.rightValues) ck(v.lines <= 1 && v.nowrap, `value "${v.text}" breaks on a phone (${v.lines} lines, white-space ${v.ws})`);
        ck(m.platedText.length === 0, `text on a plate is not Ink: ${m.platedText.slice(0, 3).join('; ')}`);
        if (process.env.DEBUG_BARS) console.log(id, prefix, width, m.pairs.map(q => q.a + ' ' + q.A.size + '/' + q.B.size).join(' ; '), m.names.join(' | '));
        if (process.env.DEBUG_BARS && m.bars.length) console.log(id, prefix, width, m.bars.join(' | '));
        // (l) block heading > the text under it, by at least ~20% (equal only at weight 600+ and a darker colour)
        for (const q of m.pairs) {
          const drop = (q.A.size - q.B.size) / q.A.size;
          const allowed = q.A.size === q.B.size && q.A.weight >= 600 && q.A.lum < q.B.lum;
          ck(allowed || drop >= 0.16, `${q.a} ${q.A.size}px is not larger enough than ${q.b} ${q.B.size}px (step ${(drop * 100).toFixed(1)}%)`);
        }
        // (j) nothing sticks out of the page margins; (k) a number and its unit are tied by a no-break space
        ck(m.protrude.length === 0, `text sticks out of the content column: ${m.protrude.slice(0, 3).join('; ')}`);
        ck(m.looseUnits.length === 0, `number and unit not tied: ${m.looseUnits.slice(0, 3).join(' | ')}`);
        // (h) nothing leaves its tile or card
        ck(m.overflow.length === 0, `text leaves its tile/card: ${m.overflow.slice(0, 3).join('; ')}`);
        // (e) group names: 24 / 20 / 20, weight 600
        const groupSize = m.profile === 'desktop' ? 24 : m.profile === 'tablet' ? 20 : 20;
        for (const g of m.groups) ck(g.size === groupSize && g.weight === 600, `group name ${g.size}/${g.weight} must be ${groupSize}/600 on ${m.profile}`);
        // (f) one structure, one size: open items 20 / 20 / 16, compact items 16, principles (open items too) as open items
        const openSize = m.profile === 'mobile' ? 16 : 20;
        for (const it of m.itemsByStructure) {
          if (it.named) ck(it.size === 16 && it.weight === 600, `compact item in ${it.where} is ${it.size}/${it.weight}, must be 16/600`);
          else if (!it.principle || it.where === 'plain') ck(it.size === openSize && it.weight >= 600, `open item in ${it.where} is ${it.size}/${it.weight}, must be ${openSize}/600 or bolder on ${m.profile}`);
        }
        ck(m.dots.every(v => v < 0.75), `timeline dot is off the cap-height centre of its title by ${Math.max(0, ...m.dots).toFixed(1)}px (at most 0.75)`);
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
