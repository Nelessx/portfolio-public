# Design refinement — October 2026

Why parts of the site read as cheap, and what changed. The navbar, the footer,
the hero and the message box (the enquiry form and its band) were left alone,
and that was checked rather than assumed (see the end).

## What was wrong

1. **Section names were set as metadata.** Every section, from "Development"
   on the home page to "Overview" on a project, was named in 11px uppercase
   mono. That's the same treatment as "8 PROJECTS" under it and as every tag
   and date. The type scale jumped from a 60px page title straight to
   metadata, so nothing on the page said "a new part starts here".
2. **Lines sat on the text.** A section's name was 16px under its rule, so the
   rule read as underlining the text instead of closing the section above.
   Lists added a hairline per row, and inside rows (features, tag runs), so a
   single project on /development carried five lines.
3. **The home page showed everything.** Eight projects in three different
   formats, then education, both offers, a five-step process and four links.
   That made it a denser copy of /development, not a front door.
4. **The left column was empty.** On the home page an 11px name and a tagline
   sat in the left quarter, beside a screenshot that took the other three, and
   the quarter stayed empty for the full height of the chapter.

## What changed

**Names.** Two new steps in the type scale: `--fs-section` (20 → 28px) and
`--fs-card` (18 → 22px). They come with three classes in globals.css:

- `.chapter-title` names a home chapter in its left column: 34px while the
  column is stacked (phones and tablets), then 31px at 1024 wide, rising to
  40px from 1280. It is the largest size that still fits "Development" and
  its count in the column at every width (measured, see below).
- `.section-title` names every inner section: Overview, The offer, Background,
  Capabilities, The photographs, and the rest.
- `.card-title` names one item in a set.

Counts sit beside a chapter name as a small figure (`.title-count`), the same
device the phone menu uses, and are read out in full ("Development, 8
projects"). The line under a chapter name is `.rail-line` (16px, muted).

**Space.** A section's name now sits `--space-md` (24 → 40px) under its rule.
The short beat between sections went from 64/96px to 80/128px. Rows on
/development have more room (64px top and bottom on a desktop, 40px on a
phone).

**Lines.** Features, offer inclusions and project features are short dash
lists with no hairlines. The tag run on a project row lost its rule. A list's
last row drops its divider when the next section opens on its own rule, so
two rules no longer stand a beat apart around nothing.

**The home page** keeps the live site's layout: each chapter's name in the
left column, its work in the right. A first version on this branch moved the
names into full-width headers; that was rejected, and this replaced it.

Each chapter opens on its one rule. 40px under it, the left column holds the
name (with its count as a small figure), one line and one link, and stays in
view while the work beside it scrolls past. The name's cap line and the top
of the first image are the same line (`text-box` trim). Below 1024 wide the
column stacks above the work instead: at 768 a quarter of the page is 149px,
narrower than "Development" at any size that reads as a chapter name.

- **Development:** the four projects that have a screenshot and a written
  outcome, two by two, as 16:10 cards with the name and the descriptor only.
  The screenshot leans in slightly on hover.
- **Photography:** six photographs in two justified rows.
- **Notes:** shown once a post exists; date and title, no lines between rows.
- **Work with me:** the availability line in the left column, the two offers
  side by side, and three ways to start (Get in touch, Résumé, and Scope,
  process and questions). Education lives on /about and the process on
  /development.

Measured at 1440 / 1280 / 1024 / 900 / 768 / 390: no name overflows its
column, the name and the first image start on the same pixel row from 1024
up, and no width scrolls sideways. The page is 3,381px tall at 1440 (the live
one is 4,859px).

Inner pages are unchanged by this: their sections still use `Section`, with
the name beside the content from 768.

**/development rows** set the project name on its own line with the
descriptor under it. Run together at 18px, "Nepali Calendar — A Bikram Sambat
Desktop App" broke inside the descriptor.

## How "nothing else changed" was checked

- **Protected parts.** The navbar, footer, hero, the Ask band and every form
  were fingerprinted before the work started: every visible element's
  position relative to its own root, its size and 18 computed styles. That
  covers 7 pages × 390 and 1440 wide × light and dark. After: **2,446
  elements, 0 differences.**
- **Reveals.** Every page was scrolled at a normal pace at 390 and 1440 with
  motion on, and every `[data-reveal]` element fired. No page scrolls
  sideways.
- `tsc`, `eslint` and `next build` pass.

## Still content, not design

- The two offers' "what's included" lists are each one long run-on item in
  the Studio, so they render as one paragraph on /development.
- The Weather Dashboard case study still holds the field's help text.
