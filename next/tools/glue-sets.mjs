#!/usr/bin/env node
// Step 4.6в (Kamila 15-12): sets of rules of the non-breaking space, compared on the real texts of the three cases.
// Reads only: the base is not changed. Every set is built in a temporary copy of next/ (the build of the base with
// another list of glued words), served on its own port, and measured in a browser (Chrome through Playwright).
//   node next/tools/glue-sets.mjs [--sets A,B,C] [--widths 390,744,1440] [--json out.json] [--shots dir]
// Sets (words of the task):
//   A — as now (next/scripts/typography.mjs);
//   B — A + the short service words that can still end a line (FR and EN) and a number glued to its unit or noun on both sides;
//   C — B + stricter for titles: in a title (h2, h3, dt, the cover title) a word of up to 4 letters is glued to the next
//       word, and the last two words are always kept together;
//   D — (found while measuring, not in the task) B, and the glued end of a paragraph (rule A) at most 16 signs instead of 26
//       («D20»: 20 signs);
//   L — (found while measuring) A + only the prepositions of 3–4 letters (L_WORDS), without the number rules of B;
//   «+fine» after a set: the narrow non-breaking space U+202F before : ; ? ! » and after «, as in the lab (our fonts have no U+202F:
//       the browser draws it with the system font; to use it, the fonts would need it, next/tools/subset-fonts.py);
//   was — the rules before the decisions of Kamila 16-12 (typography.mjs of commit 8d1cbe0);
//   F4 — was + point 4 (a hyphen word longer than 10 signs may break after its hyphen); F45 — F4 + point 5 (variant F of the last word);
//   now — the base as it is (points 4, 5, 6: a chain of short words at most 3);
//   before — the base before the decision of Kamila 19-12 (typography.mjs of commit b0a70c9: glue of short words, chain of 3, last word F);
//   minF — the base (No 111, only what must never be broken) + the glue of the last word, variant F (counted for Kamila, not applied);
//   the sets A, was, F4, F45, B, C, D, L of 15-12 and 16-12 are built from the module of b0a70c9, on which they were defined;
//   «+pretty» after a set (e.g. «B+pretty»): the same set and the browser's own even rag, text-wrap: pretty, for the texts (CSS in the copy only).
// For every text block of the page (as ragged-check: main p, dd, dt, h2, h3, figcaption; and the description of the cards):
// its lines, the words that end them, a hole (Kamila 19-12, No 111: a line, not the last, shorter than a neighbouring line by 15 % of the
// width or more), a ragged line (not the last, ends before 66 % of the width, the lab's test, kept for the comparison with 4.6в),
// a short word hanging at the end of a line (not an error since No 111, counted only), a last line of one word, a break after a hyphen.
// The lab (a74be87, artifacts/responsive-lab on :8000) is measured too, for «more lines than in the lab» (same text, matched by text).
// Exit 0; the numbers are a list for Kamila, not a gate.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import os from 'node:os';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const { chromium } = createRequire(import.meta.url)(path.join(ROOT, 'node_modules', 'playwright'));
const args = process.argv.slice(2);
const opt = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const SETS = opt('--sets', 'A,B,C').split(',');
const WIDTHS = opt('--widths', '390,744,1440').split(',').map(Number);
const CASES = ['jane', 'greenly', 'motion'];
const LANGS = ['fr', 'en'];
const SEL = 'main p, main dd, main dt, main h2, main h3, main figcaption, main .kc-next-desc';
const LAB_SEL = '.kc-case-chapter-title, .kc-case-intro, .kc-case-text, .kc-case-subhead, .kc-case-callout, .kc-case-quote-text p, .kc-case-principle-title, .kc-case-caption, .kc-case-hero-desc, .kc-case-hero .kc-case-title, .kc-case-next-desc, .kc-case-next-title, .kc-case-lead, .kc-case-item-title, .kc-case-anat-title, .kc-case-anat-name, .kc-case-anat-value, .kc-case-table-name, .kc-case-table-value, .kc-case-stat-title, .kc-case-stat-desc, .kc-case-figure-label, .kc-case-bar-label, .kc-case-ttable-title, .kc-case-group-label, .kc-lab-meta dd';

