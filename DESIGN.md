---
name: Kamila Comme — case pages, new base
description: A neutral frame with one soft pink action; the work on the page carries the colour. Generated from base/tokens.css (node scripts/cases/tools/docs-check.mjs --write).
colors:
  text-default: "#222022"
  text-muted: "#5c575c"
  surface-page: "#ffffff"
  surface-panel: "#f6f4f6"
  line-subtle: "#e6e0e6"
  line-callout: "#5c575c"
  line-active: "#222022"
  action: "#fdb4f5"
  nav-pill-light: "#f6f4f6"
  backdrop: "rgba(8, 8, 10, 0.72)"
  surface-plate: "#ffffff"
  surface-dock: "#222022"
  surface-footer: "#000000"
  text-on-dark-muted: "#9e9a9e"
  text-on-dark: "#ffffff"
  line-progress: "#222022"
  focus-ring: "#222022"
  bar-base: "#b0e5fd"
  bar-accent: "#f589ea"
  plate-on-dark: "#ffffff"
  plate-on-light: "#222022"
  plate-on-dark-soft: "#e6e0e6"
  plate-on-light-soft: "#5c575c"
typography:
  cover:
    fontFamily: "Host Grotesk, Host Grotesk fallback, system-ui, sans-serif"
    fontSize: "56px"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.03em"
  display:
    fontFamily: "Host Grotesk, Host Grotesk fallback, system-ui, sans-serif"
    fontSize: "56px"
    fontWeight: 400
    lineHeight: 1.2
    letterSpacing: "-0.03em"
  phrase:
    fontFamily: "Host Grotesk, Host Grotesk fallback, system-ui, sans-serif"
    fontSize: "56px"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.03em"
  chapter:
    fontFamily: "Host Grotesk, Host Grotesk fallback, system-ui, sans-serif"
    fontSize: "28px"
    fontWeight: 600
    lineHeight: "34px"
    letterSpacing: "-0.03em"
  subheading:
    fontFamily: "Host Grotesk, Host Grotesk fallback, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 600
    lineHeight: "26px"
    letterSpacing: "-0.03em"
  chapter-num:
    fontFamily: "Host Grotesk, Host Grotesk fallback, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: "18px"
    letterSpacing: "normal"
  cover-desc:
    fontFamily: "Host Grotesk, Host Grotesk fallback, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "-0.01em"
  item-title:
    fontFamily: "Host Grotesk, Host Grotesk fallback, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 600
    lineHeight: "22px"
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Host Grotesk, Host Grotesk fallback, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "-0.01em"
  ui:
    fontFamily: "Host Grotesk, Host Grotesk fallback, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.3
    letterSpacing: "normal"
  caption:
    fontFamily: "Host Grotesk, Host Grotesk fallback, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: "18px"
    letterSpacing: "-0.01em"
  label:
    fontFamily: "Host Grotesk, Host Grotesk fallback, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: "18px"
    letterSpacing: "0.04em"
  tag:
    fontFamily: "Host Grotesk, Host Grotesk fallback, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "-0.01em"
  code:
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "normal"
  logo:
    fontFamily: "Host Grotesk, Host Grotesk fallback, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  logo-mark:
    fontFamily: "Host Grotesk, Host Grotesk fallback, system-ui, sans-serif"
    fontSize: "0.45em"
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: "normal"
  ui-nav:
    fontFamily: "Host Grotesk, Host Grotesk fallback, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.3
    letterSpacing: "normal"
  card:
    fontFamily: "Host Grotesk, Host Grotesk fallback, system-ui, sans-serif"
    fontSize: "24px"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.03em"
  stat:
    fontFamily: "Host Grotesk, Host Grotesk fallback, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 600
    lineHeight: "22px"
    letterSpacing: "-0.03em"
rounded:
  media: "0px"
  pill: "99px"
  case: "4px"
  round: "50%"
spacing:
  space-1: "8px"
  space-2: "16px"
  space-3: "24px"
  space-4: "32px"
  space-5: "40px"
  space-6: "48px"
  space-8: "64px"
  space-9: "72px"
  space-10: "80px"
  space-16: "128px"
  space-20: "160px"
  space-24: "192px"
  space-25: "200px"
  space-half: "4px"
---

# Design system of the case pages: the new base

**What it describes.** The shared base of the case pages in `base/` (branch `rebuild/cases`) as it is after step 4.7г (21-12): the tokens, roles and rules that Jane, Greenly and Motion are built from. At step 4.9б the base moves from `base/` to `base/`; the rules do not change.
**What it does not describe.** The home page and the project pages: they are still on the old system (`styles/`, `_ds/`). Their description stays in `DESIGN.md` of the branch `main` and in the git history (last edit of the old text: commit 8621adb). The home page moves to the new base in a separate stage.
**Where the rest is.** Blocks and their variants: `base/catalog.md`. Differences from the 12-12 catalogue and from the lab, with the date and Kamila's decision: `docs/catalog-vs-lab.md`. Plan and statuses: `docs/rebuild-plan.md`.
**Language.** This document is for AI tools and is written in English; reports and explanations for Kamila are in Russian (`AGENTS.md`).

## The main idea: the frame and the wall

The site is the frame, the work is the wall. The frame (text, plates, navbar, dock) is neutral and quiet: white, light grey, graphite. The colour on the page is the colour of the projects. The frame has one soft pink action: the «Me recruter» plate in the navbar (role `action`). The result bar in the bars block (`bar-accent`) is pink too: it is case data, not decoration.

The tone is calm, precise, a little playful: Host Grotesk for headings and text, Newsreader italic for the accents (the second line of the cover title, the key words of a long phrase), large pauses between chapters, nothing casts a shadow.

## How the base works

