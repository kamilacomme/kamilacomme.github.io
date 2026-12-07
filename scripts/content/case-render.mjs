// Renders the content of a case page built from content/cases/<id>.json:
// chapter sections, the chapter dock and one container per block.
// Block markup inside the containers is added per block type (docs/case-format.md).
// The dock's behavior is owned by scripts/case/dock.js; its styles by styles/case-dock.css.

import { createBlockRenderer, pick, tieShortWords } from './case-blocks.mjs';

const UI = {
  fr: { menu: 'Chapitres', next: 'Continuer à explorer.', view: 'Voir', contents: 'Sommaire', projects: 'Tous les projets', top: 'Retour en haut', hire: 'Me recruter' },
  en: { menu: 'Chapters', next: 'Continue exploring.', view: 'View', contents: 'Contents', projects: 'All projects', top: 'Back to top', hire: 'Hire me' },
};

// The name of the group of AI episodes (the label of the tab list, for assistive technology).
const EPISODES = { fr: { name: 'Épisodes' }, en: { name: 'Episodes' } };

export const chapterAnchor = id => `chapter-${id}`;

/**
 * Returns {html, ownsTitle}. A case with a hero-reveal block gets its page title (h1)
 * from that block; otherwise the page builder adds the plain case header.
 */
export function renderCaseContent(data, locale, { escapeText, escapeAttribute, manifest, dock, layout = 'dock', nextProjects = [] }) {
  const ui = UI[locale];
  // Layout "split" (task 8): on a desktop the cover's title, tags and description and the chapter list stand in a fixed column
  // of 4 columns and the chapters scroll in the other 8 (styles/case-split.css, scripts/case/side.js). The markup also
  // keeps the bottom dock, which a tablet and a phone show as before.
  const split = layout === 'split';
  const blocks = createBlockRenderer({ caseId: data.id, chapterIds: data.chapters.map(c => c.id), locale, manifest, escapeText, escapeAttribute });
  const ownsTitle = data.chapters.some(c => c.blocks.some(block => block.type === 'hero-reveal'));
  const textNode = (value, tag, attrs = '', prefix = '') => {
    const t = pick(value, locale);
    if (!t) return '';
    return `<${tag}${attrs}${t.lang ? ` lang="${t.lang}"` : ''}>${prefix}${escapeText(tieShortWords(t.text))}</${tag}>`;
  };
  const menuIndex = data.chapters.findIndex(chapter => chapter.blocks.some(block => block.type === 'chapter-menu'));
  const listed = menuIndex >= 0 ? data.chapters.slice(menuIndex + 1) : [];

  // `numbering` (docs/case-format.md): without it the cover is "00" and headings have no number (Jane). With "all" or "chapters" the cover's
  // chapter is chapter 01 like the others and the contents list has no "00". "all": the number stands in the headings ("01. Le projet",
  // "1.1 Une slide…", Greenly, 2026-12-04). "chapters": only the chapter titles are numbered, in a muted element of their own, and the
  // subheadings have no number (2026-12-05).
  const numbered = data.numbering === 'all' || data.numbering === 'chapters';
  const subNumbered = data.numbering === 'all';
  const numberOf = i => String(i).padStart(2, '0');
  // A chapter marked `unnumbered` (the cover of Motion, task 21) takes no number and stays out of the contents list; the next chapter is 01.
  const skipped = i => data.chapters[i]?.unnumbered === true;
  const chapterNo = i => numberOf(numbered ? i + 1 - data.chapters.slice(0, i).filter((_, k) => skipped(k)).length : i);
  const NUMBERED_HEADINGS = ['subheading', 'title-table', 'stat-bars', 'stat-grid'];
  // The chapter list of the fixed column: plain links to every chapter, the cover's chapter first ("00").
  const sideNav = !split ? '' : `<nav class="kc-case-side-nav" aria-labelledby="kc-case-side-title" data-kc-side-nav>`
    + `<p class="kc-case-side-title" id="kc-case-side-title">${escapeText(ui.contents)}</p><ol class="kc-case-side-list">`
    + data.chapters.map((c, i) => ({ c, t: pick(c.title, locale), i })).filter(({ c, t }) => t && c.unnumbered !== true).map(({ c, t, i }) =>
      `<li><a class="kc-case-side-link" href="#${chapterAnchor(c.id)}" data-kc-side-link="${escapeAttribute(c.id)}"${t.lang ? ` lang="${t.lang}"` : ''}>`
      + `<span class="kc-case-side-num" aria-hidden="true">${chapterNo(i)}</span><span class="kc-case-side-name">${escapeText(tieShortWords(t.text))}</span></a></li>`).join('')
    + `</ol></nav>`;

  let groups = 0;
  const chapter = c => {
    const anchor = chapterAnchor(c.id);
    const index = data.chapters.indexOf(c);
    let sub = 0;
    const hero = c.blocks.some(block => block.type === 'hero-reveal');
    const shown = c.blocks.filter(block => block.type !== 'chapter-menu');
    // Which blocks belong together (task 20, docs/case-components.md "Distance between neighbouring blocks"): a short text (`text-6`) and the block after it
    // form a group (48, phone 32), unless that block is a subheading, another `text-6` or a `chapter-intro` (those start something of their own).
    // `follows: true` adds a bond the types cannot tell; `follows: false` cuts the bond the types give.
    const bound = (prev, block) => block.follows === true || (block.follows !== false && prev?.type === 'text-6' && !['subheading', 'text-6', 'chapter-intro'].includes(block.type));
    const render = (block, extra, attrs = '', prev = undefined) => {
      // Numbered cases: a heading of the block is "<chapter>.<n>" (the order of subheadings, table titles and figure titles in the chapter).
      const num = subNumbered && NUMBERED_HEADINGS.includes(block.type) ? `${index + 1}.${++sub}` : undefined;
      const inner = blocks[block.type]?.(block, data.meta, block.type === 'hero-reveal' ? { sideNav } : { ...extra, num }) ?? '';
      // `follows: true` (docs/case-format.md): the block belongs to the block above it and stands one group step away, not a block step.
      return `<div class="kc-case-block kc-case-block--${block.type}${bound(prev, block) ? ' kc-case-block--follows' : ''}" data-kc-block="${block.type}"${attrs}>${inner}</div>`;
    };
    // Consecutive AI episodes stand in one group, two per row on a wide screen (styles/case-blocks.css, "ai-episode"),
    // with one limit for all their frames.
    const parts = [];
    for (let i = 0; i < shown.length;) {
      if (shown[i].type !== 'ai-episode') { parts.push(render(shown[i], undefined, '', shown[i - 1])); i += 1; continue; }
      let end = i;
      while (shown[end]?.type === 'ai-episode') end += 1;
      const run = shown.slice(i, end);
      const tied = bound(shown[i - 1], run[0]) ? ' kc-case-block--follows' : ''; // the group wrapper carries the bond of its first episode
      if (split && run.length >= 2) {
        // Layout "split": the episodes are four tabs below 1600px (one episode shown) and a 2 x 2 grid from 1600px
        // (scripts/case/ai-tabs.js, styles/case-split.css). The tab list is hidden and every episode is shown until the
        // script switches the tabs on, so without it the page reads in full. No sideways carousel here.
        const words = EPISODES[locale];
        const base = `kc-case-ai-${++groups}`;
        const tabs = run.map((block, k) => ({ t: pick(block.title, locale), k })).filter(({ t }) => t).map(({ t, k }) =>
          `<button type="button" class="kc-case-ai-tab" role="tab" id="${base}-tab-${k + 1}" aria-controls="${base}-${k + 1}" aria-selected="false" tabindex="-1" data-kc-ai-tab>`
          + `<span class="kc-case-ai-tab-num" aria-hidden="true">${numberOf(k + 1)}</span><span${t.lang ? ` lang="${t.lang}"` : ''}>${escapeText(tieShortWords(t.text))}</span></button>`).join('');
        parts.push(`<div class="kc-case-ai${tied}" data-kc-ai>`
          + `<div class="kc-case-ai-tabs" role="tablist" aria-label="${escapeAttribute(words.name)}" data-kc-ai-tablist hidden>${tabs}</div>`
          + `<div class="kc-case-ai-grid">\n${run.map((block, k) => render(block, { run }, ` id="${base}-${k + 1}" data-kc-ai-panel`)).join('\n')}\n</div></div>`);
      } else {
        // The dock layout and the other layouts: one group, one episode per row on a narrow screen, two on a wide one (styles/case-blocks.css).
        parts.push(`<div class="kc-case-episodes${tied}"><div class="kc-case-episodes-grid">\n${run.map(block => render(block, { run })).join('\n')}\n</div></div>`);
      }
      i = end;
    }
    // The hero chapter's title is only for assistive technology; the hero shows the case title. A cover chapter that goes on
    // with a text of its own (a chapter-intro after the opening statement: Jane's "Le projet", task 11) shows its title
    // like any chapter, right before that text.
    const body = hero && shown.some(block => block.type === 'chapter-intro');
    const title = textNode(c.title, 'h2', ` class="kc-case-chapter-title${hero && !body ? ' kc-case-visually-hidden' : ''}" id="${anchor}-title"`, !numbered || c.unnumbered === true ? '' : subNumbered ? `${chapterNo(index)}. ` : `<span class="kc-case-chapter-num" aria-hidden="true">${chapterNo(index)}</span> `);
    // Heading order: the hero block carries the page h1, so the hero chapter's h2 follows it.
    if (hero) parts.splice(body ? shown.findIndex(block => block.type === 'chapter-intro') : 1, 0, title);
    const content = parts.join('\n');
    return `<section class="kc-case-chapter${hero ? ' kc-case-chapter--hero' : ''}" id="${anchor}" data-kc-chapter="${escapeAttribute(c.id)}" aria-labelledby="${anchor}-title">\n`
      + `${hero ? '' : `${title}\n`}${content}\n</section>`;
  };

  // The chapter dock (task 28, scripts/case/dock.js): a dark panel fixed at the bottom, hidden until the script shows it.
  // The chapter list is plain anchor links, so the markup is complete without the script. The projects row exists only
  // when the dock setting of content/cases.json turns it on.
  const menu = () => {
    if (!dock) return ''; // a caller without the dock setting (a unit test of other blocks) gets no dock
    const chapters = listed.map(c => ({ c, t: pick(c.title, locale) })).filter(({ t }) => t);
    const lang = t => (t.lang ? ` lang="${t.lang}"` : '');
    // The dock lists the chapters after the menu marker; in a numbered case they keep their number in the whole case.
    const num = i => String(i + 1 + (numbered ? menuIndex + 1 - data.chapters.slice(0, menuIndex + 1).filter(c => c.unnumbered === true).length : 0)).padStart(2, '0');
    const items = chapters.map(({ c, t }, i) => `<li><a class="kc-case-dock-link" href="#${chapterAnchor(c.id)}" data-kc-dock-link="${escapeAttribute(c.id)}"${lang(t)}>`
      + `<span class="kc-case-dock-num">${num(i)}</span><span class="kc-case-dock-name">${escapeText(tieShortWords(t.text))}</span></a></li>`).join('');
    const first = chapters[0];
    const more = dock.projectsLink
      ? `\n<div class="kc-case-dock-more"><a href="${escapeAttribute(dock.projectsHref[locale])}"><span aria-hidden="true">←</span> ${escapeText(ui.projects)}</a>`
        + `<a href="#kc-main-content" data-kc-dock-top>${escapeText(ui.top)}</a></div>` : '';
    const bar = `<nav class="kc-case-dock-bar" aria-label="${escapeAttribute(ui.menu)}">\n`
      + `<button type="button" class="kc-case-dock-open" aria-expanded="false" aria-controls="kc-case-dock-sheet" data-kc-dock-open>`
      + `<span class="kc-case-dock-num" data-kc-dock-num>${first ? num(0) : ''}</span><span class="kc-case-dock-name" data-kc-dock-name${first ? lang(first.t) : ''}>${first ? escapeText(first.t.text) : ''}</span>`
      + `<svg class="kc-case-dock-arrow" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M3.5 10.5 8 6l4.5 4.5"/></svg></button>\n`
      + `<a class="kc-case-dock-lang" href="${escapeAttribute(dock.lang.href)}" aria-label="${escapeAttribute(dock.lang.label)}" lang="${dock.lang.locale}" data-kc-language-switch data-kc-switch-to="${escapeAttribute(dock.lang.href)}"><span aria-hidden="true">${escapeText(dock.lang.text)}</span></a>\n`
      + `<a class="kc-case-dock-hire" href="${escapeAttribute(dock.hire.href)}" aria-label="${escapeAttribute(dock.hire.label)}">${escapeText(ui.hire)}</a>\n`
      + `<span class="kc-case-dock-progress" aria-hidden="true"><i></i></span>\n</nav>`;
    // The list follows the bar in the source (so Tab goes from the bar into the list); the style puts it above the bar.
    const list = `<div class="kc-case-dock-sheet" id="kc-case-dock-sheet" data-kc-dock-sheet hidden>\n<p class="kc-case-dock-title">${escapeText(ui.contents)}</p>\n`
      + `<ol class="kc-case-dock-list">${items}</ol>${more}\n</div>`;
    return `<div class="kc-case-dock" data-kc-dock data-nav-mode="${escapeAttribute(dock.navMode)}">\n<div class="kc-case-dock-box">\n${bar}\n${list}\n</div>\n</div>`;
  };

  // "Keep exploring" (task 9): two other projects before the Footer, outside the chapter container so that in the split layout it
  // takes all 12 columns. One card = one link, like the tickets of the homepage (new tab, noopener, the card's accessible name).
  // Task 27: an optional silent loop over the photo of a card (`video` {webm?, mp4}; scripts/case/hero.js loads it only near the screen). The photo stays the poster and the fallback.
  const nextVideo = video => !video ? '' : `<video class="kc-case-next-video" muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"${video.zoom ? ` style="--kc-next-zoom:${Number(video.zoom)}"` : ''} data-kc-next-video${video.webm ? ` data-webm="/${escapeAttribute(video.webm)}"` : ''} data-mp4="/${escapeAttribute(video.mp4)}"></video>`;
  const next = !nextProjects.length ? '' : `\n<section class="kc-case-next" aria-labelledby="kc-case-next-title" data-kc-next>`
    + `<h2 class="kc-case-next-title" id="kc-case-next-title">${escapeText(ui.next)}</h2><ul class="kc-case-next-list">`
    // Task 11: up to three tags on the photo (top left, white plates), under it the name and the description of the card
    // (the fields `caseNext` of content/projects.json; the homepage keeps its own description and tags).
    + nextProjects.map(card => `<li><a class="kc-case-next-card" data-cursor-label="${escapeAttribute(ui.view)}" href="${escapeAttribute(card.href)}"${card.internal ? '' : ' target="_blank" rel="noopener noreferrer"'} tabindex="0" aria-label="${escapeAttribute(card.label)}" data-kc-next-card="${escapeAttribute(card.id)}">`
      + `<span class="kc-case-next-media"><img src="/${escapeAttribute(card.image.replace(/^\/+/, ''))}" alt="" loading="lazy" decoding="async">${nextVideo(card.video)}`
      + `<span class="kc-case-next-tags" aria-hidden="true">${card.tags.map(tag => `<span class="kc-case-plate kc-case-next-tag">${escapeText(tieShortWords(tag))}</span>`).join('')}</span></span>`
      + `<span class="kc-case-next-name">${escapeText(tieShortWords(card.title))}</span>${card.description ? `<span class="kc-case-next-desc">${escapeText(tieShortWords(card.description))}</span>` : ''}</a></li>`).join('')
    + `</ul></section>`;

  // Everything after the menu marker sits in one container: the chapters the dock lists, and the dock itself.
  if (menuIndex < 0) return { html: `${data.chapters.map(chapter).join('\n')}${next}`, ownsTitle };
  const before = data.chapters.slice(0, menuIndex + 1).map(chapter).join('\n');
  return { html: `${before}\n<div class="kc-case-chapters" data-kc-case-chapters>\n${menu()}\n${listed.map(chapter).join('\n')}\n</div>${next}`, ownsTitle };
}