// ---- the words added by B (service words that the list of A does not hold; FR then EN) ----
export const B_WORDS = {
  fr: ['avec', 'dans', 'pour', 'sans', 'sous', 'vers', 'chez', 'mais', 'donc', 'puis', 'leur', 'leurs', 'cette', 'cet', 'mon', 'ton', 'ses', 'tes', 'nos', 'vos', 'aux', 'dès', 'car', 'sur', 'une', 'des', 'les', 'qui', 'que', 'dont', 'tout', 'tous', 'très', 'plus', 'chaque', 'entre', 'après', 'avant', 'selon'],
  en: ['with', 'from', 'into', 'onto', 'over', 'than', 'that', 'this', 'these', 'those', 'their', 'your', 'our', 'its', 'his', 'her', 'each', 'every', 'per', 'via', 'not', 'nor', 'yet', 'was', 'are', 'has', 'had', 'can', 'who', 'what', 'when', 'then', 'after', 'before', 'about', 'like', 'one', 'two', 'all', 'any'],
};
// L (found while measuring, a light B): only the prepositions of 3–4 letters that hang most often, no long words, no numerals, no number rules
export const L_WORDS = ['pour', 'avec', 'dans', 'sans', 'sous', 'vers', 'chez', 'with', 'from', 'into', 'onto', 'over', 'per', 'via'];
const A_SHORT = ['les', 'des', 'une', 'aux', 'par', 'sur', 'qui', 'que', 'ces', 'ses', 'mes', 'nos', 'vos', 'son', 'est', 'pas', 'un', 'the', 'and', 'but', 'for'];
const capital = (w) => `[${w[0].toUpperCase()}${w[0]}]${w.slice(1)}`;
const HANG = new Set([...A_SHORT, ...B_WORDS.fr, ...B_WORDS.en].map((w) => w.toLowerCase()));

// The typography module of a set: the module of the base with its list of short words widened (B, C) and two rules added.
const BEFORE = 'b0a70c9';   // the last commit before No 111
const LAST_F = `  { // glue-sets minF: the last word glued to the one before, only when it stands alone, both at most 26 signs (variant F, No 107)
    const k = v.lastIndexOf(' ');
    if (k > -1) {
      const prev = bare(v.slice(v.lastIndexOf(' ', k - 1) + 1, k)), tail = bare(v.slice(k + 1));
      if (/\\S/.test(prev) && !tail.includes(NB) && prev.length + tail.length + 1 <= 26) v = v.slice(0, k) + NB + v.slice(k + 1);
    }
  }
`;
function typographyOf(set) {
  const cur = fs.readFileSync(path.join(ROOT, 'next/scripts/typography.mjs'), 'utf8');
  if (set === 'now') return cur;
  if (set === 'minF') {
    const at = '  const cls = keyClass';
    if (!cur.includes(at)) throw new Error('glue-sets: the end of typeset in typography.mjs has changed; update this tool');
    return cur.replace(at, LAST_F + at);
  }
  let src = execFileSync('git', ['show', `${BEFORE}:next/scripts/typography.mjs`], { cwd: ROOT, encoding: 'utf8' });
  if (set === 'A' || set === 'before') return src;
  if (set === 'was') return execFileSync('git', ['show', '8d1cbe0:next/scripts/typography.mjs'], { cwd: ROOT, encoding: 'utf8' });
  if (set === 'F4' || set === 'F45') {   // the base with point 6 (and point 5 for F4) taken out
    const chain = 'const CHAIN_MAX = 3;', f = '!tail.includes(NB) && ';
    if (!src.includes(chain) || !src.includes(f)) throw new Error('glue-sets: the rules of 16-12 in typography.mjs have changed; update this tool');
    src = src.replace(chain, 'const CHAIN_MAX = 1e9;');
    return set === 'F4' ? src.replace(f, '') : src;
  }
  if (set.startsWith('D')) {          // D: B, and the glued end of a paragraph (rule A) at most LAST signs instead of 26 (D = D16)
    const last = Number(set.slice(1)) || 16;
    if (!/const LAST_MAX = 26;/.test(src)) throw new Error('glue-sets: LAST_MAX of typography.mjs has changed; update this tool');
    src = src.replace('const LAST_MAX = 26;', `const LAST_MAX = ${last};`);
  }
  const words = set === 'L' ? L_WORDS : [...B_WORDS.fr, ...B_WORDS.en];
  const extra = [...new Set(words)].filter((w) => !A_SHORT.includes(w)).map(capital).join('|');
  const m = src.match(/const SHORT = String\.raw`([^`]*)`;/);
  if (!m) throw new Error('glue-sets: the list SHORT of typography.mjs has changed; update this tool');
  src = src.replace(m[0], `const SHORT = String.raw\`${extra}|${m[1]}\`;`);
  if (set === 'L') return src;
  // numbers (B): an ordinal keeps its noun («2e place», «1st prize»), «×» keeps both numbers («2 × 2»), groups of digits stay together («1 184»).
  // The number + the next word («40 secondes», «7 heures», «90 générations») is in A already.
  const anchor = "  v = v.replace(/(\\d) (?=[A-Za-zÀ-ÿ%€])/g, `$1${NB}`);";
  if (!src.includes(anchor)) throw new Error('glue-sets: the rule «number + unit» of typography.mjs has changed; update this tool');
  src = src.replace(anchor, anchor + "\n  v = v.replace(/(\\d(?:e|er|re|nd|rd|th|st)) (?=\\p{L})/gu, `$1${NB}`).replace(/(\\d) × (?=\\d)/g, `$1${NB}×${NB}`).replace(/(\\d) (?=\\d{3}\\b)/g, `$1${NB}`);   // glue-sets B");
  return src;
}

