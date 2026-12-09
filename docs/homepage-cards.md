# Homepage project cards (task 28, 2026-12-07)

The six cards of the Projects section (desktop iframe, tablet, phone) come from `content/projects.json`; `scripts/content/build.mjs` renders them in `canonicalOrder` for every layout. Read this before touching them.

## Order and ids
Jane (`jane`), Motion design (`motion-design`), Workflow Claude (`claude`), Tour de parole (`tour-de-parole`), Celimax (`celimax`), Napoli (`napoli`). The ids must not equal the ids used by `next` in `content/cases/*.json` (`trouve-ta-jane`, `greenly`, `motion`, `tour-de-parole`, `napoli`, `inside-out`): `loadProjects()` in `scripts/content/case-data.mjs` merges both lists and the "keep exploring" cards of the case pages read them.
The record `inside-out` stays in the file only because the draft case `example` names it in `next`; `offHomepage` in `scripts/content/validate-project-data.mjs` allows it.
`image` of `tour-de-parole` and `napoli` is pinned to their old photos (`opt/p3-bg.webp`, `opt/p2-a.webp`): the case pages use it for their cards, and the case pages must build byte for byte as before.

## Text and links
Jane, Motion design, Workflow Claude: title, description, the first two tags and the English text are the `caseNext` text of the case (`content/cases.json`; tags read by `loadCaseCardTags` in `scripts/content/case-data.mjs`, not copied into `projects.json`); the homepage ticket has two tag slots: `build.mjs` shows the first two tags (they go by importance); the third one is only for "Continuer à explorer". The other three keep their own text; their tags, first two on the ticket (task 30): Tour de parole UX/UI design | Identité complète / Full identity | Design produit / Product design; Celimax Modélisation 3D / 3D modelling | Landing page | IA générative / Generative AI; Napoli Identité de marque / Brand identity | Web design | Design graphique / Graphic design. No per-layout tag overrides. Internal cards (`internal`, `caseId`) open in the same tab: `target="_top"` in the desktop iframe, `/en/cases/...` on the English page. Behance cards open in a new tab.

## Media
- One mp4 per card in `data-src` (H.264, no audio, `+faststart`, 1280 px wide, 0.3-1.5 MB). Hover rules (desktop) and in-turn playback (tablet, phone) are unchanged and live in the controller and `scripts/projects/`.
- **Horizontal everywhere.** The homepage has no "vertical media on tablet and phone" rule (Kamila, 2026-12-07): Jane uses `jane-hero-wide.mp4` on all layouts. `jane-hero-tall.mp4` exists only for the case cover.
- Files: videos `assets/projets/celimax.mp4`, `napoli.mp4`, `tour-de-parole.mp4` (cut from `phones_animation_v3`: crop `1624:866:0:210`, Kamila's reference) and the loops of task 27 under `assets/cases/`.
- Still frame inside the card = a frame of its own video, `assets/projets/card-<id>.webp` (1024 px, webp q80, 33-55 KB; Tour de parole at 3 s because its first frame is empty pink). Ticket background (`--poster`, `styleAssets`) is a different picture: `bg/tdp-wide.webp`, `bg/celimax-wide.webp`, `bg/claude-wide.webp` (Kamila's files), `bg/napoli.webp`, the case cover for Jane and Motion design.
- **The still frame never fades out** (`.ticket-image img.media-layer:first-child { opacity: 1 }` in `styles/layered-ticket.css`): the video fades in over it. Without this the ticket background shows through the crossfade and flashes on hover.
- Recipe: `ffmpeg -i src.mp4 -an -vf scale=1280:-2 -c:v libx264 -crf 26 -preset slow -pix_fmt yuv420p -movflags +faststart out.mp4`; stills with `ffmpeg -frames:v 1` and `sharp` (`webp` q80).

## Look
- Ticket plate token `--ticket-panel-background` is `#fff`, one declaration in `styles/layered-ticket.css`, shared by desktop and tablet (`validate-generated-html.mjs` pins it).
- Phone cards follow the original rhythm by position: wide 360.879x245, narrow 266x157, wide, narrow, wide, narrow (`presentations.mobile.geometry` in the data). The old tall Tour de parole card (360.879x396) is gone because its video is a 1.875 crop. Phone text sizes are unchanged (title 24 px, description 14 px).

## Frozen baseline
Changed on purpose (Kamila's tasks 28): `tests/baseline/content-inventory.json` (orders, layouts, media, mobile sequences, `assetFiles`) and its single entry in `tests/baseline/artifact-lock.json`. There is no generator for the new state (`tests/inventory/generate.cjs` reads the original export and would produce the old six cards): after changing card data, regenerate the `layouts` rows of the inventory from `content/projects.json`, then update that one lock hash, then run `content:check` and `test:baseline-integrity`. The other 229 lock hashes are untouched.
Task 34 (2026-12-09) updated the `tests/qa` and `tests/phase-5` specs to these six cards. Still stale: `npm run test:inventory` and the project captures in `tests/qa/references` (opt-in comparison). Phase-4 specs that name Pilates, Longread or Inside out are not part of the gate.

## Deleted on 2026-12-07 (files named by no built page)
`assets/projets/bg/{celimax,longread,pilates,tdp}.webp`, `assets/projets/opt/{p1-bg,p2-b,p2-bg,p3-b,p3-c,p4-bg,p6-b,p6-bg,p6-c}.webp`. Kept: `opt/p2-a.webp`, `opt/p3-bg.webp`, `opt/p5-bg.webp`, `bg/insideout.webp` (case cards, Inside out record), `assets/projets/{pilates,longread,inside-out}.mp4` (still named in the `ext-resource-dependency` metas of `templates/page.html` and in the resource map of `portfolio-controller.js`; remove them together with those lines, not alone).
