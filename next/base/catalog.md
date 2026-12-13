# Catalogue of case blocks, new base (branch `rebuild/cases`, step 4.1)

Source of the block list: the three case JSON files in `next/content/cases/` (Jane, Greenly, Motion). This is the content contract: what a page may say and which
named variant it may pick. How a block looks (columns, sizes, colours, spacing) is **not** here and **not** in the JSON: it is one rule in `next/base/blocks/<block>/style.css`
(step 4.3) taking numbers from `tokens.css` (step 4.2). The old catalogue `docs/case-components.md` stays valid for the old pages until step 4.9в.

Checked by `node next/tools/case-json-check.mjs` (unknown type or variant, field of appearance, straight apostrophe, image missing from sources).

## Rules of the content JSON (`schemaVersion` 2)
- Every visible text is `{ "fr": "...", "en": "..." }`. Typographic apostrophe `’` in texts; the straight `'` only in code and prompts.
- No field of appearance: `span`, `ratio`, `ratioMobile`, `focus`, `focusMobile`, `headTop`, `minVisible`, `scale`, `tone`, `layout`, `side`, `grid`, `mobile`, `mode`, `plates`, `slider`, `format`.
  The old values of `ratio`, `focus`, `headTop`, `minVisible` moved to `<id>.sources.json`, key `frame` of the image (the intended proportion and focus; the pixel crop is computed in step 4.3).
- A variant is a word from the table below, never a number.
- `follows: true` stays: it says "this block belongs to the one above" (a meaning, not a distance); the distance itself comes from the base.
- Images are ids; the file, its crop and its measured size live in `<id>.sources.json`.

## Blocks
| Type | Fields (content) | Variants | Was | Used in |
| --- | --- | --- | --- | --- |
| `hero-reveal` | `title`, `titleLine2`, `description`, `tags`, `passport` (1–4 rows `label` + `value`), `image` (`alt`, `art`), `loop` | | `subtitle` → `description`; `facts` removed; title in two fields | jane, greenly, motion |
| `chapter-menu` | none | | | jane, greenly, motion |
| `lead` | `text`, `keys` (words in bold, the rest light italic) | | `span` removed | greenly |
| `chapter-intro` | `text` | | `span` removed | jane, greenly, motion |
| `text` | `text`, `follows` | | was `text-6` | jane, greenly, motion |
| `subheading` | `title` | | | jane, greenly, motion |
| `callout` | `label`, `text`, `follows` | | | jane, greenly |
| `principles-list` | `items` (`title`, `text`) | `process` (three steps in a row of the cover chapter; was `columns-3`), `summary` (four items as a 2×2 grid, Jane "Bilan") | `columns-3` → `principles-list` + `process` | jane, greenly |
| `numbered-rows` | `items` (`title`, `text`) | | | greenly |
| `title-table` | `title`, `rows` (`name`, `value`), `follows` | `wide` | `layout: "wide"` | greenly |
| `two-columns` | `groups` (`label`, `items` of `title` + `text`) | `compare` (two plates side by side) | `mode`, `plates`, `tone` removed | greenly |
| `track` | `stages` (`title`, `text`, `done`) | `grid` | `grid: true` | greenly |
| `stat-bars` | `title`, `bars` (`label`, `value`, `min`, `max`) | | `min`, `max` are data | greenly |
| `stat-grid` | `title`, `items` (`value`, `label`), `text` | | `photo` removed (as in the lab) | greenly |
| `code-box` | `code`, `caption`, `follows` | | `label` + `note` → one `caption` | greenly |
| `quote` | `source`, `text` (the English prompt), `keys` | | | jane |
| `prompt-anatomy` | `image`, `title`, `text`, `rows` (`name`, `value`), `label`, `prompt` (`title`, `text`), `plate` | | | jane |
| `ai-episode` | `title`, `problem`, `before`, `method`, `steps` (`prompt`, `refs`), `after` | | | jane |
| `image-full` | `image` (`src`, `alt`, `caption`) | | `side`, `span` removed | jane, greenly |
| `image-pair` | `images` (`src`, `alt`, `caption`) | `slider` (before/after) | `ratio`, `slider` removed | jane, greenly |
| `image-row-3` | `images`, `caption` | | `mobile`, `span` removed | jane |
| `sequence` | `images`, `caption`, `follows` | | `span` removed | jane, greenly |
| `logo-showcase` | `images` (`src`, `alt`, `caption`, `shape`: `vertical` / `horizontal` / `symbol`) | | `scale` → the base sizes a logo by its `shape` | jane |
| `palette-swatches` | `swatches` (`name`, `role`, `hex`) | | `span` removed; the colours are the content (the client's palette) | jane |
| `video` | `items` or (`href`, `poster`, `label`); items: `title`, `text`, `file`, `poster`, `label`, `caption` | `link` (poster, opens the page), `inline` (a file of the site), `loop` (silent square loops) | `mode` → `variant`; `ratio` follows the variant (16:9, 9:16, 1:1) | motion |

Not carried over from the old base: `text-image`, `detail-grid`, `outcome-montage`, `carousel`, `label-columns`, `cards-photo` (only the `example` page used them).

## Variants named by the converter, to be confirmed by Kamila
`process`, `summary`, `slider`, `wide`, `compare`, `grid`, `link`, `inline`, `loop`: the names are mine, taken from the old numbers and modes (plan 1.6, 1.7). Renaming one is a search and replace in three JSON files and this table.
