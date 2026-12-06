// Measures the distance between neighbouring blocks of every chapter in the browser (task 20, Kamila 2026-12-06).
// Used by case-shared-check.mjs (compared with the pair table) and by hand: `node scripts/content/case-gaps.mjs out.json` writes the rows.
// A row: page, width, chapter, index, prev type, next type, gap in px. The first element of a chapter is its title (type "chapter-title").
// Needs the test server (npm run test:serve; BASE_URL, default http://127.0.0.1:8000) and Chrome (CHROME_PATH, default macOS Google Chrome).
import { chromium } from 'playwright';
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

export const PAGES = ['cases/jane', 'cases/greenly', 'cases/example', 'cases/motion'];
// A page in French only (`locales: ["fr"]` of the case file) has no English route to measure.
const FRENCH_ONLY = ['cases/motion'];
export const WIDTHS = [['phone', 390, 844], ['tablet', 768, 1024], ['desktop', 1440, 900]];

export async function measureGaps({ base = process.env.BASE_URL || 'http://127.0.0.1:8000', pages = PAGES, langs = ['', 'en/'] } = {}) {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
  const rows = [];
  try {
    for (const lang of langs) for (const page of pages) for (const [profile, w, h] of WIDTHS) {
      if (lang && FRENCH_ONLY.includes(page)) continue;
      const context = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: profile !== 'desktop', isMobile: profile === 'phone' });
      const p = await context.newPage();
      await p.goto(`${base}/${lang}${page}/`, { waitUntil: 'networkidle' });
      await p.addStyleTag({ content: '*{transition:none!important;animation:none!important}' });
      await p.waitForTimeout(400);
      const found = await p.evaluate(() => {
        const typeOf = el => el.classList.contains('kc-case-chapter-title') ? 'chapter-title'
          : el.dataset.kcBlock || (el.classList.contains('kc-case-episodes') ? 'ai-group' : el.classList.contains('kc-case-ai') ? 'ai-group' : '?');
        return [...document.querySelectorAll('.kc-case-chapter')].flatMap(ch => {
          const kids = [...ch.children].filter(k => {
            const cs = getComputedStyle(k);
            return cs.display !== 'none' && cs.position !== 'absolute' && k.getBoundingClientRect().height > 0 && !k.classList.contains('kc-case-visually-hidden');
          });
          return kids.slice(1).map((k, i) => {
            // The distance is counted from the lowest bottom above (a title and its text can stand side by side in one row).
            const above = Math.max(...kids.slice(0, i + 1).map(e => e.getBoundingClientRect().bottom)), b = k.getBoundingClientRect();
            return { chapter: ch.id || ch.dataset.kcChapter || '', index: i + 1, prev2: i > 0 ? typeOf(kids[i - 1]) : '', prev: typeOf(kids[i]), next: typeOf(k), follows: k.classList.contains('kc-case-block--follows'), gap: Math.round((b.top - above) * 10) / 10, sideBySide: b.top < above - 1 };
          });
        });
      });
      for (const f of found) rows.push({ page: `${lang}${page}`, profile, width: w, ...f });
      await context.close();
    }
  } finally { await browser.close(); }
  return rows;
}

// The pair table (docs/case-components.md, "Distance between neighbouring blocks"): the distance the types of two neighbours give.
// Steps (tablet and desktop / phone): pair 24 / 16, group 48 / 32, block 96 / 64, chapter 192 / 128; the title-to-text step is 24 everywhere.
const STEPS = { phone: { pair: 16, group: 32, block: 64, chapter: 128 }, other: { pair: 24, group: 48, block: 96, chapter: 192 } };
const PHOTO = ['image-pair', 'image-full', 'image-row-3', 'sequence'];
const NOT_BOUND_TO_TEXT = ['subheading', 'text-6', 'chapter-intro'];
export function expectedGap(row) {
  const s = row.profile === 'phone' ? STEPS.phone : STEPS.other;
  const { prev, prev2, next } = row;
  if (next === 'chapter-title') return s.chapter;
  if (prev === 'chapter-title') return next === 'chapter-intro' ? 24 : s.group;
  if (prev === 'hero-reveal') return s.group;
  if (prev === 'subheading' || prev === 'chapter-intro') return next === 'text-6' ? 24 : s.group;
  if (prev === 'text-6' && prev2 === 'chapter-intro') return s.group; // the intro's own body text: the next block stands at the intro step
  if (PHOTO.includes(prev) && PHOTO.includes(next)) return s.pair;
  if (prev === 'text-6' && !NOT_BOUND_TO_TEXT.includes(next)) return s.group; // a short text and the block after it are one group
  if (row.follows) return s.group; // a bond the author set by hand (`follows: true`) where the types do not tell it
  return s.block;
}

/** The rows whose measured gap is not the one of the pair table: "page, chapter, pair, was, should be". */
export async function gapMismatches(options) {
  const rows = (await measureGaps(options)).filter(r => !r.sideBySide);
  return rows.map(r => ({ ...r, should: expectedGap(r) })).filter(r => Math.abs(r.gap - r.should) > 0.5);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const rows = await measureGaps();
  if (process.argv[2]) await writeFile(process.argv[2], JSON.stringify(rows, null, 1));
  console.log(`${rows.length} gaps measured`);
  const bad = rows.filter(r => !r.sideBySide).map(r => ({ ...r, should: expectedGap(r) })).filter(r => Math.abs(r.gap - r.should) > 0.5);
  for (const r of bad) console.log(`${r.page} | ${r.profile} ${r.width} | ${r.chapter} | ${r.prev} > ${r.next} | was ${r.gap} | should be ${r.should}`);
  console.log(`${bad.length} differences`);
}
