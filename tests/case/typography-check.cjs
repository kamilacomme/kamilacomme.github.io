// Typography and caption QA of the case pages (task 13, items 28, 33 and 35).
// Usage: `node tests/case/typography-check.cjs` (starts its own static server on a free port; BASE_URL uses a running one instead).
// Env: BROWSER=chromium|webkit (default chromium), CHROMIUM_PATH / CHROME_PATH (chromium only; default /usr/bin/chromium if it exists,
//      else the macOS Google Chrome), CASE (default jane).
//
// Item 28, on /cases/jane/ and /en/cases/jane/ at 320, 393, 768, 1100, 1440 and 1965 wide:
//   (a) French: no ordinary space before : ; ? ! » and after « (only a no-break space U+00A0 or a narrow one U+202F);
//   (b) French and English: a short word (à, de, du, le, la, les, un, une, et, ou, en, au, ce, sa, se, ne; English a, an, in, of, to, on, at, by,
//       or, as, is) is never the last word of a line, unless it ends a sentence;
//   (c) the last line of a paragraph, caption or heading of several lines is not one word of up to 6 letters;
//   (d) the signs : ; ? ! » never start a line.
//   Exceptions: the English prompts inside the French page (lang="en", word for word, no typography applied), the Footer and dialogs; (c) skips the
//   quotation of the prompt (see the comment in the code: text-wrap: pretty does not move its last word, a tie would overflow 320px).
// Item 35: every caption of the page (figcaption.kc-case-caption, the palette's names, the caption of a pair) has the same font size, line
//   height, weight, letter spacing and colour.
// Item 33: every caption stands --kc-case-gap-caption (8px) under its picture.
const pw = require('playwright');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const BROWSER = process.env.BROWSER || 'chromium';
const CASE = process.env.CASE || 'jane';
const SIZES = [[320, 700], [393, 852], [768, 1024], [1100, 800], [1440, 900], [1965, 1000]];
const failures = [];
const check = (ok, message) => { if (!ok) failures.push(message); };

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
  if (BROWSER === 'webkit') return pw.webkit.launch();
  const candidates = [process.env.CHROMIUM_PATH, process.env.CHROME_PATH, '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'];
  const executablePath = candidates.find(c => c && fs.existsSync(c));
  return pw.chromium.launch(executablePath ? { executablePath, args: ['--no-sandbox'] } : {});
}

