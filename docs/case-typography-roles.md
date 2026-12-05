# Typography roles of the case pages

Every visible text on a case page (`/cases/<id>/`, `/en/cases/<id>/`) has one role from this table. A new block first gets its role here, then its CSS.
One size and one role means one line height. The table is enforced by `tests/case/roles-check.cjs` (table and dictionary: `tests/case/typography-roles.cjs`).
Sizes are desktop / tablet / phone (profile in `<html data-kc-profile>`). Ink = `--text-default` (#222022), Muted = `--text-muted` (#5c575c).

| Role | Size | Weight | Line | Colour | Tokens | What it is on the page |
| --- | --- | --- | --- | --- | --- | --- |
| cover title | 56 / 48 / 40 or 32 (homepage tokens, until one base) | 700 | 1.1 (1.2 at 40) | Ink | `--kc-type-heading-*` | title of the case, its lines |
| cover phrase | same as the title | 700 | 1.2 | Ink | homepage tokens | the big phrase that fills with ink while scrolling |
| chapter | 40 / 32 / 32 | 700 | 1.2 (`--heading-line`) | Ink (number Muted) | `--kc-case-h-chapter` | chapter title and number, "Continuer à explorer" |
| subheading | 32 / 24 / 24 | 700 | 1.2 | Ink | `--kc-case-h-sub` | subheading, table title, closing item, card name of "Keep exploring" |
| figure | 32 / 24 / 24 | 700 | 1.2 | Ink | `--kc-case-h-sub` | the big number of a figure card |
| group | 24 / 20 / 20 | 600 | 1.2 | Ink | `--kc-case-h-group` | name of a group (compare group, track label, card set) |
| item | 20 / 20 / 16 (open), 16 everywhere (compact) | 600 | 1.2 | Ink | `--kc-case-h-item`, `--kc-case-h-item-compact` | title of an item, the value of a bar (same level) |
| text | 16 / 16 / 16 | 400 | 1.6 (`--body-line`) | Ink or Muted | `--body-size`, `--kc-case-lead-size` | running text, lead/intro, description, values, code, prompt rows |
| text, strong | 16 / 16 / 16 | 600 | 1.6 | Ink | `--fw-semibold` | "Le défi :", label of a code block |
| label | 12 / 12 / 12 | 400, capitals | 1.67 (`--label-line`) | Ink, Muted or white | `--label-size` | tags, plates, column labels, quote source |
| caption | 14 / 14 / 14 | 400 | 1.5 (`--kc-case-caption-line`, for 14px) | Muted | `--kc-case-caption-line` | captions, swatch name and code |

| interface 14 | 14 / 14 / 14 | 400, 500 or 600 | 1.3 (`--kc-case-ui-line`, 18.2px) | Ink, Muted or white | `--kc-case-ui-size`, `--kc-case-ui-line` | the Sommaire list (desktop), tabs of the AI episode, the chapter dock bar, list and its hire button, the back link |

Decision of Kamila (2026-12-05): the small interface texts are one role with one line, 1.3. The passport label of the cover on a phone is a normal label (12 / `--label-line`); so is the "Sommaire" title and the "EN" button of the dock. Icon buttons and the close cross of the side window (`.kc-drawer-close`, the dock arrow) are icons, not text, and are outside the check.

Open (kept at its present value by the test and printed on every run; replacing any is a visible change):

| Pending role | Now | Would be |
| --- | --- | --- |
| tab number of the AI episode (`.kc-case-ai-tab-num`) | 12px/500, line 1.3 | label 12 / 1.67 or interface 14 |
| prompt text in the AI episode step, side window (`.kc-ai-prompt`) | 14px, line 1.5, Ink | text 16 / 1.6 (found by the test on 2026-12-05) |

Outside the table by design: the shared Navbar, the language switch, the Footer (`#contact`), the scroll cursor, dialogs (own owners, see `AGENTS.md`).
Rules: all text on a coloured plate is Ink and levels differ by weight (`docs/case-layout-rules.md`, section 3); the heading is larger than the text under it.
