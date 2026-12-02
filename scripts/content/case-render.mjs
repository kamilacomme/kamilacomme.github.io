// Renders the content of a case page built from content/cases/<id>.json:
// chapter sections, the chapter dock and one container per block.
// Block markup inside the containers is added per block type (docs/case-format.md).
// The dock's behavior is owned by scripts/case/dock.js; its styles by styles/case-dock.css.

import { createBlockRenderer, pick, tieShortWords } from './case-blocks.mjs';

const UI = {
  fr: { menu: 'Chapitres', contents: 'Sommaire', projects: 'Tous les projets', top: 'Retour en haut', hire: 'Me recruter' },
  en: { menu: 'Chapters', contents: 'Contents', projects: 'All projects', top: 'Back to top', hire: 'Hire me' },
};

// The row of AI episodes on a desktop is a carousel (task 7e): the words for assistive technology (nothing is shown on screen).
const EPISODES = {
  fr: { role: 'carrousel', name: 'Épisodes', prev: 'Épisode précédent', next: 'Épisode suivant', status: 'Épisode {n} sur {m}' },
  en: { role: 'carousel', name: 'Episodes', prev: 'Previous episode', next: 'Next episode', status: 'Episode {n} of {m}' },
};
const ARROW = d => `<svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="${d}"/></svg>`;

export const chapterAnchor = id => `chapter-${id}`;

/**
 * Returns {html, ownsTitle}. A case with a hero-reveal block gets its page title (h1)
 * from that block; otherwise the page builder adds the plain case header.
 */
