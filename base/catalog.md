# Catalogue of case blocks, new base (branch `rebuild/cases`; written in step 4.1, brought up to date with the code after step 4.7г in step 4.9а, 21-12)

Source of the block list: the three case JSON files in `content/cases/` (Jane, Greenly, Motion). This is the content contract: what a page may say and which
named variant it may pick. How a block looks (columns, sizes, colours, spacing) is **not** here and **not** in the JSON: it is one rule in `base/blocks/<block>/style.css`
taking numbers from `tokens.css` (the tokens and their roles: `DESIGN.md`).

Checked by `node scripts/cases/tools/docs-check.mjs` against the code: the types and variants of the table of blocks equal those of `case-json-check.mjs`, the accents those of
`base/motion/accent.mjs`, every token named here exists and every number written right after a token name is its value.

Checked by `node scripts/cases/tools/case-json-check.mjs` (unknown type or variant, field of appearance, straight apostrophe, image missing from sources).

## Rules of the content JSON (`schemaVersion` 2)
- Every visible text is `{ "fr": "...", "en": "..." }`. Typographic apostrophe `’` in texts; the straight `'` only in code and prompts.
- No field of appearance: `follows`, `span`, `ratio`, `ratioMobile`, `focus`, `focusMobile`, `headTop`, `minVisible`, `scale`, `tone`, `layout`, `side`, `grid`, `mobile`, `mode`, `plates`, `slider`, `format`.
  The old values of `ratio`, `focus`, `headTop`, `minVisible` moved to `<id>.sources.json`, key `frame` of the image (the intended proportion and focus; the pixel crop is computed in step 4.3).
- **Key words of a large phrase (`keys` of `lead` and `quote`): at most one per sentence, the main one by its meaning, the same one in FR and EN** (Kamila 27-12, No 146). Two sentences may have one each. Checked by `case-json-check.mjs`.
- A variant is a word from the table below, never a number.
- No `follows` (Kamila 13-12, step 4.3a, question 7): in the lab it changes no distance (8 of 8 places stand like the same pairs without it). The distance between two blocks comes from the base, by the types of the two blocks (table in `docs/rebuild-step-4.3a-proposals.md`, section 6). `case-json-check.mjs` rejects the field.
- No `approval` field. `sources.json` has no `unused` list.
- Images are ids; the file, its crop and its measured size live in `<id>.sources.json`.

## Typography of the build (plan, appendix D; Kamila 13-12, answers to 4.3b; line breaks decided by Kamila 16-12 and 19-12)
The data holds plain spaces only (`case-json-check.mjs` rejects U+00A0, U+202F, U+2007, U+2011). The build (`scripts/cases/typography.mjs`) holds only what must never be broken, in FR and EN (Kamila 19-12, docs/catalog-vs-lab.md No 111: holes at the end of lines bother her more than a short word hanging at the end of a line; it replaces the glue of No 107–110). A hole that is left is fixed by the text, not by a new rule; a last line of one word is accepted as it is (Kamila 19-12, No 112: no glue of the last word, no text edit for it).

