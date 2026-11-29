# The note page — October 2026

A note should be effortless to read. The old page was clean but made reading
work harder than it had to. This is what changed and why, with the numbers
measured in the browser before and after.

## What was in the way

| Measured at 1440 wide | Before | After |
|---|---|---|
| Body size | 16px | 19px (17px on a phone) |
| Body weight | 350 (light), 330 (dark) | 390, 370 |
| Body ink and contrast | the secondary grey, 6.1:1 light, 7.0:1 dark | near-black, 11.1:1 light, 12.4:1 dark |
| Line length | 65 characters | 65 characters (kept) |
| Line height | 1.75 | 1.68 |
| Section heading | 36px, 2.25 times the text | 28px (22px on a phone) |
| The left quarter of the page | empty | the date, reading time, tags and "On this page" |
| End of the note | the footer | an end mark, then "Next note" |

1. **The text was the fine print.** A 24px summary sat above 16px body text in
   the site's secondary grey at a light weight, so the part a visitor came to
   read looked like the least important thing on the page.
2. **Headings interrupted.** At 36px each section heading read as a new page.
3. **The space was unused.** On a desktop the text hugged the left edge, two
   thirds of the screen stayed empty, and the margin beside it held nothing.
4. **Nothing helped the reader along.** No reading time, no sense of where they
   were in the note, and the page ended in the footer.

## The design

**The site's own grammar.** The title stays on the shell edge, where every page
and chapter name sits. The text starts on column 4, the edge the home chapters
and the hero's tagline already use. The quarter between them becomes the margin
a printed essay has, and it stays in view while the text scrolls:

- the date and "1 min read";
- the tags;
- "On this page": the note's sections, with the one being read marked. A
  section counts as being read once its heading passes a line 30% down the
  screen, where the eye sits.

Below 1024px wide the margin stacks: the facts sit under the title, the section
list is left out (notes are short), and the text takes the full width.

**The reading column** (`.note-prose`, `--fs-read`) is one step up the scale at
every width, slightly heavier, and in near-black: the ink mixed 86% into the
ground, so it is clearly the main voice without the glare full ink has on the
dark theme. The measure is set in em, so it stays about 66 characters at every
size. Section headings are close to the text size, with more space above than
below so each belongs to what follows. Links are underlined at rest, and a link
to another page of the site no longer opens a new tab.

**Small pleasures:**

- A "#" appears beside a section heading on hover, for linking straight to it.
- Code samples are highlighted on the server in the site's two colours,
  keywords in the accent and strings in the hero's red, with the language and a
  Copy button that says "Copied". Every token clears 4.5:1 in both themes:
  5.6:1 or more in light, 6.8:1 or more in dark.
- A small square in the accent closes the last paragraph, the way a magazine
  closes a piece.
- "Next note" at the end, with a link to all notes, so the page never dead-ends.

Search engines also get the note's date, summary, keywords and reading time.

## Where it lives

- `components/notes/NoteArticle.tsx`: the layout.
- `components/notes/NoteToc.tsx`: "On this page".
- `components/PostBody.tsx`: `variant="note"`. Case studies keep the default.
- `components/CodeBlock.tsx` and `CopyCode.tsx`: code samples. Their frame is
  also used by case studies.
- `lib/notes.ts`: sections and reading time.
- `app/globals.css`: `--fs-read`, `--code-keyword`, `--code-string` and the
  "THE NOTE PAGE" block.

## How it was checked

- Reading size, line length, contrast and heading sizes measured at 1440 and
  390, light and dark.
- Code token contrast measured against the code surface in both themes.
- No sideways scroll at 390, 768, 1024 or 1440. Code samples fit without
  scrolling on a phone.
- With motion on, every revealing element fires on the notes and on a project
  page.
- The Copy button was clicked and the clipboard read back. The heading "#" was
  hovered.
