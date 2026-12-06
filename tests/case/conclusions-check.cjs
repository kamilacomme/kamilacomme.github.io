// Geometry QA of the conclusion blocks (task 29: columns-3, title-table, numbered-rows, two-columns, cards-photo, track)
// on the example page (/cases/example/ and /en/cases/example/, chapter "conclusion-blocks").
// Usage: start `npm run test:serve`, then `node tests/case/conclusions-check.cjs [report.json]`
//   BROWSER=webkit for WebKit (default: the Chrome of CHROME_PATH, else Google Chrome on macOS, Chromium of the lab).
// Checks at 1920, 1440, 1280, 1194, 1024, 834, 768, 430, 393 and 360, French and English:
//   - no horizontal scroll (the page and every block);
//   - every item of a grid starts on a column line and ends on one (+-1px; 12 columns, 4 in a container under 30rem);
//   - items that stand in one row start at the same height; the first baselines of the number, the title and the text of a row meet (+-1px; task 19, they were the cap tops);
//   - every line of the blocks is 1px --border-subtle (rgb(230, 224, 230)), nothing else draws a line;
//   - the track is horizontal exactly from a 73.5rem container (and only with 4 or 8 stages), 8 short ones in one row;
//   - the view of a title-table follows data-fit / data-stacked (each value in one line when it is in one line);
//   - from a 73.5rem container no item text is wider than 4 columns (the text of a chapter, task 7);
//   - the frames of cards-photo are 4:3.
const fs = require('fs');
const BASE = process.env.BASE_URL || 'http://127.0.0.1:8000';
const WIDTHS = [1920, 1440, 1280, 1194, 1024, 834, 768, 430, 393, 360];
const LINE = 'rgb(230, 224, 230)';
const TYPES = ['columns-3', 'title-table', 'numbered-rows', 'two-columns', 'cards-photo', 'track'];
const failures = [];
const fail = (where, message) => failures.push(`${where}: ${message}`);

