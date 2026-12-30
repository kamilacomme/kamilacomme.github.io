#!/usr/bin/env node
// Not seen by this check: the fill colour of the bars of stat-bars (drawn by the browser inside <progress>); compare it by a picture.
// What did an edit change: every block of the 6 case pages before and after, on 1440, 834 and 390 (Kamila 27-12, No 144).
//   npm run case:changed                       tokens.css and the pages are built, then compared with the last commit
//   npm run case:changed -- --from <commit>    compared with another commit
//   … -- --all                                 every detail (by default 8 lines per block)
//   … -- --json out.json                       the full list
// Prints only the blocks and pages that changed. Three things are compared for every element of a block:
//   place  where the element stands inside its block, and the block itself: its left edge and the distance to the block above. A block
//          that only moved down because the one above grew is NOT named: its distance did not change;
//   size   width and height, and for a text its number of lines and the length of its longest line;
//   style  every computed CSS property of the element, its ::before and ::after (sizes and places in pixels are left to the two above).
// The content (text, files, attributes) is compared too: «content». The last lines name the pages that go sideways, before or after.
// The scripts of the page are not run: a video that starts or a picture that arrives a moment later is not an edit. So a change of
// behaviour (behavior.js) is not seen here: motion-check, chrome-check, keyboard-check, cursor-check and track-check look at it.
// The page «before» is taken from git (git archive) into a temporary folder; the repository is only read. Chrome through Playwright, reduced
// motion (no moving parts), no request leaves the machine. Deadlines: page 15 s, whole run 240 s. Exit 0 when compared (changes are not an
// error), 1 when a page after the edit goes sideways, 2 when it could not compare.
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { ROOT, CASES, LANGS, pageDir } from '../paths.mjs';
import { pagesHandler } from '../../../tests/runtime/pages-server.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const SCREENS = [[1440, 900], [834, 1194], [390, 844]];
const args = process.argv.slice(2);
const opt = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const from = opt('--from', 'HEAD');
const LINES = args.includes('--all') ? Infinity : 8;

const die = (m) => { console.error(`what-changed: ${m}`); process.exit(2); };
setTimeout(() => die('over the deadline of 240 s'), 240000).unref();