- **One source of numbers.** `base/tokens.json` → the script `scripts/cases/tools/build-tokens.mjs` → `base/tokens.css`. `tokens.css` is never edited by hand.
- **Two layers.** Primitives (`--p-…`: palette, size scale, spacing scale, motion numbers) are taken only by roles. Blocks, navbar, dock and motion take only roles (`--text-default`, `--gap-block`, `--motion-mask` …). The look changes in one place, and every case changes with it.
- **One set of rules, no crutches** (Kamila 21-12). A new number is first looked for among the accepted rules: the same value with the same meaning is the same role or the same step of the scale. A separate token «for one thing» only when no shared rule exists.
- **Palette and roles** (Kamila 21-12). The palette is the full palette of the brand, even the unused colours: four families of 9 steps (`neutral`, `pink`, `blue`, `lemon`, 100–900), `white`, `black` (the same value as `neutral-900`) and `bg-light`, exactly as in `_ds/…/tokens/colors.css` (№ 129), plus `ink-72`, the dimming under the «Prompt» window, and since 27-12 (№ 144) the pairs «background / text» of the home page: `peach`, `sky`, `coral`, `mint` with their `-ink`, `pink-500` with `bordeaux` and back. The field `pair` of a colour in `tokens.json` names the colour of the text on it; the build checks that it exists. The values are never rounded. A page takes only colours that have a role. New content that needs a colour first gets a role.
- **Recording differences** (Kamila 13-12). Any value that differs between screens or from the 12-12 catalogue is recorded with the date, the reason and the decision in `docs/catalog-vs-lab.md` and in the `usage` of the token in `tokens.json`; a token that is not in the catalogue is also listed under `added` in `scripts/cases/tools/catalog-deviations.json`.
- **Checks.** `tokens-catalog-check` (values of the 12-12 catalogue: 153 of 153 equal), `token-usage-check` (every role is used; unused palette colours are listed, this is not an error), `css-check` (no numbers or colours outside the tokens in the CSS of the base, no `!important`), `motion-check` (durations and curves only from tokens), `what-changed` (`npm run case:changed`: builds, compares every block of the 6 pages with the last commit on 1440, 834 and 390 and names only the blocks and pages that changed), `docs-check` (this document and the catalogue match the code; part of `scripts/cases/tools/run-checks.mjs`).

<!-- gen:counts -->
The tables below are written by the script `node scripts/cases/tools/docs-check.mjs --write` from `base/tokens.css`; do not edit them by hand. Now 162 primitives (50 colours, 14 steps of the spacing scale, 51 of motion) and 354 role variables (19 text roles with their sub-properties, 29 distances and paddings including the gutter and the grid margin, 31 of the grid, 38 of media and sizes, 61 of motion).
<!-- /gen -->

## Colours

Rules:
- Text has two colours: `text-default` (graphite) and `text-muted` (grey for secondary text). No text is lighter than the grey.
- Page background `surface-page` (white), grey plates and windows `surface-panel`, white plates on photos and the cursor circle `surface-plate`, the navbar pill `nav-pill-light`, the dark tab of the dock `surface-dock` with the text `text-on-dark`.
- Lines: ordinary `line-subtle`, selected and active `line-active`, the callout line `line-callout`, the read part of the dock strip `line-progress`.
- Pink: only the action `action` («Me recruter») and the result bar `bar-accent`; the other bars are `bar-base` (blue).
- The footer stands on `surface-footer` (full black) with the text in `text-on-dark` and the legal links in `text-on-dark-muted`; this grey is never text on white.
- The focus ring `focus-ring` is graphite, not pink; on the dark footer it takes `text-on-dark`.
- The «Avant / Après» plates and the handle of the slider take their colour from the brightness of their picture: `plate-on-dark`, `plate-on-light`. Variant B (`plate-on-dark-soft`, `plate-on-light-soft`) is switched on by one token, `media-plate-soft`; it is 0 % now, that is variant A, as Kamila decided (№ 79).
- The dimming under the «Prompt» window: `backdrop`.

