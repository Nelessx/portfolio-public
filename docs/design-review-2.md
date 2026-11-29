# Design review 2: findings

Analysis only. Nothing in the site has changed. No finding touches the navbar, hero, footer or message cards; the few that come close are flagged under **Scope notes**.

**How this was done.** Every page body (home, about, contact, development, photography, notes, the photo set, two project pages) was screenshotted from the running site at desktop dark, desktop light and 390px mobile. Six reviewers went through the screenshots and the source. A second checker then tried to disprove each finding, re-measuring the numbers in a real browser. 51 findings survived; merged, they make the 35 below. Numbers are measured, not estimated.

**Short version.** The minimal direction works. The biggest wins are a few small bugs where the CSS breaks the design's own rules (#1, #2, #7) and how the actual work is shown (#2, #3, #9). Keyboard focus is invisible across most of the site (#4). Several fixes are content you can do in Sanity without code (#3, #5, #22).

Refer to items by number, e.g. "apply 1, 2, 4, 7".

---

## All items at a glance

| # | Fix | Where | Effort | Kind |
|---|-----|-------|--------|------|
| 1 | Section labels sit 112px too low and never stick | about, home, track pages | small | bug |
| 2 | Covers crop the screenshots (118% zoom leftover, 21:9 on detail pages) | project pages, grids, home | small | work |
| 3 | Image-less projects hold the best slots ("TR", "SN" on home) | home, development, detail pages | small (content) / medium (code) | work + content |
| 4 | Keyboard focus is invisible on most links | site-wide body | small | accessibility |
| 5 | "What's included" is one run-on line | development | small (content) | content |
| 6 | "At a glance" words overflow their cells | about | small | bug |
| 7 | Rows with both top and bottom rules only draw the bottom one | contact, track pages | small | bug |
| 8 | "Ask to see notes" goes to /contact with the wrong topic preselected | notes | small | flow |
| 9 | /photography shows one half-width photo and an empty half | photography | medium | work |
| 10 | About closing line says ".net" and splits "full-/stack" | about | small | copy |
| 11 | Contact header off-rhythm; live clock shown twice | contact, about | small | consistency |
| 12 | Project outcome looks like a second lede | project pages | small | hierarchy |
| 13 | Role/Type buried at the bottom; stack is the smallest text | project pages | small | hierarchy |
| 14 | Capabilities is 1020px of single words on mobile | about | small | mobile |
| 15 | Empty-state numerals bigger than the message | notes | small | hierarchy |
| 16 | Contact channels leave an empty grid cell and repeat the email | contact | small | layout |
| 17 | Email band still bleeds 32px past the content edge | contact | small | layout |
| 18 | Offer audience sentence set as tiny uppercase mono | development | small | typography |
| 19 | "Get in touch" / "More about me" are the weakest text in their sections | about, home | small | hierarchy |
| 20 | Photo grid gutters uneven (16px vs 32px) | photo set | small | spacing |
| 21 | On phones the wide lead card is the shortest one | development | small | mobile |
| 22 | Photo set titled "photos", no date, stray stage "1" | photography | small (content) | content |
| 23 | Education dates wrap an orphaned year; double rule before "Currently" | about | small | spacing |
| 24 | Track Ask band leaves the label grid (three left edges) | track pages | small | layout |
| 25 | Project body doesn't use the site's Section layout | project pages | medium | consistency |
| 26 | Item pages end abruptly with no way onward | project pages, photo set | medium | flow |
| 27 | Light + reduced motion: Index sits on the hero's dark tail | home | medium | accessibility |
| 28 | Section labels indented 20px for a near-invisible tick | about, home, track pages | small | alignment |
| 29 | "Client work" looks the same as tech tags | development | small | hierarchy |
| 30 | Section content stops 97px short of the right edge | development, about, home | small | alignment |
| 31 | Small tap targets: back link and viewer buttons | item pages, viewer | small | mobile |
| 32 | Project titles break mid-descriptor or start a line with "—" | project pages | small | typography |
| 33 | Generated copy reads mechanically ("notes work") | contact, notes | small | copy |
| 34 | Mobile Index rows put the counter on its own line | home | small | mobile |
| 35 | Home About teaser repeats the /about headline | home, about | small | content |