1. **Never broken:**
   - number + unit, %, € or the word after it (6 h, 10 s, 40 %, 50 mm, 12 décembre);
   - a word with a hyphen of up to 10 signs (e-mail, kick-off, moi-même, D-Lab), a term with a hyphen (`HYPHEN_KEEP`: pro-collagène, pro-collagen, brûle-graisses, avant-garde) and a name (every part capitalised): non-breaking hyphen U+2011;
   - one kind of non-breaking space (U+00A0) before `: ; ? ! »` and after `«` (No 11; no narrow U+202F: Kamila 16-12, No 105 — Imprimerie nationale puts an ordinary non-breaking space before the colon, a thin one only before ; ! ?, and our fonts have no U+202F; Host Grotesk itself draws U+00A0 half as wide before `: ; ? !` and after `«`, No 144; Tour de parole 390 FR keeps 3 lines, an accepted deviation from the lab);
   - the apostrophe ’ inside a word: l’, d’, j’ stay with their word (the straight ' stays only in prompts and code).
2. **Left to the browser:** every other space — a short word (de, d’un, à, le, les, des, une, the, and…) may end a line, the last word may stand alone (No 111) — and the hyphen of a word longer than 10 signs (rock-|contact, contre-|plongée, page-|layout; No 106).
3. **Hole** (checked by `ragged-check.mjs` and `glue-sets.mjs`): a line, not the last, shorter than a neighbouring line by 15 % of the block's width or more (Kamila 19-12).

Holes are not broken by the page: `scripts/cases/tools/ragged-check.mjs` lists them on 7 widths, `scripts/cases/tools/glue-sets.mjs --sets now` on 390 / 744 / 1440 (with the old 66 % test of the lab kept as a second number); a hole is fixed by the text (site-content-rules); a last line of one word is accepted (No 112).

Line balancing (`text-wrap: balance`), as in the lab (deviation 10): titles of chapters and of list items on every screen. All the other text of a page, the large phrases and the cover title included: `text-wrap: pretty`, written once on `body` (`base/layout/text.css`, one file for every page, Kamila 29-12, No 166), so no single word stays on the last line. A dash never ends a line: the space before it does not break (`scripts/cases/typography.mjs`). Words are not glued (No 111 stays).

## Sizes by screen (Kamila 13-12, answers to 4.3b)
Sizes depend on the width of the window, with one exception for large text on a touch screen of 1080–1366 (the horizontal iPad is a tablet):

| Role | ≥1800 | 1080–1799, mouse | 1080–1366, touch | 630–1079 | <630 |
| --- | --- | --- | --- | --- | --- |
| large (title of a case, lead, quote, «Continuer à explorer», headings of the home page), line height 1.1 (No 162) | 72 | 56 | **48** (deviation 16) | 48 (deviation 18) | 32 |
| medium (title of a chapter, figure of a panel, name of a card, folders of «À propos») | 32 | 28 | 28 | 28 | 24 |
| subheading | 24 | 20 | 20 | 20 | 20 |
| cover-desc | 24 | 20 | 20 | 20 | 16 |
| body, item-title (text that is read) | 18 | 16 | 16 | 16 | 16 |
| small (menu, tags, captions, numbers of chapters, labels, tabs), code | 16 | 14 | 14 | 14 | 14 |

One scale for the cases and the home page (Kamila 28-12 and 29-12, No 151, 153); it is checked by `scale-check.mjs`. Touch is `(pointer: coarse)` in static CSS (breakpoint `touch-wide` of `tokens.json`), no script. The layout never depends on touch.

Short list (`principles-list`, every text ≤ 160 signs): below 1080 a column without lines, like the long list; from 1080 title and text side by side with lines (catalogue 12-12; the lines of the lab on 500–1079 are a mistake of the lab: deviation 14).

## Distances: 30 roles in three groups (step 4.6б, Kamila 15-12)
All numbers come from the scale 4 / 8 / 16 / 24 / 32 / 48 / 64 / 72 / 80 / 88 / 96 / 128 / 192 (`tokens.json`); one relation has one role (48 roles → 30 after the merges P1–P9, N1, N2, `docs/catalog-vs-lab.md` No 90–101).
- **Outer** (between blocks, chapters, the intro and the content): `gap-block` 48 / 64 (also inside the cover: description → loop → passport), `gap-section` 80 / 128, `gap-chapter` 128 / 192; the cards «Continuer» → the footer `gap-block`; the edge of the page: `grid-margin`, `page-top` 88 / 96.
- **Inner** (padding of plates and windows, the corner of a frame, row ↔ row and frame ↔ frame inside a block): `inset-panel` 16 / 24, `inset-plate` 8 / 16, `inset-drawer-y` 16, the gutter 16 / 24 / 32 (`grid-gutter`: frame ↔ frame, photo block ↔ photo block, cells of a grid), `gap-row` 16, `gap-tight` 8, `gap-track` 24, `gap-inner` 4, `gap-inner-x` 8 (the round cursor), the tag and the plates on photos at their sides 8 + 4: `inset-tag-x`.
- **Rhythm** (a pair of one element): title → text `gap-title` 16 (the cover: `gap-cover-title` 16 below 630, 24 from 630, two steps, its own relation of the rhythm; **decided by Kamila 16-12**, No 103; the line height of the cover title is 1.1 since 29-12, No 162; 1.2 on 27-12, No 147), title or text → list, table, grid `gap-list` 32, text → frame inside a block `gap-stack` 32, frame → caption `gap-tight` 8.
- **Label → title, two relations (decided by Kamila 15-12, No 104):** a group of plates (the tags of the cover) → title 24 (`gap-cover-tags`); a small label (the number of a chapter) → title 8 (`gap-tight`).
- **A cell of the pair of tall videos below 500 is a block with a subheading (decided by Kamila 15-12, No 102):** the 80 before it (`gap-section`) is the outer step before a titled block, as anywhere in the base, not a distance inside a block.
- The navbar and the dock have their own paddings (`inset-nav`, `inset-nav-action`, `inset-control`, `inset-dock`, `gap-dock-tab`, `inset-sommaire`, `inset-sommaire-end`).
`node scripts/cases/tools/spacing-groups.mjs` sorts every place of the built pages into these groups (a place that fits no group fails it) and checks on 390, 500, 630, 744, 1080+ that the smallest outer distance is not smaller than the largest inner one and that one relation of the rhythm has one number. What does not pass is shown to Kamila, not fixed by the tool (report of step 4.6б apply, section 3б).

## Photos (step 4.3в, Kamila 13-12; lab a74be87 measured 13-12; catalogue = lab, Kamila 14-12)
These rules are the catalogue of the base: where the reference «каталог блоков и токены 12-12» said otherwise, Kamila decided
«as in the lab» (14-12, `docs/catalog-vs-lab.md` No 23–28: the catalogue was corrected, there is one rule).
The data names the image and its alt text (and a caption); `<id>.sources.json` names the source file, its `crop` (applied
first: the file of the site is the cropped frame) and its `frame`, with only the fields a rule of its block reads
(`case-json-check.mjs`, Kamila 14-12): `ratio` (on a single frame its proportion on every screen; on the first frame of a pair,
a row or a series the proportion of all of them side by side), `ratioMobile` (a single frame on a phone), `focus` /
`focusMobile` (the point kept where a frame is cut; default 50 % 35 %, role `media-focus`). Which file, in which proportion,
on which screen is one rule per block, in `scripts/cases/media.mjs`; the build cuts the files (`scripts/cases/images.mjs` →
`content/media/<id>/`, WebP 80, widths 640–2496, the last one the full width of a smaller source) and writes `<picture>` with the width and height of every file, so the
page does not jump while it loads. Every image loads lazily (`loading="lazy"`).
Frame ↔ frame inside one block = the gutter: 16 below 500, 24 from 500, 32 from 1080 (pair, row, series, logos, palette; No 23).
Photo block ↔ photo block = the gutter too: two photo blocks in a row read as one grid (Kamila 15-12, step 4.6б P6; was `gap-photo` 24 on every screen, No 95).

| Block | ≥1080 | 500–1079 | <500 |
| --- | --- | --- | --- |
| `image-full` | the media lane (1088 on 1440, 1248 on 1920), its own proportion made 960 / 796 wider, cut at the focus (No 21, 152); a frame with its own `ratio` is never cut. Same on the horizontal iPad: the layout and the photos depend on the width only (Kamila 14-12, No 21) | own proportion | vertical file (`art`), `ratioMobile`, or own |
| `image-pair` | 6 + 6, both in the proportion of the first frame | same | one under the other, each in its own proportion (No 28) |
| `image-row-3` | 3 + 3 + 6, one height, set by the first frame (No 24) | same; caption as wide as the two small frames from 630 | two small side by side, the third under them, each in its own |
| `sequence` | 4 in a row, proportion of the first | 2 × 2 | 2 × 2, each row at one height, frames in their own proportion (No 27) |
| `logo-showcase` | 3 in a row, frame 4:3, logos 46 / 86.4 / 15.8 % of the frame (No 25) | from 740 the same row, frame 4:3, 37 / 70 / 13 %; 500–739 a column on the text lane, 16:7 | a column, 16:7, 37 / 70 / 13 % |
| `palette-swatches` | 4 in a row; field 128, no rounding; the role in small 600 («Structure»), under it «name · HEX» as a caption («Olive · #385531») (No 26) | 4 in a row | 2 × 2 |

Kamila 14-12: the pendant and the wax seal are 3:4 on every screen, also on the phone (No 22).
Captions: `small`, text-muted, 8 under the frame. In a pair the captions stand under both frames or under none.
Alt text (checked by `case-json-check.mjs`): FR and EN, at least 3 words, what is in the frame, not the caption, not a file name.

## Blocks
| Type | Fields (content) | Variants | Was | Used in |
| --- | --- | --- | --- | --- |
| `hero-reveal` | `title`, `titleLine2`, `description` (at most 130 signs), `tags` (the most important first), `passport` (required: exactly four rows `label` + `value`, labels fixed), `image` (`alt`, `art`), `loop` | | `subtitle` → `description`; `facts` removed; title in two fields | jane, greenly, motion |
| `lead` | `text`, `keys` (words in the accent italic, the rest 600; No 145; one per sentence, No 146) | | `span` removed | greenly |
| `chapter-intro` | `text` | | `span` removed | jane, greenly, motion |
| `text` | `text` | | was `text-6` | jane, greenly, motion |
| `subheading` | `title` | | | jane, greenly, motion |
| `callout` | `label`, `text` | | | jane, greenly |
| `principles-list` | `items` (`title`, `text`), `accent` (optional: `sequence`) | `process` (three steps in a row of the cover chapter; was `columns-3`), `summary` (four items as a 2×2 grid, Jane "Bilan") | `columns-3` → `principles-list` + `process` | jane, greenly |
| `numbered-rows` | `items` (`title`, `text`) | | | greenly |
| `title-table` | `title`, `rows` (`name`, `value`) | `wide` | `layout: "wide"` | greenly |
| `two-columns` | `groups` (`label`, `items` of `title` + `text`) | `compare` (two columns side by side, one line under both labels; No 68) | `mode`, `plates`, `tone` removed | greenly |
| `track` | `stages` (`title`, `text`, `done`) | `grid` | `grid: true` | greenly |
| `stat-bars` | `title`, `bars` (`label`, `value`, `max`) | | `max` is data | greenly |
| `stat-grid` | `title`, `items` (`value`, `label`), `text` | | `photo` removed (as in the lab) | greenly |
| `code-box` | `code`, `caption` | | `label` + `note` → one `caption` | greenly |
| `quote` | `source`, `text` (the English prompt), `keys` (one per sentence, No 146) | | | jane |
| `prompt-anatomy` | `image`, `title`, `text`, `rows` (`name`, `value`), `label`, `prompt` (`title`, `text`), `plate` | | | jane |
| `ai-episode` | `title`, `problem`, `before`, `method`, `steps` (`prompt`, `refs`), `after` | | | jane |
| `image-full` | `image` (`src` or `art` {`horizontal`, `vertical`}, `alt`, `caption`), `accent` (optional) | | `side`, `span` removed | jane, greenly |
| `image-pair` | `images` (`src`, `alt`, `caption`), `accent` (optional, not with `slider`) | `slider` (before/after) | `ratio`, `slider` removed | jane, greenly |
| `image-row-3` | `images`, `caption`, `accent` (optional) | | `mobile`, `span` removed | jane |
| `sequence` | `images`, `caption` | | `span` removed | jane, greenly |
| `logo-showcase` | `images` (`src`, `alt`, `caption`, `shape`: `vertical` / `horizontal` / `symbol`) | | `scale` → the base sizes a logo by its `shape` | jane |
| `palette-swatches` | `swatches` (`name`, `role`, `hex`) | | `span` removed; the colours are the content (the client's palette) | jane |
| `video` | `link`: `href`, `poster` (`src`, `alt`), `label`; `inline`: `items` of `title`, `text`, `file`, `poster`, `label`; `loop`: `items` of `file`, `poster`, `label`, `caption` | `link` (poster 16:9, opens the page in a new tab), `inline` (a pair of tall videos 9:16 with sound), `loop` (a pair of silent square loops) | `mode` → `variant`; `ratio` follows the variant (16:9, 9:16, 1:1) | motion |

## Blocks of Greenly on the base (step 4.5, 14-12; lab a74be87 measured on 1440, 1180, 744, 600, 390; docs/catalog-vs-lab.md No 66–78)
- Narrow screens: `track` and `two-columns` stand in two columns from `two-col` (740; the lab: a chapter of 40rem), below it one column in the text lane.
- `lead`: the media lane, role `large`, key words in its accent italic.
- `numbered-rows`: «1. » by a counter before the title (item-title), title → text 16, row ↔ row 32, no lines, every width.
- `title-table` (`wide`): title (subheading) → table 32; rows 16 · line · 16; from 500 name 1fr | value auto (gap 24), below 500 the value under the name; the title as wide as the text lane (No 73).
- `two-columns` (`compare`): label (label role, muted), a light line under it, one line under both labels side by side; the items of both columns in common rows; 740–1079 over the media lane, from 1080 over the text lane (No 68).
- `track` (`grid`): from 740 two columns over the media lane, dot 16, line from the dot to the end of its column (8 · line · 8), title 24 lower, text 16 lower (`gap-title`, as everywhere, No 166); below 740 one column, the dot centred on the capitals of the title; a done stage: dark dot and line (No 66).
- `stat-bars`: bar 48 (`media-bar` 48), bar ↔ bar and label ↔ figure the gutter (Kamila 15-12, step 4.6б P4, No 93); the scale is the largest `max`; the last bar is the result (pink up to `max`), the others `sky` (No 67, 178); two colours, the grey track and the bar (Kamila 20-12, step 4.7в, No 122: the light pink part and the field `min` removed; the result accepted by Kamila 21-12).
- `stat-grid`: panels (surface-panel, padding `inset-panel` 16 below 500 / 24 from 500, gap the gutter; Kamila 15-12, step 4.6б P4, P5, No 93, 94), two per row from 500, an odd last one over the whole width; figure in the role `medium` (No 67).
- `code-box`: panel `inset-panel` (16 below 500, 24 from 500; No 94), monospace token `type-code`, the typography of the build in its mode for prompts and code (No 74); caption 8 lower.
- `image-pair` (`slider`): the before/after slider of the base (`parts/compare`, shared with the AI episode of Jane), 16:9 over the media lane; a caption equal to the word of its plate is not repeated (No 69).
- `sequence` with a caption on every frame: «frame + caption» figures, two per row from 500 (No 70).
- `principles-list` (`process`) with more than 3 items takes the look of `summary` (No 72).

## Blocks of Motion on the base (step 4.6, 15-12; lab a74be87 measured on 1920, 1440, 744, 600, 520, 480, 390; docs/catalog-vs-lab.md No 81–87)
- `video` (`link`): the poster 16:9 on the media lane, a white disc 64 (`media-play`) with the play mark in the centre, grey on hover; the whole frame is one link (new tab), its `label` is the name of the link.
- `video` (`inline`): two tall frames 9:16 with sound and the controls of the browser; each under its title (subheading role) and text (body role): title → text 16, text → frame 32 on every screen (`gap-stack`, as in the AI episode; decision of Kamila 15-12, No 82: the catalogue was right, the lab had 24/40). Below 500 one under the other, 80 apart (`gap-section`: each cell is a block with its own subheading, decided by Kamila 15-12, No 102); from 500 side by side (gutter), titles, texts and frames in shared rows, so both frames stand at one height; on the whole grid at 500–629, on the text lane from 630 (`grid-lane-clips`, No 83). A file loads only when the visitor presses play.
- `video` (`loop`): two square frames on the media lane, side by side from 500 (No 84), one under the other below (gutter); caption 8 under each frame. A loop loads after the first screen, near the window and after its poster, plays only while on the screen and never with «reduce motion» (`base/blocks/video/behavior.js`).
- The poster of every video is a picture of the block (cut to the proportion of its variant by `images.mjs`, loaded below the first screen as every picture); the video stands over it. The videos are made from their sources by `images.mjs` (rule `clip` of `base/layout/media.json`: one MP4, not wider than 720), the key in `videos` of `<id>.sources.json` is the `file` of the data.
- A chapter marked `unnumbered` in the data has no number and its title is for screen readers only (Motion: the chapter of the cover; No 85).

## Look of a picture, measured by the build (step 4.6, Kamila 14-12; docs/catalog-vs-lab.md No 79, 80)
`scripts/cases/images.mjs` measures every source after its crop (`media.json` «look») and writes it in `images.json`; nothing of it is in the data.
- **Tone.** Mean luminance over 0.5: light, else dark. The curtain «before / after» (`parts/compare`, Jane episodes and `image-pair` `slider`): a plate «Avant» / «Après» follows its own picture (A, as in the lab: white with dark text on a dark picture, black with white text on a light one); the handle and the line follow both pictures together (handle white with a black mark on dark, black with a white mark on light; line grey `neutral-400` on dark, dark grey `neutral-800` on light). Variant B of the plates (light grey with dark text on dark, dark grey with white text on light) is one token: `media-plate-soft` 0% (A) → 100% (B).
- **Light edge.** At least 90 % of a ring of 1 % of the width round the picture lighter than 0.85: the picture gets a thin outline 1 px `line-subtle` inside the frame. Not in the curtain, not in the window «Prompt» (No 38), not on the cover, the cards and the posters of videos.
- The words of the plates «Avant» / «Après» come from the base; a caption equal to them is not data (`case-json-check`).

## The cover and the card "Continuer à explorer" (Kamila, 13-12)
- **Layout of the cover (step 4.3г, lab a74be87 measured 14-12; docs/catalog-vs-lab.md No 29–33).** On the grid of its chapter: tags, title, description and passport on the text lane, the loop on the media lane. From the top: 24 over the tags (`gap-cover-tags`, after `page-top`), tags → title 24, title → description `gap-cover-title` (24 / 16, Kamila 16-12, No 103), description → loop and loop → passport the step of a block (`gap-block`: 48 below 630, 64 from 630; Kamila 15-12, step 4.6б P7, No 96; was 48 and 64 on every screen). Tags: `base/parts/tag/` (role `small`, a pill 4 / 12 without outline, one line; No 151), tag ↔ tag 8 (`gap-tight`). Title and description are not trimmed (as in the lab); the second line of the title is not glued by rule A (its last word is held by a short word). Loop: `media-cover` 4:5 below 500 (the vertical file), 16:9 from 500; the poster is the photo of the cover, loaded first; one video file by the width (500), only while on the screen, never with «reduce motion» (`base/blocks/hero-reveal/behavior.js`). Passport: from 500 label in 2 of 8 columns of the text lane and value in 6 (`grid-passport`), rows 16 · line · 16; below 500 the value under the label (16).
- **Anatomy of a prompt (step 4.3г; rule of Kamila 14-12).** From 1080 the text on the left and the photo 4:5 on the right; the photo takes 5 of the 10 columns of the lane, 4 in a window 776 high or lower (one rule, Kamila 29-12, No 163: breakpoint `anatomy-short`; the photo stays within 85 % of the window; static CSS). Below 1080 the text, then the photo 32 lower on every width (`gap-stack`; Kamila 15-12, step 4.6б P1, No 90: the lab added the gutter, 48 / 56), on the text lane. Text: title (subheading) → line 16 → table 32 → row «Prompt complet» 32 (`gap-list`, as in the AI episodes; P2, No 91; from 1080 at the bottom of the column). Table: name 112, value the rest, 16 between; rows 16 · line · 16; below 500 the value under its name. The plate on the photo: the tag of the site (`base/parts/tag`) on white, 16 from the corner (8 below 500), `inset-plate`, the same for the plates «Avant» / «Après» of the curtain (P3, No 92). The row opens the window «Prompt» (the part `drawer`: 560 on the right from 500, the whole screen below; the prompt in the code role on grey; padding of the window and of the grey field `inset-panel`, 16 below 500, 24 from 500: P5, No 94).
- **Episodes of AI (step 4.3г; variant 2 of the lab).** The episodes standing one after another in a chapter make one block: tabs (number, title in the role `small`, the line 8 under them; 4 in a row from 1000, 2 × 2 below, the gutter between rows and columns: P4, No 93), under them one episode at a time (32). From 1000 the text in columns 1–4 and «Avant» / «Après» in 5–12; below 1000 the text, then the frames (one order, No 37); below 500 one frame 3:4 with a curtain to move. Text: «Problème» → line 16, note → note 32, row «Prompt» (the window with the prompts of the steps and their references, 3 in a row). «Après» takes the proportion of «Avant» from 500.
- **Navbar (docs/catalog-vs-lab.md No 154).** One shared part of every page, not a block of the data: `base/nav/` (render.mjs, style.css, behavior.js), texts in `content/cases-base/site.json` (`nav`): the name (leads to the home page), the sections of the home page, the other language, «Contact» (leads to the footer of this page). On the margins of the page, with the plate and without it: nothing moves. One rule for every page (No 161): no plate at the top; it hides when the page scrolls down, comes back on its white plate when it scrolls up (from the footer too) or when a link in it gets the focus from the keyboard. «EN» / «FR» leads to the same place of the same section of the pair page. Below 740 without the sections.
- **Dock (step 4.3д, docs/catalog-vs-lab.md No 41–50).** `base/dock/`, cases only, the Sommaire from the numbered chapters (from 01). Dock: a bar at the bottom, the indicator of state 3 px (`line-indicator-width`, Kamila 14-12, No 62, 65; grey `line-subtle`, the read part black) and a dark tab on the margin with the number of the chapter; shown after 45 % of a screen; the tab opens the Sommaire (304 from 630, margin to margin below); Esc, a click outside or a scroll closes it.
- **Focus ring (Kamila 14-12, docs/catalog-vs-lab.md No 50).** Not a line but an indicator of state, the one exception to «every line 1 px»: a solid dark ring 2 px (`focus-width`, colour `focus-ring`), 2 away from the element (`focus-offset`), only from the keyboard (`:focus-visible`). One rule in `base/layout/page.css` for every interactive element of the base; the curtain shows it round its handle. No browser outline.
- **Lines (Kamila 14-12, docs/catalog-vs-lab.md No 40).** Every line of the base is 1 px (one role `--line-width`); the two indicators of state are not lines: the bar of the dock 3 px (`line-indicator-width`) and the focus ring 2 px (`focus-width`), two numbers (Kamila 14-12, No 65). Grey (`line-subtle`) by default; the chosen and the active in black (`line-active`); the callout in `line-callout`.
- **Outline of an image (Kamila 14-12, No 38, 78, 80).** A thin outline only on an image with a light edge, found by the build (section «Look of a picture»), never on a window or a frame with the grey background.
- **Order in an episode (Kamila 14-12, No 37).** One order on every screen: the text, then the frames, in the markup and on the screen.
- **Passport.** Required in every case, exactly four rows with fixed labels: FR `Type`, `Année`, `Rôle`, `Outils`; EN `Type`, `Year`, `Role`, `Tools` (no "Livrables"). Checked by `case-json-check.mjs`.
- **Cards «Continuer à explorer» (step 4.3е, docs/catalog-vs-lab.md No 49, 51–56).** Not a block of the data: the build writes them after the last chapter from `next` of the case (`base/blocks/next-cards/`, title and labels in `content/cases-base/site.json`). Title in the role `large`, one weight 600, no change of style (Kamila 27-12, No 145), 192 / 128 below the last block, 32 above the cards (`gap-list`, title → grid; Kamila 15-12, step 4.6б P9, No 98; the lab 24). Three cards of 4 columns from 1080, two of 6 on 500–1079 (the third hidden), one per row below 500 (48 apart). A card: picture 4:3 with the tags on it (at most 3, one line, the white variant of `base/parts/tag/`, `inset-plate` from the corner: 16, 8 below 500), name in `medium` 16 lower, description in `body` grey 8 lower; the whole card is one link (to the case; a project without a case page opens in a new tab). 80 under the cards to the end of the page. The dock hides when the cards come 80 px into the window. A project without a case page (Tour de parole) has the same fields in `content/cases-base/projects.json`, its picture source in `content/cases-base/projects.sources.json`. Every picture comes from a source through `scripts/cases/images.mjs` (Greenly and Motion: the source of their cover; No 54), never from a file of the old site (`scripts/cases/tools/old-site-check.mjs`). **Video on a card** (Kamila 16-12, No 55, 115; step 4.7): the card plays the loop of the cover of the case it points to (the same files, wide from 500, tall below; no new weight); it loads after the first screen when the card is nearer than one screen to the window, plays only on the screen, never with «reduce motion» or without scripts. Tour de parole has no case page and no loop: its card keeps the picture. With a mouse the round cursor «Voir» / «View» stands over the whole card (section «Motion of the base»).
- **The second line of the cover title** (Kamila 27-12, No 147): an inline element after a `<br>`, `line-height: 0`, like `.kc-lead-key`, so the italic stands on the baseline grid of the title; the line height of the role `large` is 1.1 (No 162): 61.6 / 52.8 / 35.2 between all the lines on 1440 / 834 / 390. A long second line may wrap; the size is not changed for it.
- **The card takes everything from the cover of the case it points to:** the name (the first line of the title only, `title`), the description (`description`) and the tags. No separate card fields.
- **Tags.** The cover shows all tags in one line, as many as fit. The card shows at most three, in the order of the data; the extra ones are hidden from the end. So in the data the tags stand by importance, the main one first.
- **Length of the cover description: at most 130 signs.** Reason: the card text column is 304 px on 1440 and 3 lines is the limit; Jane FR (127 signs) fills 3 lines exactly, Greenly at 145 signs gave 4 (measured in the lab 13-12). Checked by `case-json-check.mjs`; a longer text is shortened, never cut by the layout.
- **Nothing invisible in the data:** no `approval`, no `unused` in `sources.json`, no field that the page does not show (`AGENTS.md`, rule of cleanliness). Kept: `alt`, the labels of videos, the page title, the structure fields.

## Parts of every page (not blocks of the data)
The build writes them on every case page; the data has no field for them. One folder each, shared by the three cases.
| Part | Folder | What it is |
| --- | --- | --- |
| title of a chapter | `base/blocks/chapter-title/` | number (two digits, as in the Sommaire) and name, from `chapter.title`; a chapter marked `unnumbered` has no number and its title is for screen readers only (Motion, No 85) |
| navbar | `base/nav/` | every page; section «The cover and the card» below; texts in `content/cases-base/site.json` (`nav`) |
| dock, Sommaire | `base/dock/` | cases; texts in `content/cases-base/site.json` (`dock`) |
| footer | `base/footer/` | every page: the phrase, the contacts as plates, the last line, after `<main>` (landmark `contentinfo`, `id="contact"`); texts and contacts in `content/cases-base/footer.json`; docs/catalog-vs-lab.md No 154 |
| legal texts | `base/legal/` | every page: `legal` of `content/cases-base/footer.json`, each in the window `base/parts/drawer/`, opened from the footer |
| cards «Continuer à explorer» | `base/blocks/next-cards/` | from `next` of the case and `content/cases-base/projects.json`; section below |
| curtain «before / after» | `base/parts/compare/` | shared by the AI episode of Jane and `image-pair` `slider` |
| side window | `base/parts/drawer/` | shared by the anatomy of a prompt, the AI episodes («Prompt») and the footer (legal texts) |
| word of a button | `base/parts/roll/` | `roll(text, esc)`: the word that changes under the mouse; shared by «Contact» of the navbar and the button of the page 404; docs/catalog-vs-lab.md No 177 |
| motion and the round cursor | `base/motion/` | section «Motion of the base» below; the labels of the cursor in `content/cases-base/site.json` (`cursor`) |
| first screen first | `base/load/` | the first screen loads first, the rest near the window (`media-defer-ahead`, No 61) |
| Google Analytics | `base/analytics/` | the counter of the home page (same ID, consent granted, no banner), only on kamilacomme.github.io, asked after the cover is painted and the page is loaded (docs/catalog-vs-lab.md No 139) |

## Accents (step 4.7; plan 3.2)
A photo block or a list may name one way of moving with the field `accent`, a word, never a number or a duration. Exactly these words on exactly these blocks
(`base/motion/accent.mjs`; `case-json-check.mjs` rejects any other):
| Block | Words |
| --- | --- |
| `image-full` | `mask` (the photo opens from left to right), `settle` (the photo comes back to its size inside its frame), `zoom` (with a mouse the photo grows under the pointer) |
| `image-pair` | `mask`, `settle`, `zoom`; never on the variant «slider» |
| `image-row-3` | `mask`, `settle`, `zoom` |
| `principles-list` | `sequence` (the items appear one after another) |

Used now (8 places): Jane `settle` (the first large photo of the campaign), `mask` (the vines, two photos of «Bilan»), `zoom` (pendant and seal, photos on the shoulder and with the backpack), `sequence` (Jane «Bilan», Greenly «Ce qui entre» and «Le problème»). Whether `accent` on a list is right (an extension of plan 3.2) waits for Kamila (No 114).

## Motion of the base (step 4.7, variant D of the lab, accepted by Kamila 13-12; the cursor and the stages accepted 21-12)
One rule for the three cases (`base/motion/`): the type of a block decides where it moves; the numbers are the tokens `--motion-*` (table in `DESIGN.md`).
Everything appears once, the first screen is never held back, the layout never moves; with «reduce motion», in print and without scripts everything is seen at once.
| Block or part | Motion |
| --- | --- |
| `palette-swatches`, `sequence` | the swatches and the frames appear one after another (`sequence`) |
| `principles-list` with `accent` `sequence` | the items appear one after another |
| `image-full`, `image-pair`, `image-row-3` with an `accent` | `mask`, `settle` or `zoom` (section «Accents») |
| `stat-bars` | the bars fill from the left one after another (`fill`) |
| `stat-grid` | the tiles come up one after another with a small overshoot (`pop`) |
| `lead`, `quote` | the words follow the scroll in both directions (`follow`) |
| `track` | the stages light up one after another with the scroll, in both directions, as on the site now and in the lab (a74be87, the old script `track.js`): a stage not reached has an empty dot, a grey line (`line-subtle`) and its text paler; a reached one takes its real look (a done stage: dark dot and line drawn dark) (No 124, accepted by Kamila 21-12) |
| `image-pair` `slider`, the first of the page | the curtain swings once when it is on the screen; a touch, a click or a key stops it |
| `ai-episode` | the episode chosen with a tab fades in |
| `video` `link` | the play disc turns grey under the mouse |
| `hero-reveal` | with a mouse the round cursor «SCROLL» over the picture while the page is scrolled no more than 40 (`motion-scroll-away` 40); a click scrolls by the height of the window minus 160 (`media-window-reserve` 160) (No 123, 126; «Scroll» also in French, Kamila 21-12) |
| cards «Continuer» | with a mouse the picture grows a little under the pointer and the round cursor «VOIR» / «VIEW» stands over the whole card; the card plays the loop of the cover of its case |
| navbar, dock | the navbar hides when the page scrolls down and comes back when it scrolls up, over the footer too (No 161); the dock appears after 45 % of a screen (`motion-dock-show` 45 %); thresholds in `DESIGN.md`, section «Движение» (No 127) |

The round cursor: a white circle 80 (`media-cursor` 80) with its label in the label role, 12 down and right of the arrow, only for a mouse or a trackpad, never on a touch screen; a picture only (aria-hidden, no clicks), under the navbar and the dock.

Not carried over from the old base: `text-image`, `detail-grid`, `outcome-montage`, `carousel`, `label-columns`, `cards-photo` (only the `example` page used them).

## Variants named by the converter, to be confirmed by Kamila
Still open (question 4 of the report of step 4.1, 13-12; no answer recorded since).
`process`, `summary`, `slider`, `wide`, `compare`, `grid`, `link`, `inline`, `loop`: the names are mine, taken from the old numbers and modes (plan 1.6, 1.7). Renaming one is a search and replace in three JSON files and this table.
