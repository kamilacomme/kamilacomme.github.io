> Describes the old site; delete at step 4.9в (decision of Kamila 21-12, `docs/rebuild-plan.md`, step 4.9в).

# Catalogue of case blocks (task 19, Kamila 2026-12-06)

One base for every case: all projects take rules, distances, colours, tokens and components from the shared files. A variant of a block is
recorded here with its reason. CSS for one case only is allowed for a block that no other case has (`npm run case:shared-check`).
`tests/content/case-format.test.mjs` fails when a type of `BLOCK_TYPES` (`scripts/content/validate-case-data.mjs`) has no row here.

"Used" lists the pages that carry the block (example = the showcase page, jane, greenly). "CSS": the shared file that owns it
(`case-content.css` chapter rhythm and text; `case-blocks.css` frames, rows, principles, carousel, callout; `case-conclusions.css` the conclusion blocks;
`case-split.css` the fixed column and the panel; `case-prompt.css` quote and prompt-anatomy; `case-lead.css`; `case-greenly.css` only the Greenly-only stat blocks).
"Doc": `F` = described in `docs/case-format.md`; `D` = rule in `DESIGN.md`.

| Block type | Used | CSS | Tokens | Doc | Variants and why |
| --- | --- | --- | --- | --- | --- |
| `hero-reveal` | example, greenly, jane | case-blocks, case-split | `--kc-case-gap-*`, `--kc-case-side-bg`, `--kc-case-side-plate` | F | split (fixed column + panel) on a desktop, stacked on a tablet and a phone: the cover text cannot fit beside the photo there |. Variant `loop` {wide, tall} (Task 22, Motion only): a silent loop of at most 8 s over the photo, the photo stays its poster and fallback; one file loads by window width (wide from 1100px, the 4:5 file below), none with `prefers-reduced-motion` (`scripts/case/hero.js`); why: the cover of a motion page shows motion, and a single file keeps the page light (0.5–0.6 MB). Task 27: Jane and Greenly now have a `loop` too, as a pair of files `<name>.webm` + `<name>.mp4` (name without extension; `<source>` webm first, mp4 after; Motion keeps its single `.mp4`); affects jane, greenly and motion's markup rules; example has none and renders as before
| `lead` | example, greenly, jane | case-lead | `--kc-case-lead-size` | F D | one size on every screen |
| `chapter-intro` | example, greenly, jane | case-content | `--kc-case-gap-title`, `--kc-case-gap-intro` | F | 4 / 6 / 8 columns by container width (The Text Rule) |
| `text-6` | example, greenly, jane | case-content | same | F D | same columns as the intro; a lone text stands at the right (The Pair Rule) |
| `image-full` | example, greenly, jane | case-blocks | `--kc-case-gap-frame` | F | `side` (wide key frame in its own proportions), `ratio` for a deliberate crop |
| `image-pair` | example, greenly, jane | case-blocks, case-compare | `--kc-case-gap-frame` | F | `slider` (before / after), `mobile` stack |
| `image-row-3` | example, jane | case-blocks | same | F | `mobile` stack |
| `text-image` | example | case-blocks | `--kc-case-gap-*` | F | `side`, `span` 4 / 6, `align: "end"` (text on the bottom of the frame) |
| `logo-showcase` | example, jane | case-blocks | same | F | vector frames stay whole |
| `palette-swatches` | example, jane | case-blocks | `--kc-case-gap-frame`, `--body-size` | F | 3 / 2 columns by container; the name of a colour has the role "text, strong" (16, 600, Ink, every screen; as the label of a code block), the line "role · code" a caption (14, Muted) |
| `ai-episode` | example, jane | case-blocks, case-split | `--kc-case-h-*` | F | tabs on a split desktop, a stack elsewhere (the split column is narrower) |
| `sequence` | example, greenly, jane | case-blocks | `--kc-case-gap-caption` | F | `span` |
| `detail-grid` | example | case-blocks | same | F | rows by container width |
| `principles-list` | example, greenly, jane | case-blocks | `--kc-case-gap-row`, `--kc-case-h-item` | F D | cover list (label above value under 40rem), closing item, normal rows |
| `outcome-montage` | example | case-blocks | `--kc-case-gap-frame` | F | `text` optional |
| `chapter-menu` | example, greenly, jane | case-dock | `--kc-case-ui-size` | F | the dock; hidden in the split desktop (the fixed column lists the chapters) |
| `carousel` | example | case-blocks, carousel.js | `--kc-case-motion-*` | F D | phone: one shared cell; from 30rem every frame keeps its proportions |
| `label-columns` | example | case-blocks | `--kc-case-gap-*` | F | 4 + 4 + 4 from 67.5rem, 6 + 6 from 40rem, stacked under |
| `columns-3` | example, greenly | case-conclusions | `--kc-case-gap-*` | F | 3 or 6 cards |
| `title-table` | example, greenly | case-conclusions | `--kc-case-gap-row` | F | stacked / one-line views (`data-fit`), `layout: "wide"` |
| `numbered-rows` | example, greenly | case-conclusions | `--kc-case-gap-row` | F | `layout` (cards), `compact` |
| `two-columns` | example, greenly | case-conclusions, case-compare | `--kc-case-gap-row` | F | list / compare, `compact`, `plates` |
| `cards-photo` | example | case-conclusions | `--kc-case-gap-*` | F | 4 cards with a frame |
| `track` | example, greenly | case-conclusions | `--kc-case-gap-title` | F D | vertical, `grid` (two columns), horizontal from 73.5rem |
| `stat-bars` | example, greenly | case-conclusions, case-greenly | `--kc-case-gap-title` | F | Greenly-only styles for the pair on a tablet; two bars in one unit |
| `stat-grid` | example, greenly | case-conclusions, case-greenly | same | F | optional `photo` cell closes the grid |
| `callout` | example, greenly, jane | case-blocks | `--kc-case-lead-size` | F D | a plate: label and sentence |
| `subheading` | example, greenly, jane | case-content | `--kc-case-h-sub`, `--kc-case-gap-title`, `--kc-case-gap-intro` | F D | with a description (a pair) or alone (one group step to the next block: 48, phone 32; margin-bottom = group - title step, so the sum holds on every profile) |
| `code-box` | example, greenly | case-blocks | `--kc-case-prompt-font` | F D | optional `label` and `note`; `follows` attaches it to the block above |
| `quote` | example, jane | case-prompt, case-lead | `--kc-case-lead-size` | F D | source above, quotation as a `lead` |
| `prompt-anatomy` | example, jane | case-prompt | `--kc-case-gap-row` | F | side window by script when the column does not fit |
| `video` | motion | case-video, video.js (loop) | `--radius`, `--kc-case-gap-frame`, `--kc-case-gap-caption`, `--kc-case-gap-title`, `--kc-case-gap-intro`, `--kc-case-motion-*`, `--space-2/8` | F D | no other block holds a video, so it is new. A single video (`link`: poster and play button that opens the video's page in a new tab; `inline`: a file of the site, the browser's controls, `preload="metadata"`, `playsinline`) is wide 16:9 and takes the whole field (8 columns on the split desktop, 12 on a tablet, the content width on a phone); its text is a `subheading` + `text-6` above it (Task 22: the same scheme in every chapter, no caption, no link «Voir le projet complet»). `inline` with `items` is a pair of tall 9:16 videos with sound: 4 + 4 on the split desktop, 6 + 6 on a tablet, one column on a phone; in each cell the subheading and the description above the frame; the frame is at most 90svh high (as a photo), narrows with 9:16 kept, at the left edge of its cell. `loop` is a pair of silent 10 s squares, 4 + 4 / 6 + 6, a caption under each, played only in view (a still poster with reduced motion). Does not touch jane, greenly or example |

