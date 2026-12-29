---
name: Kamila Comme — case pages, new base
description: A neutral frame, one navbar and one bordeaux footer on every page; the work on the page carries the colour. Generated from base/tokens.css (node scripts/cases/tools/docs-check.mjs --write).
colors:
  text-default: "#222022"
  text-muted: "#5c575c"
  surface-page: "#ffffff"
  surface-panel: "#f6f4f6"
  line-subtle: "#e6e0e6"
  line-callout: "#5c575c"
  line-active: "#222022"
  backdrop: "rgba(8, 8, 10, 0.72)"
  surface-plate: "#ffffff"
  surface-dock: "#222022"
  text-on-dark: "#ffffff"
  line-progress: "#222022"
  focus-ring: "#222022"
  bar-base: "#b0e5fd"
  bar-accent: "#f589ea"
  plate-on-dark: "#ffffff"
  plate-on-light: "#222022"
  plate-on-dark-soft: "#e6e0e6"
  plate-on-light-soft: "#5c575c"
  surface-deep: "#4b0f1d"
  text-bright: "#fdb4f5"
  tone-peach: "#ffd2a6"
  tone-peach-ink: "#4a1f06"
  tone-sky: "#a9dffb"
  tone-sky-ink: "#17324d"
  tone-coral: "#ff6a4d"
  tone-coral-ink: "#2b0a10"
  tone-mint: "#c9f7d9"
  tone-mint-ink: "#0c4a37"
  tone-pink: "#fdb4f5"
  tone-pink-ink: "#4b0f1d"
  text-on-dark-muted: "#bdb7bd"
typography:
  large:
    fontFamily: "Host Grotesk, Host Grotesk fallback, system-ui, sans-serif"
    fontSize: "56px"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "-0.01em"
  medium:
    fontFamily: "Host Grotesk, Host Grotesk fallback, system-ui, sans-serif"
    fontSize: "28px"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.01em"
  subheading:
    fontFamily: "Host Grotesk, Host Grotesk fallback, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.01em"
  cover-desc:
    fontFamily: "Host Grotesk, Host Grotesk fallback, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Host Grotesk, Host Grotesk fallback, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "-0.01em"
  item-title:
    fontFamily: "Host Grotesk, Host Grotesk fallback, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 600
    lineHeight: 1.5
    letterSpacing: "-0.01em"
  small:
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
  contact:
    fontFamily: "Host Grotesk, Host Grotesk fallback, system-ui, sans-serif"
    fontSize: "56px"
    fontWeight: 600
    lineHeight: 0.9
    letterSpacing: "-0.01em"
rounded:
  media: "0px"
  pill: "99px"
  case: "0px"
  round: "50%"
  contact: "99em"
spacing:
  space-1: "8px"
  space-2: "16px"
  space-3: "24px"
  space-4: "32px"
  space-5: "40px"
  space-6: "48px"
  space-8: "64px"
  space-10: "80px"
  space-11: "88px"
  space-12: "96px"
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

The site is the frame, the work is the wall. The frame (text, plates, navbar, dock) is neutral and quiet: white, light grey, graphite. The colour on the page is the colour of the projects. The frame has colour in one place only, the footer, the same as on the home page: bordeaux with pink text and the contact plates. The result bar in the bars block (`bar-accent`) is pink too: it is case data, not decoration.

The tone is calm, precise, a little playful: Host Grotesk for headings and text, Newsreader italic for the accents (the second line of the cover title, the key words of a long phrase), large pauses between chapters, nothing casts a shadow.

## How the base works

- **One source of numbers.** `base/tokens.json` → the script `scripts/cases/tools/build-tokens.mjs` → `base/tokens.css`. `tokens.css` is never edited by hand.
- **Two layers.** Primitives (`--p-…`: palette, size scale, spacing scale, motion numbers) are taken only by roles. Blocks, navbar, dock and motion take only roles (`--text-default`, `--gap-block`, `--motion-mask` …). The look changes in one place, and every case changes with it.
- **One set of rules, no crutches** (Kamila 21-12). A new number is first looked for among the accepted rules: the same value with the same meaning is the same role or the same step of the scale. A separate token «for one thing» only when no shared rule exists.
- **Palette and roles** (Kamila 21-12). The palette is the full palette of the brand, even the unused colours: four families of 9 steps (`neutral`, `pink`, `blue`, `lemon`, 100–900), `white`, `black` (the same value as `neutral-900`) and `bg-light`, exactly as in `_ds/…/tokens/colors.css` (№ 129), plus `ink-72`, the dimming under the «Prompt» window, and since 27-12 (№ 144) the pairs «background / text» of the home page: `peach`, `sky`, `coral`, `mint` with their `-ink`, `pink-500` with `bordeaux` and back. The field `pair` of a colour in `tokens.json` names the colour of the text on it; the build checks that it exists. The values are never rounded. A page takes only colours that have a role. New content that needs a colour first gets a role.
- **Recording differences** (Kamila 13-12). Any value that differs between screens or from the 12-12 catalogue is recorded with the date, the reason and the decision in `docs/catalog-vs-lab.md` and in the `usage` of the token in `tokens.json`; a token that is not in the catalogue is also listed under `added` in `scripts/cases/tools/catalog-deviations.json`.
- **Checks.** `tokens-catalog-check` (values of the 12-12 catalogue: 153 of 153 equal), `token-usage-check` (every role is used; unused palette colours are listed, this is not an error), `css-check` (no numbers or colours outside the tokens in the CSS of the base, no `!important`), `motion-check` (durations and curves only from tokens), `what-changed` (`npm run case:changed`: builds, compares every block of the 6 pages with the last commit on 1440, 834 and 390 and names only the blocks and pages that changed), `docs-check` (this document and the catalogue match the code; part of `scripts/cases/tools/run-checks.mjs`).