// C: in titles a word of up to 4 letters is glued to the next one and the last two words stay together (post-processing of the
// built HTML of the copy: only the text between the tags of a title, entities kept).
const TITLE = /(<(h2|h3|dt)\b[^>]*>|<span class="kc-cover-title[^"]*"[^>]*>)([\s\S]*?)(<\/\2>|<\/span>)/g;
function stricterTitles(html) {
  return html.replace(TITLE, (all, open, tag, body, close) => {
    const parts = body.split(/(<[^>]+>)/);
    for (let i = 0; i < parts.length; i++) {
      if (parts[i].startsWith('<')) continue;
      parts[i] = parts[i].replace(/(?<=^|[\s\u00a0(«’])(\p{L}{1,4}) (?=\S)/gu, '$1\u00a0');
    }
    let text = parts.join('');
    const k = text.lastIndexOf(' ');
    if (k > -1 && !/<[^>]*$/.test(text.slice(0, k))) text = text.slice(0, k) + '\u00a0' + text.slice(k + 1);
    return open + text + close;
  });
}

// ---- build a set in a copy of next/ ----
async function buildSet(set, tmp) {
  const dir = path.join(tmp, set);
  const next = path.join(dir, 'next');
  fs.mkdirSync(next, { recursive: true });
  for (const d of fs.readdirSync(path.join(ROOT, 'next'))) {
    if (d === 'out') continue;
    fs.cpSync(path.join(ROOT, 'next', d), path.join(next, d), { recursive: true });
  }
  fs.symlinkSync(path.join(ROOT, 'node_modules'), path.join(dir, 'node_modules'));
  const pretty = set.includes('+pretty'), fine = set.includes('+fine'), rules = set.replace(/\+(pretty|fine)/g, '');
  let typo = typographyOf(rules);
  if (fine) {       // «+fine»: the narrow non-breaking space U+202F before : ; ? ! » and after «, as in the lab (decision 11 chose U+00A0)
    const punct = "  v = v.replace(/ ([:;?!»])/g, `${NB}$1`).replace(/« /g, `«${NB}`);";
    if (!typo.includes(punct)) throw new Error('glue-sets: the rule of the space before : ; ? ! » has changed; update this tool');
    typo = typo.replace(punct, punct.replaceAll('${NB}', '\u202f'));
  }
  fs.writeFileSync(path.join(next, 'scripts/typography.mjs'), typo);
  const { build } = await import(pathToFileURL(path.join(next, 'scripts/build.mjs')).href + `?set=${set}`);
  const out = path.join(next, 'out');
  await build(out, CASES);
  if (pretty) {     // «+pretty»: the browser's own even rag for the texts (text-wrap: pretty), a line of CSS in the copy only
    for (const f of fs.readdirSync(out, { recursive: true }).filter((f) => f.endsWith('style.css') && f.includes('cases'))) {
      fs.appendFileSync(path.join(out, f), '\nmain :is(p, dd, dt, figcaption):not(.kc-quote-text p) { text-wrap: pretty; }\n');
    }
  }
  if (rules === 'C') {
    for (const f of fs.readdirSync(out, { recursive: true }).filter((f) => f.endsWith('index.html'))) {
      const p = path.join(out, f); fs.writeFileSync(p, stricterTitles(fs.readFileSync(p, 'utf8')));
    }
  }
  return dir;
}

function serve(root) {
  const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.webm': 'video/webm', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml' };
  const s = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p.endsWith('/')) p += 'index.html';
    const f = path.join(root, p);
    if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(res);
  });
  return new Promise((r) => s.listen(0, '127.0.0.1', () => r(s)));
}

