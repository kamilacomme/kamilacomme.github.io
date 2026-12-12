# Maintenance guide for coding assistants

Use this guide together with the current [project status](docs/PROJECT-STATUS.md) and relevant component tests. The status summary at the top of that file is the current record; dated milestone notes below it describe historical checkpoints and may contain findings that were later resolved.

## Project overview

This is Kamila Comme’s static French/English design portfolio. The French homepage is `/`; the English homepage is `/en/`. GitHub Pages serves committed files from the repository root on `main`. There is no repository GitHub Actions deployment workflow; do not assume Pages runs the Node build. `.nojekyll` is required for the `_ds/` assets.

The site uses HTML templates, a Node content generator, JSON content, CSS, classic JavaScript, the existing `x-dc`/`support.js` browser runtime, and a WebGL curtain module. Playwright with Chromium, Lighthouse and Node’s built-in test runner provide QA.

Edit source files, then regenerate/check the static pages. The principal inputs are:

- `content/projects.json`, `content/about.json`, `content/ui.en.json`, and `content/site.en.json` for canonical project/About data and English UI/site copy.
- `templates/page.html`, `templates/404.html`, `templates/partials/navbar.html`, and `templates/cards/` for page markup.
- `templates/desktop-project-embedded.html` for the desktop Projects iframe document.
- `scripts/content/build.mjs` and its validators for deterministic generation.
- `styles/`, `portfolio-controller.js`, `scripts/projects/`, and `curtain-cloth.js` for presentation and behavior.

`index.html`, `en/index.html`, `desktop-project-embedded.html`, `en/desktop-project-embedded.html`, and root `404.html` are generated, committed Pages output. Do not hand-edit generated pages; change their source and run `npm run content:build` when generated output should be updated. `npm run content:build:check` verifies output determinism without changing the checked-in pages. `support.js` is generated runtime output whose source package is absent from this checkout; do not patch it as if it were application source.

## Component and behavior ownership

Keep one owner for each responsive behavior. `templates/page.html` contains the intentional desktop, tablet and mobile page structures; preserving those differences is not duplication by itself.

