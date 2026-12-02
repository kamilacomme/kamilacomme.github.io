# Draft text for DESIGN.md: the conclusion blocks (task 29)

Status: a draft for Kamila's approval. `DESIGN.md` is not changed by task 29; this text goes in as a separate step after she accepts the blocks. Rules and numbers are those of `docs/case-format.md`, "Conclusion blocks".

## 1. The exception for numbers (replaces the end of the Don'ts line "numbers are used only as chapter numbers")

> **Don't** add shadows, thick black lines or decorative borders to the interface; numbers are used only as chapter numbers, with one exception decided by Kamila on 2026-12-02: the two-digit number (`01`, tabular figures, Body 16 Slate) of the rows of a `numbered-rows` block, inside that block only. Group captions and other lists are never numbered, and numbers never use the Label level.

And in the "Shapes" paragraph that says "no numbered markers": "no numbered markers, except the numbers of `numbered-rows` (see the Don'ts)."

## 2. The catalogue (a new subsection of Components, after "Principles" and the label columns)

> ### Conclusion blocks
> Six blocks for conclusions, lists and stages on a case page. They are templates: a case uses the ones its content needs. All of them are made of what the system already has: Ink and Slate text, one 1px `--border-subtle` line, the 4px radius, `--surface-muted` frames, Body 16 text, the item title in Figtree 700 24px (the Title token of a phone, −0.03em), the spacing ladder and the 12-column grid (4 columns on a phone).
>
> - **Three columns** (`columns-3`): three or six cards, each with a line above, a title and a sentence.
> - **Title and table** (`title-table`): the Title at the left, a table at the right; names in Slate, values in Ink at the right edge, or under the name when a value is long (the view is chosen for the whole table).
> - **Numbered rows** (`numbered-rows`): a line, a number, a title and a sentence per row; a compact view with a Body title; the same numbers over the cards of three columns.
> - **Two columns** (`two-columns`): a list of cards 6 + 6 when the values are not compared; a parallel register with two group captions, rows side by side, when they are.
> - **Cards with a frame** (`cards-photo`): four cards with a 4:3 frame, two by two on a tablet; every card of a group has a frame or none.
> - **Track** (`track`): three, four, six or eight stages on a line: a 16px dot (filled when done, an empty ring when not) and a hairline to the next one; vertical by default, horizontal from a 1176px container with four or eight stages.
>
> **Group captions are Body 16 Ink, not Label.** Item titles are only over a text of two lines or more. A three-column block does not stand next to a 6 + 6 text block or a four-column block; between them goes a full-bleed photo or another block of three columns.

## 3. Named rule (optional)

> **The One Line Rule.** Every line in a conclusion block is 1px `--border-subtle`; there is no other line, no box and no shadow. A track's dot is the only filled shape.
