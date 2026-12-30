# AGENTS.md — branch `rebuild/cases` (the new case pages)

Short version for this branch. The old AGENTS.md stays in `main` and in the git history. First read `docs/rebuild-plan.md` (plan of stage 4, appendix, journal of steps; in Russian).

## Goal
One shared base (tokens and blocks). A case page is content only: texts, pictures, the choice of blocks. The look changes in one file of the base, and every case changes with it.

## Where things are (since step 4.9б, 21-12)
- Base: `base/`. Data: `content/cases/<id>.json` and `<id>.sources.json`; shared files of the cases `content/cases-base/` (`content/projects.json` is another file: the home page). Source pictures and videos: `content/media/<id>/`.
- Generator `scripts/cases/`, checks `scripts/cases/tools/`. Built, never edited by hand: `cases/<id>/`, `en/cases/<id>/`, `media/<id>/`.
- Commands: `npm run case:build`, `case:build:check`, `case:images`, `case:checks`.
- After any edit of the look: `npm run case:changed` (builds, then names the blocks and pages that differ from the last commit on 1440, 834, 390).
- The home page (`/`, `/en/`) is built with the cases (`base/home/`, `content/home/`); the page 404 too (`base/lost/`); what every page has: `scripts/cases/common.mjs`, lines of `<head>`, `sitemap.xml`, `robots.txt`: `scripts/cases/head.mjs`; pictures for social networks: `npm run case:social`.
- The old generator (`npm run content:build`) builds only `desktop-project-embedded.html` of the old home page (its files stay in the branch: `docs/old-site-unused.md`); the old case pages are deleted (29-12).

## Main rule of the transfer
Where Kamila has accepted the lab, carry it over as it is in the lab, without fixes of your own. If you see a difference or a problem, show it to Kamila; do not change it yourself. Reference for the look: `artifacts/responsive-lab/` (branch `lab-archive`, a74be87). Open it with `npm run lab:serve` (port 8001), not from the server of the site: the lab patches the old pages, and since 4.9б the new ones stand at their address (No 132). Reference for the numbers: «каталог блоков и токены 12-12».

## Git
- Do not touch or merge `main` without a direct command of Kamila. Work only in `rebuild/cases`.
- No force push (forbidden completely), no `reset`, no deletion of branches or tags.
- Before the launch on the site there must be a tag of the old version of the site; it is never moved or deleted.
- Before work run `git status --short`. Do not overwrite uncommitted changes of others: tell Kamila.
- Commit only the files needed. Never commit: keys, personal data, phone numbers, correspondence, `.impeccable/config.json`, `claude/`, `artifacts/`, drafts.
- Commit and push of the branch are allowed by the rule in `~/.claude/CLAUDE.md`: the task is accepted, the checks of the step pass (figures in the report), an entry with the hash is in `docs/rebuild-plan.md`.

## Forbidden in the new code of the cases
- `!important`;
- `style=` in the markup;
- `support.js` and `x-dc`;
- code of the lab (`index.html` of the lab, `lab-motion.js`, patches);
- numbers and colours outside the tokens (`base/tokens.json` → `tokens.css`);
- fields of the look in the JSON of the cases (`span`, `ratio`, `ratioMobile`, `focus`, `headTop`, `minVisible`, `scale`, `tone`, `layout`, `side`, `grid`, `mobile`, `mode`). The JSON holds only content and the name of a block variant as a word;
- fonts from Google, blocks used only by `example`, the side menu `split`. The navbar and the footer are one shared part for the home page and the cases (`base/nav/`, `base/footer/`, Kamila 28-12, No 154): never a navbar or a footer of one page.

## Acceptance
Section 7 of `docs/rebuild-plan.md` and the checks of section 6. Between steps only the fast checks of the step; the full run once, after the approval of Kamila, before the words «вливай в main». The old checks (230 hashes, matrix 492, release run in the Linux lab) are not a criterion for this branch.