export function renderCaseContent(data, locale, { escapeText, escapeAttribute, manifest, dock }) {
  const ui = UI[locale];
  const blocks = createBlockRenderer({ caseId: data.id, chapterIds: data.chapters.map(c => c.id), locale, manifest, escapeText, escapeAttribute });
  const ownsTitle = data.chapters.some(c => c.blocks.some(block => block.type === 'hero-reveal'));
  const textNode = (value, tag, attrs = '') => {
    const t = pick(value, locale);
    if (!t) return '';
    return `<${tag}${attrs}${t.lang ? ` lang="${t.lang}"` : ''}>${escapeText(tag === 'h2' ? tieShortWords(t.text) : t.text)}</${tag}>`;
  };
  const menuIndex = data.chapters.findIndex(chapter => chapter.blocks.some(block => block.type === 'chapter-menu'));
  const listed = menuIndex >= 0 ? data.chapters.slice(menuIndex + 1) : [];

  let groups = 0;
  const chapter = c => {
    const anchor = chapterAnchor(c.id);
    const hero = c.blocks.some(block => block.type === 'hero-reveal');
    const shown = c.blocks.filter(block => block.type !== 'chapter-menu');
    const render = (block, extra, attrs = '') => {
      const inner = blocks[block.type]?.(block, data.meta, extra) ?? '';
      return `<div class="kc-case-block kc-case-block--${block.type}" data-kc-block="${block.type}"${attrs}>${inner}</div>`;
    };
    // Consecutive AI episodes stand in one group, two per row on a wide screen (styles/case-blocks.css, "ai-episode"),
    // with one limit for all their frames.
    const parts = [];
    for (let i = 0; i < shown.length;) {
      if (shown[i].type !== 'ai-episode') { parts.push(render(shown[i])); i += 1; continue; }
      let end = i;
      while (shown[end]?.type === 'ai-episode') end += 1;
      const run = shown.slice(i, end);
      if (run.length < 2) {
        parts.push(`<div class="kc-case-episodes"><div class="kc-case-episodes-grid">\n${run.map(block => render(block, { run })).join('\n')}\n</div></div>`);
      } else {
        // Two or more episodes: on a desktop one row that scrolls sideways (styles/case-blocks.css, "ai-episode"), by the
        // behavior of the carousel (scripts/case/carousel.js). In every other layout the markup is the same group as before:
        // the buttons stay hidden, nothing scrolls, and without the script all episodes are in the page in reading order.
        const words = EPISODES[locale];
        const id = `kc-case-episodes-${++groups}`;
        const button = (key, d) => `<button type="button" class="kc-case-carousel-button" aria-controls="${id}" aria-label="${escapeAttribute(words[key])}" data-kc-carousel-${key}>${ARROW(d)}</button>`;
        parts.push(`<div class="kc-case-episodes" role="group" aria-roledescription="${words.role}" aria-label="${escapeAttribute(words.name)}" data-kc-carousel>`
          + `<div class="kc-case-carousel-controls" data-kc-carousel-controls hidden>${button('prev', 'M16 10H4M9 5l-5 5 5 5')}${button('next', 'M4 10h12M11 5l5 5-5 5')}</div>`
          + `<div class="kc-case-episodes-grid" id="${id}" data-kc-carousel-track data-kc-carousel-tab>\n${run.map(block => render(block, { run }, ' data-kc-carousel-item')).join('\n')}\n</div>`
          + `<p class="kc-case-visually-hidden" aria-live="polite" aria-atomic="true" data-kc-carousel-status data-template="${escapeAttribute(words.status)}"></p></div>`);
      }
      i = end;
    }
    // The hero chapter's title is only for assistive technology; the hero shows the case title.
    const title = textNode(c.title, 'h2', ` class="kc-case-chapter-title${hero ? ' kc-case-visually-hidden' : ''}" id="${anchor}-title"`);
    // Heading order: the hero block carries the page h1, so the hero chapter's hidden h2 follows it.
    if (hero) parts.splice(1, 0, title);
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
    const num = i => String(i + 1).padStart(2, '0');
    const items = chapters.map(({ c, t }, i) => `<li><a class="kc-case-dock-link" href="#${chapterAnchor(c.id)}" data-kc-dock-link="${escapeAttribute(c.id)}"${lang(t)}>`
      + `<span class="kc-case-dock-num">${num(i)}</span><span class="kc-case-dock-name">${escapeText(t.text)}</span></a></li>`).join('');
    const first = chapters[0];
    const more = dock.projectsLink
      ? `\n<div class="kc-case-dock-more"><a href="${escapeAttribute(dock.projectsHref[locale])}"><span aria-hidden="true">←</span> ${escapeText(ui.projects)}</a>`
        + `<a href="#kc-main-content" data-kc-dock-top>${escapeText(ui.top)}</a></div>` : '';
    const bar = `<nav class="kc-case-dock-bar" aria-label="${escapeAttribute(ui.menu)}">\n`
      + `<button type="button" class="kc-case-dock-open" aria-expanded="false" aria-controls="kc-case-dock-sheet" data-kc-dock-open>`
      + `<span class="kc-case-dock-num" data-kc-dock-num>${first ? num(0) : ''}</span><span class="kc-case-dock-name" data-kc-dock-name${first ? lang(first.t) : ''}>${first ? escapeText(first.t.text) : ''}</span>`
      + `<svg class="kc-case-dock-arrow" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M3.5 10.5 8 6l4.5 4.5"/></svg></button>\n`
      + `<a class="kc-case-dock-lang" href="${escapeAttribute(dock.lang.href)}" aria-label="${escapeAttribute(dock.lang.label)}" lang="${locale}" data-kc-language-switch data-kc-switch-to="${escapeAttribute(dock.lang.href)}"><span aria-hidden="true">${escapeText(dock.lang.text)}</span></a>\n`
      + `<a class="kc-case-dock-hire" href="${escapeAttribute(dock.hire.href)}" aria-label="${escapeAttribute(dock.hire.label)}">${escapeText(ui.hire)}</a>\n`
      + `<span class="kc-case-dock-progress" aria-hidden="true"><i></i></span>\n</nav>`;
    // The list follows the bar in the source (so Tab goes from the bar into the list); the style puts it above the bar.
    const list = `<div class="kc-case-dock-sheet" id="kc-case-dock-sheet" data-kc-dock-sheet hidden>\n<p class="kc-case-dock-title">${escapeText(ui.contents)}</p>\n`
      + `<ol class="kc-case-dock-list">${items}</ol>${more}\n</div>`;
    return `<div class="kc-case-dock" data-kc-dock data-nav-mode="${escapeAttribute(dock.navMode)}">\n<div class="kc-case-dock-box">\n${bar}\n${list}\n</div>\n</div>`;
  };

  // Everything after the menu marker sits in one container: the chapters the dock lists, and the dock itself.
  if (menuIndex < 0) return { html: data.chapters.map(chapter).join('\n'), ownsTitle };
  const before = data.chapters.slice(0, menuIndex + 1).map(chapter).join('\n');
  return { html: `${before}\n<div class="kc-case-chapters" data-kc-case-chapters>\n${menu()}\n${listed.map(chapter).join('\n')}\n</div>`, ownsTitle };
}
