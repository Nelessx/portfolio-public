# The photography page

Branch: `photography-page-redesign`

Two passes. The first replaced a page that hid its own subject; the second
replaced the first, because the shape it chose was wrong.

---

## Pass 1 — what was wrong with the original

Measured in headless Chrome at 1440×900, 820×1180 and 390×844, both themes,
before anything changed.

| | Measured |
|---|---|
| Document height | 2,141px |
| The `#ask` enquiry band | 822px — **38.4% of the page** |
| Every photograph, by area | 333,388px² — **about 11%** |
| Images in the DOM | 7 |
| …hidden from assistive tech | **6**, at 144×192px each |
| Links into the work | **1** |
| `<section>` elements | 1, and it was `#ask` |
| The only heading naming the work | `<h2>photos</h2>` |

The contact form was the largest object on a photographer's page. Each
thumbnail was 1/289th of its source file and the whole column sat inside
`aria-hidden="true"`, so to a screen reader the page held *zero* photographs
and one link named `photosEARTH · 20photos by meAll 20 photographs`. The home
page's six-photograph teaser showed more photography than the photography page.

## Pass 2 — what was wrong with the fix

Pass 1 replaced that with a banded "hang": justified rows whose heights came
from the photographs' own proportions, one band breaking to the full viewport.
It was 18× more photograph and every measurement improved.

The owner rejected it. Three instructions, verbatim:

> "add some patters or design in the background but minimilistic designs like
> a drawings of leaves steams flowers etc … just line arts that support the
> theme"

> "keep it and make the pictures grid of 4 colums just like inside the album"

> "let the photography page show all the pictures from all the albums and
> people can still go to a particular album if they like"

So the banded layout is gone. What follows is what the page is now.

---

## The grid

`Lightbox variant="sheet"` — **the album page's own grid**, not a second one.
It packs a ratio-aware masonry at 2 / 3 / 4 columns (272px columns at the
1136px measure) and opens the same full-screen viewer, deep-linked `#photo-N`.