| Area | Source owner(s) | Responsibility |
| --- | --- | --- |
| Responsive profile and page shell | `scripts/shared/responsive-profile.js` (`window.KCResponsiveProfile`) | The single source of the profile rule (mobile <500; tablet <1080, or ≤1366 with touch-without-fine-hover or iPad/Android identity; otherwise desktop), the scene scale `s`, tablet scale `st`, mobile scale `sm`, page gutters (16/24, 32/32, 32×s) and the Navbar shell (`kc-tablet-nav`, `--kc-nav-*`, `--kc-page-gutter-*`, link/pill visibility, `--kc-nav-project-start`, `html[data-kc-profile]`). The homepage controller calls it inside `fit()` with its editor overrides; static pages load it with `data-kc-static-shell` and never load the controller. |
| Navbar | `templates/partials/navbar.html`; `scripts/shared/responsive-profile.js` (profile and shell); `portfolio-controller.js` (homepage interactions and ink); `styles/responsive-foundations.css`, `styles/base-and-accessibility.css`, `styles/hire-cookie-overrides.css`, `styles/nav-scrim.css` | One shared markup source; the main controller publishes responsive profile/geometry and interactions; styles handle visibility, appearance and focus. |
| Hero | Hero markup in `templates/page.html`; `portfolio-controller.js`; shared responsive styles | `PortfolioController.fit()` owns profile geometry, Hero fallback and shared gutter publication; the same controller owns slideshow advancement and reduced-motion pause/resume. |
| Projects — desktop | `templates/desktop-project-embedded.html`; `templates/cards/layered-ticket.html`; `styles/layered-ticket.css`; `content/projects.json` | The iframe template’s `measure()` owns desktop rail geometry and scroll mapping. The builder supplies canonical card data and shared layered-ticket markup. |
| Projects — tablet | `scripts/projects/tablet-project-layout.js`; tablet markup in `templates/page.html`; shared ticket template/styles | The tablet Projects script owns tablet rail, mode and semantic project-anchor geometry. It consumes the main controller’s published viewport/profile policy. |
| Projects — mobile | Mobile markup in `templates/page.html`; `templates/cards/mobile.html`; `styles/project-layouts.css`; `content/projects.json`; `scripts/projects/mobile-image-sequences.js`, `scripts/projects/responsive-video.js`; `portfolio-controller.js` | The main controller owns active profile and section/resize handoff; CSS keeps the editorial list in natural flow; the two project scripts own image-sequence loading and video lifecycle. |
| About | About markup in `templates/page.html`; `content/about.json`; `portfolio-controller.js`; shared responsive styles | `PortfolioController.fit()` owns profile geometry; `renderAbout()` owns scroll-linked card placement and animation. |
| Footer | `templates/partials/footer.html` (Footer and legal dialogs, one source for every page); `content/ui.en.json`; `scripts/footer/site-footer.js`; `curtain-cloth.js`; host adapters in `portfolio-controller.js` (homepage) and `scripts/static-page/static-page.js` (case pages) | `window.KCSiteFooter` in `scripts/footer/site-footer.js` is the sole owner of Footer geometry (`fitFooter`), legal dialogs (open/close, focus trap, Escape, sizing), lazy curtain activation (`attachCurtain`), scroll-derived curtain progress (`renderCurtain`) and the touch gust. Hosts only supply profile, scales and viewport helpers; the homepage controller keeps Navbar ink, cookie banner and language/resize handoff. `curtain-cloth.js` owns its renderer/simulation and reduced-motion lifecycle. |
| Language switcher | Markup in `templates/partials/language-switch.html` (homepage and case pages); `styles/language-switch.css`; `scripts/shared/responsive-profile.js` (gutters); `portfolio-controller.js` (homepage scroll restoration) | CSS owns circle appearance, focus and fixed placement. The controller publishes shared gutters and handles semantic route/scroll restoration; the switcher does not measure another section. |
| 404 | `templates/404.html`; `templates/partials/navbar.html`; `scripts/shared/responsive-profile.js`; `styles/static-nav.css`; `styles/404.css`; `scripts/content/build.mjs` | Static localized 404 content and the shared Navbar. The shared responsive module gives it the homepage profile, gutters and Navbar shell; `styles/static-nav.css` (`.kc-static-nav`) only sets the light-surface ink. Keep homepage animation/controller systems off this page. |
| Case-study pages | `templates/case.html`; `styles/case.css`; `content/cases.json`; `scripts/shared/responsive-profile.js`; `scripts/static-page/static-page.js`; shared Navbar, Footer and language-switch partials; `scripts/content/build.mjs` | Natural-flow pages at `/cases/<id>/` and `/en/cases/<id>/`. Profile, gutters and Navbar shell come from the shared responsive module (same as the homepage); `styles/case.css` owns the editorial grid (12 columns, 24px gap; 4 columns, 16px gap on mobile) via `html[data-kc-profile]`; `static-page.js` hosts the shared Footer; `scripts/case/dock.js` (with `styles/case-dock.css`; the setting `dock` in `content/cases.json`) and `scripts/case/carousel.js` are the sole owners of the chapter dock and carousel behavior and load only on case pages that have those blocks; likewise the reusable before/after slider, accordion and side window (`scripts/case/compare.js`, `accordion.js`, `drawer.js` with `styles/case-<name>.css`, markup in `scripts/content/case-components.mjs`). They never load `portfolio-controller.js`, `support.js` or project media controllers. Content comes only from the owner’s real materials. |
| Content generation | `content/*.json`; `templates/`; `scripts/content/build.mjs`, `scripts/content/validate-project-data.mjs`, `scripts/content/validate-generated-html.mjs` | Validate canonical bilingual records and deterministically render the committed static routes. |

Homepage project cards (order, ids, media, posters, phone rhythm, frozen-baseline update, deleted files): [docs/homepage-cards.md](docs/homepage-cards.md).

The shared responsive profile and page gutters (`scripts/shared/responsive-profile.js`, applied by the main controller on the homepage) are inputs to component owners, not permission for one section to measure or position another. Animation and geometry ownership are separate where documented above. Do not add a competing controller, duplicate Navbar/template, or second owner for Footer, About, desktop Projects, tablet Projects or media lifecycle. `docs/PROJECT-STATUS.md` records the broader M9 ownership contract and accepted exceptions.

## Responsive design rules

