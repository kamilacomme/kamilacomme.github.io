---
name: Kamila Comme — Portfolio
description: A neutral frame with one soft pink accent, so the work on the wall carries the colour.
colors:
  primary: "#FDB4F5"
  primary-deep: "#821C78"
  primary-dark: "#330F2F"
  secondary: "#3ABAF3"
  secondary-deep: "#1C6D92"
  accent: "#CAE56C"
  accent-deep: "#687E15"
  page: "#FFFFFF"
  page-warm: "#FFFAFE"
  surface-muted: "#F6F4F6"
  surface-panel: "#F2EEF2"
  border-subtle: "#E6E0E6"
  border-functional: "#5C575C"
  ink: "#222022"
  ink-muted: "#5C575C"
  on-dark: "#FFFFFF"
typography:
  headline:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "56px"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "40px"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.03em"
  body:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "-0.01em"
  caption:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "-0.01em"
  label:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1.67
    letterSpacing: "0.04em"
rounded:
  sm: "4px"
  ticket: "8px"
  round: "50%"
spacing:
  xs: "8px"
  sm: "16px"
  md: "24px"
  lg: "32px"
  xl: "48px"
  xxl: "96px"
components:
  button-hire:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "12px 24px"
    height: "44px"
  nav-availability-pill:
    backgroundColor: "#F8F7F8"
    textColor: "{colors.ink-muted}"
    rounded: "{rounded.sm}"
    padding: "10px 24px"
    height: "44px"
  language-switch:
    backgroundColor: "{colors.page}"
    textColor: "{colors.ink}"
    rounded: "{rounded.round}"
    size: "44px"
  language-switch-hover:
    backgroundColor: "{colors.ink-muted}"
    textColor: "{colors.on-dark}"
  ticket:
    backgroundColor: "{colors.surface-panel}"
    textColor: "{colors.ink}"
    rounded: "{rounded.ticket}"
    padding: "20px"
  case-prompt:
    backgroundColor: "{colors.surface-muted}"
    textColor: "{colors.ink}"
    typography: "{typography.caption}"
    rounded: "{rounded.sm}"
    padding: "16px"
---

# Design System: Kamila Comme — Portfolio

## Overview

**Creative North Star: "The Frame and the Wall"**

The site is a frame; the work is the wall. The frame (navigation, text, panels, footer) stays neutral and quiet, with exactly one soft accent, so that the colour on the page is the colour of the projects: the burgundy of a leather bag, the moss of a campaign, the pink of a wellness brand. This is the system's own founding principle, written into its colour tokens ("the frame stays neutral plus one accent; the wall carries the real colour"), and everything below follows from it.

The mood is calm, exact and a little playful. Figtree Bold gives short, tightly tracked statements; Inter keeps everything else small and plain. Space is generous and structural: a 12-column grid, a 32px page margin, large vertical gaps between chapters. The interface recedes in front of the images and never competes with them. It is bilingual by structure: French and English carry the same weight and the same layout.

**Key Characteristics:**
- Neutral surfaces (white, off-white, two pale greys) with ink-black text; one pink accent, used for the single call to action and for focus.
- Two typefaces only: Figtree Bold for display, Inter Regular for everything else.
- Almost flat: no shadows except one on the floating language switch; depth comes from pale tonal panels laid over images.
- Small radius (4px) everywhere, 8px only on the layered project ticket.
- Images are cropped, never decorated: no frames, borders or filters of the interface's own.

## Colors

A restrained neutral palette with one pink accent and two rarely used supporting hues; the projects' imagery supplies all other colour.