### Palette (primitives)
<!-- gen:palette -->
| colour | value | source | roles that take it |
| --- | --- | --- | --- |
| `white` | #ffffff | 12-12 catalogue | `surface-page`, `surface-plate`, `text-on-dark`, `plate-on-dark` |
| `black-full` | #000000 | added by the base | `surface-footer` |
| `black` | #222022 | full brand palette | no role (stays in the palette, Kamila 21-12) |
| `bg-light` | #fffafe | full brand palette | no role (stays in the palette, Kamila 21-12) |
| `neutral-100` | #fdfcfd | full brand palette | no role (stays in the palette, Kamila 21-12) |
| `neutral-200` | #f6f4f6 | 12-12 catalogue | `surface-panel`, `nav-pill-light` |
| `neutral-300` | #f2eef2 | 12-12 catalogue | no role (stays in the palette, Kamila 21-12) |
| `neutral-400` | #e6e0e6 | 12-12 catalogue | `line-subtle`, `plate-on-dark-soft` |
| `neutral-500` | #d6d1d6 | full brand palette | no role (stays in the palette, Kamila 21-12) |
| `neutral-600` | #bdb7bd | full brand palette | no role (stays in the palette, Kamila 21-12) |
| `neutral-700` | #9e9a9e | 12-12 catalogue | `text-on-dark-muted` |
| `neutral-800` | #5c575c | 12-12 catalogue | `text-muted`, `line-callout`, `plate-on-light-soft` |
| `neutral-900` | #222022 | 12-12 catalogue | `text-default`, `line-active`, `surface-dock`, `line-progress`, `focus-ring`, `plate-on-light` |
| `pink-100` | #fff5fe | full brand palette | no role (stays in the palette, Kamila 21-12) |
| `pink-200` | #ffebfd | 12-12 catalogue | no role (stays in the palette, Kamila 21-12) |
| `pink-300` | #ffdcfb | full brand palette | no role (stays in the palette, Kamila 21-12) |
| `pink-400` | #fecdf9 | full brand palette | no role (stays in the palette, Kamila 21-12) |
| `pink-500` | #fdb4f5 | 12-12 catalogue | `action` |
| `pink-600` | #f589ea | full brand palette | `bar-accent` |
| `pink-700` | #e44ed5 | full brand palette | no role (stays in the palette, Kamila 21-12) |
| `pink-800` | #821c78 | 12-12 catalogue | no role (stays in the palette, Kamila 21-12) |
| `pink-900` | #330f2f | full brand palette | no role (stays in the palette, Kamila 21-12) |
| `ink-72` | rgba(8, 8, 10, 0.72) | added by the base | `backdrop` |
| `blue-100` | #f5fcff | full brand palette | no role (stays in the palette, Kamila 21-12) |
| `blue-200` | #e1f5ff | 12-12 catalogue | no role (stays in the palette, Kamila 21-12) |
| `blue-300` | #b0e5fd | full brand palette | `bar-base` |
| `blue-400` | #80d4f9 | full brand palette | no role (stays in the palette, Kamila 21-12) |
| `blue-500` | #3abaf3 | full brand palette | no role (stays in the palette, Kamila 21-12) |
| `blue-600` | #1992c8 | full brand palette | no role (stays in the palette, Kamila 21-12) |
| `blue-700` | #1c6d92 | full brand palette | no role (stays in the palette, Kamila 21-12) |
| `blue-800` | #184559 | full brand palette | no role (stays in the palette, Kamila 21-12) |
| `blue-900` | #112731 | full brand palette | no role (stays in the palette, Kamila 21-12) |
| `lemon-100` | #fcfff5 | full brand palette | no role (stays in the palette, Kamila 21-12) |
| `lemon-200` | #f8fee7 | 12-12 catalogue | no role (stays in the palette, Kamila 21-12) |
| `lemon-300` | #f1fbd0 | full brand palette | no role (stays in the palette, Kamila 21-12) |
| `lemon-400` | #e1f3a5 | full brand palette | no role (stays in the palette, Kamila 21-12) |
| `lemon-500` | #cae56c | full brand palette | no role (stays in the palette, Kamila 21-12) |
| `lemon-600` | #b1c832 | full brand palette | no role (stays in the palette, Kamila 21-12) |
| `lemon-700` | #687e15 | full brand palette | no role (stays in the palette, Kamila 21-12) |
| `lemon-800` | #4e5926 | full brand palette | no role (stays in the palette, Kamila 21-12) |
| `lemon-900` | #272b17 | full brand palette | no role (stays in the palette, Kamila 21-12) |
| `bordeaux` | #4b0f1d | added by the base | no role (stays in the palette, Kamila 21-12) |
| `peach` | #ffd2a6 | added by the base | no role (stays in the palette, Kamila 21-12) |
| `peach-ink` | #4a1f06 | added by the base | no role (stays in the palette, Kamila 21-12) |
| `sky` | #a9dffb | added by the base | no role (stays in the palette, Kamila 21-12) |
| `sky-ink` | #17324d | added by the base | no role (stays in the palette, Kamila 21-12) |
| `coral` | #ff6a4d | added by the base | no role (stays in the palette, Kamila 21-12) |
| `coral-ink` | #2b0a10 | added by the base | no role (stays in the palette, Kamila 21-12) |
| `mint` | #c9f7d9 | added by the base | no role (stays in the palette, Kamila 21-12) |
| `mint-ink` | #0c4a37 | added by the base | no role (stays in the palette, Kamila 21-12) |
<!-- /gen -->

### Colour roles
<!-- gen:colourRoles -->
| role | colour | value | where used |
| --- | --- | --- | --- |
| `text-default` | `neutral-900` | #222022 | ai-episode, callout, chapter-title, chrome, code-box, hero-reveal, layout/page, lead, motion, next-cards, numbered-rows, palette-swatches, parts/compare, parts/drawer, principles-list, prompt-anatomy, quote, stat-bars, stat-grid, subheading, title-table, track, two-columns, video |
| `text-muted` | `neutral-800` | #5c575c | ai-episode, chapter-intro, chapter-title, chrome, footer, hero-reveal, layout/media, next-cards, numbered-rows, principles-list, prompt-anatomy, quote, stat-bars, stat-grid, text, title-table, track, two-columns, video |
| `surface-page` | `white` | #ffffff | chrome, layout/page, parts/drawer |
| `surface-panel` | `neutral-200` | #f6f4f6 | ai-episode, chrome, code-box, hero-reveal, logo-showcase, next-cards, parts/compare, parts/drawer, prompt-anatomy, stat-bars, stat-grid, video |
| `line-subtle` | `neutral-400` | #e6e0e6 | ai-episode, chrome, hero-reveal, layout/media, motion, parts/drawer, principles-list, prompt-anatomy, title-table, track, two-columns |
| `line-callout` | `neutral-800` | #5c575c | callout |
| `line-active` | `neutral-900` | #222022 | ai-episode, motion, track |
| `action` | `pink-500` | #fdb4f5 | chrome |
| `nav-pill-light` | `neutral-200` | #f6f4f6 | chrome |
| `backdrop` | `ink-72` | rgba(8, 8, 10, 0.72) | parts/drawer |
| `surface-plate` | `white` | #ffffff | motion, next-cards, prompt-anatomy, video |
| `surface-dock` | `neutral-900` | #222022 | chrome |
| `surface-footer` | `black-full` | #000000 | footer |
| `text-on-dark-muted` | `neutral-700` | #9e9a9e | footer |
| `text-on-dark` | `white` | #ffffff | chrome, footer, parts/compare |
| `line-progress` | `neutral-900` | #222022 | chrome |
| `focus-ring` | `neutral-900` | #222022 | layout/page, parts/compare |
| `bar-base` | `blue-300` | #b0e5fd | stat-bars |
| `bar-accent` | `pink-600` | #f589ea | stat-bars |
| `plate-on-dark` | `white` | #ffffff | parts/compare |
| `plate-on-light` | `neutral-900` | #222022 | parts/compare |
| `plate-on-dark-soft` | `neutral-400` | #e6e0e6 | parts/compare |
| `plate-on-light-soft` | `neutral-800` | #5c575c | parts/compare |
<!-- /gen -->

## Text

Two typefaces, own woff2 files (Host Grotesk and Newsreader, variable, OFL 1.1 licence, latin files of `@fontsource-variable`), no Google; the same as on the home page (Kamila 27-12, № 144). Host Grotesk draws headings and text; Newsreader italic (`opsz` 18, tracking −1 %) the second line of the cover title and the key words of a long phrase (№ 145); its file is drawn at `size-adjust` 114 % (`sizeAdjust` of `fontFiles`, one place), so its small letters are as high as those of Host Grotesk (№ 146). While a file loads, the text is drawn in its «fallback»: a font of the device adjusted to the width, so lines do not jump (№ 120). The arrow → comes from a second small file of Host Grotesk, loaded only where it stands. A third typeface only for code: the system monospace, no file (role `code`).