<!-- gen:counts -->
The tables below are written by the script `node scripts/cases/tools/docs-check.mjs --write` from `base/tokens.css`; do not edit them by hand. Now 156 primitives (49 colours, 15 steps of the spacing scale, 51 of motion) and 270 role variables (9 text roles with their sub-properties, 30 distances and paddings including the gutter and the grid margin, 27 of the grid, 42 of media and sizes, 63 of motion).
<!-- /gen -->

## Colours

Rules:
- Text has two colours: `text-default` (graphite) and `text-muted` (grey for secondary text). No text is lighter than the grey.
- Page background `surface-page` (white), grey plates and windows `surface-panel`, white plates on photos and the cursor circle `surface-plate`, the plate of the navbar `surface-page`, the dark tab of the dock `surface-dock` with the text `text-on-dark`.
- Lines: ordinary `line-subtle`, selected and active `line-active`, the callout line `line-callout`, the read part of the dock strip `line-progress`.
- Pink in a case: only the result bar `bar-accent`; the other bars are `bar-base` (blue).
- The footer and the first screen of the home page stand on `surface-deep` (bordeaux) with the text in `text-bright` (pink) and the last line in `text-on-dark`. The contact plates and the folders of «À propos» take the pairs `tone-…` / `tone-…-ink` (`base/parts/tone/`); the data names a pair by one word.
- The focus ring `focus-ring` is graphite, not pink; on the dark footer it takes `text-on-dark`.
- The «Avant / Après» plates and the handle of the slider take their colour from the brightness of their picture: `plate-on-dark`, `plate-on-light`. Variant B (`plate-on-dark-soft`, `plate-on-light-soft`) is switched on by one token, `media-plate-soft`; it is 0 % now, that is variant A, as Kamila decided (№ 79).
- The dimming under the «Prompt» window: `backdrop`.

### Palette (primitives)
<!-- gen:palette -->
| colour | value | source | roles that take it |
| --- | --- | --- | --- |
| `white` | #ffffff | 12-12 catalogue | `surface-page`, `surface-plate`, `text-on-dark`, `plate-on-dark` |
| `black` | #222022 | full brand palette | no role (stays in the palette, Kamila 21-12) |
| `bg-light` | #fffafe | full brand palette | no role (stays in the palette, Kamila 21-12) |
| `neutral-100` | #fdfcfd | full brand palette | no role (stays in the palette, Kamila 21-12) |
| `neutral-200` | #f6f4f6 | 12-12 catalogue | `surface-panel` |
| `neutral-300` | #f2eef2 | 12-12 catalogue | no role (stays in the palette, Kamila 21-12) |
| `neutral-400` | #e6e0e6 | 12-12 catalogue | `line-subtle`, `plate-on-dark-soft` |
| `neutral-500` | #d6d1d6 | full brand palette | no role (stays in the palette, Kamila 21-12) |
| `neutral-600` | #bdb7bd | full brand palette | `text-on-dark-muted` |
| `neutral-700` | #9e9a9e | 12-12 catalogue | no role (stays in the palette, Kamila 21-12) |
| `neutral-800` | #5c575c | 12-12 catalogue | `text-muted`, `line-callout`, `plate-on-light-soft` |
| `neutral-900` | #222022 | 12-12 catalogue | `text-default`, `line-active`, `surface-dock`, `line-progress`, `focus-ring`, `plate-on-light` |
| `pink-100` | #fff5fe | full brand palette | no role (stays in the palette, Kamila 21-12) |
| `pink-200` | #ffebfd | 12-12 catalogue | no role (stays in the palette, Kamila 21-12) |
| `pink-300` | #ffdcfb | full brand palette | no role (stays in the palette, Kamila 21-12) |
| `pink-400` | #fecdf9 | full brand palette | no role (stays in the palette, Kamila 21-12) |
| `pink-500` | #fdb4f5 | 12-12 catalogue | `text-bright`, `tone-pink` |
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
| `bordeaux` | #4b0f1d | added by the base | `surface-deep`, `tone-pink-ink` |
| `peach` | #ffd2a6 | added by the base | `tone-peach` |
| `peach-ink` | #4a1f06 | added by the base | `tone-peach-ink` |
| `sky` | #a9dffb | added by the base | `tone-sky` |
| `sky-ink` | #17324d | added by the base | `tone-sky-ink` |
| `coral` | #ff6a4d | added by the base | `tone-coral` |
| `coral-ink` | #2b0a10 | added by the base | `tone-coral-ink` |
| `mint` | #c9f7d9 | added by the base | `tone-mint` |
| `mint-ink` | #0c4a37 | added by the base | `tone-mint-ink` |
<!-- /gen -->

