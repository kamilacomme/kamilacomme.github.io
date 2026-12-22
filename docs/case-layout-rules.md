# Case pages: layout rules (v1.6, 2026-12-05)

> **22-12:** the tests `tests/case/*` named below checked the old case pages and were removed with them (step 4.9в, decision of Kamila). The rules stay. The new pages are checked by `scripts/cases/tools/`.

Decisions of Kamila. Earlier versions (v1.0-v1.5) lived outside the repository (the Claude project); this file is the copy that coding assistants and the text-writing chat read. The code owner of every size below is `styles/case-tokens.css`; `tests/case/hierarchy-check.cjs` checks them.

## 1. Roles and sizes (desktop / tablet / phone)

| Role | Size | Weight / colour | Token |
| --- | --- | --- | --- |
| Chapter title | 40 / 32 / 32 | 700, text-default | `--kc-case-h-chapter` |
| Subheading | 32 / 24 / 24 | 700, text-default | `--kc-case-h-sub` |
| Group name (compare group, track label, cardset title) | 24 / 20 / 20 | 600, text-default | `--kc-case-h-group` |
| Open item (title of one item with a text, no group name above it) | 20 / 20 / 16 | 600, text-default | `--kc-case-h-item` |
| Compact item (title under a group name) | 16 / 16 / 16 | 600, text-default | `--kc-case-h-item-compact` |
| Lead text (chapter intro, `text-6`, callout, description in the fixed column, "Prochaines étapes" in the split layout) | 16 / 16 / 16 | 400, text-muted | `--kc-case-lead-size`, line 1.5 |
| Running text | 16 / 16 / 16 | 400, text-muted | `--body-size` |

Lead text equals the running text: no growth from 1600 px, no exception by screen or width.

## 2. Choosing the role by structure, not by block name

An item title with a text and no group name above it in the same block is an **open item**. An item title with a group name above it is a **compact item**. A track without a label has open-item steps; a track with a label has compact steps. The timeline dot is centred on the cap height of the first line of the stage title, whatever its size.

## 3. Invariants

- Chapter > subheading > item >= text, on every screen. A title is never smaller than its own text (equal only at weight 600 and a darker colour).
- The step between neighbouring sizes is at least about 20% (phone: 32 > 24 is 25%, 24 > 20 is 16.7% like the tablet and accepted, 20 > 16 is 20%).
- Lead text is not larger than the subheading.
- One structure = one size. No block sets the size of its own heading.
- Tiles and cards grow with their text (`min-block-size`, never a fixed height); nothing leaves its frame at 360, 390, 414 and 820 px.
- No new fonts or colours: weights and colours are the existing tokens.
- Colour on a plate: all text on a `--surface-muted` plate (callout, code plate, the plates of compare, and any other coloured background) is `--text-default`. The levels there differ by weight (titles 600, text 400), not by colour. `--text-muted` stays for text on the white page.
- The gap under a heading is counted from the text under it, so it is the same on every screen: `--kc-case-gap-title` = `--space-3` (24) on desktop, tablet and phone. The text does not scale, so the gap does not either.
- A number and its unit stay together: a no-break space after the number for `mm cm km kg K ° % h min s ms j px pt Go Mo € $ £` (`UNIT` in `scripts/content/case-blocks.mjs`); no general "number + any word" rule (the chains get too long for a phone). A value at the right of a row never wraps; its label at the left shrinks and wraps.
- Every block of a case page takes its sizes from the case tokens (`--kc-case-*`). The role is chosen by meaning (a section of the page = chapter, a sub-item of a section = subheading, a name inside a block = group), the numbers come from the system. The homepage tokens (`--kc-type-heading-*`, `--kc-type-project-*`) stay only on the cover and its big phrase (`.kc-case-title`, `.kc-case-lead`) until there is one base; `tests/case/hierarchy-check.cjs` turns red on any other use. "Keep exploring": title = chapter level (40 / 32 / 32), card name = subheading (32 / 24 / 24), description 16. The title of the side window = subheading.
- Code and prompt plates and the side window: text is 16 like the rest of the scale (no 14px). Verbatim prompts are never changed (no no-break spaces inside); the number-and-unit check skips them.
- Every visible text on a case page has a role from `docs/case-typography-roles.md`; a new block first gets its role in the table; a text without a role does not pass `tests/case/roles-check.cjs`. One size and one role means one line height (16px text: `--body-line` 1.6, no separate lead line).
- Reports of checks: every report of checks shows the real exit code of the test itself and its pass numbers; chains such as `| tail` that hide the exit code are forbidden (example: split-check was red and it was not visible).
- Keyboard focus ring: `--focus-ring` (Ink, 16:1) on light surfaces, `--focus-ring-on-dark` (white) inside dark containers, defined in `styles/base-and-accessibility.css` (`tests/case/focus-contrast-check.cjs`: ring against the container background, at least 3:1, or a two-tone ring); pink (`#fdb4f5`, `--primary`) is never a focus ring (`tests/case/focus-ring-check.mjs`). A modal opened by a touch or a click draws no ring on the focus it moves in; the keyboard does.
- Structure of headings: `tests/case/headings-order-check.cjs` reads the level column of `docs/case-typography-roles.md`; a group or an item is the child of a heading in its own block.

- Text beside text (task 19, Kamila 2026-12-06; replaces rule R1 "the tops of the letters on one line" of the pair rules of 2026-12-04): the first baselines of the two texts are on one line, a short and a long text alike (`align-items: first baseline`). The cap top stays only where a text stands beside the edge of a photo or a plate. Reason: the baseline is the one measure shared by fonts and sizes; cap tops leave the bottom lines apart (2.4px for 20 and 16).
- A row with a line: the layout of the row decides the step from the line to the letters, above and under (task 33b). One floor (name and value, or title and text, side by side) 16 (`--kc-case-gap-row`); two floors (the title, name or label over its text) 24 (`--kc-case-gap-row-stacked`), with 16 between the two. A block heading to the table or the list with lines under it: 32 (`--kc-case-gap-list`). The two plates of a compare block keep their own paddings. The letters are cut at both ends (`text-box: trim-both cap alphabetic`). Visible steps: 16 < 24 < 32 < 48 intro < 96 block.
- One base: no rule for one case; see `DESIGN.md`, "The One Base Rule", and `docs/case-components.md`.

Desktop and phone first. Tablet is the lowest priority: only check that a parent is larger than its child (tablet 24 > 20 is a 16.7% step and is accepted).

## 5. Temporary editing rule (text-writing chat)

The description of a chapter or subchapter (16 px, 8 columns on a desktop) is **250 (a little under is fine) to 350 characters with spaces** (the top is soft); the case description at the left is 60–100. All numbers by container: `docs/case-format.md`, "Text length by container".

**Tone (Kamila, 2026-12-06):** a professional, not a student, and nothing untrue. Never write that a project is a pilot or a trial or an exercise, that there was an *alternance*, or that something was rebuilt "by reconstruction" or is "approximate". No marks such as "reworked for this case study".

The rule is lifted if the "wider than the field" chain (AGENTS.md, "Kamila's rules", item 6) is ever started. It is mandatory for the chat that writes the case texts.
