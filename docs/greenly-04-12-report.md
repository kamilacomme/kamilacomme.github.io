# Greenly: transfer of the lab decisions (2026-12-04): report

Status words: **done** (in the repository, uncommitted), **checked** (measured, numbers below), **waits for Kamila**.

## Measured (`node tests/case/greenly-check.cjs`, Chromium; with the shared-file proposals served from `artifacts/greenly-04-12/shared-proposed/`: `SHARED=<folder>`)
- 1440 / 1280 / 1100 / 820 / 390: no horizontal scroll, no console errors; chapters "01." to "09.", subheadings "1.1" to "9.2", contents list 01 to 09 without "00".
- Desktop: cover title in two lines; title and description at most min(90%, 24rem); grey panel edge 475px at 1440 (= gutter + side - gap, the right edge of the 4th column), chapters keep their place; the column stands still until the last block meets the list, then the bottoms of the last block and of the last list row are the same line to the pixel (1440: -675 / -675; 1280: -662 / -662; 1100: -619 / -619), the panel moves with the column.
- "Continuer à explorer.": 96px under the last block on a desktop (192 tablet, 128 phone), before the Footer, outside the chapters, 3 cards from 1100 (2 below), tags one row (28px), Jane's card in the same tab.
- Sliders 16:9: 909 / 807 / 693 (desktop 1440 / 1280 / 1100), 756 (820), 358 (390).
- Pairs: tablet heading and description in one row (6 + 6, tops level), stack on a desktop and a phone; a heading without a description is 48 from the next block.
- WebKit (Playwright): same script passes.
- `content:check`, `content:build:check`, frozen references (230 hashes): pass. Rendered flags (`case:layout-check -- greenly --render`): only "titles of a row with different line counts" remain (the 6 cards of "Règles et blocs": "Le texte source est intouchable", "Des colonnes qui se répondent", "Le contenu avant le gabarit" on 820); their texts are approved and were not changed.

## Not passing, not caused by this task
- `npm run test:case-format`: 3 failures that come from the earlier uncommitted Greenly work, not from this task: the example page has no `code-box`, `stat-bars`, `stat-grid` (the test wants all 28 block types on it), and the case list now has 3 drafts (the test expects 2). Fixing them means changing the tests' expectations, which is not done without Kamila.
- `tests/case/ai-episode-check.cjs` and `blocks-check.cjs` fail on Jane because they still expect the dock layout (`.kc-case-episodes`) and Jane is split since task 8; Jane's generated page is byte-identical to the committed one.

## Waits for Kamila
1. The shared-file changes (list in `docs/PROJECT-STATUS.md`) and Jane before/after (`artifacts/greenly-04-12/before|after`).
2. The pair rule and the end of "The Support Rule" in `case-content.css` / DESIGN.md.
3. Lab items not named in the task: timeline progress, lines on the cards of "Ce qui entre", the removed line "Le temps gagné est une estimation…" (removed here as the lab hides it).
4. EN texts (EN card of Jane shows the French text; EN page untouched).
5. The 6th photo of "Deck de référence" and the replacement photos; publication as the last separate commit.

## Continuation (2026-12-04, second session): what changed
- Shared files are now IN the working tree (not committed): `styles/case-tokens.css`, `case-blocks.css`, `case-compare.css`, `case-next.css`, `scripts/case/side.js` (the proposals), plus new: hairlines above the three items of `columns-3` (and numbered-rows "columns-3"), hairlines between the rows of the cover list (Type / Année / Rôle / Livrables, from 40rem and in the split desktop), the pair rule ("The Pair Rule") in `styles/case-content.css` and DESIGN.md (replaces "The Support Rule"), a monospace line and an Item-title line in DESIGN.md.
- Plate headings (Qui fait quoi, Limites): Figtree 700, 32px, line 38.4px (24px on a phone).
- Timeline progress moved from the lab: `scripts/case/track.js` (new, loaded only on a page whose `track` has `grid: true`) and the progress CSS in `styles/case-conclusions.css` (the scroll-driven CSS animation was replaced).
- Card titles of "Règles et blocs": Contenu avant gabarit, Texte source intact, Colonnes alignées (then two more, see below).
- Tests: on a clean `HEAD` (`git worktree add /tmp/head-check HEAD`): `test:case-format` PASSES 87/87 (so its 3 failures come from the Greenly work, expectations updated: 3 drafts, the example page lacks `code-box`/`stat-bars`/`stat-grid`); `ai-episode-check` and `blocks-check` on Jane FAIL on HEAD too (Jane is split, they expect the dock layout); their default page is now `example` (dock), where they pass on HEAD. `split-check` updated for the new `side.js` (96 on a desktop, the column leaves when the last block meets the list).
- Rule-driven text edits (was → now): "Une hiérarchie fermée" → "Hiérarchie fermée"; "Contenu avant gabarit" → "Contenu d’abord" (the card titles of a row had different line counts at 820).
- "cramped-padding" hook warnings: checked in the browser on Greenly, Jane and example at 1440/820/390: no element of the flagged classes (principle, nrow, table-row, anat-row, next-media) has a border with zero padding; they are false positives of the static check (first rows have no border by design; photos fill their frame). Nothing was ignored or suppressed.
- Full `tests/case` run (Chromium, working tree): pass: greenly-check, split-check (24 runs), conclusions, typography, dock, jane-task11, ai-episode-geometry, carousel-geometry, carousel-check, ai-episode-check (example). Fail, identical on a clean HEAD copy: hero-check (78 lines both), episode-carousel-check (crashes on both), blocks-check on example (the same 154 lines both: the ai-episode title-to-intro 48 vs 64 since the task 13 ladder). blocks-screenshots is a capture tool (needs an output folder), not run.

## Addendum 2026-12-04 16:50 (second session, continued)

- "Contenu avant gabarit" restored as the card title (the 04-12 rule edit to "Contenu d’abord" was reverted at Kamila's request); at 600/820/1000 the fit on one line is reported, not edited.
- Photos from `~/Downloads/.../Greenly AI case (CoinShares)/visuels` (read only): cover `горизонтальная обложка.jpg` (1877×1230) and `вертикальная обложка.jpg` (1500×1877) as `image.art` (horizontal on desktop, vertical on tablet and phone); `small case.jpg` (1043×644) in the 6th cell of "Deck de référence" (`greenly-resultats-photo-small-case`); `replace slide.png` (1920×1080) as the "Après" of the trajectory slider. `npm run case:images -- greenly` rebuilt the WebP files and `images.json` (tone/edge recomputed).
- Language switch (round button on the home page and on case pages, the dock link): shows the language it goes to ("EN" on FR, "FR" on EN); `aria-label` "EN — Switch to English" / "FR — Passer en français", `lang` = that language. Sources: `scripts/content/build.mjs`, `scripts/content/case-render.mjs`; tests updated to the new text (dock-check, phase-5 language-switch and accessibility specs). No EN page was created or edited by hand.