### Colour roles
<!-- gen:colourRoles -->
| role | colour | value | where used |
| --- | --- | --- | --- |
| `text-default` | `neutral-900` | #222022 | ai-episode, callout, chapter-title, code-box, dock, hero-reveal, home/page, layout/page, lead, lost, motion, nav, numbered-rows, palette-swatches, parts/compare, parts/drawer, parts/tag, principles-list, prompt-anatomy, quote, stat-bars, stat-grid, subheading, title-table, track, two-columns, video |
| `text-muted` | `neutral-800` | #5c575c | ai-episode, chapter-intro, chapter-title, dock, hero-reveal, home/blocks/projets, layout/media, legal, lost, nav, next-cards, numbered-rows, principles-list, prompt-anatomy, quote, stat-bars, stat-grid, text, title-table, track, two-columns, video |
| `surface-page` | `white` | #ffffff | dock, home/page, layout/page, nav, parts/drawer |
| `surface-panel` | `neutral-200` | #f6f4f6 | ai-episode, code-box, dock, hero-reveal, logo-showcase, next-cards, parts/compare, parts/drawer, parts/tag, prompt-anatomy, stat-bars, stat-grid, video |
| `line-subtle` | `neutral-400` | #e6e0e6 | ai-episode, dock, hero-reveal, layout/media, motion, parts/drawer, principles-list, prompt-anatomy, title-table, track, two-columns |
| `line-callout` | `neutral-800` | #5c575c | callout |
| `line-active` | `neutral-900` | #222022 | ai-episode, motion, track |
| `backdrop` | `ink-72` | rgba(8, 8, 10, 0.72) | parts/drawer |
| `surface-plate` | `white` | #ffffff | motion, parts/tag, video |
| `surface-dock` | `neutral-900` | #222022 | dock |
| `text-on-dark` | `white` | #ffffff | dock, footer, home/blocks/hero, home/page, lost, nav, parts/compare |
| `line-progress` | `neutral-900` | #222022 | dock |
| `focus-ring` | `neutral-900` | #222022 | layout/page, parts/compare |
| `bar-base` | `blue-300` | #b0e5fd | stat-bars |
| `bar-accent` | `pink-600` | #f589ea | stat-bars |
| `plate-on-dark` | `white` | #ffffff | parts/compare |
| `plate-on-light` | `neutral-900` | #222022 | parts/compare |
| `plate-on-dark-soft` | `neutral-400` | #e6e0e6 | parts/compare |
| `plate-on-light-soft` | `neutral-800` | #5c575c | parts/compare |
| `surface-deep` | `bordeaux` | #4b0f1d | footer, home/page, nav |
| `text-bright` | `pink-500` | #fdb4f5 | footer, home/page |
| `tone-peach` | `peach` | #ffd2a6 | parts/tone |
| `tone-peach-ink` | `peach-ink` | #4a1f06 | parts/tone |
| `tone-sky` | `sky` | #a9dffb | parts/tone |
| `tone-sky-ink` | `sky-ink` | #17324d | parts/tone |
| `tone-coral` | `coral` | #ff6a4d | parts/tone |
| `tone-coral-ink` | `coral-ink` | #2b0a10 | parts/tone |
| `tone-mint` | `mint` | #c9f7d9 | parts/tone |
| `tone-mint-ink` | `mint-ink` | #0c4a37 | parts/tone |
| `tone-pink` | `pink-500` | #fdb4f5 | parts/tone |
| `tone-pink-ink` | `bordeaux` | #4b0f1d | parts/tone |
| `text-on-dark-muted` | `neutral-600` | #bdb7bd | footer, nav |
<!-- /gen -->

## Text

Two typefaces, own woff2 files (Host Grotesk and Newsreader, variable, OFL 1.1 licence, latin files of `@fontsource-variable`), no Google; the same as on the home page (Kamila 27-12, № 144). Host Grotesk draws headings and text; Newsreader italic (`opsz` 18, tracking −1 %) the second line of the cover title and the key words of a long phrase (№ 145); its file is drawn at `size-adjust` 114 % (`sizeAdjust` of `fontFiles`, one place), so its small letters are as high as those of Host Grotesk (№ 146). While a file loads, the text is drawn in its «fallback»: a font of the device adjusted to the width, so lines do not jump (№ 120). The arrow → comes from a second small file of Host Grotesk, loaded only where it stands. A third typeface only for code: the system monospace, no file (role `code`).