Reusing it is not laziness. A second masonry would mean a second set of column
rules, a second focus recipe and a second viewer to keep in step — and the
measured consequence of *not* reusing it is on record: `.photo-tile:focus-visible`
(the home page's own photo grid) is a bare `box-shadow` with no `forced-colors`
partner anywhere, while `.plate:focus-visible` has one on the very next line.

## All albums, one page

`allPhotographs()` flattens every album in CMS order (featured first, then
`order`) and, within each, the order the photographs were arranged in.

**No sorting, no interleaving, no de-duplication.** Re-ordering across albums
would invent a sequence nobody chose, and the only key that could dedupe — the
asset URL — would silently drop a photograph deliberately filed in two places.

Each plate keeps two numbers: `folio`, its position on the page, and `inAlbum`,
its position in its own album. They are kept apart so neither link can address
the wrong frame once there is more than one album.

An **albums band** lists each album — cover, title, location, count — linking
to its own page. With one album it is one row, and it is the same object that
holds four rows later without the page changing shape.

## The index of plates

Kept from pass 1, because the grid carries no words: a masonry of twenty frames
says nothing about what any of them is.

Each row now links to **the album** at `#photo-<inAlbum>`, not to this page's
own viewer — and that is a correctness fix, not a preference. `Lightbox` opens
`#photo-N` from its mount effect and from `popstate`; a same-page hash link
fires neither, so a row pointing at this page's viewer would scroll to nothing
and silently do nothing. Pointing at the album means the hash arrives on a
fresh mount, where the viewer opens on exactly that frame.

Set **as authored, at body weight**. `.label` — mono, upper case, tracked —
would normalise inconsistent capitalisation into something that looks like a
convention instead of twenty separate decisions, and would set this set's
misspellings in the register `globals.css` reserves for verified apparatus.

## The line art

Three continuous-line botanical drawings, each **one unbroken path** — a single
`M`, then nothing but curves. Hand-authored bezier data, not traced: a traced
outline is dozens of subpaths and reads as clip-art the moment it is drawn on.

They were rendered and looked at before shipping, which is how two of the five
candidates were cut — a "tendril" whose loop closed into a near-perfect circle
read as a lasso, and a second flower read as two abstract loops rather than a
head.

| Piece | Drawing | Where |
|---|---|---|
| `masthead` | long stem, four-petal flower, trailing leaf | behind the header, right third |
| `divider` | two-leaf sprig | in flow, between the grid and the albums |
| `index` | three blades of grass | behind the index, rising from the left gutter |

**Placement was measured, not guessed.** At full width the masthead stem ran
straight through the lede's second line; the lede is capped at `--measure-lede`
and ends around 725px inside a 1136px column, so the drawing is now held to
the clear band beyond it and runs off the right edge — the way a line leaves
the frame in a drawing rather than stopping at it.

**Ink** is `color-mix(in oklab, var(--fg) 22%, transparent)` — one declaration
for both themes, so they cannot drift. 22% sits clearly present on the cream
ground and still quieter than the hairline rules around it, which are
`--line-strong` (52% light, 40% dark).

**The draw-on** uses `pathLength="1"`, which renormalises every path to a
length of 1 — so `stroke-dasharray: 1` is always exactly one dash and the
offset always travels exactly once, whatever the real geometry. No JavaScript
measures anything; the state comes from the site's own `[data-reveal]` observer.

**Both dash rules are guarded by `.js`**, and that is the load-bearing part.
The class is added by the inline theme script before first paint, so with
scripting off neither rule applies and the drawing renders **complete** rather
than as an invisible zero-length dash. Verified by removing the class at
runtime: `stroke-dasharray: none`, `stroke-dashoffset: 0px`.

Reduced motion needs no rule of its own — `useReveal` resolves every element
immediately when the preference is set, and the base layer clamps
`transition-duration` to 0.01ms, so the line lands **fully drawn** rather than
never drawn. That pairing is the whole reason this technique is safe.

Forced colours would turn a quiet 22% hairline into solid `CanvasText`
scribbles, so `.art { display: none }` there. Below 48rem the two background
pieces are hidden — a phone has no spare width for a drawing to be quiet in —
and only the divider, which has its own line, survives.

---

## What changed

| File | Action |
|---|---|
| `lib/photo.ts` | rewritten — `allPhotographs`, `withPhotographs`, `byAlbum` |
| `components/photography/LineArt.tsx` | new — the three drawings |
| `components/photography/Albums.tsx` | new — the way into a single album |
| `components/photography/Hang.tsx` | rewritten around the Lightbox grid |
| `components/photography/PlateIndex.tsx` | grouped by album, links into albums |
| `components/photography/PlateSequence.tsx` | **deleted** — the banded layout |
| `app/globals.css` | the band block replaced by the art block; index rules kept |
| `app/(site)/[track]/page.tsx` | gated edits only, on `isGallery` / `hang` |

## Results

| | Original | Pass 1 | Now |
|---|---|---|---|
| Document height | 2,141px | 8,323px | 4,422px |
| Grid columns at 1440 | — | 1–3 bands | **4** |
| Photographs shown | 1 (+6 hidden) | 20 | **20** |
| `#ask` share of the page | 38.4% | 9.9% | **18.6%** |
| Links into the work | 1 | 40 | 41 |
| Nameless links | 0 | 0 | 0 |

Headings: `h1 → The photographs → Sets → Index of plates → Tell me what you're
working on.`

### Blast radius

Rendered `<main>` markup fetched and compared character-for-character against
the **original pre-redesign baseline**, with React `useId`, Next server-action
tokens and the live clock neutralised:

```
IDENTICAL   /                             IDENTICAL   /about
IDENTICAL   /development                  IDENTICAL   /contact
IDENTICAL   /notes                        IDENTICAL   /development/nepali-calendar
IDENTICAL   /photography/photos
CHANGED     /photography        28,959 → 76,575
```

`/photography/photos` matters most: the same `Lightbox` now mounts on two
pages, and it is byte-identical.

### Checks

- `tsc --noEmit`, `eslint` and `next build` all clean. The build runs
  `sanity/types.check.ts`, so the query/type bridge still holds.
- No horizontal overflow at 390 / 820 / 1440 in either theme. 4 columns at
  1440, 2 at 390; the index reflows 3 → 2 → 1.
- Real `Tab` presses through 32 stops: plates take the outset double ring with
  names of the form *"Photograph 1 of 20: sun leaves"*; index rows light their
  own hairline via `--groove-a` and take a `forced-colors` outline.
- Draw-on verified live: below the fold `stroke-dashoffset: 1`, after scrolling
  `0`, and complete with the `js` class removed.
- Lightning CSS preserves `color-mix`, the dash rules and the `.js` guards
  through minification.
- No dead code: every export in `lib/photo.ts` has a caller, and none of
  `.plate-band`, `.plate-cell`, `.plate-folio` or `.plates` survives anywhere.

## For the owner — content, not code

The code depends on none of this.

1. **The band is headed "Sets", not "Albums."** That word comes from the
   track's `noun` field in the Studio, which `lib/content/index.ts` fills in
   and which the home page and the track listing also read. Renaming `set` to
   `album` there changes all three together; hard-coding "Albums" here would
   have changed one of them and left the others saying "sets".
2. **Add the cover to the set's images.** It is a separate field from
   `images`, so `#photo-N` cannot address it and it appears nowhere in the
   grid. In the images array it becomes another plate and opens like the rest.
3. **`Sclupture`, `monastry`, `petel`** are visible in the index. They already
   shipped to screen readers as alt text on two pages.
4. **`photos` / `photos by me` / `EARTH`** — the page routes around all three,
   but they are still the album page's h1, summary and colophon, and "photos"
   is now the album row's title.
5. **`shotAt` is empty**, and there is no EXIF on any of the twenty, so there
   is no honest route to a date without it.

## Known, not fixed

`[data-lift] > li` in `components/ScrollAnimations.tsx:120` tweens from
`opacity: 0` **outside** the `!reduced` guard at line 45, so under
`prefers-reduced-motion` those cards stay invisible until scrolled. It renders
on **zero pages** today. The photography page never used it and now cannot:
its grid is `.sheet`. Fixing it is a one-line change in a file that also drives
the hero, so it deserves its own reviewed change.
