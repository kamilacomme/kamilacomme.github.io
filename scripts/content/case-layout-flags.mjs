// Flags of the layout check that need a rendered page (line counts, positions): the lab's flags of 2026-12-04 (rules R1-R6, Kamila).
// Used by case-layout-check.mjs with --render. The function `collectFlags` runs INSIDE the page (Playwright page.evaluate): it only reads the DOM.
// Each flag is {flag, text}: the rule that is broken and the beginning of the element's text.

export const FLAG_RULES = {
  'heading-without-text': 'A heading (subheading) has no description under it (rule R4); a heading before a block of code is the exception. Write the text or keep the stack distance of 48.',
  'text-run': 'Two paragraphs one after the other at a small distance (a chapter intro followed by a text, or two texts): they read as one text; join them in the data.',
  'intro-one-line': 'The intro of a chapter is one line: next to its title the pair looks unaligned (rule R3). Lengthen it to two lines or remove it.',
  'description-one-line': 'The description beside a heading (tablet, 6 + 6) is one line (rule R3): the alignment is ambiguous. Lengthen it to two lines.',
  'titles-unequal-lines': 'The titles of a row of plates or cards take a different number of lines: shorten the long title or lengthen the short one.',
  'grid-hole': 'A grid of cells ends with a hole (an odd row): close it with a photo cell (rule R5).',
  'next-tags-cut': 'The tags on a "keep exploring" card do not fit in one row and are cut: use fewer or shorter tags.',
  'next-desc-short': 'The description of a "keep exploring" card is one line: the cards of a row should be at least two lines.',
};

// eslint-disable-next-line no-unused-vars
export function collectFlags() {
  const flags = [];
  const $$ = (selector, context = document) => [...context.querySelectorAll(selector)];
  const visible = element => element && element.getBoundingClientRect().height > 0 && getComputedStyle(element).display !== 'none';
  const lines = element => {
    const range = document.createRange();
    range.selectNodeContents(element);
    const tops = new Set();
    for (const rect of range.getClientRects()) if (rect.width > 1) tops.add(Math.round(rect.top / 4));
    return tops.size;
  };
  const mark = (flag, element) => flags.push({ flag, text: (element.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60) });
  const tablet = document.documentElement.getAttribute('data-kc-profile') === 'tablet';

  $$('.kc-case-block--subheading').filter(visible).forEach(block => {
    const next = block.nextElementSibling;
    if (!(next && (next.classList.contains('kc-case-block--text-6') || next.classList.contains('kc-case-block--code-box')))) mark('heading-without-text', block);
  });
  $$('.kc-case-block--text-6').filter(visible).forEach(block => {
    const previous = block.previousElementSibling;
    if (previous && (previous.classList.contains('kc-case-block--chapter-intro') || previous.classList.contains('kc-case-block--text-6'))
      && !previous.classList.contains('kc-case-block--subheading')) mark('text-run', block);
  });
  $$('.kc-case-chapter-title + .kc-case-block--chapter-intro .kc-case-intro').filter(visible).forEach(element => { if (lines(element) < 2) mark('intro-one-line', element); });
  if (tablet) {
    $$('.kc-case-block--subheading + .kc-case-block--text-6 .kc-case-text, .kc-case-stat > .kc-case-stat-desc').filter(visible).forEach(element => { if (lines(element) < 2) mark('description-one-line', element); });
  }
  $$('.kc-case-compare--plates, .kc-case-cardgrid').filter(visible).forEach(grid => {
    const titles = $$('.kc-case-group-label, .kc-case-item-title', grid).filter(element => !element.closest('.kc-case-compare-row'));
    const counts = titles.map(lines);
    if (counts.length > 1 && Math.max(...counts) !== Math.min(...counts)) titles.forEach((element, i) => { if (counts[i] === Math.max(...counts)) mark('titles-unequal-lines', element); });
  });
  $$('.kc-case-figures').filter(visible).forEach(grid => {
    const items = [...grid.children].filter(visible);
    const columns = new Set(items.map(item => Math.round(item.getBoundingClientRect().left))).size;
    if (columns > 1 && items.length % columns) mark('grid-hole', grid);
  });
  $$('.kc-case-next-tags').filter(visible).forEach(element => { if (element.scrollHeight > element.clientHeight + 1) mark('next-tags-cut', element); });
  $$('.kc-case-next-desc').filter(visible).forEach(element => { if (lines(element) < 2) mark('next-desc-short', element); });
  return flags;
}