// class of a block → its folder in base/ (the name of the block in the catalogue)
const OWNER = {};
for (const group of ['blocks', 'parts']) for (const name of fs.readdirSync(path.join(ROOT, 'base', group))) {
  const css = fs.readFileSync(path.join(ROOT, 'base', group, name, 'style.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  for (const m of css.matchAll(/\.(kc-[\w-]+)/g)) if (group === 'blocks' || !OWNER[m[1]]) OWNER[m[1]] ||= name;
}
Object.assign(OWNER, { 'kc-nav': 'navbar', 'kc-dock': 'dock', 'kc-footer': 'footer' });

// ---- in the page: every block with its elements ----
function collect() {
  const GEO = /^(width|height|inline-size|block-size|(min|max)-(width|height|inline-size|block-size)|perspective-origin|transform-origin|top|right|bottom|left|inset.*|grid-template-(columns|rows)|margin-.*|.*-(block|inline)(-.*)?|border-(start|end)-.*)$/;   // the logical names repeat the physical ones
  const r1 = (n) => Math.round(n * 10) / 10;
  const probe = getComputedStyle(document.body);
  const props = [...probe].filter((p) => !GEO.test(p) && !p.startsWith('--') && !/^-webkit-(locale|text-fill|text-stroke-color)/.test(p));
  const styleOf = (el, pseudo) => {
    const cs = getComputedStyle(el, pseudo);
    if (pseudo && (cs.content === 'none' || cs.content === 'normal')) return null;
    const v = props.map((p) => cs.getPropertyValue(p)).join('\n');   // equal styles are sent once: `styles`, an element holds the number
    if (!index.has(v)) { index.set(v, styles.length); styles.push(v); }
    return index.get(v);
  };
  const styles = [], index = new Map();
  const label = (el) => (el.classList[0] ? '.' + el.classList[0] : el.tagName.toLowerCase());
  const linesOf = (el) => {   // the element's own text: number of lines and the longest line
    const texts = [...el.childNodes].filter((n) => n.nodeType === 3 && n.data.trim());
    if (!texts.length) return null;
    const rows = [];
    for (const n of texts) {
      const range = document.createRange(); range.selectNodeContents(n);
      for (const q of range.getClientRects()) {
        const row = rows.find((x) => Math.abs(x.mid - (q.top + q.bottom) / 2) < q.height / 2);
        if (row) { row.l = Math.min(row.l, q.left); row.r = Math.max(row.r, q.right); } else rows.push({ mid: (q.top + q.bottom) / 2, l: q.left, r: q.right });
      }
    }
    return rows.length ? { lines: rows.length, line: r1(Math.max(...rows.map((x) => x.r - x.l))) } : null;
  };
  const blocks = [];
  const add = (root, where, above) => {
    const R = root.getBoundingClientRect();
    const seen = R.width > 0 && getComputedStyle(root).position !== 'absolute';
    const els = [root, ...root.querySelectorAll('*')].filter((e) => e.tagName !== 'SCRIPT' && !e.closest('noscript'));
    blocks.push({
      where, name: root.classList[0] || root.tagName.toLowerCase(),
      x: r1(R.left), gap: seen && above != null ? r1(R.top - above) : null,
      els: els.map((e) => {
        const q = e.getClientRects().length ? e.getBoundingClientRect() : { left: R.left, top: R.top, width: 0, height: 0 };   // no box (picture, a closed window): no place of its own
        return {
          label: label(e), up: els.indexOf(e.parentElement),
          x: r1(q.left - R.left), y: r1(q.top - R.top), w: r1(q.width), h: r1(q.height), text: linesOf(e),
          style: styleOf(e), before: styleOf(e, '::before'), after: styleOf(e, '::after'),
          content: [e.tagName, ...[...e.attributes].map((a) => `${a.name}=${a.value}`), [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.data).join('|')].join('\n'),
        };
      }),
    });
    return seen ? R.bottom : above;
  };
  for (const s of ['.kc-nav', '.kc-dock']) { const e = document.querySelector(s); if (e) add(e, '', null); }
  let above = 0;
  for (const section of document.querySelector('main').children) {
    const title = section.querySelector('.kc-chapter-title, .kc-next-title');
    const where = title ? title.textContent.trim().replace(/\s+/g, ' ') : '';
    const inside = section.matches('.kc-chapter') ? [...section.children] : [section];
    for (const b of inside) above = add(b, where, above);
  }
  const f = document.querySelector('.kc-footer'); if (f) add(f, '', above);
  return { blocks, props, styles, sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth };
}

// ---- both versions on their own local servers ----
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kc-before-'));
process.on('exit', () => fs.rmSync(tmp, { recursive: true, force: true }));
let commit;
try {
  commit = execFileSync('git', ['rev-parse', '--short', from], { cwd: ROOT, encoding: 'utf8' }).trim();
  const tar = path.join(tmp, 'before.tar');
  execFileSync('git', ['archive', '-o', tar, commit, 'base', 'cases', 'en/cases', 'media'], { cwd: ROOT, timeout: 60000 });
  execFileSync('tar', ['-xf', tar, '-C', tmp], { timeout: 60000 });
} catch (e) { die(`no page «before» in ${from}: ${e.message}`); }
const serve = (root) => new Promise((ok) => { const s = http.createServer(pagesHandler(root)); s.listen(0, '127.0.0.1', () => ok(`http://127.0.0.1:${s.address().port}`)); });
const hosts = { before: await serve(tmp), after: await serve(ROOT) };
const browser = await chromium.launch({ channel: 'chrome' });
async function read(host, rel, [width, height]) {
  const ctx = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' });
  await ctx.route((u) => u.hostname !== '127.0.0.1' || u.pathname.endsWith('.js'), (r) => r.abort());
  const p = await ctx.newPage();
  p.setDefaultTimeout(15000);
  await p.goto(`${host}/${rel}/`, { waitUntil: 'load' });
  const lost = await p.evaluate(async () => { await document.fonts.ready; return [...document.fonts].filter((f) => f.status === 'error' && !f.family.includes('fallback')).map((f) => f.family); });
  if (lost.length) die(`${rel}: font not loaded: ${lost.join(', ')}`);
  const out = await p.evaluate(collect);
  await ctx.close();
  return out;
}

// ---- compare ----
const all = [];      // { block, page, width, el, kind, what, was, now }
const sideways = [];
const near = (a, b) => Math.abs(a - b) < 0.5;
function compare(a, b, page, width) {
  const key = (blocks) => { const n = {}; return new Map(blocks.map((x) => { const k = `${x.name}|${x.where}`; n[k] = (n[k] || 0) + 1; return [`${k}|${n[k]}`, x]; })); };
  // the place of a block is known by its order when no block came or went; otherwise by its name and chapter
  const pair = a.blocks.length === b.blocks.length && a.blocks.every((x, i) => x.name === b.blocks[i].name)
    ? a.blocks.map((x, i) => [x, b.blocks[i]])
    : (() => { const A = key(a.blocks), B = key(b.blocks); return [...new Set([...A.keys(), ...B.keys()])].map((k) => [A.get(k), B.get(k)]); })();
  for (const [x, y] of pair) {
    const one = x || y;
    const put = (el, kind, what, was, now) => all.push({ block: OWNER[one.name] || one.name, where: (y || x).where, page, width, el, kind, what, was, now });
    if (!x || !y) { put('.' + one.name, 'content', 'block', x ? 'was here' : 'no block', y ? 'is here' : 'no block'); continue; }
    if (!near(x.x, y.x)) put('.' + one.name, 'place', 'left edge', x.x, y.x);
    if (x.gap != null && y.gap != null && !near(x.gap, y.gap)) put('.' + one.name, 'place', 'distance above', x.gap, y.gap);
    if (x.els.length !== y.els.length || x.els.some((e, i) => e.label !== y.els[i].label)) { put('.' + one.name, 'content', 'elements', x.els.length, y.els.length); continue; }
    const told = [];
    x.els.forEach((e, i) => {
      const f = y.els[i];
      if (e.content !== f.content) put(e.label, 'content', 'text or attributes', '', '');
      for (const [k, s] of [['', 'style'], ['::before', 'before'], ['::after', 'after']]) {
        const was = a.styles[e[s]], now = b.styles[f[s]];   // undefined: no such ::before or ::after
        if (was === now) continue;
        if (was === undefined || now === undefined) { put(e.label + k, 'style', 'element', was === undefined ? 'no' : 'yes', now === undefined ? 'no' : 'yes'); continue; }
        const W = was.split('\n'), N = now.split('\n');
        // the four corners or sides with one change are one line; a change the element only takes from the one around it is told there
        const own = new Set();
        b.props.forEach((p, n) => { if (W[n] !== N[n]) own.add([p.replace(/^border-(top|bottom)-(left|right)-/, 'border-').replace(/^(border|padding)-(top|right|bottom|left)/, '$1'), W[n], N[n]].join('\n')); });
        if (!k) told[i] = own;
        for (const c of own) if (!told[k ? i : e.up]?.has(c)) put(e.label + k, 'style', ...c.split('\n'));
      }
      if (e.text && f.text && e.text.lines !== f.text.lines) put(e.label, 'size', 'lines of text', e.text.lines, f.text.lines);
      else if (e.text && f.text && !near(e.text.line, f.text.line)) put(e.label, 'size', 'longest line', e.text.line, f.text.line);
      for (const [p, n] of [['w', 'width'], ['h', 'height']]) if (!near(e[p], f[p])) put(e.label, 'size', n, e[p], f[p]);
      if (i && (!near(e.x, f.x) || !near(e.y, f.y))) put(e.label, 'place', 'in the block', `${e.x}, ${e.y}`, `${f.x}, ${f.y}`);
    });
  }
  if (a.sideways > 0) sideways.push(`${page} ${width}: ${a.sideways} px before`);
  if (b.sideways > 0) sideways.push(`${page} ${width}: ${b.sideways} px AFTER`);
}
const jobs = CASES.flatMap((id) => LANGS.flatMap((lang) => SCREENS.map((s) => ({ page: `${id} ${lang.toUpperCase()}`, rel: pageDir(id, lang).split(path.sep).join('/'), s }))));
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let j; (j = jobs.shift());) {
    const a = await read(hosts.before, j.rel, j.s), b = await read(hosts.after, j.rel, j.s);
    compare(a, b, j.page, j.s[0]);
  }
}));
await browser.close();