// ---- measure the lines of every text block ----
const MEASURE = (sel) => [...document.querySelectorAll(sel)].filter((el) => !el.querySelector('p, dd') && el.getClientRects().length && !el.closest('[hidden], .kc-drawer, dialog')).map((el, idx) => {
  const R = el.getBoundingClientRect();
  const lines = new Map();       // top -> { right, words: [] }
  const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let n; (n = tw.nextNode());) {
    if (!/\S/.test(n.nodeValue) || n.parentElement.closest('[aria-hidden="true"], noscript')) continue;
    const re = /[^ \t\n\r\f]+/g;   // a piece ends at a breaking space (\s would stop at a non-breaking one too); its words are split below
    for (let m; (m = re.exec(n.nodeValue));) {
      const rg = document.createRange();
      // words split at a non-breaking space, and after a breaking hyphen (a long hyphen word can end a line at its hyphen: Kamila 16-12, point 4)
      const parts = m[0].split('\u00a0').reduce((acc, w) => { const at = (acc.at(-1)?.end ?? m.index - 1) + 1; acc.push({ w, start: at, end: at + w.length }); return acc; }, [])
        .flatMap((x) => { const out = []; let at = x.start; for (const w of x.w.split(/(?<=-)(?=\p{L})/u)) { out.push({ w, start: at, end: at + w.length }); at += w.length; } return out; });
      for (const part of parts) {
        if (!part.w) continue;
        rg.setStart(n, part.start); rg.setEnd(n, part.end);
        for (const q of rg.getClientRects()) {
          if (!q.width) continue;
          const t = Math.round(q.top / 4) * 4;
          const L = lines.get(t) || { right: 0, words: [], lead: null };
          if (!L.lead) L.lead = m[0];          // the unbreakable piece that starts the line (words held by non-breaking spaces)
          L.right = Math.max(L.right, q.right); L.words.push(part.w); lines.set(t, L);
          break;
        }
      }
    }
  }
  const tops = [...lines.keys()].sort((a, b) => a - b);
  const ls = tops.map((t) => ({ fill: Math.round(((lines.get(t).right - R.left) / R.width) * 1000) / 10, words: lines.get(t).words, lead: lines.get(t).lead }));
  const cs = getComputedStyle(el);
  return { idx, tag: el.tagName.toLowerCase(), cls: el.className, wrap: cs.textWrap || cs.textWrapStyle || '', size: parseFloat(cs.fontSize), text: el.textContent.replace(/\s+/g, ' ').trim(), width: Math.round(R.width), top: Math.round(R.top + scrollY), left: Math.round(R.left), height: Math.round(R.height), lines: ls };
});
// Marks on the pictures (not on the page of the site): a pink band where a hole is (No 111); a yellow ground under a
// hanging service word. Same lines as MEASURE.
const MARK = ({ sel, marks }) => {
  const els = [...document.querySelectorAll(sel)].filter((el) => !el.querySelector('p, dd') && el.getClientRects().length && !el.closest('[hidden], .kc-drawer, dialog'));
  els.forEach((el, idx) => {
    const m = marks[idx]; if (!m || (!m.ragged.length && !m.hang.length)) return;
    const R = el.getBoundingClientRect(), lines = new Map();
    const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n; (n = tw.nextNode());) {
      if (!/\S/.test(n.nodeValue) || n.parentElement.closest('[aria-hidden="true"], noscript')) continue;
      const re = /[^ \t\n\r\f\u00a0-]+-?/g;   // a breaking hyphen ends a piece too (point 4)
      for (let x; (x = re.exec(n.nodeValue));) {
        const rg = document.createRange(); rg.setStart(n, x.index); rg.setEnd(n, x.index + x[0].length);
        const q = [...rg.getClientRects()].find((r) => r.width); if (!q) continue;
        const t = Math.round(q.top / 4) * 4, L = lines.get(t) || { right: 0, top: q.top, bottom: q.bottom, last: null };
        if (q.right >= L.right) { L.right = q.right; L.last = q; }
        L.top = Math.min(L.top, q.top); L.bottom = Math.max(L.bottom, q.bottom); lines.set(t, L);
      }
    }
    const ls = [...lines.keys()].sort((a, b) => a - b).map((t) => lines.get(t));
    const box = (x, y, w, h, bg) => { const d = document.createElement('div'); d.style.cssText = `position:absolute;left:${x + scrollX}px;top:${y + scrollY}px;width:${w}px;height:${h}px;background:${bg};pointer-events:none;z-index:99999;mix-blend-mode:multiply`; document.body.append(d); };
    m.ragged.forEach((n) => { const L = ls[n - 1]; if (L) box(L.right + 4, L.top, R.right - L.right - 4, L.bottom - L.top, 'rgba(255, 120, 150, .28)'); });
    m.hang.forEach((n) => { const L = ls[n - 1]; if (L && L.last) box(L.last.left - 2, L.last.top, L.last.width + 4, L.last.height, 'rgba(255, 214, 0, .55)'); });
  });
};
const LAB_MEASURE = (sel) => [...document.querySelectorAll(sel)].filter((el) => el.getClientRects().length && !el.querySelector('p')).map((el) => {
  const tops = new Set();
  const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let n; (n = tw.nextNode());) {
    if (!/\S/.test(n.nodeValue) || n.parentElement.closest('[aria-hidden="true"]')) continue;
    const rg = document.createRange(); rg.selectNodeContents(n);
    for (const q of rg.getClientRects()) if (q.width) tops.add(Math.round(q.top / 4) * 4);
  }
  return { text: el.textContent.replace(/\s+/g, ' ').trim(), lines: tops.size };
});