Rules:
- Every visible text has a role (`docs/case-typography-roles.md`). One role = one size and one line height on each screen; a heading is larger than the text under it.
- The size depends on the window width: <630, 630–1079, ≥1080. One exception: on touch at 1080–1366 (landscape iPad) the large roles `cover` and `display` are 48, not 56 (№ 16; breakpoint `touch-wide`). The layout does not depend on touch.
- Sub-properties of a role (column «more»): the second line of the cover title (own family, 400 italic), the key words of a long phrase (Newsreader 400 italic), the number in a chapter title 700, the callout label 600.
- Small text is one number: `size.small` 14, taken by `body`, `code`, `ui`, `tag` and `chapter-num`; its line height is a share (1.5), never pixels, so 14 → 16 is one edit (№ 144).
- A large phrase (role `phrase`, № 145, rule of the home page): a short title stands in one weight, 600, with no change of style («Continuer à explorer.»); in a long phrase (lead, quote) the text is 600 and the key words are in the accent italic, at most one accent per sentence, the main one by its meaning (№ 146). The role `display` is left only to the footer.
- A tag (role `tag`): 14, plain letters, a pill `radius-pill` without outline; `surface-panel` on white, `surface-plate` on a photo.
- Hyphenation and non-breaking spaces are set by the build (`scripts/cases/typography.mjs`); the data has only ordinary spaces. Rules: `base/catalog.md`, section «Typography of the build».

<!-- gen:type -->
| role | typeface | <630 | 630–1079 | ≥1080, mouse | 1080–1366, touch | line height | weight | style | tracking | case | more |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `cover` | Host Grotesk | 32px | 48px | 56px | 48px | 1.2 | 700 | normal | -0.03em | none | line2-weight 400; line2-style italic; line2-family Newsreader, "Newsreader fallback", Georgia, serif; line2-tracking -0.01em; line2-axes "opsz" 18 |
| `display` | Host Grotesk | 32px | 48px | 56px | 48px | 1.2 | 400 | normal | -0.03em | none | key-weight 700; key-style normal |
| `phrase` | Host Grotesk | 32px | 48px | 56px | 48px | 1.2 | 600 | normal | -0.03em | none | key-family Newsreader, "Newsreader fallback", Georgia, serif; key-weight 400; key-style italic; key-tracking -0.01em; key-axes "opsz" 18 |
| `chapter` | Host Grotesk | 24px | 28px | 28px | 28px | 1.2 / 34px | 600 | normal | -0.03em | none | figure-weight 700 |
| `subheading` | Host Grotesk | 20px | 20px | 20px | 20px | 26px | 600 | normal | -0.03em | none | — |
| `chapter-num` | Host Grotesk | 14px | 14px | 14px | 14px | 18px | 400 | normal | normal | none | — |
| `cover-desc` | Host Grotesk | 16px | 20px | 20px | 20px | 1.5 | 400 | normal | -0.01em | none | — |
| `item-title` | Host Grotesk | 16px | 16px | 16px | 16px | 22px | 600 | normal | -0.01em | none | — |
| `body` | Host Grotesk | 14px | 14px | 14px | 14px | 1.5 | 400 | normal | -0.01em | none | label-weight 600 |
| `ui` | Host Grotesk | 14px | 14px | 14px | 14px | 1.3 | 400 | normal | normal | none | — |
| `caption` | Host Grotesk | 12px | 12px | 12px | 12px | 18px | 400 | normal | -0.01em | none | — |
| `label` | Host Grotesk | 12px | 12px | 12px | 12px | 18px | 400 | normal | 0.04em | uppercase | — |
| `tag` | Host Grotesk | 14px | 14px | 14px | 14px | 1.5 | 400 | normal | -0.01em | none | — |
| `code` | monospace | 14px | 14px | 14px | 14px | 1.5 | 400 | normal | normal | none | — |
| `logo` | Host Grotesk | 16px | 20px | 20px | 20px | 1.2 | 700 | normal | -0.02em | none | — |
| `logo-mark` | Host Grotesk | 0.45em | 0.45em | 0.45em | 0.45em | 1.4 | 400 | normal | normal | none | — |
| `ui-nav` | Host Grotesk | 12px | 14px | 14px | 14px | 1.3 | 400 | normal | normal | none | — |
| `card` | Host Grotesk | 24px | 24px | 24px | 24px | 1.2 | 700 | normal | -0.03em | none | — |
| `stat` | Host Grotesk | 16px | 16px | 16px | 16px | 22px | 600 | normal | -0.03em | none | — |
<!-- /gen -->

## Spacing

Every distance is a step of one scale. One relation = one role: after step 4.6б (Kamila 15-12) there are 30 roles of distances and paddings instead of 48.

<!-- gen:scale -->
| step | value | roles that take it |
| --- | --- | --- |
| `space.1` | 8px | `gap-inner-x`, `inset-plate`, `inset-pill-x`, `inset-nav-x`, `inset-control`, `gap-dock-tab`, `inset-sommaire-end`, `gap-tight`, `motion-scroll-top` |
| `space.2` | 16px | `gap-title`, `gap-cover-title`, `gap-row`, `inset-plate`, `inset-drawer-y`, `nav-top`, `inset-control`, `inset-action`, `inset-sommaire`, `inset-panel`, `media-dock-arrow`, `media-track-dot`, `motion-shift` |
| `space.3` | 24px | `gap-cover-title`, `gap-cover-tags`, `gap-nav`, `inset-action`, `gap-track`, `inset-panel` |
| `space.4` | 32px | `gap-list`, `gap-stack`, `media-tap-mark`, `media-nav-action`, `media-dock-tab`, `motion-pop-shift` |
| `space.5` | 40px | `motion-scroll-away` |
| `space.6` | 48px | `gap-block`, `media-dock-tab-min`, `media-bar` |
| `space.8` | 64px | `gap-block`, `media-dock-tab-min`, `media-play` |
| `space.9` | 72px | `nav-space` |
| `space.10` | 80px | `gap-section`, `media-cursor`, `motion-dock-end` |
| `space.16` | 128px | `gap-section`, `gap-chapter`, `media-swatch-height` |
| `space.20` | 160px | `media-sommaire-max`, `media-window-reserve` |
| `space.24` | 192px | `gap-chapter` |
| `space.25` | 200px | `motion-chapter-line` |
| `space.half` | 4px | `gap-inner`, `inset-pill-x`, `gap-nav`, `gap-dock-tab`, `motion-scroll-step` |
<!-- /gen -->