Rules:
- Every visible text has a role (`docs/case-typography-roles.md`). One role = one size and one line height on each screen; a heading is larger than the text under it.
- The size depends on the window width: <630, 630–1079, ≥1080, ≥1800 (№ 151). One exception: on touch at 1080–1366 (landscape iPad) the role `large` is 48, not 56 (№ 16; breakpoint `touch-wide`). The layout does not depend on touch.
- One scale for the home page and the cases (№ 151, 153): `large`, `medium`, `subheading`, `cover-desc`, `body`, `small`. The home page has one size of its own, the name on its first screen (`home-size-name`).
- Sub-properties of a role (column «more»): `accent-*` of `large`, the italic of the second line of a cover and of the key words of a long phrase (Newsreader 400 italic); the label of a callout and of a palette field 600.
- Letters stand closer by one number everywhere, −1 % (№ 151); only code has none.
- Text that is read is the role `body`: 16, from 1800 18; `item-title` takes its size. Service text (menu, tags, captions, chapter numbers, labels, tabs, the last line of the page) is the role `small`: 14, from 1800 16; `code` takes its size. No other step between them; each number stands once (№ 153). Their line height is a share (1.5), never pixels.
- A large phrase (role `large`, № 145, rule of the home page): a short title stands in one weight, 600, with no change of style («Continuer à explorer.»); in a long phrase (lead, quote) the text is 600 and the key words are in the accent italic, at most one accent per sentence, the main one by its meaning (№ 146). The role `display` is left only to the footer.
- A tag (`base/parts/tag/`, one part for the cover, the cards «Continuer» and the cards of the home page; № 151): role `small`, a pill `radius-pill` without outline, 4 above and below (`gap-inner`), 12 at the sides (`inset-tag-x`); `surface-panel` on white, `surface-plate` on a photo. Tags stand in one line; one that does not fit is not seen.
- Hyphenation and non-breaking spaces are set by the build (`scripts/cases/typography.mjs`); the data has only ordinary spaces. Rules: `base/catalog.md`, section «Typography of the build».

<!-- gen:type -->
| role | typeface | <630 | 630–1079 | 1080–1799, mouse | ≥1800 | 1080–1366, touch | line height | weight | style | tracking | more |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `large` | Host Grotesk | 32px | 48px | 56px | 72px | 48px | 1.1 | 600 | normal | -0.01em | accent-family Newsreader, "Newsreader fallback", Georgia, serif; accent-weight 400; accent-style italic; accent-tracking -0.01em; accent-axes "opsz" 18; optical -0.055em |
| `medium` | Host Grotesk | 24px | 28px | 28px | 32px | 28px | 1.2 | 600 | normal | -0.01em | — |
| `subheading` | Host Grotesk | 20px | 20px | 20px | 24px | 20px | 1.2 | 600 | normal | -0.01em | — |
| `cover-desc` | Host Grotesk | 16px | 20px | 20px | 24px | 20px | 1.5 | 400 | normal | -0.01em | — |
| `body` | Host Grotesk | 16px | 16px | 16px | 18px | 16px | 1.5 | 400 | normal | -0.01em | label-weight 600 |
| `item-title` | Host Grotesk | 16px | 16px | 16px | 18px | 16px | 1.5 | 600 | normal | -0.01em | — |
| `small` | Host Grotesk | 14px | 14px | 14px | 16px | 14px | 1.5 | 400 | normal | -0.01em | — |
| `code` | monospace | 14px | 14px | 14px | 16px | 14px | 1.5 | 400 | normal | normal | — |
| `contact` | Host Grotesk | min(24px, (100vw - 2 * 16px) / 13) | 48px | 56px | 72px | 48px | 0.9 | 600 | normal | -0.01em | — |
<!-- /gen -->

## Spacing

Every distance is a step of one scale. One relation = one role: after step 4.6б (Kamila 15-12) there are 30 roles of distances and paddings instead of 48.