## Branch `rebuild/cases`: new names (step 4.1, 2026-12-13)

The new case JSON files in `next/content/cases/` use new block names and carry no field of appearance (plan `docs/rebuild-plan.md`, sections 1.6 and 1.7). The table
above describes the **old** pages (old generator, old JSON on `main`) and stays as it is until step 4.9в; the catalogue of the new base is `next/base/catalog.md`.

| Old type (this table) | New type in `next/content/cases/` | Note |
| --- | --- | --- |
| `text-6` | `text` | left over from the 6-column grid; the block is 8 columns wide |
| `columns-3` | `principles-list` with `"variant": "process"` | rows "name at the left, text at the right", not columns |
| `image-pair` with `slider: true` | `image-pair` with `"variant": "slider"` | |
| `title-table` with `layout: "wide"` | `title-table` with `"variant": "wide"` | |
| `two-columns` with `mode: "compare"`, `plates`, `tone` | `two-columns` with `"variant": "compare"` | the colour of a plate is decided by the block |
| `track` with `grid: true` | `track` with `"variant": "grid"` | |
| `video` with `mode: link / inline / loop` | `video` with `"variant": "link" / "inline" / "loop"` | the ratio follows the variant |
| Jane "Bilan" list of four items | `principles-list` with `"variant": "summary"` | 2×2 as in the lab; "Prochaines étapes" is a `callout` under it |
| `hero-reveal` `subtitle`, `facts` | `description`, `passport` (1–4 rows) | `title` + `titleLine2` (second line in italics) |
| `code-box` `label` + `note` | `caption` | one line under the code plate |
| `hero-reveal` cover for the card "Continuer à explorer" | the card takes the first line of `title`, `description` (at most 130 signs) and the first three `tags` of the cover | no separate card fields; the passport is required, exactly four rows (`Type`, `Année`, `Rôle`, `Outils`); no `approval` |
| `logo-showcase` `scale` | `shape` (`vertical`, `horizontal`, `symbol`) | the base sizes a logo by its shape |
| `follows: true` (8 places) | removed (Kamila 13-12, step 4.3a) | the new base sets the distance by the types of the two blocks; in the lab `follows` changed no distance |