Three groups (check `spacing-groups`: the smallest outer distance is not smaller than the largest inner one):
- **Outer**: between blocks, chapters and at the end of the page: `gap-block` 48 / 64, `gap-section` 80 / 128, `gap-chapter` 128 / 192; the cards «Continuer» → the footer `gap-block`; the room under the navbar above the cover `nav-space` 72; the page edge `grid-margin`.
- **Inner**: paddings of plates and windows, row ↔ row and frame ↔ frame inside a block: `inset-panel` 16 / 24, `inset-plate` 8 / 16, `inset-drawer-y` 16, gutter `grid-gutter` 16 / 24, `gap-row` 16, `gap-track` 24, `gap-tight` 8, `gap-inner` 4, `gap-inner-x` 8.
- **Rhythm**: a pair inside one element: title → text `gap-title` 16, cover title → description `gap-cover-title` 16 / 24 (№ 103), text → list, table, grid `gap-list` 32, text → frame inside a block `gap-stack` 32, cover tags → title `gap-cover-tags` 24, frame → caption `gap-tight` 8.
- The navbar, the dock and the Sommaire keep their own paddings (`nav-top`, `inset-pill-x`, `inset-nav-x`, `gap-nav`, `inset-control`, `inset-action`, `inset-dock`, `gap-dock-tab`, `inset-sommaire`, `inset-sommaire-end`).
- Which distance stands between two blocks is decided by the base from the types of the two blocks (`base/layout/pairs.json`), not by the data.

<!-- gen:space -->
| role | value (from the narrow screen to the wide one) | where used |
| --- | --- | --- |
| `gap-title` | 16px | ai-episode, hero-reveal, layout/flow, next-cards, numbered-rows, palette-swatches, parts/drawer, principles-list, prompt-anatomy, quote, stat-grid, title-table, two-columns, video |
| `gap-cover-title` | 16px · 24px from 630 | hero-reveal |
| `gap-list` | 32px | ai-episode, footer, layout/flow, next-cards, numbered-rows, principles-list, prompt-anatomy, stat-bars, stat-grid, title-table, track, two-columns |
| `gap-row` | 16px | callout, hero-reveal, principles-list, prompt-anatomy, title-table |
| `gap-block` | 48px · 64px from 630 | hero-reveal, layout/flow, next-cards, two-columns |
| `gap-section` | 80px · 128px from 630 | layout/flow, video |
| `gap-chapter` | 128px · 192px from 630 | layout/flow |
| `nav-space` | 72px | footer, layout/page |
| `gap-inner` | 4px | ai-episode, chrome, footer, hero-reveal, motion, next-cards, parts/compare, prompt-anatomy |
| `gap-inner-x` | 8px | hero-reveal, motion, next-cards, parts/compare, prompt-anatomy |
| `gap-cover-tags` | 24px | footer, hero-reveal |
| `gap-stack` | 32px | ai-episode, prompt-anatomy, video |
| `inset-plate` | 8px · 16px from 500 | next-cards, parts/compare, prompt-anatomy |
| `inset-drawer-y` | 16px | parts/drawer |
| `nav-top` | 16px | chrome |
| `inset-pill-x` | 8px · 4px from 630 | chrome |
| `inset-nav-x` | calc(16px - 8px) · calc(32px - 8px) from 500 | chrome |
| `gap-nav` | 4px · 24px from 630 | chrome |
| `inset-control` | 8px · 16px from 630 | chrome |
| `inset-action` | 16px · 24px from 630 | chrome |
| `inset-dock` | 16px · 32px from 500 | chrome, footer |
| `gap-dock-tab` | 4px · 8px from 630 | chrome |
| `inset-sommaire` | 16px | chrome |
| `inset-sommaire-end` | 8px | chrome |
| `gap-tight` | 8px | ai-episode, chapter-title, footer, hero-reveal, layout/media, motion, next-cards, parts/drawer, stat-bars, track, two-columns |
| `gap-track` | 24px | track |
| `inset-panel` | 16px · 24px from 500 | code-box, parts/drawer, stat-grid |
<!-- /gen -->

## Grid and screens

- Always 12 columns (`grid-columns`), gutter `grid-gutter` 16 / 24 (24 from 500), margins `grid-margin` 16 / 32 (32 from 500). Each of these numbers is written once, in the group `grid` of the primitives (`gutter-phone`, `gutter`, `margin-phone`, `margin-tablet`, `margin-wide`; № 144); from 1080 a grid `grid-width` 960 wide in the centre.
- The grid «full width» is the variant `kc-grid--wide` of `base/layout/grid.css`: from 1080 margins `grid-margin-wide` 64 instead of 960 in the centre. It is for the home page; no case takes it.
- Two lanes: the media lane `grid-lane-media` is the whole grid; the text lane `grid-lane-text` is the whole grid below 500, 10 columns at 500–629, 8 columns from 630.
- The layout depends only on the window width (a landscape iPad at 1180 and 1366 gets the computer layout by itself). One place depends on the window height: the columns of the prompt anatomy (breakpoints `anatomy-5`, `anatomy-4`, `anatomy-3`).