<!-- gen:scale -->
| step | value | roles that take it |
| --- | --- | --- |
| `space.1` | 8px | `gap-inner-x`, `inset-plate`, `inset-control`, `gap-dock-tab`, `inset-sommaire-end`, `gap-tight`, `inset-tag-x`, `inset-nav-name`, `motion-nav-plate` |
| `space.2` | 16px | `gap-title`, `gap-cover-title`, `gap-row`, `inset-plate`, `inset-drawer-y`, `inset-control`, `inset-sommaire`, `inset-panel`, `inset-nav`, `media-dock-arrow`, `media-track-dot`, `motion-shift` |
| `space.3` | 24px | `gap-cover-title`, `gap-cover-tags`, `gap-track`, `inset-panel`, `inset-nav-name`, `inset-nav-action` |
| `space.4` | 32px | `gap-list`, `gap-stack`, `media-tap-mark`, `media-dock-tab`, `motion-pop-shift` |
| `space.5` | 40px | `media-nav-item`, `motion-scroll-away` |
| `space.6` | 48px | `gap-block`, `media-dock-tab-min`, `media-bar` |
| `space.8` | 64px | `gap-block`, `media-dock-tab-min`, `media-play` |
| `space.10` | 80px | `gap-section`, `media-cursor`, `motion-dock-end` |
| `space.11` | 88px | `page-top` |
| `space.12` | 96px | `page-top` |
| `space.16` | 128px | `gap-section`, `gap-chapter`, `media-swatch-height` |
| `space.20` | 160px | `media-sommaire-max`, `media-window-reserve` |
| `space.24` | 192px | `gap-chapter`, `media-lost` |
| `space.25` | 200px | `motion-chapter-line` |
| `space.half` | 4px | `gap-inner`, `gap-dock-tab`, `inset-tag-x`, `inset-nav-name` |
<!-- /gen -->

Three groups (check `spacing-groups`: the smallest outer distance is not smaller than the largest inner one):
- **Outer**: between blocks, chapters and at the end of the page: `gap-block` 48 / 64, `gap-section` 80 / 128, `gap-chapter` 128 / 192; the cards «Continuer» → the footer `gap-block`; the room under the navbar `page-top` 88 / 96 (cases and home page); the page edge `grid-margin`.
- **Inner**: paddings of plates and windows, row ↔ row and frame ↔ frame inside a block: `inset-panel` 16 / 24, `inset-plate` 8 / 16, `inset-drawer-y` 16, gutter `grid-gutter` 16 / 24 / 32, `gap-row` 16, `gap-track` 24, `gap-tight` 8, `gap-inner` 4, `gap-inner-x` 8, `inset-tag-x`.
- **Rhythm**: a pair inside one element: title → text `gap-title` 16, cover title → description `gap-cover-title` 16 / 24 (№ 103), text → list, table, grid `gap-list` 32, text → frame inside a block `gap-stack` 32, cover tags → title `gap-cover-tags` 24, frame → caption `gap-tight` 8.
- The navbar, the dock and the Sommaire keep their own paddings (`inset-nav`, `inset-nav-action`, `inset-control`, `inset-dock`, `gap-dock-tab`, `inset-sommaire`, `inset-sommaire-end`).
- Which distance stands between two blocks is decided by the base from the types of the two blocks (`base/layout/pairs.json`), not by the data.

<!-- gen:space -->
| role | value (from the narrow screen to the wide one) | where used |
| --- | --- | --- |
| `gap-title` | 16px | ai-episode, hero-reveal, home/blocks/hero, home/blocks/projets, layout/flow, next-cards, numbered-rows, palette-swatches, parts/drawer, principles-list, prompt-anatomy, quote, stat-grid, title-table, track, two-columns, video |
| `gap-cover-title` | 16px · 24px from 630 | hero-reveal |
| `gap-list` | 32px | ai-episode, home/blocks/hero, home/page, layout/flow, legal, lost, next-cards, numbered-rows, principles-list, prompt-anatomy, stat-bars, stat-grid, title-table, track, two-columns |
| `gap-row` | 16px | callout, hero-reveal, principles-list, prompt-anatomy, title-table |
| `gap-block` | 48px · 64px from 630 | footer, hero-reveal, home/blocks/apropos, home/blocks/projets, layout/flow, lost, next-cards, two-columns |
| `gap-section` | 80px · 128px from 630 | home/page, layout/flow, video |
| `gap-chapter` | 128px · 192px from 630 | layout/flow |
| `gap-inner` | 4px | ai-episode, motion, parts/tag |
| `gap-inner-x` | 8px | motion |
| `gap-cover-tags` | 24px | hero-reveal |
| `gap-stack` | 32px | ai-episode, prompt-anatomy, video |
| `inset-plate` | 8px · 16px from 500 | home/blocks/projets, next-cards, parts/compare, prompt-anatomy |
| `inset-drawer-y` | 16px | parts/drawer |
| `inset-control` | 8px · 16px from 630 | dock |
| `inset-dock` | 16px · 32px from 500 | dock |
| `gap-dock-tab` | 4px · 8px from 630 | dock |
| `inset-sommaire` | 16px | dock |
| `inset-sommaire-end` | 8px | dock |
| `gap-tight` | 8px | ai-episode, chapter-title, footer, home/blocks/projets, layout/media, legal, lost, motion, nav, next-cards, parts/drawer, parts/tag, stat-bars, track, two-columns |
| `gap-track` | 24px | track |
| `inset-panel` | 16px · 24px from 500 | code-box, footer, home/blocks/apropos, nav, parts/drawer, stat-grid |
| `page-top` | 88px · 96px from 500 | layout/page |
| `inset-tag-x` | calc(8px + 4px) | nav, parts/tag |
| `inset-nav` | 16px | nav |
| `inset-nav-name` | calc(8px + 4px) · 24px from 500 | nav |
| `inset-nav-action` | 24px | lost, nav |
| `inset-contact` | 0.28em 0.48em 0.36em | footer |
<!-- /gen -->

