// Geometry of the AI-episode block (docs/case-format.md, "ai-episode"; tasks 22 and 22.1), used by
// tests/case/blocks-check.cjs. Layouts: A, a group of episodes from 1336px (83.5rem): two per row, frame 3 columns +
// text 3 (1-3, 4-6, 7-9, 10-12), rows 24px apart; B, a block from 640px (frame 6 + text 6; also a last episode of an A
// group without a neighbour); C below (one column). Three rules, for this block only:
//  1. the horizontal distance between two groups is at least 1.5 x the distance inside a group (B and C have no groups
//     side by side);
//  2. after the reflow (B, C) the distance between episodes is at least 1.5 x any distance inside an episode;
//  3. the block uses the grid from the left page margin to the right one (no side fields, no centred narrow episode).
// Exception to rules 1 and 2, in layout A only (Kamila, 2026-12-01): a frame and its text, two neighbouring episodes
// and two rows are all 24px apart; the elements are alike, and 12 columns without an empty one allow nothing else.
// Exceptions that exist on the site: an introduction on 6 columns and the 1.15x limit of a picture.
const A_FROM = 1336;
// Task 7e (trial): on a desktop (profile desktop, window from 1100px) the group is one row that scrolls (layout R): every
// episode as wide as max(41rem, (the grid - 24px - 80px) / 2), 24px apart, on one line, the first at the left margin; its frame
// and text are laid out as in A (frame, 24px, text; the text not taller than the frame with 4px to spare).
const R_MIN = 656, R_PEEK = 80, R_GAP = 24;

