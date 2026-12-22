# Rules of the texts and photos of the cases

Kamila's rules, moved word for word on 2026-12-22 (step 4.9в) from `docs/case-format.md`, which described the old site and is deleted. Block and field names in them are the old ones: `text-6` is now `text`, `hero-reveal.subtitle` is `description`; the frame fields (`focus`, `ratio`, `minVisible`, `headTop`) live in `content/cases/<id>.sources.json`. The checks `case:layout-check`, `face-headroom` and `validate-case-data` named below belonged to the old builder and are gone; the forbidden words are still checked by `npm run content:check` and `case-json-check`.

## Text length by container

Task 14 (2026-12-06, Kamila's numbers; replaces the old rule `item-text-length`, 90–180, which she never gave). Characters with spaces, the longer of the two languages. More room, more text; comparisons and equal items, near-equal length; little room, little text.

| Container | Characters |
| --- | --- |
| Case description at the left (`hero-reveal.subtitle`, 4 columns) | 60–100 |
| Description of a chapter or subchapter (`chapter-intro`, `text-6` after a `subheading`; 8 columns, 16px) | 250 (a little under is fine) – 350 (the top is soft); reported under 230 or over 400 |
| List "name at the left, text at the right" (`principles-list`, text in 6 columns) | every item two lines at least (about 130 and more), near-equal length; the whole block about 400–550 (a reading of Kamila's words, to confirm with her; an example maximum per item, not a rule: do not cut where there is more to say) |
| Pair of cards (`two-columns` compare, "Limites / Suite") | short, about 90–120; the two cards of a row differ by one line at most |
| Figure tiles (`stat-grid`) | a short caption, the same number of lines in one row |
| Table "name and value" in one line (`title-table`) | name + value up to 52; in the wide view up to 70 (the variant `wide`) |
| One item longer than the norm | allowed if it looks right on screen; Kamila decides (Greenly, "Graphiques dans Google Docs", 561 characters, kept) |

## Photo crops

Rules of the photographers (task 14, 2026-12-06), for `focus`, `ratio`, `minVisible` and the proportions of a pair:

1. **Air above the head:** 5–10% of the frame height above the crown; never cut the hair or the forehead.
2. **Never cut at a joint** (neck, wrists, knees, ankles): cut in the middle of a segment.
3. **The main object (the bag) whole,** at least 5% of margin to the edge; the hand that holds it is never cut.
4. **More room on the side the model looks to** than behind her.
5. **A portrait with a face is shown in its own proportions on a desktop** (`minVisible` 1), never squeezed under the 90svh limit; move `focus`, do not zoom.
6. **Sky or legs: the sky is cut.** When the window is lower than the frame, the crop comes from the top (`focus.y` towards 1, soles of the boots visible with at least 5% to the edge) and, where the 90svh limit crops further, `minVisible` is set so that the head keeps its air (rule 1): `minVisible` = 1 − (`headTop` − 0.05–0.10). Legs, hands and the bag are never the price of a lower window.
7. **Check:** the field `headTop` (0–1: the top of the head as a share of the file's height) on a frame with a face; the rule `face-headroom` of `case:layout-check` reports less than 5% of the visible height above the head. `headTop` is only for the check; it changes nothing on the page.

Jane after task 14: campaign pair `4:5` (basalt `focus.y` 0.15, `minVisible` 1); "Façons de le porter" pair `3:4` (both `focus.y` 0.15, `minVisible` 1); the Bilan pair is shown whole (boots not cut); the full-width "back-blur" frame (task 16) `focus.y` 1, `headTop` 0.18, no `minVisible` (the frame is 3:2 on every desktop window, below the 90svh limit, so it shows 89% of the file: boots end at 94% of the file, so the soles keep 6.7% to the edge and the head 8% of air). `headTop` is filled for these frames only; the other frames with a face still have none.

## Words the site never uses

The words «alternance», «apprentissage», «work-study», «apprenticeship» do not appear anywhere on the site (fr or en, cases, home page, metadata, alt texts); nor do the words of a trial or a guess: reconstruction, reconstitution, "reworked / rewritten for this case study", approximate, pilot, student (tone rule: a professional, not a student, nothing untrue; AGENTS.md, rule 19). The title and dates stay («Brand Designer chez Greenly (septembre 2024 – août 2026)»). `npm run content:check` fails on any line of `content/*.json` or `content/cases/*.json` that matches (`forbiddenWordErrors` in `scripts/content/case-data.mjs`).