## Grid and screens

- Always 12 columns (`grid-columns`), gutter `grid-gutter` 16 / 24 / 32 (24 from 500, 32 from 1080), margins `grid-margin` 16 / 32 / 64 (32 from 500, 64 from 1080). Each of these numbers is written once, in the group `grid` of the primitives (`gutter-phone`, `gutter`, `gutter-wide`, `margin-phone`, `margin-tablet`, `margin-wide`, `content`; № 144, 152).
- One grid for the home page and the cases (№ 152). The content is at most 1504 wide (`grid.content`: 12 × 96 + 11 × 32); on a wider window only the margins grow.
- Two lanes: the media lane `grid-lane-media` is the whole grid, from 1080 columns 2–11 (1088 wide on 1440, 1248 on 1920); the text lane `grid-lane-text` is the whole grid below 500, 10 columns at 500–629, 8 columns at 630–1079, 6 from 1080 (640 on 1440, 736 on 1920). The title of a cover starts with the text and may run to the edge of the photo (`grid-lane-cover`).
- The layout depends only on the window width (a landscape iPad at 1180 and 1366 gets the computer layout by itself). One place depends on the window height: the columns of the prompt anatomy (breakpoint `anatomy-short`).

<!-- gen:breakpoints -->
| name | where | what changes |
| --- | --- | --- |
| `phone` | width ≥ 500px | <500: margins 16, gutter 16, everything in 1 column (12 columns on every screen) |
| `compact` | width ≥ 630px | <630: phone sizes and large phone spacing |
| `two-col` | width ≥ 740px | ≥740: tables and logos go into 2–3 columns, compare on 12 columns |
| `ai` | width ≥ 1000px | ≥1000: AI episode, text 4 columns on the left, photo on the right |
| `desktop` | width ≥ 1080px | ≥1080: margins 64, gutter 32, text 6 columns, photos 10; the content at most 1504 wide |
| `wide` | width ≥ 1800px | ≥1800: every text one step larger (№ 151) |
| `touch-wide` | width 1080px–1366px, touch (pointer: coarse) | 1080–1366 on touch (pointer: coarse; landscape iPad 1180, 1194, 1366): large tablet text 48 (cover, «the largest») |
| `anatomy-short` | window height ≤ 776px | window height ≤776 (from 1080 wide): the photo of the anatomy in 4 columns instead of 5 (528 × 660 on 1440; 660 / 0.85 = 776) |
<!-- /gen -->

<!-- gen:grid -->
| role | value | where used |
| --- | --- | --- |
| `grid-columns` | 12 | home/blocks/projets, layout/grid |
| `grid-track` | minmax(0, 1fr) | ai-episode, home/blocks/apropos, home/blocks/projets, image-pair, image-row-3, layout/grid, logo-showcase, palette-swatches, principles-list, sequence, stat-bars, stat-grid, title-table, track, two-columns, video |
| `grid-gutter` | 16px · 24px from 500 · 32px from 1080 | ai-episode, hero-reveal, home/blocks/apropos, home/blocks/projets, image-pair, image-row-3, layout/flow, layout/grid, logo-showcase, palette-swatches, principles-list, sequence, stat-bars, stat-grid, title-table, track, two-columns, video |
| `grid-margin` | 16px · 32px from 500 · max(64px, (100vw - 1504px) / 2) from 1080 | footer, home/blocks/hero, home/page, layout/grid, nav |
| `grid-lane-text` | 1 / -1 · 2 / 12 from 500 · 3 / 11 from 630 · 4 / 10 from 1080 | ai-episode, callout, chapter-intro, chapter-title, code-box, hero-reveal, layout/grid, logo-showcase, numbered-rows, principles-list, prompt-anatomy, stat-bars, stat-grid, subheading, text, title-table, track, two-columns |
| `grid-lane-media` | 1 / -1 · 2 / 12 from 1080 | ai-episode, hero-reveal, image-full, image-pair, image-row-3, layout/grid, lead, logo-showcase, lost, palette-swatches, prompt-anatomy, quote, sequence, track, two-columns, video |
| `grid-passport` | repeat(8, minmax(0, 1fr)) · repeat(6, minmax(0, 1fr)) from 1080 | hero-reveal |
| `grid-passport-label` | 1 / 3 | hero-reveal |
| `grid-passport-value` | 3 / -1 | hero-reveal |
| `grid-anatomy-row` | 112px minmax(0, 1fr) | prompt-anatomy |
| `grid-ai-tabs` | repeat(2, minmax(0, 1fr)) · repeat(4, minmax(0, 1fr)) from 1000 | ai-episode |
| `grid-ai-copy` | 1 / 5 | ai-episode |
| `grid-ai-media` | 5 / -1 | ai-episode |
| `grid-anatomy-text` | 1 / 6 | prompt-anatomy |
| `grid-anatomy-media` | 6 / -1 | prompt-anatomy |
| `grid-refs` | repeat(3, minmax(0, 1fr)) | ai-episode |
| `grid-stack` | "stack" | home/page, parts/compare, video |
| `grid-sommaire` | 32px minmax(0, 1fr) | dock |
| `grid-card` | 1 / -1 · span 6 from 500 · span 4 from 1080 | next-cards |
| `grid-lane-clips` | 1 / -1 · 3 / 11 from 630 | video |
| `grid-clip-cell` | span 3 | video |
| `grid-lane-all` | 1 / -1 | ai-episode, hero-reveal, home/blocks/apropos, home/blocks/projets, image-row-3, next-cards, stat-grid |
| `grid-lane-cover` | 1 / -1 · 2 / 12 from 500 · 3 / 11 from 630 · 4 / 12 from 1080 | hero-reveal |
| `grid-nav` | 1fr auto 1fr | nav |
| `grid-nav-end` | 3 | nav |
| `grid-anatomy-text-short` | 1 / 7 | prompt-anatomy |
| `grid-anatomy-media-short` | 7 / -1 | prompt-anatomy |
<!-- /gen -->