// Runs in the page.
const probeEpisodes = () => [...document.querySelectorAll('.kc-case-chapter:has(.kc-ai)')].map(chapter => {
  const r = el => { if (!el) return null; const b = el.getBoundingClientRect(); return { x: b.left, y: b.top + scrollY, w: b.width, h: b.height, right: b.right, bottom: b.bottom + scrollY }; };
  const font = el => { if (!el) return null; const s = getComputedStyle(el); return { size: parseFloat(s.fontSize), weight: s.fontWeight, family: s.fontFamily.split(',')[0].replace(/["']/g, '') }; };
  const vis = el => el && el.getClientRects().length > 0;
  const group = chapter.querySelector('.kc-case-episodes');
  const title = chapter.querySelector('.kc-case-chapter-title'), intro = chapter.querySelector('.kc-case-chapter-title + .kc-case-block--chapter-intro .kc-case-intro');
  const next = group.nextElementSibling;
  return {
    profile: document.documentElement.dataset.kcProfile, clientWidth: document.documentElement.clientWidth,
    // The margin to the grid: the chapter box can sit centred (above 1584px of content, task 7), so its left offset counts.
    margin: chapter.getBoundingClientRect().left + parseFloat(getComputedStyle(chapter).paddingLeft),
    wrap: group.getBoundingClientRect().width,
    carousel: getComputedStyle(group.querySelector('.kc-case-episodes-grid')).display === 'flex',
    // Whether the group follows the chapter title (and its introduction) directly.
    opens: group.previousElementSibling === intro?.closest('.kc-case-block') || group.previousElementSibling === title,
    headPosition: [title, intro].filter(Boolean).map(el => getComputedStyle(el.closest('.kc-case-block') ?? el).position),
    title: r(title), intro: r(intro), introSpan6: !!intro?.parentElement.hasAttribute('data-narrow'), next: r(next),
    fonts: { title: font(title), intro: font(intro) },
    episodes: [...chapter.querySelectorAll('.kc-ai')].map(ai => {
      const copy = ai.querySelector('.kc-ai-copy'), h3 = ai.querySelector('.kc-ai-title'), items = [...ai.querySelectorAll('[data-kc-acc-item]')], row = ai.querySelector('[data-kc-drawer-open]');
      const compare = ai.querySelector('.kc-compare'), cap = parseFloat(compare.style.getPropertyValue('--cmp-cap')) || null;
      return {
        box: r(ai), frame: r(ai.querySelector('[data-kc-compare-stage]')), cap, copy: r(copy), title: r(h3),
        items: items.map(item => ({ box: r(item), head: r(item.querySelector('[data-kc-acc-head]')), panel: vis(item.querySelector('[data-kc-acc-panel]')) ? r(item.querySelector('[data-kc-acc-panel]')) : null, folds: !!item.querySelector('[data-kc-acc-head] button') })),
        row: vis(row) ? r(row) : null, sign: row ? getComputedStyle(row.querySelector('.kc-acc-sign'), '::before').content.replace(/"/g, '') : null,
        fonts: { title: font(h3), head: font(items[0]?.querySelector('[data-kc-acc-head] button') ?? items[0]?.querySelector('[data-kc-acc-head]')), text: font(ai.querySelector('[data-kc-acc-panel] p')), row: font(row) },
      };
    }),
  };
});

// Chapter titles are the Title level (40 / 32 / 24) and chapter text is 16px everywhere (task of 2026-12-01).
// Chapter 40 / 32 / 32 (--kc-case-h-chapter); the title of an episode is the group level 24 / 20 / 20 (task 10, 2026-12-05; docs/case-typography-roles.md).
const SIZE = { desktop: { title: 40, intro: 16, episode: 24 }, tablet: { title: 32, intro: 16, episode: 20 }, mobile: { title: 32, intro: 16, episode: 20 } };

/** The layout of episode i of a group measured by probeEpisodes(). */
const layoutOf = (m, i) => {
  if (m.carousel) return 'R';
  const lone = m.episodes.length % 2 === 1 && i === m.episodes.length - 1;
  return m.wrap >= A_FROM - 0.01 && !lone ? 'A' : m.episodes[i].box.w >= 640 ? 'B' : 'C';
};

/** `chapters` = probeEpisodes() of one page at one window; fail(message). */
function checkEpisodes(chapters, fail) {
  const near = (a, b, t = 1) => Math.abs(a - b) <= t;
  for (const m of chapters) {
    const phone = m.profile === 'mobile';
    // The doubling ladder of the case pages (task 13, 2026-12-04): title to intro 24, intro to the first block 48 (phone 32), block to block 96 (phone 64).
    const step = { title: 24, intro: phone ? 32 : 48, block: phone ? 64 : 96, row: 24 };
    // Grid lines of the page (4 columns, 16px under 500px; else 12 columns, 24px).
    const spec = m.clientWidth < 500 ? { n: 4, g: 16 } : { n: 12, g: 24 };
    const col = (m.clientWidth - 2 * m.margin - (spec.n - 1) * spec.g) / spec.n;
    const start = k => m.margin + (k - 1) * (col + spec.g), end = k => start(k) + col;
    const last = spec.n;
    const edges = (what, box, from, to, cap) => {
      if (!near(box.x, start(from))) fail(`${what}: left edge ${box.x.toFixed(1)}px, expected the start of column ${from} (${start(from).toFixed(1)}px)`);
      const capped = cap && near(box.w, cap) && box.right < end(to) - 1;
      if (!capped && !near(box.right, end(to))) fail(`${what}: right edge ${box.right.toFixed(1)}px, expected the end of column ${to} (${end(to).toFixed(1)}px)`);
    };
    const sizes = SIZE[m.profile];
    if (m.fonts.title.size !== sizes.title) fail(`chapter title ${m.fonts.title.size}px, expected ${sizes.title}`);
    if (m.intro && m.fonts.intro.size !== sizes.intro) fail(`chapter intro ${m.fonts.intro.size}px, expected ${sizes.intro}`);
    const first = m.episodes[0].frame;
    // The title and the introduction stand on top and scroll with the page.
    if (m.headPosition.some(p => p === 'sticky' || p === 'fixed')) fail(`the chapter title or intro is ${m.headPosition.join('/')}`);
    if (!near(m.title.x, start(1))) fail(`chapter title: left edge ${m.title.x.toFixed(1)}px is not the left page margin`);
    // Where the chapter text stands (styles/case-content.css): a phone all 4 columns; a chapter container under 640px
    // columns 1-8 under the title; from 640px the title in columns 1-6 and the text in 7-12, from 1176px in 7-11.
    const cw = m.clientWidth - 2 * m.margin, two = !phone && cw >= 640;
    if (m.intro) {
      if (phone) edges('chapter intro', m.intro, 1, last);
      else if (!two) edges('chapter intro', m.intro, 1, 8);
      else edges('chapter intro', m.intro, 7, cw >= 1176 ? 10 : 12);
      if (two) { if (Math.abs(m.intro.y - m.title.y) > 8) fail(`the chapter text starts ${(m.intro.y - m.title.y).toFixed(1)}px from the title top, expected the same line`); }
      else if (!near(m.intro.y - m.title.bottom, step.title)) fail(`title to intro ${(m.intro.y - m.title.bottom).toFixed(1)}px, expected ${step.title}`);
    }
    if (m.opens) {
      const above = Math.max(m.title.bottom, (m.intro ?? m.title).bottom);
      if (!near(first.y - above, step.intro)) fail(`title and intro to the first episode ${(first.y - above).toFixed(1)}px, expected ${step.intro}`);
    }
    m.episodes.forEach((e, i) => {
      const layout = layoutOf(m, i), at = `episode ${i + 1}`, f = e.frame;
      if (!near(f.h, f.w * 4 / 3, 1)) fail(`${layout} ${at}: frame ${f.w.toFixed(1)}×${f.h.toFixed(1)} is not 3:4`);
      // One size for the frames of one layout (a last episode of an A group without a neighbour is in B).
      const model = m.episodes.find((x, k) => layoutOf(m, k) === layout).frame;
      if (!near(f.w, model.w) || !near(f.h, model.h)) fail(`${layout} ${at}: frame ${f.w.toFixed(1)}×${f.h.toFixed(1)} differs from the first (${model.w.toFixed(1)}×${model.h.toFixed(1)})`);
      if (e.fonts.title.size !== sizes.episode) fail(`${at}: title ${e.fonts.title.size}px, expected ${sizes.episode}`);
      const folds = false; // task 10 (2026-12-05): Problem and Method stand open as text on every screen, a phone included
      if (e.items.some(item => item.folds !== folds)) fail(`${layout} ${at}: Problem and Method must ${folds ? 'fold' : 'stand open as text'}`);
      // Rows are Inter 400 16px Ink since 2026-12-02 (task 24.2; they were 500).
      if (e.fonts.head.size !== 12 || e.fonts.head.family !== 'Inter') fail(`${layout} ${at}: row or label type ${JSON.stringify(e.fonts.head)}`);
      if (e.row && (e.fonts.row.size !== 16 || e.fonts.row.weight !== '400' || e.row.h < 44)) fail(`${layout} ${at}: prompt row ${e.fonts.row.size}px/${e.fonts.row.weight}, ${e.row.h.toFixed(1)}px high`);
      if (e.items.some(item => item.folds && item.head.h < 44)) fail(`${layout} ${at}: a folding row is under 44px`);
      const panel = e.items.find(item => item.panel);
      if (panel && e.fonts.text.size !== 16) fail(`${at}: body text ${e.fonts.text.size}px`);
      if (e.row && e.sign !== '+') fail(`${layout} ${at}: prompt row sign "${e.sign}"`);
      if (layout === 'R') {
        const grid = m.clientWidth - 2 * m.margin, want = Math.max(R_MIN, (grid - R_GAP - R_PEEK) / 2);
        if (!near(e.box.w, want)) fail(`R ${at}: ${e.box.w.toFixed(1)}px wide, expected ${want.toFixed(1)}px (max(656, (grid - 24 - 80) / 2))`);
        if (!near(e.copy.x - f.right, R_GAP)) fail(`R ${at}: frame to text ${(e.copy.x - f.right).toFixed(1)}px, expected ${R_GAP}`);
        if (!near(f.x, e.box.x) || !near(e.copy.right, e.box.right)) fail(`R ${at}: frame and text do not fill the episode`);
        if (!near(e.title.y, f.y)) fail(`R ${at}: the text starts ${(e.title.y - f.y).toFixed(1)}px off the top of the frame`);
        if (e.copy.h > f.h + 1) fail(`R ${at}: the text (${e.copy.h.toFixed(1)}px) is taller than its frame (${f.h.toFixed(1)}px)`);
        else if (e.row && !near(e.row.bottom, f.bottom)) fail(`R ${at}: the prompt row ends ${(f.bottom - e.row.bottom).toFixed(1)}px off the bottom of the frame`);
        const method = e.items.at(-1).panel;
        if (e.row && method && !(e.row.y - method.bottom >= 16 + 4 - 0.5)) fail(`R ${at}: the text has ${(e.row.y - method.bottom - 16).toFixed(1)}px to spare in its frame, expected at least 4`);
        if (i === 0 && !near(e.box.x, m.margin)) fail(`R ${at}: the first episode starts at ${e.box.x.toFixed(1)}px, not at the left margin ${m.margin.toFixed(1)}px`);
        return;
      }
      if (layout === 'A' || layout === 'B') {
        const [pf, pt, tf, tt] = layout === 'B' ? [1, 6, 7, 12] : i % 2 === 0 ? [1, 3, 4, 6] : [7, 9, 10, 12];
        edges(`${layout} ${at} frame`, f, pf, pt, e.cap); edges(`${layout} ${at} text`, e.copy, tf, tt); edges(`${layout} ${at} block`, e.box, pf, tt);
        if (!near(e.title.y, f.y)) fail(`${layout} ${at}: the text starts ${(e.title.y - f.y).toFixed(1)}px off the top of the frame`);
        if (e.copy.h > f.h + 1) fail(`${layout} ${at}: the text (${e.copy.h.toFixed(1)}px) is taller than its frame (${f.h.toFixed(1)}px)`);
        else if (e.row && !near(e.row.bottom, f.bottom)) fail(`${layout} ${at}: the prompt row ends ${(f.bottom - e.row.bottom).toFixed(1)}px off the bottom of the frame`);
        // A: at least 4px to spare over the 16px that always stand above the prompt row.
        const method = e.items.at(-1).panel;
        if (layout === 'A' && e.row && method && !(e.row.y - method.bottom >= 16 + 4 - 0.5)) fail(`A ${at}: the text has ${(e.row.y - method.bottom - 16).toFixed(1)}px to spare in its frame, expected at least 4`);
      } else {
        edges(`C ${at} frame`, f, 1, last, e.cap); edges(`C ${at} text`, e.copy, 1, last); edges(`C ${at} block`, e.box, 1, last);
        if (!(e.copy.y >= f.bottom - .5)) fail(`C ${at}: the text must stand under the frame`);
        if (e.items.some(item => item.panel && item.folds)) fail(`C ${at}: the rows must start closed`);
      }
    });
    // Between episodes. Side by side in A: one line at the top, 24px apart (the exception above). Else: the block step
    // and rule 2; under an A row, a last episode without a neighbour also takes the block step.
    m.episodes.slice(1).forEach((e, i) => {
      const k = i + 1, prev = m.episodes[i], layout = layoutOf(m, k);
      if (layout === 'R') {
        if (!near(e.box.y, prev.box.y)) fail(`R episodes ${k}-${k + 1}: not on one line (${(e.box.y - prev.box.y).toFixed(1)}px)`);
        if (!near(e.box.x - prev.box.right, R_GAP)) fail(`R episodes ${k}-${k + 1}: ${(e.box.x - prev.box.right).toFixed(1)}px apart, expected ${R_GAP}`);
        return;
      }
      if (layout === 'A' && k % 2 === 1) {
        if (!near(e.frame.y, prev.frame.y)) fail(`A episodes ${k}-${k + 1}: not on one line (${(e.frame.y - prev.frame.y).toFixed(1)}px)`);
        const inside = prev.copy.x - prev.frame.right, between = e.frame.x - prev.copy.right;
        if (!near(inside, step.row) || !near(between, step.row)) fail(`A episodes ${k}-${k + 1}: ${inside.toFixed(1)}px inside, ${between.toFixed(1)}px between, expected ${step.row} for both`);
        return;
      }
      if (layout === 'A') {
        const between = e.box.y - Math.max(m.episodes[k - 1].box.bottom, m.episodes[k - 2].box.bottom);
        if (!near(between, step.row)) fail(`A rows before episode ${k + 1}: ${between.toFixed(1)}px apart, expected ${step.row}`);
        return;
      }
      const above = layoutOf(m, i) === 'A' ? Math.max(prev.box.bottom, m.episodes[i - 1].box.bottom) : prev.box.bottom;
      const between = e.box.y - above;
      if (!near(between, step.block)) fail(`${layout} episodes ${k}-${k + 1}: ${between.toFixed(1)}px apart, expected ${step.block}`);
      if (layoutOf(m, i) === 'A') return;
      // Distances inside the episode: frame to text, title to the first row or label, label to text, group to group.
      // (The space over a prompt row pinned to the bottom of the frame is what is left of the frame, not a distance.)
      const inner = [layoutOf(m, i) === 'C' ? prev.copy.y - prev.frame.bottom : prev.copy.x - prev.frame.right, prev.items[0].box.y - prev.title.bottom,
        ...prev.items.slice(1).map((item, j) => item.box.y - prev.items[j].box.bottom),
        ...prev.items.filter(item => item.panel).map(item => item.panel.y - item.head.bottom)];
      const most = Math.max(...inner);
      if (!(between >= 1.5 * most - .5)) fail(`rule 2, episodes ${k}-${k + 1}: ${between.toFixed(1)}px between them, ${most.toFixed(1)}px inside`);
    });
    const bottom = Math.max(...(m.carousel ? m.episodes : m.episodes.slice(-2)).map(e => e.box.bottom));
    if (m.next && !near(m.next.y - bottom, step.block)) fail(`last episode to the next block ${(m.next.y - bottom).toFixed(1)}px, expected ${step.block}`);
    // Rule 3: every row of episodes reaches both page margins (the carousel row starts at the left margin and runs on).
    if (m.carousel) continue;
    const rows = [];
    m.episodes.forEach((e, i) => (layoutOf(m, i) === 'A' && i % 2 === 1 ? rows.at(-1).push(e) : rows.push([e])));
    rows.forEach(row => {
      const left = row[0].box.x, right = row.at(-1).box.right;
      if (!near(left, m.margin) || !near(right, m.clientWidth - m.margin)) fail(`rule 3: the block runs from ${left.toFixed(1)} to ${right.toFixed(1)}px, the page grid from ${m.margin.toFixed(1)} to ${(m.clientWidth - m.margin).toFixed(1)}px`);
    });
  }
}

module.exports = { probeEpisodes, checkEpisodes, layoutOf, A_FROM };