## Deadlines of checks (Kamila, 16-12, in force)
- Any check, measurement, comparison with the lab, screenshots and browser test runs **only with a hard deadline**: a limit for the whole run (timeout), a limit per step (a screenshot, loading a page or a picture: 15 seconds), and «done N of M» in the console every 30 seconds.
- Before a long check write an estimate of its time. If it runs longer than twice the estimate, or more than 10 minutes without output: stop it, find the cause, tell Kamila in one line.
- No more than a hundred screenshots per run: reduce the set.
- All the checks together: one script, `node scripts/cases/tools/run-checks.mjs`, with a deadline of 20 minutes for the whole run (24 with `--with-speed`, by the facts of step 4.8б) and a table «check, code, seconds»; every check has its own deadline inside. The heavy browser checks (`lab-compare`, `motion-latency`, `chrome-check`, `keyboard-check`, Lighthouse) run one at a time, with nothing else running; speed is measured only on the server that answers as GitHub Pages (`npm run test:serve:pages`, `tests/runtime/pages-server.mjs`).
- Do not touch processes of others (for example a Chrome left by old runs): tell Kamila whose they are, and close them only with her consent.

## Rules of Kamila for the cases
- **Text roles.** Every visible text has a role from `docs/case-typography-roles.md`; one role = one size and one line height; a heading is larger than the text under it.
- **Text length by container** (`docs/content-rules.md`, «Text length by container»): more room, more text; equal elements, equal length.
- **Photo crops** as a photographer would (`docs/content-rules.md`, «Photo crops»): 5–10 % of air above the head, no cut at a joint, the main subject whole.
- **Tone and forbidden words.** Never «пилот», «проба», «упражнение», nor alternance, nor «реконструкция», «приблизительно». Only facts of the case; unconfirmed figures stay as Kamila gave them.
- **Real exit codes.** A report gives the exit code of the test itself and the figures; chains like `| tail` that hide the code are forbidden. A red check never stays without a decision.
- **Kept outside the chat** (rule 21): decisions, rules, tasks and reports live in `docs/` and as a copy in «Cases and Jane» on the Mac. The repository is public: nothing personal goes here.
- **Copies in «Cases and Jane»** (Kamila, 21-12). Before copying a file into `~/Downloads/AI files and projects (do not delete)/Cases and Jane/`, compare it with the file that is already there. If they differ, keep the old version next to it with a date suffix (for example `DESIGN 21-12.md`), never overwrite it.
- **Clean data** (Kamila, 13-12). The new data (`content/cases/*.json`, `*.sources.json`) holds nothing that is not visible on the page in the lab: no `unused`, no `facts`, no unused fields, pictures or texts, nothing «for later». What is extra is deleted (the history stays in git). Only what is part of the page itself stays: the text for a screen reader (`alt`, captions of videos), the title of the tab, service fields of the structure. In doubt, show Kamila the list; do not delete.
- **Palette and roles** (Kamila, 21-12, changed 30-12, No 178). `neutral` and `pink` have the full scale 100–900; `bordeaux`, `peach`, `sky`, `coral`, `mint` have three colours each. `blue` and `lemon` are taken out and do not come back: the old palette in `_ds/` is only history. A step of the palette without a role is normal, it is not deleted. A page uses only colours that have a role, and reuses those roles; new content that needs a colour first gets a role. Details: `DESIGN.md`. Unused roles and other tokens are deleted as before (`token-usage-check`).
- **One set of rules, no crutches** (Kamila, 21-12). A new number is first looked for among the accepted rules (the same value with the same meaning is the same role or the same primitive); a separate token «for one thing» only when no shared rule exists.
- **Recording differences** (Kamila, 13-12). Any value that differs between screens or from the 12-12 catalogue, and any exception, is recorded with the date, the reason and the decision in `docs/catalog-vs-lab.md`. The same note (date, reason, decision) stands in the `usage` of that token in `base/tokens.json`, so that it is clear later why. A token that is not in the catalogue is also listed in `added` of `scripts/cases/tools/catalog-deviations.json`, a removed one in `removed`; `tokens-catalog-check.mjs` fails when the record does not match `tokens.json`.
- **Language of the documents** (Kamila, 21-12). Documents for AI (`AGENTS.md`, `DESIGN.md`, `base/catalog.md`, comments in the code and the tools) are written in English; names of tokens are not translated. Exception: the plan (`docs/rebuild-plan.md`) and the journal of decisions (`docs/catalog-vs-lab.md`) stay in Russian. Reports, questions and explanations for Kamila are in Russian.
- Kamila is a visual person: show with a picture on real texts; call elements what they look like on the page. Explain in simple words, in Russian.
- `tests/runtime/server.mjs` listens on 0.0.0.0 on purpose: Kamila opens the pages from her iPhone and iPad over the home Wi-Fi; do not put 127.0.0.1 back.
- Every report ends with the block «Для Камилы простыми словами» (what is done, commits and pushes, what is checked, what waits for her decision) and the line «uncommitted files N, unpushed commits N».