Block types only the `example` page used (`text-image`, `detail-grid`, `outcome-montage`, `carousel`, `label-columns`, `cards-photo`) are not carried over.

## Distance between neighbouring blocks (task 20, Kamila 2026-12-06)

The distance is never set by hand when the types of the two neighbours tell it. Three steps (tablet and desktop / phone): **pair** 24 / 16 (photo to photo; a
heading to what it heads is 24 on every screen), **group** 48 / 32 (things that belong together), **block** 96 / 64 (independent blocks); the chapter step is 192 / 128.

Where the bond comes from, one place, `scripts/content/case-render.mjs` (`bound`), which gives the block the class `kc-case-block--follows` (on the wrapper of a run of AI episodes too):
1. **By type:** a `text-6` and the block after it form a group, unless that block is a `subheading`, another `text-6` or a `chapter-intro` (those start something of their own).
   Greenly's data confirmed it: every `text-6` followed by another type was already marked, no exception. `follows: false` cuts this bond where the author wants a break.
2. **By hand, `follows: true`:** only where the types cannot tell it. Kept for these pairs, and why: `principles-list → callout / code-box / image-pair / sequence` (a list may be illustrated by the
   photos below it or be followed by an independent block, and the data holds both: Jane's `palette-swatches` and Greenly's `subheading` stand at the block step after a list),
   `numbered-rows → text-6` and `image-full → title-table`, `title-table → callout` (a comment on the block above, no type says so).
3. Already by position (not a flag): the first block under a chapter title or an intro is at the group step, the intro's own body text too; a `chapter-intro → text-6` or a `subheading → text-6` is a pair (24).

`npm run case:shared-check` measures these distances in the browser (Jane, Greenly, example; 390, 768, 1440; FR and EN) and lists any difference as
"page | width | chapter | pair of blocks | was | should be" (`scripts/content/case-gaps.mjs`, rules in `expectedGap`). It needs `npm run test:serve`; `--no-browser` skips it.

**Alignment of a title and the text beside it (one rule, no exception by size):** text beside text stands on the first baseline, whatever the sizes. The cap top stays only for a text beside the edge of a photo or a plate.

Pair table, measured on the built pages (step on a desktop; the phone takes the same step of its ladder):