// Runs in the page.
const measure = ({ fr }) => {
  const SHORT = fr
    ? new Set(['à', 'de', 'du', 'le', 'la', 'les', 'un', 'une', 'et', 'ou', 'en', 'au', 'ce', 'sa', 'se', 'ne'])
    : new Set(['a', 'an', 'in', 'of', 'to', 'on', 'at', 'by', 'or', 'as', 'is']);
  const out = { spaces: [], hanging: [], single: [], starts: [], captions: [], captionGaps: [] };
  const cs = el => getComputedStyle(el);
  const shown = el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && cs(el).visibility !== 'hidden'; };
  const skip = el => el.closest('dialog, script, style, pre, footer, .kc-case-footer, [data-kc-footer-root]') || (fr && el.closest('[lang="en"]:not(html)'));

  // (a) ordinary spaces around French punctuation, in the text of the main part.
  if (fr) {
    const walker = document.createTreeWalker(document.querySelector('main') || document.body, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (skip(n.parentElement)) continue;
      if (/ [:;?!»]|« /.test(n.data)) out.spaces.push(n.data.trim().slice(0, 70));
    }
  }

  // (b), (c), (d): the lines of every text element on screen.
  const els = [...document.querySelectorAll('.kc-case p, .kc-case h1, .kc-case h2, .kc-case h3, .kc-case dt, .kc-case dd, .kc-case figcaption, .kc-case li, .kc-case-lead')]
    .filter(el => shown(el) && !skip(el) && !el.closest('.kc-case-side-nav'));
  for (const el of els) {
    if ([...el.children].some(c => /^(P|DIV|UL|OL|LI|FIGURE|H[1-6]|DD|DT)$/.test(c.tagName))) continue; // containers: their text elements are measured on their own
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const tokens = [];
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (fr && n.parentElement.closest('[lang="en"]:not(html)')) continue;
      const re = /[^ \n\t\r]+/g; let m;
      while ((m = re.exec(n.data))) {
        const range = document.createRange(); range.setStart(n, m.index); range.setEnd(n, m.index + m[0].length);
        const rects = range.getClientRects(); if (!rects.length) continue;
        tokens.push({ word: m[0], top: Math.round(rects[0].top), lastTop: Math.round(rects[rects.length - 1].top) });
      }
    }
    if (tokens.length < 2) continue;
    const label = `"${el.textContent.trim().replace(/\s+/g, ' ').slice(0, 48)}"`;
    const firstTop = tokens[0].top;
    for (let i = 0; i < tokens.length - 1; i += 1) {
      const t = tokens[i], next = tokens[i + 1];
      if (next.top > t.lastTop + 4) {
        const last = t.word.split(/[  ]/).pop().toLowerCase().replace(/^[«“(‘’'"]+|[.,;:!?»”)‘’'"]+$/g, '');
        if (!/[.!?…:;]$/.test(t.word) && SHORT.has(last)) out.hanging.push(`${t.word} | ${next.word} in ${label}`);
        if (/^[:;?!»]/.test(next.word)) out.starts.push(`${next.word} starts a line in ${label}`);
      }
    }
    const lastTop = tokens.at(-1).lastTop;
    const onLast = tokens.filter(t => Math.abs(t.lastTop - lastTop) <= 4);
    // Known exception (reported to Kamila, task 13 item 32): the quotation of the prompt (an opening-statement style paragraph of word spans). Chromium's
    // text-wrap: pretty does not move a word there, and tying "rock-contact zones." would overflow a 320px window. Listed here, not hidden.
    if (el.closest('.kc-case-quote')) continue;
    if (lastTop > firstTop + 4 && onLast.length === 1) {
      const letters = onLast[0].word.replace(/[^\p{L}]/gu, '').length;
      if (letters <= 6) out.single.push(`${label} ends on "${onLast[0].word}"`);
    }
  }

  // Item 35: all the captions look the same. Item 33: 8px under the picture.
  const look = el => { const c = cs(el); return [c.fontSize, c.lineHeight, c.fontWeight, c.letterSpacing, c.color, c.fontStyle].join(' | '); };
  const caps = [...document.querySelectorAll('.kc-case figcaption.kc-case-caption, .kc-case p.kc-case-caption, .kc-case p.kc-case-swatch-name')].filter(shown);
  out.captions = [...new Set(caps.map(look))];
  out.captionCount = caps.length;
  for (const c of caps.filter(e => e.matches('figcaption, .kc-case-pair-caption'))) {
    const holder = c.closest('figure, .kc-case-stack');
    const picture = c.matches('figcaption') && c.parentElement.matches('figure.kc-case-cell') ? c.parentElement.querySelector('.kc-case-frame')
      : holder && holder.querySelector(':scope > .kc-case-cols, :scope > .kc-case-pair, :scope > .kc-case-trio, :scope > .kc-case-rowgrid, :scope > .kc-case-frame');
    if (!picture) continue;
    const gap = c.getBoundingClientRect().top - picture.getBoundingClientRect().bottom;
    out.captionGaps.push(Math.round(gap * 10) / 10);
  }
  return out;
};

(async () => {
  const server = await startServer();
  const browser = await launch();
  for (const lang of ['fr', 'en']) for (const [w, h] of SIZES) {
    const at = `${BROWSER} ${lang} ${w}x${h}`;
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: w < 1100, reducedMotion: 'reduce' });
    const p = await ctx.newPage();
    await p.goto(`${server.base}${lang === 'fr' ? '' : '/en'}/cases/${CASE}/`, { waitUntil: 'load' });
    await p.evaluate(() => document.fonts.ready);
    const total = await p.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < total; y += 600) { await p.evaluate(v => window.scrollTo(0, v), y); await p.waitForTimeout(30); }
    await p.waitForFunction(() => [...document.images].every(i => i.complete), null, { timeout: 15000 }).catch(() => {});
    await p.evaluate(() => window.scrollTo(0, 0));
    await p.waitForTimeout(300);
    const r = await p.evaluate(measure, { fr: lang === 'fr' });
    check(r.spaces.length === 0, `${at}: ordinary space around French punctuation: ${r.spaces.slice(0, 3).join(' || ')}`);
    check(r.hanging.length === 0, `${at}: a short word ends a line: ${r.hanging.slice(0, 4).join(' || ')}`);
    check(r.single.length === 0, `${at}: a last line of one short word: ${r.single.slice(0, 3).join(' || ')}`);
    check(r.starts.length === 0, `${at}: a sign starts a line: ${r.starts.slice(0, 3).join(' || ')}`);
    check(r.captionCount > 5 && r.captions.length === 1, `${at}: ${r.captionCount} captions in ${r.captions.length} looks: ${r.captions.join(' // ')}`);
    check(r.captionGaps.length > 0 && r.captionGaps.every(g => Math.abs(g - 8) <= 1), `${at}: caption to picture ${JSON.stringify(r.captionGaps)} (8)`);
    console.log(`${at}: ${failures.filter(f => f.startsWith(at)).length} failure(s)`);
    await ctx.close();
  }
  await browser.close();
  server.stop();
  if (failures.length) { console.error(`\n${failures.length} failure(s):\n - ${failures.join('\n - ')}`); process.exit(1); }
  console.log(`\ntypography-check (${BROWSER}): all checks passed, FR and EN, ${SIZES.length} widths.`);
})().catch(e => { console.error(e); process.exit(1); });
