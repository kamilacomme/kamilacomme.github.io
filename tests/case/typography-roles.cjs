// Roles of the text of a case page (task 9, 2026-12-05). The table mirrors docs/case-typography-roles.md; the dictionary maps a visible
// text element to its role. A new or forgotten block has no role here, and tests/case/roles-check.cjs fails on it.
// Sizes are [desktop, tablet, phone] (profile of <html data-kc-profile>); `any` lists allowed sizes when a role has several.
const INK = 'rgb(34, 32, 34)', MUTED = 'rgb(92, 87, 92)', WHITE = 'rgb(255, 255, 255)';
const ROLES = {
  'cover-title':  { size: 'cover', weight: 700, lh: [1.1, 1.2], colors: [INK] },       // homepage tokens allowed until one base exists
  'cover-phrase': { size: 'cover', weight: 700, lh: [1.2], colors: [INK] },
  chapter:   { size: [40, 32, 32], weight: 700, lh: [1.2], colors: [INK, MUTED] },     // title, number, "Continuer à explorer"
  sub:       { size: [32, 24, 24], weight: 700, lh: [1.2], colors: [INK] },
  figure:    { size: [32, 24, 24], weight: 700, lh: [1.2], colors: [INK] },
  group:     { size: [24, 20, 20], weight: 600, lh: [1.2], colors: [INK] },
  item:      { size: [20, 20, 16], also: [16], weight: 600, lh: [1.2], colors: [INK] }, // open item 20/20/16, compact item 16
  text:      { size: [16, 16, 16], weight: 400, lh: [1.6], colors: [INK, MUTED] },     // running, lead, intro, descriptions, values, code
  'text-strong': { size: [16, 16, 16], weight: 600, lh: [1.6], colors: [INK] },       // "Le défi :", the label of a code block
  label:     { size: [12, 12, 12], weight: 400, lh: [1.67], colors: [INK, MUTED, WHITE] }, // tags, plates, passport, column labels
  caption:   { size: [14, 14, 14], weight: 400, lh: [1.5], colors: [MUTED] },           // --kc-case-caption-line, for 14px
  // Role "interface 14" (Kamila 2026-12-05): Sommaire list, tabs of the AI episode, chapter dock, back link. One size, one line.
  ui14:      { size: [14, 14, 14], weight: [400, 500, 600], lh: [1.3], colors: [INK, MUTED, WHITE] },
  // Open decision of Kamila: kept at its present value (so that a drift is still caught) and printed on every run.
  'pending-ai-prompt': { size: [14, 14, 14], weight: 400, lh: [1.5], colors: [INK], pending: 'prompt text in the AI episode step (side window) 14px at line 1.5, found by the test' },
  'pending-ai-tab-num': { size: [12, 12, 12], weight: 500, lh: [1.3], colors: [INK, MUTED], pending: 'tab number of the AI episode 12px/500 at line 1.3' },
};
// First matching selector wins; an optional third item limits the entry to one profile (mobile / tablet / desktop). Shared shell (Navbar, language switch, Footer #contact, the scroll cursor) has its own owners and is skipped.
const SKIP = ['.kc-responsive-nav', '.kc-language-switch', '#contact', '.kc-case-cursor', '.kc-case-visually-hidden', '.kc-drawer-close', '.kc-case-dock-arrow', 'dialog:not([open])'];
const DICTIONARY = [
  ['.kc-case-chapter--hero .kc-case-principle > .kc-case-principle-title', 'label', 'mobile'], // passport of the cover on a phone
  ['.kc-case-title, .kc-case-title-line', 'cover-title'],
  ['.kc-case-lead-word', 'cover-phrase'],
  ['.kc-case-chapter-title, .kc-case-chapter-num, .kc-case-next-title', 'chapter'],
  ['.kc-case-subhead, .kc-case-ttable-title, .kc-case-stat-title, .kc-case-anat-title, .kc-ai-title, .kc-case-next-name, .kc-drawer-title, .kc-drawer-title span, .kc-case-principle--closing > .kc-case-principle-title', 'sub'],
  ['.kc-case-figure-value', 'figure'],
  ['.kc-case-group-label', 'group'],
  ['.kc-case-item-title, .kc-case-bar-value, .kc-case-principle-title', 'item'],
  ['.kc-case-callout-label, .kc-case-code-label', 'text-strong'],
  ['.kc-case-text, .kc-case-intro, .kc-case-callout, .kc-case-hero-desc, .kc-case-next-desc, .kc-case-bar-label, .kc-case-figure-label, .kc-case-anat-value, .kc-case-swatch-role, .kc-case-table-name, .kc-case-table-value, .kc-case-nrow-num, .kc-case-code-note, .kc-case-code-pre code, .kc-acc-row, .kc-acc-row span, .kc-case-stat-desc', 'text'],
  ['.kc-case-label, .kc-case-plate, .kc-case-side-title, .kc-case-dock-title, .kc-case-dock-lang, .kc-case-dock-lang span, .kc-case-quote-source, .kc-compare-tag, .kc-case-tags li, .kc-case-tags button', 'label'],
  ['.kc-ai-prompt', 'pending-ai-prompt'],
  ['.kc-case-caption, .kc-case-pair-caption, .kc-case-swatch-name, .kc-case-swatch-code, .kc-case-anat-name', 'caption'],
  ['.kc-case-ai-tab-num', 'pending-ai-tab-num'],
  ['.kc-case-side-name, .kc-case-side-num, .kc-case-ai-tab span, .kc-case-hero-back, .kc-case-dock-bar *, .kc-case-dock-sheet *', 'ui14'],
];
module.exports = { ROLES, DICTIONARY, SKIP, INK, MUTED, WHITE };
