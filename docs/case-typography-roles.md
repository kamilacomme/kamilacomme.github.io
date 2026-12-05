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

Open decisions of Kamila (kept at their present value by the test and printed on every run; each is a visible change if replaced):

| Pending role | Now | Would be |
| --- | --- | --- |
| passport label of the cover, phone only (`.kc-case-chapter--hero .kc-case-principle-title`) | 12px, line 18px (1.5) | label 1.67 (20px) |
| side contents list "Sommaire" (`.kc-case-side-*`, desktop) | 14px, line 1.3 | 16 / 1.6 (text) |
| tab of the AI episode (`.kc-case-ai-tab`) | 14px/500, line 1.3; number 12px/500 | 16 / 1.6 or 12 / 1.67 |

Outside the table by design: the shared Navbar, the language switch, the Footer (`#contact`), the scroll cursor, the chapter dock, dialogs (own owners, see `AGENTS.md`).
Rules: all text on a coloured plate is Ink and levels differ by weight (`docs/case-layout-rules.md`, section 3); the heading is larger than the text under it.