## Lines, corners, focus

- Every line of the base is `line-width` 1 px (Kamila 14-12, № 40). Two state indicators are not lines: the dock strip `line-indicator-width` 3 px (№ 65) and the focus ring `focus-width` 2 px at `focus-offset` 2 px from the element, keyboard only (`:focus-visible`), one rule in `base/layout/page.css`.
- Three corners (№ 144, 151): photos and videos `radius-media` 0, tags, the plate of the navbar and its links `radius-pill` 99, panels `radius-case` 0 (plates, code, swatches, bars, windows). The circle `radius-round` stands on the stage dot, the play button, the slider handle and the cursor.
- A thin outline `line-width` 1 px in `line-subtle` inside the frame, only on a picture with a light edge; the build finds it (`scripts/cases/images.mjs`), the data has no field for it.
- No shadows, blur or filters in the base.

<!-- gen:lines -->
| role | value | where used |
| --- | --- | --- |
| `line-width` | 1px | ai-episode, callout, dock, hero-reveal, layout/media, parts/compare, parts/drawer, principles-list, prompt-anatomy, title-table, track, two-columns |
| `line-indicator-width` | 3px | dock |
| `radius-media` | 0px | ai-episode, hero-reveal, layout/media, next-cards, parts/compare, prompt-anatomy, video |
| `radius-pill` | 99px | lost, nav, parts/tag |
| `radius-case` | 0px | code-box, dock, logo-showcase, palette-swatches, parts/drawer, stat-bars, stat-grid |
| `radius-round` | 50% | home/page, motion, parts/compare, parts/drawer, track, video |
| `radius-contact` | 99em | footer |
| `focus-width` | 2px | home/page, layout/page, parts/compare |
| `focus-offset` | 2px | home/page, layout/page, parts/compare |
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
| `media-tap` | 44px | dock, home/page, parts/compare, parts/drawer |
| `media-tap-mark` | 32px | home/page, parts/drawer |
| `media-episode-phone` | 3 / 4 | ai-episode |
| `media-compare-start` | 50% | parts/compare |
| `media-dock-tab` | 32px · 44px from 630 | dock |
| `media-dock-tab-min` | 48px · 64px from 630 | dock |
| `media-dock-arrow` | 12px · 16px from 630 | dock |
| `media-sommaire-width` | 304px | dock |
| `media-sommaire-max` | calc(100svh - 160px) | dock |
| `media-window-reserve` | 160px | motion |
| `media-turn` | 0.5turn | dock |
| `media-progress` | 0 | dock |
| `media-card` | 4 / 3 | next-cards |
| `media-layer` | 520 | dock, nav |
| `media-defer-ahead` | 100% 0px | load, next-cards |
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
| `media-screen` | 100svh | footer, home/blocks/hero, lost |
| `media-nav-item` | 40px | lost, nav |
| `media-nav-away` | translateY(-90px) | nav |
| `media-nav-shadow` | 0 2px 12px rgba(17, 17, 17, 0.06) | nav |
| `media-tap-around` | -12px -8px | footer |
| `media-layer-top` | 5 | footer, home/page |
| `media-lost` | 192px | lost |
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
  - buttons and links under the mouse (Kamila 29-12, № 177): the word of a button («Contact», «Retour à l’accueil») goes up by its own line and the same word comes from below over `motion-roll` 500, with the keyboard focus too (`base/parts/roll/`; the second word is a shadow, the text stands in the page once); a link of the navbar and of the last line of the footer turns grey over `motion-state` 240, only the one under the mouse and by colour, not by opacity: `text-muted` on white, `text-on-dark-muted` on dark. Without a mouse the word and the colour stay; with «reduce motion» the word stays;
  - state change over `motion-state` 240: an AI episode appears after a tab is chosen.