---

## Details

### 1. Section labels sit 112px below their content, and never stick
**Problem.** `.section-rail { position: relative }` at [globals.css:2839](../app/globals.css) is outside any `@layer`, so it beats Tailwind's layered `md:sticky` ([Section.tsx:66](../components/Section.tsx)). `md:top-28` still applies, so every label is pushed 112px down instead of sticking. BACKGROUND sits beside the second paragraph, EDUCATION beside the second entry, and home's ABOUT beside the fourth line. This breaks the core idea of the label-beside-content layout.
**Fix.** Delete that unlayered block (or move it into `@layer components`) and rewrite the stale rail comment above it. Tested live: offsets go to 0 and labels hold while their section scrolls.
**Risk.** Labels become sticky again, which is the documented intent. Check long /about sections for a label overlapping the next rule.

### 2. Covers hide part of every screenshot
**Problem.** (a) Parallax was removed, but [Cover.tsx:74-77](../components/Cover.tsx) still draws the image at `inset-[-9%]`, so every cropped cover is zoomed to 118% for nothing. The Nepali Calendar card shows "un" for "Sun". (b) Project detail pages force 21:9 onto 1.5:1 and 1.77:1 screenshots. Only 46% (calendar) and 55% (We Go Unplanned) of the image is visible, and on mobile it's a 342×147 strip.
**Fix.** Cover: inner layer `absolute inset-0` in both branches, drop `data-parallax`, trim the parallax part of the comment. Detail page ([slug]/page.tsx:180-186): pass `honest` to the project cover (keep 21:9 as the fallback, skip for portrait images).
**Risk.** Cropped covers zoom out about 15%; re-check any with a focal point. Detail pages get taller.

### 3. Projects with no image take the most prominent slots
**Problem.** Trio-Order, SNS and Task Manager have no cover. Home "Selected work" shows two placeholder frames, "TR" and "SN", both Development, although the code says it should draw from every discipline. On /development the two full-width slots go to image-less projects while real screenshots get half-width. Image-less detail pages open with a 487px slab that pushes Overview below the fold. Placeholders also show a "16:10" ratio badge that means nothing to visitors.
**Fix.** Content first: upload covers for those three in Sanity, or unfeature them. Code guards, if wanted:
1. Home showcase: one item per track, and prefer items with covers after `featured` (lib/content/index.ts, sanity/lib/queries.ts); pass `shortTitle` so home and /development agree on the label.
2. /development: the wide lead slot goes to the first project with a cover (TrackItems.tsx).
3. Detail page: render the cover block only when a cover exists.
4. Cover: remove the ratio badge.
**Risk.** Changes which two items home features. The code parts are medium effort; the content fix alone is small.

### 4. Keyboard focus is invisible on most body links
**Problem.** Outlines are removed site-wide ([globals.css:915-935](../app/globals.css)) on the promise that hover styles also show on focus, but they don't. Index rows, work cards, FAQ questions, photo thumbnails, viewer buttons, contact rows and the back link all look unchanged when tabbed to. This fails WCAG 2.4.7.
**Fix.** Mirror the existing hover styles onto `:focus-visible`, with no rings: `.well` edge, `.accent-row` wash, the FAQ marker, the `group-focus-visible:` twins of hover utilities on home/contact, `focus-visible:` on Lightbox buttons and the back link.
**Risk.** Mouse users see no change. The empty-state "Ask to see…" button is left alone, because its hover lives in `.btn-ghost`, which the hero also uses.

### 5. "What's included" in each offer is one run-on line
**Problem.** Each offer's `includes` holds one 250–300 character string with six deliverables separated only by spaces, so it renders as one row reading "…laid out with you Works properly on a phone…".
**Fix.** In Sanity, split each into six separate items; no code change needed. Optionally add a 90-character warning on the field (sanity/schemas/objects/offer.ts) so it doesn't happen again.

### 6. "At a glance" words overflow their cells
**Problem.** The Ledger always uses 4 columns and 44px figure type sized for short numbers. "Kathmandu" overflows its 169px cell by 57px, and "MERN Stack & Dot Net" runs 4–5 lines.
**Fix.** [Ledger.tsx:34](../components/Ledger.tsx): drop to 2 columns when any value is longer than 6 characters. In Sanity, tidy the values ("Dot Net" vs ".NET", and the "Currently" term clashes with the closing section).
**Risk.** Project Results ledgers with long values would also go to 2 columns.

