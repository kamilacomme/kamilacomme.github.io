# Typography roles of the case pages

> **22-12:** the tests `tests/case/*` named below checked the old case pages and were removed with them (step 4.9в, decision of Kamila). The rules stay. The new pages are checked by `scripts/cases/tools/`.

## The roles now (Kamila 28-12 and 29-12, `docs/catalog-vs-lab.md` No 151, 153)

One set for the home page and the cases; the numbers stand in `base/tokens.json` and in the table «Sizes by screen» of `base/catalog.md`.

| Role | What it is on the page |
| --- | --- |
| `large` | title of a cover, lead, quote, «Continuer à explorer», headings of the home page and of the footer |
| `medium` | title of a chapter, figure of a panel, name of a card, folders of «À propos» |
| `subheading` | subheading, table title, title of a window |
| `cover-desc` | description under the title of a cover |
| `body` | all text that is read: paragraphs, tables, passport, descriptions of the projects and of the first screen |
| `item-title` | title of an item, value of a bar: the size of `body`, weight 600 |
| `small` | service text: menu, tags, captions, numbers of chapters, labels, tabs, the last line of the page |
| `code` | code and prompts: monospace, the size of `small` |

## Before 28-12 (history: the old case pages)

Every visible text on a case page (`/cases/<id>/`, `/en/cases/<id>/`) has one role from this table. A new block first gets its role here, then its CSS.
One size and one role means one line height. The table is enforced by `tests/case/roles-check.cjs` (table and dictionary: `tests/case/typography-roles.cjs`).
Sizes are desktop / tablet / phone (profile in `<html data-kc-profile>`). Ink = `--text-default` (#222022), Muted = `--text-muted` (#5c575c).

| Role | Level in the structure | Child of | Size | Weight | Line | Colour | Tokens | What it is on the page |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| cover title | above the structure | – | 56 / 48 / 40 or 32 (homepage tokens, until one base) | 700 | 1.1 (1.2 at 40) | Ink | `--kc-type-heading-*` | title of the case, its lines |
| cover phrase | above the structure | – | same as the title | 700 | 1.2 | Ink | homepage tokens | the big phrase that fills with ink while scrolling |
| chapter | 1 | page | 40 / 32 / 32 | 700 | 1.2 (`--heading-line`) | Ink (number Muted) | `--kc-case-h-chapter` | chapter title and number, "Continuer à explorer" |
| subheading | 2 | chapter | 32 / 24 / 24 | 700 | 1.2 | Ink | `--kc-case-h-sub` | subheading, table title, closing item, card name of "Keep exploring", title of the side window |
| figure | – (a number, not a heading) | – | 32 / 24 / 24 | 700 | 1.2 | Ink | `--kc-case-h-sub` | the big number of a figure card |
| group | 3 | subheading | 24 / 20 / 20 | 600 | 1.2 | Ink | `--kc-case-h-group` | name of a group (compare group, track label, card set) and the **title of an AI episode** (a part of the subheading above it) |
| item | 4 | group (compact) or subheading (open) | 20 / 20 / 16 (open), 16 everywhere (compact) | 600 | 1.2 | Ink | `--kc-case-h-item`, `--kc-case-h-item-compact` | title of an item, the value of a bar (same level) |
| label (as a heading element) | 5 | item | 12 / 12 / 12 | 400, capitals | 1.67 | Muted | `--label-size` | passport label of the cover, column label |
| text | – | – | 16 / 16 / 16 | 400 | 1.6 (`--body-line`) | Ink or Muted | `--body-size`, `--kc-case-lead-size` | running text, lead/intro, description, values, code, prompt (Greenly code block and the prompt of an AI episode: one look, monospace on the plate); the link "Voir le projet complet" of a video (`.kc-video-more`, underlined) |
| text, strong | – | – | 16 / 16 / 16 | 600 | 1.6 | Ink | `--fw-semibold` | "Le défi :", label of a code block, the name of a colour of `palette-swatches` (task 20) |
| label | – | – | 12 / 12 / 12 | 400, capitals | 1.67 (`--label-line`) | Ink, Muted or white | `--label-size` | plates, column labels, quote source, notes' label ("Problème", "Méthode") |
| tag | – | – | 14 / 14 / 14 | 400, plain letters | 1.5 | Ink | `--type-tag` | tags of the cover and of the cards: a pill without outline (Kamila 27-12, No 144) |
| caption | – | – | 14 / 14 / 14 | 400 | 1.5 (`--kc-case-caption-line`, for 14px) | Muted | `--kc-case-caption-line` | captions, the line "role · code" under a colour |
| interface 14 | – | – | 14 / 14 / 14 | 400, 500 or 600 | 1.3 (`--kc-case-ui-line`, 18.2px) | Ink, Muted or white | `--kc-case-ui-size`, `--kc-case-ui-line` | the Sommaire list (desktop), tabs of the AI episode, the chapter dock bar, list and its hire button, the back link |

The structure test (`tests/case/headings-order-check.cjs`) reads the "level" column: every heading is smaller than the nearest earlier heading of a smaller level by at least 16% (24 -> 20 is 16.7%), or equal in size with weight 600 and a darker colour; a group or item is a child only of a heading in its own block. A heading with no level in this table is red.

Decision of Kamila (2026-12-05): the small interface texts are one role with one line, 1.3. The passport label of the cover on a phone is a normal label (12 / `--label-line`); so is the "Sommaire" title and the "EN" button of the dock. Icon buttons and the close cross of the side window (`.kc-drawer-close`, the dock arrow) are icons, not text, and are outside the check.

Decision of Kamila (2026-12-05 23:50): the title of an AI episode is a group (24 / 20 / 20, weight 600), not a subheading: the episode is a part of the subheading above it ("Quatre erreurs, quatre corrections"). In desktop tabs its title is hidden and the tab shows the name (interface 14). The prompt of an episode takes the look of the Greenly code block (monospace 16 / 1.6, Ink, `--surface-muted`, padding 24, phone 16). "Problème" and "Méthode" stand open as text on every screen: label 12 over text 16.

Decision of Kamila (2026-12-05, second round): the tab number of the AI episode is a label (12 / 400 / `--label-line`); the prompt text of the AI episode step is text (16 / `--body-line`, Ink on its `--surface-muted` plate). No open roles remain.

Outside the table by design: the shared Navbar, the language switch, the Footer (`#contact`), the scroll cursor, dialogs (own owners, see `AGENTS.md`).
Rules: all text on a coloured plate is Ink and levels differ by weight (`docs/case-layout-rules.md`, section 3); the heading is larger than the text under it.