| Previous > next | Step | Used in | Where it comes from |
| --- | --- | --- | --- |
| callout → principles-list | block | jane | types |
| callout → subheading | block | example, greenly | types |
| cards-photo → cards-photo | block | example | types |
| cards-photo → track | block | example | types |
| carousel → image-full | block | example | types |
| chapter-intro → callout | group | jane | types |
| chapter-intro → columns-3 | group | example, greenly | types |
| chapter-intro → image-full | group | greenly, jane | types |
| chapter-intro → image-pair | group | example, jane | types |
| chapter-intro → image-row-3 | group | jane | types |
| chapter-intro → logo-showcase | group | jane | types |
| chapter-intro → principles-list | group | greenly, jane | types |
| chapter-intro → stat-bars | group | greenly | types |
| chapter-intro → text-6 | pair | example | types |
| chapter-intro → track | group | greenly | types |
| chapter-intro → two-columns | group | greenly | types |
| chapter-title → ai-group | group | example | types |
| chapter-title → chapter-intro | pair | example, greenly, jane | types |
| chapter-title → image-full | group | example | types |
| chapter-title → image-row-3 | group | example | types |
| chapter-title → outcome-montage | group | example | types |
| code-box → stat-bars | block | example | types |
| code-box → subheading | block | greenly | types |
| columns-3 → numbered-rows | block | example | types |
| columns-3 → subheading | block | greenly | types |
| columns-3 → text-6 | block | example | types |
| detail-grid → carousel | block | example | types |
| hero-reveal → lead | group | example, greenly, jane | types |
| image-full → detail-grid | block | example | types |
| image-full → image-pair | pair | example, jane | types |
| image-full → label-columns | block | example | types |
| image-full → principles-list | block | jane | types |
| image-full → quote | block | jane | types |
| image-full → title-table | group (hand: `follows`) | greenly | the author, `follows: true` |
| image-pair → image-full | pair | jane | types |
| image-pair → image-pair | pair | example, jane | types |
| image-pair → principles-list | block | greenly | types |
| image-pair → text-image | block | example | types |
| image-row-3 → image-full | pair | jane | types |
| image-row-3 → image-row-3 | pair | example | types |
| image-row-3 → sequence | pair | example | types |
| label-columns → text-image | block | example | types |
| logo-showcase → palette-swatches | block | example | types |
| logo-showcase → principles-list | block | jane | types |
| numbered-rows → numbered-rows | block | example | types |
| numbered-rows → text-6 | group (hand: `follows`) | greenly | the author, `follows: true` |
| numbered-rows → title-table | block | example | types |
| numbered-rows → track | block | example | types |
| palette-swatches → image-full | block | jane | types |
| palette-swatches → principles-list | block | example | types |
| principles-list → callout | group (hand: `follows`) | greenly | the author, `follows: true` |
| principles-list → code-box | group (hand: `follows`) | greenly | the author, `follows: true` |
| principles-list → image-pair | group (hand: `follows`) | greenly | the author, `follows: true` |
| principles-list → palette-swatches | block | jane | types |
| principles-list → sequence | group (hand: `follows`) | jane | the author, `follows: true` |
| principles-list → subheading | block | greenly | types |
| prompt-anatomy → subheading | block | jane | types |
| quote → prompt-anatomy | block | example, jane | types |
| sequence → image-full | pair | example | types |
| sequence → subheading | block | jane | types |
| stat-bars → stat-grid | block | example, greenly | types |
| stat-grid → subheading | block | greenly | types |
| subheading → code-box | group | greenly | types |
| subheading → quote | group | example | types |
| subheading → text-6 | pair | greenly, jane | types |
| text-6 → ai-group | group | jane | types |
| text-6 → callout | group | greenly | types |
| text-6 → code-box | group | example | types |
| text-6 → image-full | group | jane | types |
| text-6 → image-pair | group | greenly | types |
| text-6 → logo-showcase | group | example | types |
| text-6 → numbered-rows | group | greenly | types |
| text-6 → principles-list | group | greenly | types |
| text-6 → sequence | group | greenly | types |
| text-6 → text-6 | group | example | types |
| text-image → callout | block | example | types |
| text-image → sequence | block | example | types |
| text-image → text-image | block | example | types |
| title-table → callout | group (hand: `follows`) | greenly | the author, `follows: true` |
| title-table → title-table | block | example | types |
| title-table → two-columns | block | example | types |
| track → cards-photo | block | example | types |
| track → columns-3 | block | example | types |
| track → numbered-rows | block | example | types |
| track → subheading | block | greenly | types |
| track → track | block | example | types |
| two-columns → subheading | block | greenly | types |
| two-columns → track | block | example | types |
| two-columns → two-columns | block | example | types |

## Project name (task 23, Kamila 2026-12-07)
The project Greenly is called Workflow Claude (card title and button label in `caseNext`, cover alt text); the address stays `/cases/greenly/`, the company name Greenly inside the texts is unchanged. Reason: recruiters see the skill of working with Claude at once.

## Cards of "Continuer à explorer" (task 24, Kamila 2026-12-07)
Greenly (project name Workflow Claude, address /cases/greenly/) has the cover title «Workflow Claude pour Google Slides» and the card tag «Claude» instead of «Workflow IA». Motion design has a card of its own (`caseNext` of the `motion` record in `content/cases.json`, photo of its cover, same tab). `next` of Greenly: motion, tour-de-parole, trouve-ta-jane (Inside out removed); Jane and Motion unchanged.