// ---- report: one part per block, equal changes together ----
const uniq = (l) => [...new Set(l)];
const PAGES = CASES.flatMap((id) => LANGS.map((l) => `${id} ${l.toUpperCase()}`));
const pagesText = (l) => { const u = PAGES.filter((p) => l.includes(p)); return u.length === PAGES.length ? 'all 6 pages' : u.join(', '); };
const widthsText = (l) => SCREENS.map(([w]) => w).filter((w) => l.includes(w)).join(', ');
const ORDER = { content: 0, style: 1, size: 2, place: 3 };
const cut = (s) => { s = String(s); return s.length > 70 ? s.slice(0, 67) + '…' : s; };
console.log(`what-changed: ${commit} → the files now; ${CASES.length} cases, FR and EN, on ${SCREENS.map(([w]) => w).join(', ')}`);
if (!all.length) console.log('  nothing changed');
for (const block of uniq(all.map((c) => c.block)).sort()) {
  const mine = all.filter((c) => c.block === block);
  console.log(`\n■ ${block}: ${pagesText(mine.map((c) => c.page))}; ${widthsText(mine.map((c) => c.width))}`);
  const groups = new Map();
  for (const c of mine) {
    // sizes and places differ from page to page: one line per element, with one example; a style is the same everywhere: one line per value
    const k = c.kind === 'style' ? [c.el, c.what, c.was, c.now].join('|') : [c.el, c.what].join('|');
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(c);
  }
  const rows = [...groups.values()].sort((a, b) => ORDER[a[0].kind] - ORDER[b[0].kind]);
  for (const g of rows.slice(0, LINES)) {
    const c = g[0];
    const eg = c.kind === 'style' || c.kind === 'content' ? '' : ` (${c.page}, ${c.width}${g.length > 1 ? `; ${g.length} places in all` : ''})`;
    console.log(`  ${c.kind.padEnd(7)} ${c.el}  ${c.what}${c.was === '' && c.now === '' ? '' : `: ${cut(c.was)} → ${cut(c.now)}`}${eg}${c.kind === 'style' ? `  [${widthsText(g.map((x) => x.width))}]` : ''}`);
  }
  if (rows.length > LINES) console.log(`  … ${rows.length - LINES} more lines (--all)`);
}
const same = PAGES.filter((p) => !all.some((c) => c.page === p));
console.log(`\nchanged: ${uniq(all.map((c) => c.block)).length} kinds of block on ${PAGES.length - same.length} of ${PAGES.length} pages${same.length && all.length ? `; not touched: ${same.join(', ')}` : ''}`);
console.log(`sideways: ${sideways.length ? sideways.join('; ') : 'no page goes sideways, before or after'}`);
if (opt('--json')) fs.writeFileSync(opt('--json'), JSON.stringify({ from: commit, changes: all, sideways }, null, 1));
process.exit(sideways.some((s) => s.endsWith('AFTER')) ? 1 : 0);