<!-- gen:breakpoints -->
| name | where | what changes |
| --- | --- | --- |
| `phone` | width ≥ 500px | <500: margins 16, gutter 16, everything in 1 column (12 columns on every screen) |
| `compact` | width ≥ 630px | <630: phone sizes and large phone spacing |
| `two-col` | width ≥ 740px | ≥740: tables and logos go into 2–3 columns, compare on 12 columns |
| `ai` | width ≥ 1000px | ≥1000: AI episode, text 4 columns on the left, photo on the right |
| `desktop` | width ≥ 1080px | ≥1080: grid 960 in the centre |
| `touch-wide` | width 1080px–1366px, touch (pointer: coarse) | 1080–1366 on touch (pointer: coarse; landscape iPad 1180, 1194, 1366): large tablet text 48 (cover, «the largest») |
| `anatomy-5` | window height ≤ 688px | window height ≤688 (from 1080 wide): anatomy 7/5 |
| `anatomy-4` | window height ≤ 567px | window height ≤567: anatomy 8/4 (photo 386 × 482.5; 482.5 / 0.85 = 567.6) |
| `anatomy-3` | window height ≤ 447px | window height ≤447: anatomy 9/3 (photo 304 × 380; 380 / 0.85 = 447.1; the lab never has fewer than three columns) |
<!-- /gen -->

<!-- gen:grid -->
| role | value | where used |
| --- | --- | --- |
| `grid-columns` | 12 | home/blocks/projets, layout/grid |
| `grid-track` | minmax(0, 1fr) | ai-episode, home/blocks/apropos, home/blocks/projets, image-pair, image-row-3, layout/grid, logo-showcase, palette-swatches, principles-list, sequence, stat-bars, stat-grid, title-table, track, two-columns, video |
| `grid-gutter` | 16px · 24px from 500 | ai-episode, hero-reveal, image-pair, image-row-3, layout/flow, layout/grid, layout/page, logo-showcase, palette-swatches, principles-list, sequence, stat-bars, stat-grid, title-table, track, two-columns, video |
| `grid-margin` | 16px · 32px from 500 · auto from 1080 | chrome, layout/grid |
| `grid-margin-wide` | 16px · 32px from 500 · 64px from 1080 | layout/grid |
| `grid-width` | auto · 960px from 1080 | chrome, layout/grid |
| `grid-lane-text` | 1 / -1 · 2 / 12 from 500 · 3 / 11 from 630 | ai-episode, callout, chapter-intro, chapter-title, code-box, hero-reveal, layout/grid, logo-showcase, numbered-rows, principles-list, prompt-anatomy, stat-bars, stat-grid, subheading, text, title-table, track, two-columns |
| `grid-lane-media` | 1 / -1 | ai-episode, hero-reveal, image-full, image-pair, image-row-3, layout/grid, lead, logo-showcase, next-cards, palette-swatches, prompt-anatomy, quote, sequence, stat-grid, track, two-columns, video |
| `grid-passport` | repeat(8, minmax(0, 1fr)) | hero-reveal |
| `grid-passport-label` | 1 / 3 | hero-reveal |
| `grid-passport-value` | 3 / -1 | hero-reveal |
| `grid-anatomy-row` | 112px minmax(0, 1fr) | prompt-anatomy |
| `grid-ai-tabs` | repeat(2, minmax(0, 1fr)) · repeat(4, minmax(0, 1fr)) from 1000 | ai-episode |
| `grid-ai-copy` | 1 / 5 | ai-episode |
| `grid-ai-media` | 5 / -1 | ai-episode |
| `grid-anatomy-text-6` | 1 / 7 | prompt-anatomy |
| `grid-anatomy-media-6` | 7 / -1 | prompt-anatomy |
| `grid-anatomy-text-5` | 1 / 8 | prompt-anatomy |
| `grid-anatomy-media-5` | 8 / -1 | prompt-anatomy |
| `grid-anatomy-text-4` | 1 / 9 | prompt-anatomy |
| `grid-anatomy-media-4` | 9 / -1 | prompt-anatomy |
| `grid-anatomy-text-3` | 1 / 10 | prompt-anatomy |
| `grid-anatomy-media-3` | 10 / -1 | prompt-anatomy |
| `grid-refs` | repeat(3, minmax(0, 1fr)) | ai-episode |
| `grid-stack` | "stack" | home/page, parts/compare, video |
| `grid-nav` | 1 / -1 · 2 / 12 from 740 · 3 / 11 from 1080 | chrome |
| `grid-nav-pill` | auto minmax(0, 1fr) · minmax(0, 1fr) auto minmax(0, 1fr) from 630 | chrome, footer |
| `grid-sommaire` | 32px minmax(0, 1fr) | chrome |
| `grid-card` | 1 / -1 · span 6 from 500 · span 4 from 1080 | next-cards |
| `grid-lane-clips` | 1 / -1 · 3 / 11 from 630 | video |
| `grid-clip-cell` | span 3 | video |
<!-- /gen -->

## Lines, corners, focus

- Every line of the base is `line-width` 1 px (Kamila 14-12, № 40). Two state indicators are not lines: the dock strip `line-indicator-width` 3 px (№ 65) and the focus ring `focus-width` 2 px at `focus-offset` 2 px from the element, keyboard only (`:focus-visible`), one rule in `base/layout/page.css`.
- Three corners (№ 144): photos and videos `radius-media` 0, tags `radius-pill` 99, panels `radius-case` 4 (plates, code, swatches, bars, windows, navbar and its button). The circle `radius-round` stands on the stage dot, the play button, the slider handle and the cursor.
- A thin outline `line-width` 1 px in `line-subtle` inside the frame, only on a picture with a light edge; the build finds it (`scripts/cases/images.mjs`), the data has no field for it.
- No shadows, blur or filters in the base.

<!-- gen:lines -->
| role | value | where used |
| --- | --- | --- |
| `line-width` | 1px | ai-episode, callout, chrome, hero-reveal, layout/media, parts/compare, parts/drawer, principles-list, prompt-anatomy, title-table, track, two-columns |
| `line-indicator-width` | 3px | chrome |
| `radius-media` | 0px | ai-episode, hero-reveal, layout/media, next-cards, parts/compare, prompt-anatomy, video |
| `radius-pill` | 99px | hero-reveal, home/blocks/nav, home/blocks/projets, next-cards |
| `radius-case` | 4px | chrome, code-box, logo-showcase, palette-swatches, parts/compare, parts/drawer, prompt-anatomy, stat-bars, stat-grid |
| `radius-round` | 50% | home/page, motion, parts/compare, track, video |
| `focus-width` | 2px | home/page, layout/page, parts/compare |
| `focus-offset` | 2px | layout/page, parts/compare |
<!-- /gen -->