### Primary
- **Soft Orchid Pink** (#FDB4F5): the fill of the one call-to-action button ("Hire me") and the focus ring. Text on it is always ink (10.04:1).
- **Deep Plum** (#821C78): pink when it must be text on white (8.80:1). The only pink allowed as text.
- **Night Plum** (#330F2F): the dark section cover (Hero, Footer curtain).

### Secondary
- **Clear Sky Blue** (#3ABAF3) and **Harbour Blue** (#1C6D92): defined in the colour tokens but not used by any current page or stylesheet. Treat them as reserved until a case study needs them.

### Tertiary
- **Lemon Spark** (#CAE56C): the "available for work" dot and focus on dark project rails only. **Moss Lemon** (#687E15, 4.58:1) is its text-safe form.

### Neutral
- **White** (#FFFFFF): the page surface. **Off-white Bloom** (#FFFAFE): the warm brand background.
- **Mist** (#F6F4F6) and **Pale Lilac Grey** (#F2EEF2): quiet panels (prompt box, ticket panel).
- **Hairline Grey** (#E6E0E6): subtle borders and dividers.
- **Ink** (#222022): default text and the default dark. **Slate** (#5C575C): secondary text, functional borders and hover fills (7.06:1, the lightest grey allowed for text).

### Named Rules
**The One Accent Rule.** Pink marks the single action and the focus state. If a second thing on a screen is pink, one of them is wrong.
**The Real Colour Rule.** Interface colour never competes with project colour. Do not tint panels, captions or menus to match an image.
**The Text Grey Rule.** Text is Ink or Slate, never a lighter grey. Lighter greys (#D6D1D6, #BDB7BD, #9E9A9E) are for lines and fills only; a reduced-opacity Ink may stand in for Slate only where the result stays above 4.5:1.

## Typography

**Display Font:** Figtree (with system-ui)
**Body Font:** Inter (with system-ui)

**Character:** A binary hierarchy: a big, tight, bold Figtree against a small, plain Inter, with little in between. Tracking tightens as text grows (−0.03em) and opens as it shrinks (+0.04em on uppercase labels).

### Hierarchy
- **Headline** (Figtree 700, 56px desktop, 48px tablet, 32px mobile, 1.1, −0.03em): the case title on the cover and in the Footer, and, as a trial of 2026-12-02 (its own commit, `git revert` returns it to Title), the opening statement ("lead") of a case page: it keeps its own line height 1.2, tracking, full width and scroll reveal. The 48px token stays as the tablet step of the title.
- **Title** (Figtree 700, 40px desktop, 32px tablet, 24px mobile, 1.2, −0.03em): the titles of all case chapters (changed from Headline on 2026-12-01), project and episode titles.
- **Body** (Inter 400, 16px, 1.6 in running text, −0.01em, Slate): descriptions and About text; keep lines to about 40rem.
- **Caption** (Inter 400, 14px, 1.5, Slate): captions, card descriptions, the prompt box.
- **Label** (Inter 400, 12px, +0.04em, uppercase, Slate): navigation links, tags, section labels.
- **Item title** (Inter 600, `--fw-semibold`, body tracking; Kamila 2026-12-04): the titles of the items of principles-list and the card and row titles of the conclusion blocks; the only weight between Body 400 and Figtree 700.
- **Code** (system monospace stack `ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`, 400, 14px, 1.6, no tracking): only the text of the `code-box` block (an excerpt of rules, a prompt or code on a grey plate); the lines wrap, no sideways scroll. It is the one place outside Figtree and Inter, and no font file is loaded for it.
- **Accent italic** (Figtree 400 italic): the one emphasised word inside a heading, and the case accent quote.

### Named Rules
**The Two Voices Rule.** Figtree for structure, Inter for everything else. No third family, and no Figtree in running text.
**The Unused Font Note.** Epilogue was removed from the page head on 2026-11-28 by Kamila's decision; the system has no third family.
**The Chapter Text Rule (2026-12-01, variant C).** All ordinary chapter text is Body, Inter 400 16px, 1.6, Slate; 24px is not used for running text (the 24px idea is in the Reserve). On the 12-column grid: a chapter container from 640px (window about 704px, an iPad portrait; changed from 896px on 2026-12-02) puts the title in columns 1–6 and the text in 7–12, from 1176px (window about 1240px) in 7–10 (4 columns; the 11th and 12th stay empty and limit the line; task 7, 2026-12-02); a text without a title at its left stands in columns 1–4; a narrower container (windows under about 704px) stands in columns 1–8, one under the other (the old tablet-portrait stack is kept in `styles/reserve/chapter-text-column-1-8.css`); a phone takes all 4 columns. Photos, tiles and rows keep all 12 columns. Short words are tied to the next one with a no-break space, no syllable hyphenation, `text-wrap: pretty`. The tops of the title and the text align on the cap height (`text-box: trim-start cap alphabetic`).
**The Pair Rule (replaces The Support Rule, Kamila 2026-12-04).** A short small text never stands alone at the left. A heading with its description is a pair: on a tablet (a chapter container from 40rem) the heading is at the left (columns 1–6) and the description at the right (7–12) on one first baseline (task 19, 2026-12-06; it was the tops of the letters, whose bottom lines differ by 2.4px for 20 and 16); on a desktop and in a narrow container they stack (heading, 24px, description). A lone text stands at the right (columns 7–12, 7–10 from 73.5rem) or is the caption under its own block. A heading without a description is 48px from the next block. Do not set 24px and 16px text side by side.
**The Baseline Rule (task 19, Kamila 2026-12-06).** Text next to text stands on the first baseline of its first line, a short and a long text alike and whatever the sizes (no exception for a large size difference) (`align-items: first baseline`): the title and the text of a principle, the number, title and text of a numbered row, the name and the value of a table row, a heading and its description on a tablet, the chapter title and its intro. The cap top (`text-box: trim-start cap alphabetic`) stays only where a text stands beside the edge of a photo or a plate. In rows with a line the name, the value and the number are cut at both ends (`trim-both cap alphabetic`; without support a negative margin in em: Figtree 0.25em, Inter 0.475em under), so a row's line is `--kc-case-gap-row` (16, every screen) from the letters above and under it. The visible steps: 24 pair (heading to description) < 32 row to row < 48 intro < 96 block.
**The One Base Rule (Kamila 2026-12-06).** Every case takes its rules, distances, colours, tokens and components from the one shared base. A rule is never written for one case. A component that needs variants has them recorded in the shared base (`docs/case-components.md`) and takes them from there. CSS for one case only is allowed for a block that no other case has (`npm run case:shared-check`). A change in one project that touches the others is named in the report on a line of its own and waits for Kamila's answer before the edit.
**The No-Scaling Rule.** Text keeps its approved size per profile (desktop, tablet, mobile); layouts reflow around it instead of shrinking it.
**The Line-End Rule (task 11, 2026-12-03).** No short article, preposition or conjunction (every word of one or two letters, and `le la les un une des de du au aux en et ou ni que qui sur sous par pour dans avec sans mais car donc dont chez vers`, `the and for with from into but nor that than then this`, in French and English) stays at the end of a line: the page build ties it to the next word with a no-break space (`tieShortWords` in `scripts/content/case-blocks.mjs`), for every text of a case page: titles, running text, captions, rows, tables, plates, side windows and the "keep exploring" cards. French has a no-break space before `:` `;` `?` `!` and inside « » (set for the whole French page by the build). Headings, leads and titles wrap balanced (`text-wrap: balance`), running text and captions `pretty`; no hyphenation by syllables anywhere (`hyphens: manual`); a hyphenated word of the opening statement is never broken at its hyphen. English prompts and the quotation from a prompt are shown word for word, only their short words are tied.

## Reserve

Tokens kept on the shelf: not used by any page and not linked.
- **Display** (Figtree 700, 88px = `--display-size` 5.5rem, 1.1, −0.03em): used neither on the homepage nor on a case page. It stays in the shared token file of the design system (`_ds/…/tokens/typography.css`, not edited) and is left out of the hierarchy above.
- **Chapter intro 24** (`--kc-case-type-intro` 24px, 20px on a phone; `--kc-case-intro-line` 1.4): the idea of larger chapter text (Kamila's note, 2026-12-01). The reserve file `styles/reserve/case-type-intro.css` was deleted on 2026-12-05.

## Layout

A 12-column grid with a 24px gutter on desktop and tablet, 4 columns and a 16px gutter on mobile, inside a 32px page margin (16px on mobile; on the homepage desktop the margin scales slightly with the scene, 23–35px). Content stops growing at 1584px (`--layout-max`, the content without the margins: 12 columns of 110px; not in the case `split` layout, which follows the window). On a case page, above it only the margins grow and the content stays centred; the margin is still 32px times the scene scale (at most 34.56px), the rest is empty space on both sides. On case pages the Navbar and the language circle follow the edges of the content; on the homepage and the project pages they stay at the window edges (to be changed later). Spacing steps are 8, 16, 24, 32, 40, 48, 64, 80, 96 and 128px; case pages follow a spacing ladder of doubling steps (caption 8, pair 24, group 48, block 96, chapter 192; phone 8, 16, 32, 64, 128), defined in `docs/case-format.md`, "Spacing ladder".

Responsive behaviour follows the active profile (mobile under 500px; tablet up to 1080px or touch devices up to 1366px; otherwise desktop), not width alone. A composition that cannot fit grows and scrolls; it does not shrink its text. Case-study blocks are laid out from the width of their own container (one column, two, then one per frame), so they behave the same in any column; only the full-screen hero follows the screen.

On a case page the logo in the Navbar is a link to the homepage. A fixed navigation bar (72px) sits above everything, with a fixed 44px language switch at the bottom-right gutter. Tap targets are at least 44px.

## Elevation & Depth

Flat. Surfaces sit on the page without shadows; hierarchy comes from tone (white page, pale panels) and from imagery. The only shadow is on the floating language switch, because it sits over arbitrary content.

### Shadow Vocabulary
- **Floating control** (`box-shadow: 0 1px 5px rgba(8, 8, 10, 0.22)`): the language switch only.
- **Glass pill** (`backdrop-filter: blur(16px) saturate(1.4)`): the availability pill in the navigation, over imagery.

### Named Rules
**The Flat-By-Default Rule.** Nothing casts a shadow at rest except the language switch. New components stay flat; they do not borrow a shadow to look important.

## Shapes

Gently rounded: a 4px radius on buttons, pills, panels, images and prompt boxes; 8px on the outer edge of the layered project ticket; a full circle on the round language switch. A hairline (1px Hairline Grey) is used only where it separates or outlines items: discipline tags, the rows of the chapter list. No borders as decoration, no thick lines. Numbers appear only in the chapter dock and its list. Images are cropped to their cell with the subject kept in view (focus point), never distorted.

## Components

### Hire button
- **Shape:** 4px radius, 44px high, 12px 24px padding.
- **Primary:** Soft Orchid Pink fill, Ink Inter 14px label ("Hire me" / "Me recruter").
- **Hover / Focus:** reduced opacity on hover (links and buttons never change colour); 2px pink focus ring with 3px offset.

### Availability pill
- **Style:** pale grey fill with hairline border and glass blur, a pulsing Lemon Spark dot and a 12px uppercase Slate label. Hidden on narrow profiles.

### Navigation
- **Style:** Figtree Bold wordmark at the left, three 12px uppercase links centred, pill and button at the right. Link colour never changes; opacity drops to 0.7 on hover. Ink flips to white over dark surfaces.

### Language switch
- **Shape:** 44px white circle with a soft shadow, "FR"/"EN" in 12px Inter. It shows the current language.
- **In the chapter dock:** a 44px square (4px radius) on a white 7% plate (16% on hover) with the 12px label of the language it switches to ("EN" on a French page). It is the same link and the same behaviour as the round switch, and it also carries the current chapter to the paired page.
- **Hover / Focus:** Slate fill with white text; 3px pink focus ring (inside the plate in the dock).

### Layered project ticket
- **Corner Style:** 8px outer, 4px for the panel and image.
- **Background:** the project's own poster fills the ticket; a Pale Lilac Grey panel sits on it with the title (Figtree 700, 40px), a 14px description, uppercase tags and a barcode strip.
- **Shadow Strategy:** none.

### Case title block (cover)
- **Layout:** laid out from the window width, on the page grid. From 1100px the text stands in columns 1–4 and the photo in columns 5–12, both `clamp(460px, 100svh − 192px, 780px)` high: tags (and the back link, when it exists) at the top edge of the photo, title and description at its bottom edge. On 600–1099px a 6 + 6 grid: title in columns 1–6, description and tags in 7–12, then the photo across 12 columns (3:2). Under 600px one column: tags, title, description, photo (4:5 when the case has a vertical frame, else 4:3).
- **Text:** the case title is Headline 56 / 48 / 32 by these same widths, from the tokens, no fluid scale. The description is Body 16, Slate, `text-wrap: pretty`. Text takes whole columns, never a width in pixels. On 600–1099px the tops of the title and the description line up.

### Discipline tags
- **Style:** outlined Label chips (Inter 400, 12px/20px, +0.04em, uppercase, Slate), 1px Hairline Grey border, 4px radius, padding 5px 11px (5px 7px and a 6px gap up to 1279px, 8px gap above). Each chip is as wide as its text; the group is as wide as its text columns, always at the left, wrapping with equal gaps. Never aligned to the grid, never of equal width.
- **"+N":** at most two rows are shown (three on a 600-1099px tablet, one in a desktop window under 761px high; the tags never disappear). The rest hide behind a "+N" chip of the same size: a real button inside, a 44px hit area, Mist fill with Ink text on hover, `aria-expanded`. Pressing it shows every tag for good (no collapse) and moves the focus to the list. It is recounted on resize and when the fonts load.

### Scroll cursor
- **Style:** a white 80px circle with "Scroll" in Label type, Ink, no arrow, 12px right of and below the pointer, following it with no lag.
- **Behaviour:** only over the case's main photo, only for a mouse or trackpad, only while the page is not scrolled (up to 40px). A click scrolls down by the window height minus 160px (instantly with reduced motion). Never on touch screens, never for keyboard users (the photo is not focusable).

### Case split layout
- **Setting:** `layout` of the case in `content/cases.json`, `split` (default) or `dock`. `dock` is the page with the chapter dock below; `split` is the desktop layout from a 1100px window in the desktop profile (a tablet, a phone and anything narrower keep the dock page). Details: `docs/case-format.md`, "Layout".
- **Split:** a fixed column of 4 of the 12 columns at the page margin (cover tags, page title 40px (the same at every height), description, chapter list; no hire button) and the chapters in the other 8. The 1584px ceiling (`--layout-max`) does not apply: the page follows the window. The Navbar is always on top and white. The top of the cover photo is the top of the first tag (Navbar bottom + 24px); the photo is `100svh - top - 128px` high, the opening statement is 64px under it and 40px.
- **Case lead text (task 3, 2026-12-05):** chapter intros, `text-6`, the callout and the description in the column are the body size, ONE size on every screen and width: 16px, weight 400, `text-muted`, line 1.5 (no growth from 1600). Tokens `--kc-case-lead-size`, `--kc-case-lead-line` (`styles/case-tokens.css`). Group names (`--kc-case-h-group`) are 24 / 20 / 22, open items (`--kc-case-h-item`) 20 / 20 / 16, compact items 16; phone chapter 28, subheading 22 (`docs/case-layout-rules.md`); Body stays 16px for captions, episode texts, cards and tables.
- **Chapter list:** a visible name above it ("Sommaire" / "Contents", Label type, Slate; not a heading). The current chapter is weight 600, Ink, on `--kc-case-toc-current-bg` (#f8f7f8, the Navbar pill's value, a case token); rows and the name 12px in, hairline dividers over the full column, hover and focus kept; no line under the current one.
- **AI episodes in split:** four tabs under 1600px (two columns each), a 2 x 2 grid from 1600px (episode title 24px); Problem and Method as text.

### Case "keep exploring" block
- Before the Footer of a case page that has `next`: a heading "Continuer à explorer." (Title 32px, phone 24) and three project cards on a desktop (4 + 4 + 4 columns), two on a tablet (6 + 6) and a phone (one column). A card is one link: a 4:3 photo with the 4px radius, three tag plates lying on the photo at its top left (16px in, 8px on a phone; in a row that wraps; white plate, 4px radius, Label 12px in capitals, Ink: the plate of the before/after labels), under the photo the name in Title 24px and the description at Body 16px. The earlier line of tags under the name is gone. Name, description and tags are the fields `caseNext` of `content/projects.json`; the homepage keeps its own description and tags. Distances follow the case ladder (chapter step above the block; heading to cards 24px (phone 16); 80px above the Footer). In the split layout it takes all 12 columns. No hover effect on a card (no underline, no dimming): a mouse shows the white round cursor of the cover with "Voir" / "View".

### Case rows, passport, plate, quotation and anatomy of a prompt (task 11, 2026-12-03)
- **Rows "name | text" and the passport:** the name in Figtree 700 at `--kc-type-project-mobile` (24px), the text Body 16px (`--body-size`), the name at the left line and the text in the right half: from column 5 of the 8 page columns (columns 7–12 of the block's 12). Strictly one row under the other, read from top to bottom; on a phone (and in a narrow block) the text under its name, in one column. The passport of the project, the three explanations of the logo, the four steps of the method and the six points of the outcome are these rows (block `principles-list`).
- **Plate of the challenge:** `--surface-muted` with the radius of the prompt box (4px), 24px padding (16px on a phone), a bold label and one sentence at the running size of the page.
- **Quotation (task 12):** the opening statement over again (block `lead`: Figtree 700 at the size of the opening statement, all 8 columns, `pretty`, no italic, words coming up with the scroll), English word for word. Its source stands above it in the Label style (12px, capitals, `--text-default`), without a plate, a frame or a border, so it does not read as a button; 16px between source and quotation. The text in the data keeps its ordinary case; the capitals come from CSS only.
- **Anatomy of a prompt:** the photo (4 of 8 columns) with its label as a plate lying on it at the top left (the shared plate of the tags of the cards: white, 4px radius, Label 12px capitals, Ink; 16px in, 8px on a phone; no caption under the photo) and a column of the same width: a title (24px), a text, the lines of the prompt as name / value rows with hairlines, and at the bottom of the photo the row "Prompt complet" / "Full prompt" with "+" that opens the side window (the full English prompt).
- **THE RULE (task 11): a column beside a photo never runs lower than the bottom of the photo, at every size, in French and in English.** For the anatomy of a prompt `scripts/case/anatomy.js` moves the last rows into the side window, in front of the full prompt, until the column fits, and the row of the window stands on the bottom line of the photo. The AI episodes and the text beside a photo keep their text no taller than the photo (checked, not cut). Stacked (a phone), the column stands under the photo with every row. Without JavaScript every row and the prompt are in the page. Tests: `tests/case/jane-task11-check.cjs`, `tests/case/blocks-check.cjs`.

### Case chapter dock
- **Style:** a dark panel (Ink fill, 8px radius), fixed at the bottom centre, 24px above the window edge, 58px high. Its width is whole columns of the page grid and never depends on the chapter title: 4 columns (5–8) from 1280px, 6 columns (4–9) from 768px, 8 columns (3–10) from 600px, all 4 columns on a phone. Left to right: the current chapter (number in white at 65%, tabular figures, then the title on one line, cut with an ellipsis; one button that opens the list), a 44px square language button, the pink "Me recruter" button (not on a phone), and a 2px reading-progress line along the bottom edge. A 16px chevron after the title shows that the button opens the list, and turns over while the list is open. Every control is 44px high.
- **List:** opens above the dock at its width: white, 1px Hairline Grey border, 8px radius, 16px padding; "Sommaire" in Label type, then one 44px row per chapter (number in Slate in a 36px column, title on one line, hairline above each row, Mist on hover, the current chapter in 600 with an Ink number). An optional last row "← Tous les projets / Retour en haut" in Label type, off until the projects page exists. Closes with Esc, a click outside, a scroll of more than 40px, or a choice.
- **Behaviour:** hidden while the first screen is in view; appears after the page is scrolled by more than 45% of the window height and goes away when the top of the Footer comes within 80px of the bottom edge. The top Navbar slides up while the dock is visible and returns in the Footer. The Navbar rule is a setting; two alternative modes are kept: always on top, and hidden only while scrolling down. Fade and 16px slide in 240ms (`--kc-case-motion-duration`), none with reduced motion.

### Case carousel
- **Row:** on a tablet and desktop frames of one height in their own proportions, never cropped (verticals up to about 5 of 12 columns, horizontals up to 8; 7 and 11 in a portrait window; the whole carousel at most 80% of the window height, Kamila 2026-11-30); on a phone same-size frames as wide as the column minus 20px (at least 3 of 4 columns, within 80% of the window). The row runs to the screen edge; small captions under the frames.
- **Buttons:** 44px squares, 4px radius, above the row on the right. Mist with an Ink arrow; Slate on hover, Ink when pressed (white arrow); pink focus ring; a `--neutral-600` arrow at an edge. No border, no shadow.
- **Motion (the only motion tokens of the case pages, Kamila 2026-11-29):** `--kc-case-motion-duration` 240ms and `--kc-case-motion-ease` `cubic-bezier(0.2, 0, 0, 1)` in `styles/case-tokens.css`, used only for the button state change and the scroll after a button or key press. Instant with reduced motion. No autoplay, no loop.

### Case video (case pages, task 21, Kamila 2026-12-06)
- **One block, three modes:** `link` (poster, white play disc, one link that opens the video's page in a new tab; no player on the page), `inline` (a file of the site with the browser's controls; sound only when the visitor plays it), `loop` (a pair of silent 10 s squares). The frame keeps the video's own proportions, the radius of every frame and the shared caption. One scheme in every chapter (task 22): subheading + description above, then the video; the block has no text or link of its own. A single video takes the whole field (8 columns on the split desktop, 12 on a tablet); a pair of tall videos with sound is 4 + 4 (6 + 6 on a tablet), the frame at most 90svh high as a photo, narrowing with 9:16 kept, at the left edge of its cell; a pair of loops 4 + 4. A phone is one column.
- **Card loop (task 27):** an optional (field `zoom`, 1.12 for Tour de parole: grows the subject from the bottom edge, phones stay below the tags) silent loop over the photo of a "keep exploring" card; loads and plays only near the window, paused outside, the photo is the poster, none with `prefers-reduced-motion`, `object-fit: cover` in the unchanged 4:3 frame. Why: the cards show the motion of the project they point to. Affects the cards on example, greenly, jane and motion. Jane and Greenly covers also take the loop (webm + mp4 pair) like Motion.
- **Cover loop (task 22; Jane and Greenly too since task 27):** a silent loop of at most 8 s over the cover photo; the photo is its poster and fallback; one file by window width (wide from 1100px, 4:5 below); none with `prefers-reduced-motion`. Why: the cover of a motion page shows motion, in 0.5–0.6 MB.
- **Motion:** a loop plays only while it is in view and stands still (poster) with `prefers-reduced-motion`. Nothing autoplays with sound, nothing else on the page moves because of the video. Every video has a French `aria-label`; the play disc is the only colour change (Mist on hover, `--kc-case-motion-*`).

### Before/after slider (case pages)
- **Frame:** 3:4, 4px radius, two photos cropped at their focus; "before" left of a 2px white line, "after" right; a 44px round white handle with an Ink ↔ arrow.
- **Labels:** Avant / Après (Before / After), 12px label, Ink on a white plate with a 4px radius, in the top corners.
- **Behaviour:** click, drag, sideways swipe or tap; up and down swipes scroll the page; arrows on a hidden range input; pink focus ring on the frame. No motion.

### Accordion (case pages)
- Rows at least 44px, Inter 400 16px Ink (was 500 until 2026-12-02), "+" or "−" at the right (an arrow "→" on a row that opens a window), Hairline Grey lines between rows. No shadow, no fill. All closed at first.

### Side window (case pages)
- A modal panel at the right edge, 560px or the whole screen if narrower, white, the page shaded as behind the legal windows. A fixed head with the title (Figtree 700, 24px) and the ✕ of the legal windows (32px Mist square in a 44px target); only the content scrolls. No slide-in motion.

### AI episodes (case pages)
- Under the chapter title and intro. On a wide screen (from about 1400px) two episodes per row, each a photo of 3 columns and its text of 3; narrower, one per row (photo 6 + text 6), and one column on a phone. Never centred between wide empty fields. In the paired rows every gap is 24px.

### Palette (case pages)
- Four colours in a row on a desktop and a tablet, two per line on a phone. Under each strip, 16px down: the role (Inter 400 16px Ink, may take two lines), then one line "name · code" (Inter 400 14px Slate; no-break spaces around the dot, the code never breaks). No long caption. Guide for new cases: a name up to about 14 characters, a role up to about 20.

### Case frames and prompt box
- **Frames:** 4px radius, Mist placeholder while loading, image cropped with its focus point.
- **Photo layout (task 7, 2026-12-02):** size gives the frame its role. A key, strong frame is wide: 10 columns, 3:2, in turn at the left (columns 1–10) and right (3–12) of the desktop grid, with no visible caption. Frames of equal weight are a pair, 6 + 6; secondary frames are 4 + 4 + 4 (3 + 3 + 3 + 3 only for the very small, and only with Kamila's agreement); sketches, schemes and failed attempts stay 3–6 columns. Good details are not hidden in a carousel and not smaller than 6 columns; a weak frame does not get the size of a strong one (and is left out if the story does not need it). Frames of one row have one width and one height; a frame that does not fit is cropped to the common proportion, never a 4 + 8 pair of two photos. Frames of a similar plan or background do not stand next to each other; frames that belong together do; a frame is never repeated. A crop never cuts a face or the main object: the position is the `focus` of the frame, and a frame that is cut anyway is narrowed. On the desktop profile (window from 1100px) a wide frame or a row is at most 90% of the window height high (the width stays, the rest is cropped); `minVisible` on a frame is the share of it that stays visible even then, so a face or the main object wins over the 90% limit. Tablet and phone keep their layouts.
- **Prompt box:** 14px Inter on Mist, 16px padding, line breaks kept.

## Do's and Don'ts

### Do:
- **Do** keep the interface neutral (white, Mist, Pale Lilac Grey, Ink, Slate) and let the projects carry colour.
- **Do** use Soft Orchid Pink only for the one call to action and for focus.
- **Do** keep text at its approved size per profile and let layouts reflow around it.
- **Do** keep every tap target at 44px or more and every focus state visible.
- **Do** crop images with a focus point so faces stay in view, and keep readable text as text, never inside an image.
- **Do** give French and English the same facts, layout and visual weight.

### Don't:
- **Don't** introduce a third typeface or a new colour; extend the existing tokens or ask first.
- **Don't** use greys lighter than Slate for text.
- **Don't** change a link's colour on hover; weight or opacity is the signal.
- **Don't** add shadows, thick black lines or decorative borders to the interface; numbers are used only as chapter numbers.
- **Don't** scale text with the viewport to make a composition fit.
- **Don't** fabricate facts, figures, clients or quotes in case studies; leave the gap instead.