function launch() {
  const pw = require('playwright');
  if (process.env.BROWSER === 'webkit') return pw.webkit.launch();
  return pw.chromium.launch({ executablePath: process.env.CHROME_PATH || (fs.existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome') });
}

// Runs in the page: one record per conclusion block.
function measure(types) {
  const out = [];
  const round = v => Math.round(v * 10) / 10;
  const canvas = document.createElement('canvas').getContext('2d');
  // Top of the capital letters of the first line of an element (trimmed text: the box top; else from the font metrics).
  const capTop = el => {
    const cs = getComputedStyle(el), r = el.getBoundingClientRect();
    if ((cs.textBoxTrim || '').includes('start')) return r.top;
    canvas.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const m = canvas.measureText('H');
    const lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.2;
    const content = m.fontBoundingBoxAscent + m.fontBoundingBoxDescent;
    return r.top + parseFloat(cs.paddingTop) + (lh - content) / 2 + (m.fontBoundingBoxAscent - m.actualBoundingBoxAscent);
  };
  // Baseline of the first line of an element (task 19: text beside text stands on one first baseline): a zero-size inline probe at its start.
  const firstBase = el => { const s = document.createElement('span'); s.style.cssText = 'display:inline-block;width:0;height:0'; el.insertBefore(s, el.firstChild); const y = s.getBoundingClientRect().bottom; s.remove(); return y; };
  document.querySelectorAll('#chapter-conclusion-blocks > .kc-case-block').forEach((block, index) => {
    const type = block.dataset.kcBlock;
    if (!types.includes(type)) return;
    const b = block.getBoundingClientRect();
    const n = b.width < 480 ? 4 : 12, g = n === 4 ? 16 : 24, col = (b.width - (n - 1) * g) / n;
    const starts = Array.from({ length: n }, (_, i) => b.left + i * (col + g)), ends = starts.map(s => s + col);
    const rec = { index, type, container: round(b.width), n, scrollW: block.scrollWidth, clientW: block.clientWidth, items: [], lines: [], tops: [] };
    const lineOf = (el, where) => {
      const cs = getComputedStyle(el);
      for (const side of ['Top', 'Bottom', 'Left', 'Right']) {
        const w = parseFloat(cs[`border${side}Width`]);
        if (w > 0) rec.lines.push({ where, side, width: w, color: cs[`border${side}Color`] });
      }
    };
    const item = (el, label) => { const r = el.getBoundingClientRect(); rec.items.push({ label, left: round(r.left), right: round(r.right), top: round(r.top), bottom: round(r.bottom) }); };
    rec.starts = starts.map(round); rec.ends = ends.map(round);
    // The text of an item: from 73.5rem never wider than 4 columns (the text of a chapter), measured by its box.
    rec.texts = [...block.querySelectorAll('.kc-case-text')].map(el => { const r = el.getBoundingClientRect(); return { left: round(r.left), width: round(r.width) }; });
    rec.col = round(col); rec.gutter = g;
    if (['columns-3', 'two-columns'].includes(type) && block.querySelector('.kc-case-cardgrid')) {
      block.querySelectorAll('.kc-case-cardgrid > li').forEach((li, i) => { item(li, `card ${i + 1}`); lineOf(li, `card ${i + 1}`); });
    }
    if (type === 'cards-photo') {
      block.querySelectorAll('.kc-case-cardgrid > li').forEach((li, i) => {
        item(li, `card ${i + 1}`);
        const f = li.querySelector('.kc-case-frame'); if (f) { const r = f.getBoundingClientRect(); rec.items.push({ label: `frame ${i + 1}`, ratio: Math.round(r.width / r.height * 1000) / 1000, left: round(r.left), right: round(r.right), top: round(r.top), bottom: round(r.bottom), frame: true }); }
        else lineOf(li, `card ${i + 1}`);
      });
    }
    if (type === 'numbered-rows') {
      const grid = block.querySelector('.kc-case-nrows');
      rec.layout = grid.dataset.layout || 'rows';
      grid.querySelectorAll(':scope > li').forEach((li, i) => {
        item(li, `row ${i + 1}`); lineOf(li, `row ${i + 1}`);
        const num = li.querySelector('.kc-case-nrow-num'), title = li.querySelector('.kc-case-item-title'), text = li.querySelector('.kc-case-text');
        rec.tops.push({ label: `row ${i + 1}`, num: round(firstBase(num)), title: round(firstBase(title)), text: round(firstBase(text)), numLeft: round(num.getBoundingClientRect().left), titleLeft: round(title.getBoundingClientRect().left), textLeft: round(text.getBoundingClientRect().left), textRight: round(text.getBoundingClientRect().right), numRight: round(num.getBoundingClientRect().right), titleRight: round(title.getBoundingClientRect().right), sideBySide: text.getBoundingClientRect().left >= title.getBoundingClientRect().right });
      });
    }
    if (type === 'two-columns' && block.querySelector('.kc-case-compare')) {
      rec.compare = true;
      const groups = [...block.querySelectorAll('.kc-case-compare-group')];
      groups.forEach((gr, gi) => { item(gr, `group ${gi + 1}`); });
      const rows = groups.map(gr => [...gr.querySelectorAll('.kc-case-compare-row')]);
      rows[0].forEach((row, i) => { item(row, `left row ${i + 1}`); item(rows[1][i], `right row ${i + 1}`); lineOf(row, `left row ${i + 1}`); lineOf(rows[1][i], `right row ${i + 1}`);
        rec.tops.push({ label: `pair ${i + 1}`, left: round(row.getBoundingClientRect().top), right: round(rows[1][i].getBoundingClientRect().top), leftBottom: round(row.getBoundingClientRect().bottom), rightBottom: round(rows[1][i].getBoundingClientRect().bottom) }); });
      rec.labels = groups.map(gr => round(capTop(gr.querySelector('.kc-case-group-label'))));
      rec.sideBySide = groups[0].getBoundingClientRect().top === groups[1].getBoundingClientRect().top;
    }
    if (type === 'title-table') {
      const t = block.querySelector('.kc-case-ttable');
      rec.stacked = t.hasAttribute('data-stacked'); rec.fit = t.dataset.fit || null;
      const title = block.querySelector('.kc-case-ttable-title'), table = block.querySelector('.kc-case-table');
      item(table, 'table'); item(title, 'title');
      rec.wideView = t.hasAttribute('data-wide'); rec.titleTop = round(firstBase(title)); rec.tableTop = round(firstBase(table.querySelector('.kc-case-table-name')));
      rec.rows = [...table.querySelectorAll('.kc-case-table-row')].map(row => {
        lineOf(row, 'row');
        const dt = row.querySelector('dt').getBoundingClientRect(), dd = row.querySelector('dd').getBoundingClientRect(), r = row.getBoundingClientRect();
        const lh = parseFloat(getComputedStyle(row.querySelector('dt')).lineHeight);
        return { oneLine: Math.abs(dt.top - dd.top) < 2 && dt.height < lh * 1.5 && dd.height < lh * 1.5, stackedView: dd.top >= dt.bottom - 1, ddRight: round(dd.right), rowRight: round(r.right), ddLeft: round(dd.left), dtRight: round(dt.right), overflow: row.scrollWidth > row.clientWidth + 1 };
      });
    }
    if (type === 'track') {
      const t = block.querySelector('.kc-case-track'), stages = [...t.querySelectorAll('.kc-case-stage')];
      rec.n = stages.length; rec.h = t.hasAttribute('data-h'); rec.rowsAttr = t.dataset.rows || null;
      rec.stages = stages.map(s => { const r = s.getBoundingClientRect(); return { left: round(r.left), right: round(r.right), top: round(r.top), bottom: round(r.bottom) }; });
      const label = t.querySelector('.kc-case-group-label'), first = stages[0].querySelector('.kc-case-item-title');
      rec.labelTop = round(firstBase(label)); rec.firstTitleTop = round(firstBase(first));
      rec.labelBox = (({ left, right, top }) => ({ left: round(left), right: round(right), top: round(top) }))(label.getBoundingClientRect());
      rec.ol = (({ left, right }) => ({ left: round(left), right: round(right) }))(t.querySelector('.kc-case-stages').getBoundingClientRect());
      rec.dots = stages.map(s => { const d = s.querySelector('.kc-case-stage-dot'), cs = getComputedStyle(d), r = d.getBoundingClientRect(); return { w: round(r.width), h: round(r.height), done: d.dataset.done, bg: cs.backgroundColor, border: cs.borderTopWidth, borderColor: cs.borderTopColor, left: round(r.left), top: round(r.top) }; });
      rec.stageLines = stages.map(s => { const cs = getComputedStyle(s.querySelector('.kc-case-stage-mark'), '::after'); return { display: cs.display, bg: cs.backgroundColor, w: cs.width, h: cs.height }; });
      rec.dotCentres = stages.map(s => { const d = s.querySelector('.kc-case-stage-dot').getBoundingClientRect(); return round(d.top + d.height / 2); });
    }
    out.push(rec);
  });
  return out;
}

(async () => {
  const browser = await launch();
  const report = [];
  for (const lang of ['fr', 'en']) for (const width of WIDTHS) {
    const ctx = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce', hasTouch: width < 500, isMobile: width < 500 && !process.env.BROWSER });
    const page = await ctx.newPage();
    await page.goto(`${BASE}${lang === 'fr' ? '' : '/en'}/cases/example/`, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(150);
    const where = `${lang} ${width}`;
    const m = await page.evaluate(measure, TYPES);
    const page_ = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: innerWidth }));
    if (page_.sw > page_.iw + 1) fail(where, `the page scrolls sideways (${page_.sw} > ${page_.iw})`);
    for (const r of m) {
      const at = `${where} ${r.type}#${r.index}`;
      if (r.scrollW > r.clientW + 1) fail(at, `the block scrolls sideways (${r.scrollW} > ${r.clientW})`);
      const near = (v, list) => list.some(x => Math.abs(x - v) <= 1);
      for (const it of r.items) {
        if (!near(it.left, r.starts)) fail(at, `${it.label} starts at ${it.left}, not on a column line (${r.starts.join(', ')})`);
        if (!near(it.right, r.ends)) fail(at, `${it.label} ends at ${it.right}, not on a column line (${r.ends.join(', ')})`);
        if (it.frame && Math.abs(it.ratio - 4 / 3) > 0.02) fail(at, `${it.label} is ${it.ratio}:1, not 4:3`);
      }
      // Cards of one row start at one height.
      const cards = r.items.filter(i => /^card \d+$/.test(i.label));
      for (const c of cards) { const row = cards.filter(o => Math.abs(o.top - c.top) < 2); if (row.length > 1 && row.some(o => Math.abs(o.top - row[0].top) > 1)) fail(at, 'cards of one row do not start at one height'); }
      if (r.container >= 1176) {
        const four = 4 * r.col + 3 * r.gutter;
        r.texts.forEach((t, i) => { if (t.width > four + 1) fail(at, `text ${i + 1} is ${t.width}px wide, over 4 columns (${Math.round(four)}px) in a container of ${r.container}px`); });
      }
      for (const l of r.lines) if (l.width !== 1 || l.color !== LINE) fail(at, `${l.where} ${l.side}: line ${l.width}px ${l.color}, expected 1px ${LINE}`);
      if (r.type === 'numbered-rows') {
        for (const t of r.tops) {
          if (r.layout === 'rows') {
            if (Math.abs(t.num - t.title) > 1) fail(at, `${t.label}: the number baseline ${t.num} and the title baseline ${t.title} differ`);
            if (t.sideBySide && Math.abs(t.title - t.text) > 1) fail(at, `${t.label}: the title baseline ${t.title} and the text baseline ${t.text} differ`);
          }
        }
      }
      if (r.type === 'two-columns' && r.compare) {
        if (r.container >= 640) {
          if (!r.sideBySide) fail(at, 'the two groups are not side by side');
          for (const t of r.tops) if (Math.abs(t.left - t.right) > 1 || Math.abs(t.leftBottom - t.rightBottom) > 1) fail(at, `${t.label}: the two cells of a row differ in top or bottom`);
          if (Math.abs(r.labels[0] - r.labels[1]) > 1) fail(at, 'the two group captions are not at one height');
        } else if (r.sideBySide) fail(at, 'the groups are side by side under 40rem');
      }
      if (r.type === 'title-table') {
        const wide = r.container >= 640;
        if (wide && !r.wideView && Math.abs(r.titleTop - r.tableTop) > 1) fail(at, `the title baseline ${r.titleTop} does not meet the first row's baseline ${r.tableTop} (task 19)`);
        for (const row of r.rows) {
          if (r.stacked || (r.fit === 'a' && r.container < 640) || (r.fit === 'b' && r.container < 776) || (r.fit === 'c' && !((r.container >= 992 && r.container < 1176) || r.container >= 1192))) {
            if (!row.stackedView) fail(at, 'a table in the stacked view (or under its step) has a row in one line');
          } else {
            if (!row.oneLine) fail(at, `table step ${r.fit} is on the one-line view but a row wraps at container ${r.container}`);
            if (row.ddRight > row.rowRight + 1) fail(at, 'a value leaves its row');
          }
          if (row.overflow) fail(at, 'a table row scrolls sideways');
        }
      }
      if (r.type === 'track') {
        const wide = r.container >= 1176;
        const sameRow = r.stages.every(s => Math.abs(s.top - r.stages[0].top) < 2);
        const rowsOf = new Set(r.stages.map(s => Math.round(s.top))).size;
        if (r.h && wide) {
          if (r.n === 8 && r.rowsAttr === '1' && !sameRow) fail(at, '8 short stages are not in one row');
          if (r.n === 8 && r.rowsAttr === '2' && rowsOf !== 2) fail(at, `8 long stages make ${rowsOf} rows, not 2`);
          if (r.n === 4 && !sameRow) fail(at, '4 stages are not in one row');
        } else if (r.stages.some((s, i) => i && Math.abs(s.left - r.stages[0].left) > 1)) fail(at, 'a vertical track has stages side by side');
        if (!r.h && r.n !== 4 && r.n !== 8 && wide && r.stages.some((s, i) => i && Math.abs(s.left - r.stages[0].left) > 1)) fail(at, `${r.n} stages must stay vertical`);
        for (const d of r.dots) {
          if (d.border !== '1px') fail(at, `a dot ring is ${d.border}`);
          if (d.done === 'true' && d.bg !== 'rgb(34, 32, 34)') fail(at, `a done dot is ${d.bg}`);
          if (d.done === 'false' && d.bg !== 'rgb(255, 255, 255)') fail(at, `an open dot is ${d.bg}`);
        }
        r.stageLines.forEach((l, i) => {
          const last = i === r.n - 1 || (r.h && wide && r.rowsAttr === '2' && (i + 1) % 4 === 0);
          if (last && l.display !== 'none') fail(at, `stage ${i + 1} should have no line`);
          if (!last && (l.display === 'none' || l.bg !== LINE)) fail(at, `stage ${i + 1} line is ${l.display} ${l.bg}`);
        });
        if (!(r.h && wide) && r.container >= 640) {
          if (Math.abs(r.labelTop - r.firstTitleTop) > 1) fail(at, `the caption baseline ${r.labelTop} and the first title baseline ${r.firstTitleTop} differ`);
        }
        if (r.h && wide && r.labelBox.top >= r.stages[0].top) fail(at, 'the caption is not above the row');
      }
    }
    report.push({ lang, width, blocks: m });
    await ctx.close();
  }
  // The worst REAL pair of each table step (the widest pair of a name and a value of the corpus whose characters add up to
  // the step) must stay in one line at the first container width of the step.
  const NAMES = ['Hiérarchie des références', 'Un changement à la fois', 'Retouches à la main', 'Relief et asymétrie', 'Échecs du générateur', 'Caractère du sac', 'Reference hierarchy', 'Generator failures', 'Relief and asymmetry', 'Approved master frame', 'Product identity', 'Hand-edited details', 'Tests ergonomiques', 'Changes', 'Concept', 'Prototype', 'THE VINE', 'Ergonomics'];
  const VALUES = ['Clair', 'Une seule chose', 'Non construit', 'Non testé', 'Relief et asymétrie', 'Chapitre 01', 'One at a time', 'Hand edits', 'Relief and asymmetry', 'Untested', 'Designed', 'Not built', 'Clear', 'Chapter 01'];
  const stepWindows = { a: [712], b: [848, 1250], c: [1064, 1575] }; // a few pixels past each threshold: a container is rarely a whole number
  const stepSums = { a: 32, b: 40, c: 52 };
  const ctx2 = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const page2 = await ctx2.newPage();
  await page2.goto(`${BASE}/en/cases/example/`, { waitUntil: 'load' });
  await page2.evaluate(() => document.fonts.ready);
  const worst = [];
  for (const [step, windows] of Object.entries(stepWindows)) {
    for (const width of windows) {
      await page2.setViewportSize({ width, height: 900 });
      const res = await page2.evaluate(([step, sum, names, values]) => {
        const probe = document.createElement('span');
        probe.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;font:400 16px/1.6 Inter,system-ui,sans-serif;letter-spacing:-0.01em';
        document.body.appendChild(probe);
        const w = t => { probe.textContent = t; return probe.getBoundingClientRect().width; };
        let best = null;
        for (const n of names) for (const v of values) if ([...n].length + [...v].length <= sum) { const x = w(n) + w(v); if (!best || x > best.x) best = { n, v, x }; }
        probe.remove();
        const src = document.querySelector('#chapter-conclusion-blocks .kc-case-block--title-table');
        const block = src.cloneNode(true); src.after(block);
        const t = block.querySelector('.kc-case-ttable'); t.removeAttribute('data-stacked'); t.dataset.fit = step;
        const rows = [...t.querySelectorAll('.kc-case-table-row')];
        rows.slice(1).forEach(r => r.remove());
        rows[0].querySelector('dt').textContent = best.n; rows[0].querySelector('dd').textContent = best.v;
        const row = rows[0], dt = row.querySelector('dt').getBoundingClientRect(), dd = row.querySelector('dd').getBoundingClientRect(), lh = parseFloat(getComputedStyle(row.querySelector('dt')).lineHeight);
        const out = { step, container: Math.round(block.getBoundingClientRect().width), pair: `${best.n} | ${best.v}`, chars: [...best.n].length + [...best.v].length, need: Math.round(best.x + 24), column: Math.round(t.querySelector('.kc-case-table').getBoundingClientRect().width), oneLine: Math.abs(dt.top - dd.top) < 2 && dt.height < lh * 1.5 && dd.height < lh * 1.5 };
        block.remove();
        return out;
      }, [step, stepSums[step], NAMES, VALUES]);
      worst.push(res);
      if (!res.oneLine) fail(`table step ${step}`, `the worst real pair "${res.pair}" (${res.chars} characters, needs ${res.need}px) wraps in a ${res.column}px column (container ${res.container}px)`);
    }
  }
  report.push({ worst });

  // The track changes view exactly at a 73.5rem (1176px) container (a window of about 1230px; the page margin follows the scene scale).
  const ctx = await browser.newContext({ viewport: { width: 1239, height: 900 }, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/en/cases/example/`, { waitUntil: 'load' });
  const threshold = [];
  for (let width = 1216; width <= 1250; width += 2) {
    await page.setViewportSize({ width, height: 900 }); await page.waitForTimeout(80);
    const v = await page.evaluate(() => { const t = document.querySelector('.kc-case-track[data-h]'); const s = [...t.querySelectorAll('.kc-case-stage')]; return { container: t.parentElement.getBoundingClientRect().width, horizontal: Math.abs(s[1].getBoundingClientRect().top - s[0].getBoundingClientRect().top) < 2 }; });
    threshold.push({ window: width, ...v });
    if (v.horizontal !== (v.container >= 1176)) fail(`threshold ${width}`, `container ${v.container}: horizontal=${v.horizontal}`);
  }
  if (!threshold.some(t => t.horizontal) || !threshold.some(t => !t.horizontal)) fail('threshold', 'the sweep did not cross 73.5rem');
  report.push({ threshold });
  await browser.close();
  if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify(report, null, 1));
  if (failures.length) { console.error(`conclusions-check: ${failures.length} failure(s)\n- ${[...new Set(failures)].slice(0, 80).join('\n- ')}`); process.exit(1); }
  console.log(`conclusions-check: ok (${WIDTHS.length} widths x 2 languages, ${report.reduce((n, r) => n + (r.blocks ? r.blocks.length : 0), 0)} block measurements); threshold crosses 1176px between windows`, JSON.stringify(threshold.filter((t, i) => i && threshold[i - 1].horizontal !== t.horizontal)), '\nworst table pairs:', JSON.stringify(worst));
})();