const word = (w) => w.replace(/^[«(“"’']+|[».,;:!?)”"’']+$/g, '').toLowerCase();
// Why line i ends short: what the next line starts with (the piece that did not fit), or the balancing of the block.
// Several reasons can hold; they are listed in this order.
function reason(b, i) {
  const next = b.lines[i + 1], lead = next.lead || '', why = [];
  if (/balance/.test(b.wrap)) why.push('balance');                                   // the browser evens the lines of the block on purpose
  if (/pretty/.test(b.wrap)) why.push('pretty');
  if (i + 1 === b.lines.length - 1 && lead.includes('\u00a0') && next.words.length === lead.split('\u00a0').length) why.push('last-glue');   // the glued last words (rule A) make the whole last line
  if (/\u2011/.test(lead)) why.push('nb-hyphen');                                    // a word with a non-breaking hyphen
  if (/^\d|\u00a0\d|\d\u00a0/.test(lead)) why.push('number');                       // a number held to its word
  if (/\u00a0[:;?!»]/.test(lead) || /«\u00a0/.test(lead)) why.push('punct-space');      // the space before : ; ? ! » or after «
  if (lead.includes('\u00a0') && !why.length) why.push('short-glue');                 // a short word held to the next one
  if (!why.length) why.push(b.width < 400 || b.size >= 28 ? 'narrow' : 'long-word');  // one long word in a narrow column or in large type
  return { lead: lead.replace(/\u00a0/g, '·'), why };
}

export const HOLE = 15;   // a hole: shorter than a neighbouring line by 15 % of the width or more (Kamila 19-12, No 111)
export function judge(b) {
  const out = { holes: [], ragged: [], hang: [], hangShort: [], hyphen: [], widow: false, reasons: [] };
  if (b.width < 250) return out;
  b.lines.forEach((l, i) => {
    if (i === b.lines.length - 1) return;
    if (/\p{L}-$/u.test(l.words.at(-1) || '')) out.hyphen.push({ line: i + 1, word: l.words.at(-1) });
    const near = Math.max(b.lines[i - 1]?.fill ?? 0, b.lines[i + 1]?.fill ?? 0);
    if (near - l.fill >= HOLE) out.holes.push({ line: i + 1, depth: Math.round((near - l.fill) * 10) / 10 });
    if (l.fill < 66) out.ragged.push(i + 1);
    // a hole «at the start of a sentence»: the line ends a sentence, the next one starts a new one (Kamila 16-12: not a problem)
    if (l.fill < 66) out.reasons.push({ line: i + 1, ...reason(b, i), sentence: /[.!?:…»]$/.test(l.words.at(-1) || '') ? 'start' : 'middle' });
    const raw = l.words.at(-1) || '', last = word(raw);
    // a service word of A or B (not a short noun: «sac», «web») that hangs: not before a full stop, a comma or a colon (the phrase ends there)
    if (last && HANG.has(last) && !/[.,;:!?»)]$/.test(raw)) out.hang.push({ line: i + 1, word: raw });
    // a hanging word of 1–2 letters, les, des, une (Kamila 16-12, point 6)
    if (last && (/^\p{L}{1,2}$/u.test(last) || /^(les|des|une)$/.test(last)) && !/[.,;:!?»)]$/.test(raw)) out.hangShort.push({ line: i + 1, word: raw });
  });
  if (b.lines.length > 1 && b.lines.at(-1).words.length === 1) out.widow = true;
  return out;
}

const norm = (s) => s.replace(/[\s\u00a0\u202f]+/g, ' ').replace(/\u2011/g, '-').replace(/'/g, '’').trim();

const DEADLINE = Number(opt('--timeout', 900)) * 1000;   // the whole run (Kamila 16-12: every check has a hard deadline)
const STEP = 15000;                                      // a page, a picture
let done = 0, total = 0;
const started = Date.now();
const tick = setInterval(() => console.log(`glue-sets: done ${done} of ${total} pages, ${Math.round((Date.now() - started) / 1000)} s`), 30000);
const killer = setTimeout(() => { console.error(`glue-sets: deadline ${DEADLINE / 1000} s passed at ${done} of ${total} pages; stopped`); process.exit(2); }, DEADLINE);
tick.unref(); killer.unref();

async function main() {
  total = CASES.length * LANGS.length * WIDTHS.length * (SETS.length + 1);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'glue-sets-'));
  const browser = await chromium.launch({ channel: 'chrome' });
  const result = { widths: WIDTHS, sets: {}, lab: {}, words: B_WORDS };
  try {
    // the lab, once
    for (const id of CASES) for (const lang of LANGS) for (const W of WIDTHS) {
      const ctx = await browser.newContext({ viewport: { width: W, height: W < 500 ? 844 : 900 }, reducedMotion: 'reduce' });
      const p = await ctx.newPage();
      p.setDefaultTimeout(STEP);
      await p.goto(`http://localhost:8000/artifacts/responsive-lab/?device&case=${id}&lang=${lang}`, { waitUntil: 'networkidle', timeout: STEP });
      await p.waitForTimeout(2600);
      const f = p.frames().find((x) => x.url() === 'about:srcdoc');
      await f.evaluate(() => document.fonts.ready);
      result.lab[`${id} ${lang} ${W}`] = await f.evaluate(LAB_MEASURE, LAB_SEL);
      await ctx.close(); done++;
    }
    for (const set of SETS) {
      const dir = await buildSet(set, tmp);
      const server = await serve(dir);
      const port = server.address().port;
      const pages = {};
      for (const id of CASES) for (const lang of LANGS) for (const W of WIDTHS) {
        const ctx = await browser.newContext({ viewport: { width: W, height: W < 500 ? 844 : 900 }, reducedMotion: 'reduce' });
        const p = await ctx.newPage();
        const url = `http://127.0.0.1:${port}/next/out/${lang === 'fr' ? '' : 'en/'}cases/${id}/`;
        p.setDefaultTimeout(STEP);
        await p.goto(url, { waitUntil: 'networkidle', timeout: STEP });
        await p.evaluate(() => document.fonts.ready);
        done++;
        const blocks = await p.evaluate(MEASURE, SEL);
        const key = `${id} ${lang} ${W}`;
        pages[key] = blocks.map((b) => ({ ...b, ...judge(b) }));
        if (opt('--shots')) {
          // a picture of every block, for the comparison pages; 2× for sharpness
          const shotDir = path.join(opt('--shots'), set, `${id}-${lang}-${W}`);
          fs.mkdirSync(shotDir, { recursive: true });
          if (opt('--only') && !(JSON.parse(fs.readFileSync(opt('--only'), 'utf8'))[key] || []).length) { await ctx.close(); continue; }   // no example on this page
          const ctx2 = await browser.newContext({ viewport: { width: W, height: W < 500 ? 844 : 900 }, deviceScaleFactor: 2, reducedMotion: 'reduce' });
          const q = await ctx2.newPage();
          q.setDefaultTimeout(STEP);
          await q.goto(url, { waitUntil: 'networkidle', timeout: STEP });
          await q.evaluate(() => document.fonts.ready);
          await q.addStyleTag({ content: '.kc-nav, .kc-dock { visibility: hidden !important; }' });   // the picture only, not the page
          const marks = Object.fromEntries(pages[key].map((b) => [b.idx, { ragged: b.holes.map((h) => h.line), hang: [] }]));
          await q.evaluate(MARK, { sel: SEL, marks });
          const els = await q.$$(SEL);
          const visible = [];
          for (const e of els) if (await e.evaluate((el) => !el.querySelector('p, dd') && el.getClientRects().length > 0 && !el.closest('[hidden], .kc-drawer, dialog'))) visible.push(e);
          const want = opt('--only') ? JSON.parse(fs.readFileSync(opt('--only'), 'utf8'))[key] || [] : null;
          for (const [i, e] of visible.entries()) {
            if (want && !want.includes(i)) continue;
            await e.scrollIntoViewIfNeeded();
            // the box of the block with 12 px around it (the tails of g, p, q under a tight title line), and whatever sticks out on the right
            const bx = await e.evaluate((el) => { const r = el.getBoundingClientRect(); return { x: r.left, y: r.top, w: Math.max(r.width, el.scrollWidth), h: r.height }; });
            const x0 = Math.max(0, bx.x - 12), y0 = Math.max(0, bx.y - 12);
            await q.screenshot({ path: path.join(shotDir, `${i}.png`), animations: 'disabled', timeout: 15000, clip: { x: x0, y: y0, width: Math.min(W - x0, bx.w + 24), height: bx.h + 24 } }).catch((err) => console.error(`picture ${key} ${i}: ${err.message.split('\n')[0]}`));   // a deadline, not a wait for ever
          }
          await ctx2.close();
        }
        await ctx.close();
      }
      server.close();
      result.sets[set] = pages;
    }
  } finally {
    await browser.close();
    fs.rmSync(tmp, { recursive: true, force: true });
  }
  // ---- sums ----
  for (const set of SETS) {
    const s = { holes: 0, ragged: 0, raggedMiddle: 0, hang: 0, hangShort: 0, hyphen: 0, widow: 0, moreThanLab: 0, lines: 0 };
    for (const [key, blocks] of Object.entries(result.sets[set])) {
      const lab = result.lab[key] || [];
      const used = new Set();
      for (const b of blocks) {
        s.holes += b.holes.length; s.hyphen += b.hyphen.length;
        s.ragged += b.ragged.length; s.hang += b.hang.length; s.widow += b.widow ? 1 : 0;
        s.raggedMiddle += b.reasons.filter((r) => r.sentence === 'middle').length; s.hangShort += b.hangShort.length; s.lines += b.lines.length;
        const k = lab.findIndex((x, i) => !used.has(i) && norm(x.text) === norm(b.text));
        if (k > -1) { used.add(k); b.labLines = lab[k].lines; if (b.lines.length > lab[k].lines) s.moreThanLab++; }
      }
    }
    console.log(`set ${set}: holes (15 % shorter than a neighbour) ${s.holes}, breaks after a hyphen ${s.hyphen}, ragged lines ${s.ragged} (in the middle of a sentence ${s.raggedMiddle}), hanging 1–2 letters / les / des / une ${s.hangShort}, lines ${s.lines}, short words at the end of a line ${s.hang}, last line of one word ${s.widow}, blocks with more lines than in the lab ${s.moreThanLab}`);
    result.sets[set].sum = s;
  }
  if (opt('--json')) fs.writeFileSync(opt('--json'), JSON.stringify(result));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) await main();