- Preserve the visually approved desktop, tablet portrait/landscape and mobile compositions. Check `docs/PROJECT-STATUS.md` before treating an old dated finding or screenshot mismatch as current.
- Use actual component/content fit and the existing active responsive profile. The profile depends on viewport and input characteristics; do not infer it from width alone.
- Prefer shared gutters, natural text wrapping, content growth and ordinary scrolling when a composition cannot fit. Keep text at its approved effective size; do not scale text-bearing containers to force a fit.
- Do not add one breakpoint per Figma frame, per-device pixel patches, new templates/controllers, or arbitrary geometry measurements. Figma frames are design evidence about relationships and states, not a production breakpoint specification. Consult `docs/phase-5-m10-figma-coverage.md` before proposing a visual behavior change.
- Preserve semantic continuity: the primary readable project or corresponding section should survive resize/language transitions where geometrically possible. Exact `scrollY` equality is not the contract.
- Keep the accepted 44×44 switcher overlap at exceptionally short heights unless the user authorizes changing it. The 50px Figma examples are stress references, not supported production targets.

## Safe change workflow

1. Read the current project status, source owner, neighboring styles/scripts, focused tests and applicable architecture notes before editing. Start with `git status --short`; do not overwrite or sweep in existing user changes.
2. Before a significant architectural, responsive or interaction change, write a concise implementation plan identifying the existing owner, proposed files, intended behavior, risks and focused validation. Make the smallest change in the correct owner. Update source inputs, not generated HTML or runtime bundles. If source or generator inputs change, run the deterministic build check and review any generated diff.
3. Run the directly affected test first. Include French and English, and the affected responsive profiles/orientations whenever content, routing, shared styles, geometry or interactions can differ by locale/profile. For browser specs, start `npm run test:serve` in a separate terminal (default `http://127.0.0.1:8000`) and set `BASE_URL` to that server if needed.
4. Use DOM geometry/computed-style evidence for geometry claims and actual browser interaction for behavior. Keep test assertions semantic and meaningful; correct obsolete instrumentation only when browser evidence demonstrates the assumption is wrong. Do not add arbitrary sleeps, force interactions, or remove a valid assertion to make a suite green.
5. Protect the visually approved designs. For changes affecting layout, typography, animation or responsive composition, provide actual before/after browser captures and measurements for the user's visual review before final acceptance. Automated test success is not visual approval. Do not create or replace historical references as a side effect of review.
6. Update relevant documentation when ownership, accepted limitations or test commands actually change. Keep dated checkpoint notes clearly historical; verify a claim against current source before repeating it.

## Build, test and release commands

Run from the repository root. Install the locked dependencies with `npm ci` when needed; use the checked-in `package-lock.json`.

```sh
npm run content:check          # Validate canonical bilingual content and assets
npm run content:build:check    # Verify generated static output is deterministic
npm run test:baseline-integrity # Verify the frozen reference artifact lock
npm run test:responsive        # Bounded M10 responsive geometry/interaction/resize QA
npm test                      # Full release gate (see below)
```

`npm test` runs the frozen-artifact lock before and after the gate, checks the recorded Chromium lab configuration and performance-comparison unit tests, runs the Playwright functional/visual suite, then runs bounded responsive QA. It does not replace `npm run content:build:check`; run the content checks separately before a release. The expected Chromium binary is `/usr/bin/chromium` unless `CHROMIUM_PATH` is explicitly configured. The Playwright configs use one worker and the recorded device/input profiles; preserve those settings for comparable results.

For a focused Phase 5 browser spec, start the local server in another terminal and run, for example:

```sh
npm run test:serve
BASE_URL=http://127.0.0.1:8000 npx playwright test \
  --config tests/phase-5/playwright.config.cjs \
  tests/phase-5/legal-dialog-keyboard.spec.cjs
```

Substitute the affected spec path. `npm run test:qa` runs the functional/visual Playwright suite alone. `npm run test:performance` runs the Lighthouse measurement set and is intentionally separate/heavy; do not run competing browser/Lighthouse jobs during controlled measurements. Preserve the recorded budgets and report run variability rather than claiming a win from a single sample.

The frozen references (the 230 hashes of `tests/baseline/artifact-lock.json`, checked by `tests/artifact-lock.mjs`, and the 492-point responsive matrix) are listed with their purpose in [docs/references.md](docs/references.md). Never use snapshot update flags, `UPDATE_BASELINE`, reference-recording commands, or manual replacements as a routine fix. A proposed reference change needs explicit user authorization and separate review.

## Git, backups and repository hygiene