- **Cursor** (mouse and trackpad only): a white circle `media-cursor` 80 with a caption in the role `small`, 12 below and to the right of the arrow (`gap-tight` 8 + `gap-inner` 4), appears over `motion-cursor` 120. Over the cover «SCROLL», while the page is scrolled no more than `motion-scroll-away` 40; a click scrolls by the window height minus `media-window-reserve` 160. Over a «Continuer» card «VOIR» / «VIEW». The cursor is only a picture: the screen reader does not read it, clicks pass through it (№ 123, 126).
- **Navbar and dock** (every threshold a token since step 4.7г, № 127): the navbar is one for every page (№ 154): one rule, no page and no footer has its own (№ 161): within `motion-nav-plate` 8 of the top it stands without a plate; it hides when the page goes down more than `motion-scroll-step` 6 and returns on the way up on its white plate, over `motion-quick` 300, from the footer too. Nothing in it moves sideways: the plate is wider than the grid, by 12 round «Contact» (`inset-tag-x`) and by `inset-nav-name` 24 (12 below 500) before the name. The dock appears after `motion-dock-show` 45 % of the window height and leaves when the «Continuer» cards have risen into the window by `motion-dock-end` 80. A chapter is current when its top is above `motion-chapter-line` 200 from the top of the window (number on the tab, Sommaire item). The Sommaire closes after a scroll of more than `motion-scroll-away` 40 and is no taller than the window minus `media-window-reserve` 160 (`media-sommaire-max`).
- Curves and steps are kept as in the lab (6 curves, 9 «in turn» steps); reducing them is a separate step after 4.9 (№ 118, plan section 5).

<!-- gen:motion -->
| role | value | where used |
| --- | --- | --- |
| `motion-state` | 240ms | ai-episode, dock, footer, nav, video |
| `motion-ease` | cubic-bezier(0.2, 0, 0, 1) | ai-episode, dock, footer, nav, next-cards, video |
| `motion-hover` | 400ms | next-cards |
| `motion-hover-scale` | 1.03 | next-cards |
| `motion-zoom` | 300ms | motion |
| `motion-zoom-scale` | 1.05 | home/blocks/projets, motion |
| `motion-ease-hover` | ease | motion |
| `motion-mask` | 1000ms | motion |
| `motion-mask-from` | inset(0 100% 0 0) | motion |
| `motion-mask-to` | inset(0) | motion |
| `motion-ease-in-out` | cubic-bezier(0.65, 0, 0.35, 1) | motion, parts/roll |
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
| `motion-shift` | 16px | motion |
| `motion-pop-shift` | 32px | motion |
| `motion-cursor` | 120ms | motion |
| `motion-scroll-away` | 40px | dock, motion |
| `motion-scroll-step` | 6px | nav |
| `motion-chapter-line` | 200px | dock |
| `motion-dock-show` | 45% | dock |
| `motion-dock-end` | 80px | dock |
| `motion-nav-plate` | 8px | nav |
| `motion-quick` | 300ms · «reduce motion»: 0s | nav |
| `motion-ease-soft` | cubic-bezier(0.16, 1, 0.3, 1) | home/blocks/hero, home/blocks/projets, nav |
| `motion-roll` | 500ms | parts/roll |
| `motion-roll-to` | translateY(-100%) | parts/roll |
<!-- /gen -->

## Footer

One shared part of every page, the home page and the cases (Kamila 28-12, № 154): `base/footer/`, texts and contacts in `content/cases-base/footer.json`; a new look or a new text changes only there.

- A bordeaux screen (`surface-deep`) as high as the window (`media-screen`), on the margins of the page (`grid-margin`). The phrase is in the role `large`, its second line in the accent italic, colour `text-bright`.
- The contacts are plates in the role `contact`: one record of the data = one plate. They fall, the mail lies flat and the others stand at slight angles, never upside down (one rule for every screen, № 171), and with a mouse they can be thrown (`matter.js`, copied by the build to `media/footer/`, loaded near the footer only). With «reduce motion» and without the script they stand in rows at the bottom.
- The last line, `small` in `text-on-dark`: the legal texts and «Haut de page». A legal link opens its text in the side window: `base/legal/` with the part `base/parts/drawer/`.
- `#contact` is the footer: «Contact» of the navbar and the old addresses lead there. The dock is already gone when the footer comes: it leaves with the «Continuer» cards (`motion-dock-end`).

## What the base does not have

- `!important`, `style=` in the markup, numbers and colours outside the tokens, fonts from Google (check `css-check`); links to files of the old site (`old-site-check`); `support.js`, `x-dc` and lab code (no check of its own: a search of the branch at acceptance, plan section 7, point 3).
- Layout fields in the case data (`span`, `ratio`, `tone`, `layout` and others): the JSON holds only content and the variant name as a word (`case-json-check`).
- Shadows, the side menu `split`, blocks only from `example`.