## Media and sizes

Frame proportions, logo sizes, bar height, sizes of the navbar and the dock, the layer above the page. Which file in which proportion stands on which screen is decided by one rule of the block (`scripts/cases/media.mjs`, `base/layout/media.json`); the data holds only the picture, its alt and its caption.

<!-- gen:media -->
| role | value | where used |
| --- | --- | --- |
| `media-fill` | 100% | ai-episode, hero-reveal, home/blocks/hero, home/blocks/projets, home/page, image-full, image-pair, image-row-3, motion, next-cards, palette-swatches, parts/compare, parts/drawer, prompt-anatomy, sequence, stat-bars, video |
| `media-focus` | 50% 35% | hero-reveal, image-row-3 |
| `media-logo-frame` | 16 / 7 · 4 / 3 from 740 | logo-showcase |
| `media-logo-vertical` | 37% · 46% from 1080 | logo-showcase |
| `media-logo-horizontal` | 70% · 86.4% from 1080 | logo-showcase |
| `media-logo-symbol` | 13% · 15.8% from 1080 | logo-showcase |
| `media-swatch-height` | 128px | palette-swatches |
| `media-cover` | 4 / 5 · 16 / 9 from 500 | hero-reveal |
| `media-drawer-width` | 560px | parts/drawer |
| `media-tap` | 44px | chrome, footer, home/page, parts/compare, parts/drawer |
| `media-tap-mark` | 32px | home/page, parts/drawer |
| `media-episode-phone` | 3 / 4 | ai-episode |
| `media-compare-start` | 50% | parts/compare |
| `media-nav-action` | 32px · 44px from 630 | chrome |
| `media-dock-tab` | 32px · 44px from 630 | chrome |
| `media-dock-tab-min` | 48px · 64px from 630 | chrome |
| `media-dock-arrow` | 12px · 16px from 630 | chrome |
| `media-sommaire-width` | 304px | chrome |
| `media-footer` | 100svh | footer |
| `media-sommaire-max` | calc(100svh - 160px) | chrome |
| `media-window-reserve` | 160px | motion |
| `media-nav-shift` | 0 -100% | chrome |
| `media-turn` | 0.5turn | chrome |
| `media-progress` | 0 | chrome |
| `media-card` | 4 / 3 | next-cards |
| `media-layer` | 520 | chrome, home/blocks/nav |
| `media-defer-ahead` | 100% 0px | footer, load, next-cards |
| `media-track-dot` | 16px | track |
| `media-bar` | 48px | stat-bars |
| `media-plate-soft` | 0% | parts/compare |
| `media-edge-offset` | calc(-1 * 1px) | layout/media |
| `media-video-link` | 16 / 9 | video |
| `media-video-inline` | 9 / 16 | video |
| `media-video-loop` | 1 / 1 | video |
| `media-play` | 64px | video |
| `media-hidden` | 1px | chapter-title, home/page |
| `media-hidden-clip` | inset(50%) | chapter-title, home/page |
| `media-cursor` | 80px | motion |
<!-- /gen -->

## Motion

The old rule here was «only the carousel moves». Now motion is one rule of the base for the three cases: variant D of the lab (accepted by Kamila 13-12), built at step 4.7; the cursor and the stages accepted by Kamila 21-12. Code: `base/motion/` (style and script), numbers: the `--motion-*` tokens.

Rules:
- **Once and without layout shift.** Only opacity, translation, scale and clipping change; the layout does not move (scroll CLS 0). An element appears once, when it reaches the line `motion-reveal-line` 75 % of the window height. The first screen is not hidden.
- **Everything visible at once** with «reduce motion», in print and without the script. The hidden state exists only while the script holds the element.
- **The block type decides where things move**: palette, frame series, bars, number tiles, large text, stages, the first slider of the page, the «Continuer» cards. The data may mark a single photo or list with the word `accent` (list of words: `base/motion/accent.mjs` and `base/catalog.md`, section «Accents»); the data holds no durations or numbers.
- **Techniques:**
  - in turn (`sequence`): the element rises by `motion-shift` 16 over `motion-sequence` 500; the step between elements by block type: `motion-step-palette` 120, `motion-step-sequence` 90, `motion-step-list` 180, `motion-step-list-summary` 150, `motion-step-list-process` 250, `motion-step-row` 200, `motion-step-pair` 250;
  - mask (`mask`): the photo opens from left to right over `motion-mask` 1000;
  - settle (`settle`): the photo returns to its size from `motion-settle-scale` 1.15 over `motion-settle` 1600;
  - fill (`fill`): the bar fills from the left over `motion-fill` 1100, step `motion-step-bars` 600;
  - pop (`pop`): the tile rises by `motion-pop-shift` 32 from `motion-pop-scale` 0.95 over `motion-pop` 550, step `motion-step-stats` 120;
  - follow the scroll (`follow`): the words of the large text light up between `motion-follow-start` 90 % and `motion-follow-end` 35 % of the window height, dimness `motion-follow-dim` 0.5, in both directions;
  - stages (`track`): light up in turn with the scroll, starting at `motion-track-start` 80 % over a path of `motion-track-span` 30 % of the window; a stage not yet reached is paler (`motion-track-dim` 0.82); in both directions (№ 124);
  - nudge of the first slider: once, when it is on screen; a touch, a click or a key stops it (`motion-nudge` 1900);
  - mouse hover: a photo with `accent` `zoom` grows to `motion-zoom-scale` 1.05 over `motion-zoom` 300; the picture of a «Continuer» card to `motion-hover-scale` 1.03 over `motion-hover` 400; the play circle turns grey over `motion-state` 240;
  - state change over `motion-state` 240: the navbar hides and returns, an AI episode appears after a tab is chosen.