- Inspect branch, status and remote refs before work or publication. Keep changes on an appropriate task branch unless the user explicitly requests documentation on `main` or otherwise authorizes the target.
- Do not overwrite existing work. Do not reset, rebase, move/delete preservation tags, merge to `main`, deploy or publish without explicit authorization. Force push is forbidden. Deleting a remote branch (`git push origin --delete`) is not a force push.
- Keep commits focused and include only authorized files. Before push, check the staged file list, run relevant checks, and confirm the intended remote branch head. Push only the authorized branch.
- Git is the backup. The working tree holds no `.bak`, `backup2`, `v2`, `old` copies or archive folders. Never touch: the 230 artifact-lock hashes and their reference files, the 492-point matrix, the original Jane images, `.github/workflows/`, `docs/site-fixes-1-6-review/flaky-diagnosis.md`, and `/cases/_foundation/` (its fate is the owner's T8 decision).
- Delete only what is committed. An unmerged branch first gets the tag `archive/<branch-name>` on its last commit, and the hash is recorded in `docs/PROJECT-STATUS.md`. A tag on `main` does not preserve commits of unmerged branches.
- Before deleting a file, check references in code, tests, `.github/workflows/`, `package.json` scripts, `scripts/content/build.mjs`, site pages and the sitemap. Generated HTML is committed and served from `main`, so “nothing imports it” does not mean “unused”; `npm run content:build:check` must still pass. Delete in groups, one commit per group, so one `git revert` restores a group.
- Each rule lives in one place: change it where it is and delete the old text. No “section N takes precedence” formulas. History lives in commit messages. Accepted decisions live in `docs/PROJECT-STATUS.md`; rejected hypotheses of the test-race diagnosis live in `docs/site-fixes-1-6-review/flaky-diagnosis.md`.
- GitHub Pages serves committed static output from the root of `main`; no checked-in Actions workflow builds or deploys it. `.github/workflows/phase-5-linux-lab.yml` runs only the Phase 5 suite as CI evidence. Before an authorized release, ensure generated pages are up to date, the bilingual build and full release gate pass, and the frozen reference integrity check passes. The full `npm test` gate must pass in the recorded Linux lab (Chromium at `/usr/bin/chromium`, version and platform checked by `tests/verify-lab.cjs`); macOS screenshot comparisons and focused specs are development evidence only and never replace it. After publication, check `/` and `/en/`, the main links, assets and the localized 404 responses. Preserve the prior-site tag and main-only files unless explicitly directed otherwise.

## Commits and repository state

Work must not pile up uncommitted. On a task branch (now `case-studies/jane-format`: noindex, not merged), Kamila's decision of 2026-11-28 allows snapshot commits without the 492-point matrix.

1. **Starting a task:** run `git status --short` first. If it shows uncommitted changes this task did not create, report them to Kamila and stop until she decides what happens to them.
2. **Finishing a task:** every accepted task ends with a commit on the task branch. Required checks for that snapshot: `content:check`, `content:build:check`, the 230 frozen hashes, and `case:publish-check -- jane` when Jane content was touched. The 492-point matrix and the full CI are required only before a merge to `main` (unchanged). Push the task branch (no force) at the end of the working session.
3. **"Do not commit" in a task** is valid only if the same task states when and by whom the commit will be made. Otherwise commit as in item 2.
4. **Never commit without Kamila's separate decision:** `.impeccable/config.json`, the contents of `claude/`, `artifacts/`, any scratchpad, and any file containing keys.
5. **Every session report ends with one line:** "uncommitted files N, unpushed commits N".
6. **Source of truth** is the project files and git, not chat memory. A new session starts by reading `AGENTS.md` and `docs/PROJECT-STATUS.md`.

## One base for every case (Kamila, 2026-12-06)

Every case takes its rules, distances, colours, tokens and components from the one shared base (`styles/case-tokens.css`, `case-content.css`, `case-blocks.css`, `case-conclusions.css`, `case-split.css`; catalogue `docs/case-components.md`). A rule is never written for one case. A component that needs variants has them recorded in the shared base and takes them from there. CSS for one case only is allowed for a block that no other case has: `npm run case:shared-check` fails on any other selector in `styles/case-<id>.css`. A change in one project that touches the others is named in the report on a line of its own and waits for Kamila's answer before the edit. A new block gets its row in `docs/case-components.md` (`tests/content/case-format.test.mjs` fails without it).

## Kamila's rules

Read by every assistant. They override habits, not the safety rules above.

1. **No full runs between stages.** Do not run the full `npm test` or the 492-point matrix between stages. Between stages run only the quick checks of what changed (`hierarchy-check`, `roles-check`, `content:check`, `content:build:check`, the affected page checks). The full run happens once, after Kamila approves and says "вливай в main".
2. **No screenshot folders for decisions.** Kamila compares before/after herself in the browser. To compare variants, make one summary sheet on our real content, quick and cheap.
3. **Text length follows its container** (characters with spaces; `case:layout-check`, rule `text-by-container`; details in `docs/case-format.md`, "Text length by container"): the case description at the left 60–100; the description of a chapter or subchapter (8 columns) 250 (a little under is fine) to 350 (the top is soft); a list "name at the left, text at the right" (6 columns) every item two lines at least (about 130 and more) and of near-equal length, a whole block of about 400–550 (a reading of Kamila's words, to confirm with her); a pair of cards ("Limites / Suite") about 90–120, the two of a row within one line; figure tiles: a short caption, the same number of lines in a row; one table line: the name and the value together are about 70 characters; in the wide view the table runs across the whole right field (the 8 columns of the page), the values at the right edge. More room, more text; comparisons and equal items, equal length; little room, little text. One item longer than the norm is allowed if it looks right on screen: Kamila decides (example: Greenly, "Graphiques dans Google Docs", 561 characters, kept).
4. **Tablet is the lowest priority**; desktop and phone come first.
5. **Tasks from Kamila's chat arrive as text in the chat.** Claude Code cannot see the documents of the Claude project.
6. **Conditional chain "wider than the field"** (starts only if Kamila decides to widen the fields): desktop 4/8 to 6/6 columns; Sommaire on the left to a black bottom menu with the language; remove the round language button; rework the Navbar; lift the minimum-characters rule. The chain is NOT being executed now.
7. **Colour on a plate:** all text on a `--surface-muted` plate or any coloured background is `--text-default`; levels differ by weight, not colour (`docs/case-layout-rules.md`, section 3).
8. **Gap under a heading** is counted from the text under it, so it is the same on every screen (`--kc-case-gap-title` = 24); the text does not scale, so the gap does not.
9. **Number and unit** are tied by a no-break space (list in `UNIT`, `scripts/content/case-blocks.mjs`); a value at the right of a row never wraps.
10. **Role first, then numbers.** Choose the role of a block by meaning, then take the numbers from the system, then check on screen. Never fit the role to the old numbers.
11. **Case tokens only.** Every block of a case page takes its sizes from `--kc-case-*`. The homepage tokens (`--kc-type-heading-*`, `--kc-type-project-*`) only on the cover and its phrase, until there is one base (`docs/case-layout-rules.md`, section 3).
12. **New or changed block:** a "was -> now" table for phone, tablet and desktop, and the test "the heading is larger than the text under it" on every screen.
13. **One stable proposal.** If the earlier one was wrong, first say exactly what was wrong.
14. **Kamila is a visual person.** When mentioning a block or "before/after", show a picture on real texts and styles; name elements as they look on the page, not by names from the code.
15. **Never claim "unused / not connected" about code without checking the built pages** `cases/*/index.html`.
16. **Every visible text has a role.** Each visible text on a case page has a role from `docs/case-typography-roles.md`; a new block first gets its role in the table; text without a role does not pass `tests/case/roles-check.cjs`. One size and one role = one line height.
17. **Real exit codes.** Every report of checks shows the real exit code of the test itself and its pass numbers; chains such as `| tail` that hide the exit code are forbidden (example: split-check was red and it was not visible).
18. **Focus ring and red checks.** The colour of the focus ring is set by the background of its container, not by the page (Ink by default, white inside the dark containers `#contact` and `.kc-case-dock-bar`, a two-tone ring for what floats over changing surfaces: the Navbar and the language circle); a red check never stays without a decision: it is updated or deleted, and the reason is written in `docs/PROJECT-STATUS.md`.
19. **Tone: a professional, not a student, and nothing untrue.** Never write that a project is a pilot, a trial or an exercise, that there was an *alternance* (apprenticeship), or that something was rebuilt "by reconstruction" or is "approximate"; no marks such as "reworked for this case study". Only facts of the case; a figure or detail that Kamila has not confirmed stays as she gave it. `content:check` fails on the words (`FORBIDDEN_WORDS` in `scripts/content/case-data.mjs`); the same rule is in `docs/case-layout-rules.md`.
20. **Photo crops, as a photographer does it** (`docs/case-format.md`, "Photo crops"): (1) air above the head, 5–10% of the frame height, never cut the hair or the forehead; (2) never cut at a joint (neck, wrists, knees, ankles), cut in the middle of a segment; (3) the main object (the bag) whole, at least 5% of margin to the edge, the hand that holds it never cut; (4) more room on the side the model looks to than behind her; (5) a portrait with a face is shown in its own proportions on a desktop (`minVisible` 1), never squeezed under the height limit: move `focus`, do not zoom; (6) check: rule `face-headroom` of `case:layout-check` (the field `headTop`, 0–1, in the data of a frame with a face) reports less than 5% above the head.
21. **Всё важное хранится не только в чате.** Решения, правила, задания и отчёты лежат в `docs/` этого репозитория и копией на Маке в папке `~/Downloads/AI files and projects (do not delete)/Cases and Jane`. Лабу `artifacts/responsive-lab/` после каждой сессии с правками копировать в ветку `lab-archive` и отправлять на GitHub. Репозиторий публичный: личные данные, телефоны и переписку сюда не класть.

- `tests/runtime/server.mjs` listens on 0.0.0.0 on purpose: Kamila opens the pages from her phone and other devices on the home Wi-Fi (only she and her husband use it); do not revert it to 127.0.0.1.

## Known limitations and deferred risks

Current accepted/deferred items, verified at publication:

- One base of site styles (the homepage tokens on the cover and its phrase, the 14px texts outside the scale: captions, Sommaire list, AI tabs, chapter dock) is a mandatory task, ranked above the "wider than the field" chain (`docs/shared-style-base-task.md`); the roles table `docs/case-typography-roles.md` lists them as caption / pending roles.
- The fixed 44×44 language switcher can overlap content at exceptionally short heights; accepted without a correction.
- A duplicate document fetch in generated `support.js` remains deferred because its source package is absent and editor/preview behavior could not be validated safely.
- Final controlled Lighthouse median budgets passed, but one English mobile LCP sample exceeded its median ceiling. This is lab data, not field performance.
- Responsive/accessibility validation was Chromium-based. It does not certify physical Safari/iOS behavior, hardware GPU behavior or complete WCAG conformance.
- `robots.txt` and `sitemap.xml` were absent and treated as optional for this launch. The full Figma visual-refinement phase and internal project case-study pages were not part of this release.

Use the current summary in `docs/PROJECT-STATUS.md` for present status. Older phase reports and dated status entries can describe resolved blockers; preserve them as history rather than treating them as current findings.

## Future page development

Build future project/case-study pages from the canonical content model and shared design tokens in `_ds/dsystem-023fcb25-9065-4256-8e64-9674caa319f6/tokens/`. Reuse `templates/partials/navbar.html` and the existing typography, color and spacing tokens; keep page-specific layout and content ownership clear. A case study may add components, styles and interactions when the feature genuinely needs them. Avoid unnecessary copies of shared components and competing owners; do not mistake that guidance for a ban on legitimate new page behavior. Add a route/template to the deterministic generator when static localized output is required, and validate both locale routes.

Do not load `portfolio-controller.js`, `support.js` page runtime, project media controllers or Footer WebGL solely to obtain the shared Navbar on a simple page. The 404 page is the current example: it uses the shared Navbar markup and isolated page styles without initializing homepage animation systems. Add only the runtime and styles a new page actually needs.

## Working principles from Kamila (standing, added 07.12.2026)

These apply to every assistant working in this repository. Kamila asked that they be written down so she does not have to repeat them.

1. **Do not treat the existing system as given or final.** A rule, component, file format or decision is not right just because it exists. A system that is still being built is not ideal; it may be improved, rewritten or replaced. Her earlier site was built on a wrong base and the errors snowballed, so challenge early.
2. **Challenge with research, not opinion.** When something looks wrong or improvable, propose the change and back it with how the industry and others do it, relevant standards (for example the W3C Design Tokens spec) and what fits her case. Others can be wrong too and standards differ: say how reliable the source is. Say what was and was not verified.
3. **Write down her standing instructions** (here, in `docs/`, in the Claude project docs and memory) so that all assistants see them.
4. **Run the needed measurements and audits yourself** (read-only first) instead of asking her to check.
5. **Direction of the site** (07.12.2026): case pages are calm and clean with a clear text hierarchy; the homepage is creative (Awwwards level) but systematic, not hand-placed chaos. One shared base of tokens for all pages: a rule used by two or more pages lives in the shared base and changes everywhere at once; a rule only the homepage needs is marked as homepage-only. Screen priority: 1440, 1920 and iPhone (11 and newer); tablets and very large screens are low priority. Roadmap and open questions: `docs/roadmap.md`.