### 7. Top rules never draw on rows that carry both groove-t and groove-b
**Problem.** Both classes paint one background layer, and `groove-b` wins, so only the bottom line shows. /contact has no rule under its header, and every track page's Ask band loses its opening rule.
**Fix.** Add a `.groove-y` class with two layers, and use it at contact/page.tsx:61 and [track]/page.tsx:190. Remove `groove-t` from the email band so the lines don't double up.

### 8. "Ask to see notes" sends visitors to the wrong form
**Problem.** The empty track's only button goes to /contact, where the topic select starts on Development. The same page already has a form preset to Notes further down.
**Fix.** Give the Ask section `id="ask"` and point the button at `#ask` (TrackItems.tsx:55, [track]/page.tsx:190). Enquiry itself is untouched.

### 9. /photography shows one half-width photo beside an empty half
**Problem.** The one-set layout shows only the cover (not one of the 20 photos), 568px wide, with the right half empty and the caption floating 470px away at the far right.
**Fix.** In TrackItems' one-gallery branch, wrap the photo, caption and summary in the left column, and fill the right column with six set photos plus "All 20 photographs". Add the ↗ arrow the other cards have, to both gallery branches or neither.
**Risk.** Six more lazy images. If the set is split (#22), this layout stops rendering.

### 10. About closing line reads "as .net & full- / stack developer"
**Problem.** [about/page.tsx:188](../app/(site)/about/page.tsx) lowercases the whole roles string, so the biggest closing text says ".net", misses "a", and breaks inside "full-stack".
**Fix.** Lowercase only capitalised words, add "a", and keep "full-stack" from breaking. Target: "Open to opportunities as a .NET & full-stack developer and photographer."

### 11. Contact header off-rhythm; live clock shown twice
**Problem.** /about, /development and /notes open the same way (rule, label row with a page fact on the right, heading 56px below); /contact doesn't. /about uses its top slot for a live clock the footer also shows, and "Open to opportunities" first appears 87% of the way down.
**Fix.** /about: put availability in the top slot instead of the clock. /contact: use the same header row as the track pages, with location on the right, and drop the bottom clock line.

### 12. Project outcome paragraph looks like a second lede
**Problem.** On mobile the lede (17px) and outcome (16px) are both muted grey, so the result claim doesn't stand out; on desktop the outcome runs 96px past the lede.
**Fix.** [slug]/page.tsx:147 only: `max-w-xl text-fg`.

### 13. Role and Type buried at the bottom; stack is the smallest text
**Problem.** Type and Role are the last content before the footer on mobile. The "Built with" stack is 11px, and when it wraps the second line starts with "·".
**Fix.** Move kind and role into the header meta line; render the stack as a simple list like /about's Capabilities; put the tag separator after each tag instead of before.

### 14. Capabilities is 1020px of single words on mobile
**Fix.** [about/page.tsx:140](../app/(site)/about/page.tsx): two columns at every width. Height drops from 1020px to 641px at 390px.

### 15. Empty-state numerals bigger than the message
**Problem.** On /notes the "02–05" placeholder numbers are 44px against a 36px title, and row 01 has no bottom rule.
**Fix.** [Section.tsx](../components/Section.tsx) EmptyState: small label numerals like the home Index, shorter placeholder rows, `groove-b` on row 01.

### 16. Contact channels leave an empty cell and repeat the email
**Fix.** Remove the Email entry (the big band above already has it), leaving 3 full pairs. Span the last row if the count is ever odd.

### 17. Email band still bleeds past the content edge
**Problem.** `.band-accent` keeps negative margins meant for a filled band; now it's transparent, its bottom rule sticks out 32px each side (to 4px from the screen edge on mobile).
**Fix.** Remove `band-accent` from contact/page.tsx:69 and delete the now-unused class.

### 18. Offer audience sentence set as tiny uppercase mono
**Fix.** [Selling.tsx:105](../components/Selling.tsx): set it as a normal 16px sentence with a small "For" label.

### 19. "Get in touch" / "More about me" are the weakest text in their sections
**Fix.** Both call sites: `text-base text-fg py-3 -my-3`, bigger and brighter with a ~48px tap area and no layout shift.

### 20. Photo grid gutters uneven
**Fix.** [Lightbox.tsx](../components/Lightbox.tsx): `gap-x-6` / `gap-y-6`, matching the 24px card grids.

### 21. On phones the wide lead card is the shortest
**Fix.** TrackItems: wide cards use 16:10 below `sm` and 16:7 above. Ship with the badge removal in #3.

### 22. Photo set content (Sanity)
**Problem.** The set's heading and tab title are "photos", the summary is "photos by me", there's no date, one "Chitwan" location covers temples and snow peaks, and photo 1 has a stray stage "1" under the counter.
**Fix.** In Sanity: give it a real title and summary, set the date, clear image 1's stage. Better still, split it into 2–4 sets by place.

### 23. Education dates wrap; double rule before "Currently"
**Fix.** about/page.tsx:168-170: wider date column with no wrapping, and no bottom rule on the last row.

### 24. Track Ask band leaves the label grid
**Problem.** Every band above puts its label on the left and content from the same edge; the Ask band doesn't, so the page ends stepping through three left edges.
**Fix.** Lay out the Ask band like Section: label left, heading and lede right, form under them.
**Scope note.** This moves the message card's left edge (its width stays 649px). Skip if that counts as touching it.

### 25. Project body doesn't use the Section layout
**Fix.** Rebuild the project body as `<Section label="Results">`, `<Section label="Overview">` and `<Section label="Built with">`. Depends on #1.

### 26. Item pages end abruptly
**Fix.** Photo set: a closing rule with a back link. Project pages: a "Next project" row linking to the next project in the track.

### 27. Light theme + reduced motion: Index on the hero's dark tail
**Problem.** Without the pin, the hero's dark-to-paper fade runs ~260px into the Index, so its labels fall below 4.5:1 contrast. Only with light theme and reduced motion together.
**Fix.** Body-only: a modifier on the Index section that adds top padding in that one case.
**Scope note.** The real cause is in the hero's backdrop geometry, which is out of scope.

### 28. Section labels indented 20px for a near-invisible tick
**Fix.** Remove `md:pl-5` and the 1px tick span from Section, so labels line up with every rule at x=152. Ship with #1.

### 29. "Client work" looks like a tech tag
**Fix.** Add `text-fg` to the basis tag only (TrackItems.tsx:275, 334).

### 30. Section content stops 97px short of the right edge
**Fix.** [Section.tsx:77](../components/Section.tsx): `md:col-span-9`. Running text stays capped by its measure classes.

### 31. Small tap targets
**Fix.** Back link `py-3 -my-3`; viewer buttons `h-11 w-11`.

### 32. Project titles break badly
**Fix.** A non-breaking space before the first " — " so the dash stays with the name.

### 33. Generated copy reads mechanically
**Fix.** Contact lede: "Open to development and photography work." Notes empty state: writing-specific copy ("Nothing published yet…").

### 34. Mobile Index rows put the counter on its own line
**Fix.** Put the counter and title on one baseline below `md` (page.tsx:355-361). Rows go from 170px to 143px.

### 35. Home About teaser repeats the /about headline
**Fix.** Your call: write a different /about opener in Sanity, or show a shorter home line plus the existing stats row.

---

## Scope notes

- **#24** moves the message card's left edge (the card itself is unchanged). Skip it if you'd rather the card doesn't move at all.
- **#27** works around a problem whose real cause is in the hero; the workaround itself only touches the Index.
- **#4** skips the "Ask to see…" button, because its styles are shared with the hero's Résumé button.
- Nothing proposed edits Header, Footer, Enquiry, SelectField, the hero section, or the shared `.btn`, `.btn-ghost`, `.label`, `.glass` styles.

## Content-only (Sanity, no code)

- #3 covers for Trio-Order, SNS, Task Manager
- #5 split each offer's "What's included" into separate items
- #22 photo set title, summary, date, stage
- #6 About stats wording
- #35 About statement (option A)