- **Cursor** (mouse and trackpad only): a white circle `media-cursor` 80 with a caption in the role `label`, 12 below and to the right of the arrow (`gap-tight` 8 + `gap-inner` 4), appears over `motion-cursor` 120. Over the cover «SCROLL», while the page is scrolled no more than `motion-scroll-away` 40; a click scrolls by the window height minus `media-window-reserve` 160. Over a «Continuer» card «VOIR» / «VIEW». The cursor is only a picture: the screen reader does not read it, clicks pass through it (№ 123, 126).
- **Navbar and dock** (every threshold a token since step 4.7г, № 127): the navbar hides when scrolling down more than `motion-scroll-step` 4 and returns when scrolling up; at the very top (up to `motion-scroll-top` 8) it is always visible. The dock appears after `motion-dock-show` 45 % of the window height and leaves when the «Continuer» cards have risen into the window by `motion-dock-end` 80. A chapter is current when its top is above `motion-chapter-line` 200 from the top of the window (number on the tab, Sommaire item, language link). The Sommaire closes after a scroll of more than `motion-scroll-away` 40 and is no taller than the window minus `media-window-reserve` 160 (`media-sommaire-max`).
- Curves and steps are kept as in the lab (6 curves, 9 «in turn» steps); reducing them is a separate step after 4.9 (№ 118, plan section 5).

<!-- gen:motion -->
| role | value | where used |
| --- | --- | --- |
| `motion-state` | 240ms | ai-episode, chrome, video |
| `motion-ease` | cubic-bezier(0.2, 0, 0, 1) | ai-episode, chrome, next-cards, video |
| `motion-hover` | 400ms | next-cards |
| `motion-hover-scale` | 1.03 | next-cards |
| `motion-zoom` | 300ms | motion |
| `motion-zoom-scale` | 1.05 | home/blocks/projets, motion |
| `motion-ease-hover` | ease | motion |
| `motion-mask` | 1000ms | motion |
| `motion-mask-from` | inset(0 100% 0 0) | motion |
| `motion-mask-to` | inset(0) | motion |
| `motion-ease-in-out` | cubic-bezier(0.65, 0, 0.35, 1) | motion |
| `motion-settle` | 1600ms | motion |
| `motion-settle-scale` | 1.15 | motion |
| `motion-ease-out` | cubic-bezier(0.165, 0.84, 0.44, 1) | motion |
| `motion-sequence` | 500ms | motion |
| `motion-fill` | 1100ms | motion |
| `motion-fill-from` | 0 1 | motion |
| `motion-pop` | 550ms | motion |
| `motion-pop-fade` | 300ms | motion |
| `motion-ease-fade` | ease-out | motion |
| `motion-ease-pop` | cubic-bezier(0.34, 1.25, 0.64, 1) | motion |
| `motion-pop-scale` | 0.95 | motion |
| `motion-step-palette` | 120ms | palette-swatches |
| `motion-step-list` | 180ms | principles-list |
| `motion-step-list-summary` | 150ms | principles-list |
| `motion-step-list-process` | 250ms | principles-list |
| `motion-step-sequence` | 90ms | sequence |
| `motion-step-row` | 200ms | image-row-3 |
| `motion-step-pair` | 250ms | image-pair |
| `motion-step-bars` | 600ms | stat-bars |
| `motion-step-stats` | 120ms | stat-grid |
| `motion-order` | 0 | image-pair, image-row-3, motion, palette-swatches, principles-list, sequence, stat-bars, stat-grid |
| `motion-reveal-line` | 75% | motion |
| `motion-follow-start` | 90% | motion |
| `motion-follow-end` | 35% | motion |
| `motion-follow-dim` | 0.5 | motion |
| `motion-follow` | 1 | motion |
| `motion-track-start` | 80% | motion |
| `motion-track-span` | 30% | motion |
| `motion-track-dim` | 0.82 | motion |
| `motion-track-state` | 250ms | motion |
| `motion-track` | 1 | motion |
| `motion-nudge-wait` | 300ms | motion |
| `motion-nudge-out` | 500ms | motion |
| `motion-nudge-back` | 1300ms | motion |
| `motion-nudge` | 1900ms | motion |
| `motion-nudge-left` | 30% | motion |
| `motion-nudge-right` | 70% | motion |
| `motion-nudge-top` | 55% | motion |
| `motion-nudge-bottom` | 40% | motion |
| `motion-scroll-settle` | 300ms | chrome |
| `motion-jump-lock` | 1000ms | chrome |
| `motion-shift` | 16px | motion |
| `motion-pop-shift` | 32px | motion |
| `motion-cursor` | 120ms | motion |
| `motion-scroll-away` | 40px | chrome, motion |
| `motion-scroll-step` | 4px | chrome |
| `motion-scroll-top` | 8px | chrome |
| `motion-chapter-line` | 200px | chrome |
| `motion-dock-show` | 45% | chrome |
| `motion-dock-end` | 80px | chrome |
<!-- /gen -->

## Footer

One shared part of every page (`base/footer/`, texts and links in `content/cases-base/footer.json`), as the navbar and the dock: a new look or a new text changes only there. **The look is the old footer of the site, on purpose** (Kamila 22-12, No 136): a new one is designed together with the new home page and replaces it here.

- A black screen across the window (`surface-footer`), as high as the window (`media-footer`), with the moving curtain under the text. The curtain is the file of the home page (`curtain-cloth.js`, three.js from esm.sh), copied by the build to `media/footer/`; it loads only near the footer and closes with the scroll. With «reduce motion» it does not wave; without the network the footer is plain black.
- Top: the phrase and the e-mail in the role `display` (400 and 700, upright since 27-12), under the navbar. Bottom: contacts in `body`, legal links in `caption`, colour `text-on-dark-muted`; from 1080 the links in the middle of the row, below 1080 under the contacts.
- It stands on the edge of the window (`inset-dock`), not on the grid of the case.
- A legal link opens its text in the side window `base/parts/drawer/`.
- The dock is already gone when the footer comes: it leaves with the «Continuer» cards (`motion-dock-end`).

## What the base does not have

- `!important`, `style=` in the markup, numbers and colours outside the tokens, fonts from Google (check `css-check`); links to files of the old site (`old-site-check`); `support.js`, `x-dc` and lab code (no check of its own: a search of the branch at acceptance, plan section 7, point 3).
- Layout fields in the case data (`span`, `ratio`, `tone`, `layout` and others): the JSON holds only content and the variant name as a word (`case-json-check`).
- Shadows, the side menu `split`, blocks only from `example`.
