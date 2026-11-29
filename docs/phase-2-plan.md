# Phase 2 — Rooms and honest media

Survey-grounded plan. Every claim below was checked against the working tree at
`1107594`, and against the Next 16 docs in `node_modules/next/dist/docs/` as
`AGENTS.md` requires. Where `expansion-plan.md` was wrong, §5 says so.

**Scope as written in `expansion-plan.md` §10:** `track.room` with dark and
paper grounds; the aspect-honest media primitive; the `.caption` tier; column
galleries; the Header over-dark fix; Lightbox split into grid + viewer. Four
days.

---

## 1. What the plan got right

Four claims verified in the tree, unchanged:

**Image dimensions are in the pipeline and read by nothing.** The GROQ
projection pulls `asset->metadata { lqip, dimensions }` (`sanity/lib/queries.ts:14`),
`toContentImage` copies them onto `ContentImage.width` / `.height`
(`sanity/lib/image.ts:47-48`), and a grep for readers across `components/` and
`app/` returns zero. Every image on the site is force-cropped into a box chosen
by the layout, with the true proportions sitting one property away, unused.

**The Header's over-dark detector is home-page-only.** It queries
`[data-light]` (`components/Header.tsx:45`) — an element that exists solely in
the hero (`app/(site)/page.tsx:91`) — and when it finds nothing it returns
`false` early (`Header.tsx:46-49`). A dark room on a track page would therefore
scroll a bar carrying the *light* theme's near-black ink over a near-black
ground. This is the same 1.4:1 failure the detector was written to prevent,
one layer up. It must land in the same commit as the room, not after it.

**There is no `.caption` tier.** Captions currently borrow `.label-quiet`
(`Lightbox.tsx:129`, `Lightbox.tsx:213`) — a uppercase mono utility built for
metadata, not for a sentence under a photograph.

**A subtree can opt into a theme.** `[data-theme="dark"]` is deliberately not
scoped to `:root` (`app/globals.css:690`, and the comment above it says why),
and `[data-viewer]` already redeclares a token on top of that
(`globals.css:749`). The room mechanism does not need inventing; it needs
extending.

---

## 2. Where the plan is wrong

### The Lightbox viewer is already aspect-honest

`expansion-plan.md` files "Lightbox split into grid + viewer" under *honest
media*, implying the viewer crops. It does not: the full-screen image is
`fill` + `object-contain` (`Lightbox.tsx:178`), which is already correct.

The cropping is entirely in the **grid**, which forces `aspect-[4/3]` on every
thumbnail (`Lightbox.tsx:126`). Splitting the component is a code-organisation
change worth doing on its own merits; it fixes nothing about proportions. The
actual fix is one aspect box, not a refactor.

### `dark` and `paper` are not the same size of job

The plan's §5 table lists them as two values of one field. In the tree they are
not comparable:

- **`dark`** is nearly free. The `--d-*` palette already exists in full, and
  `[data-theme="dark"]` already maps it. The room is an attribute plus a
  background paint.
- **`paper`** has no palette at all. `globals.css` carries exactly two
  complete sets, `--l-*` and `--d-*`. A paper ground means authoring a third —
  every token in the mapping block at `globals.css:565-600`, roughly forty of
  them, including the glass dialect, the shadows, the grain and the accent.

Costed as one field, paper is most of the phase.

### It is seven aspect boxes, not one primitive

Every hardcoded crop, all of which need a decision:

| Where | Box |
| --- | --- |
| `app/(site)/page.tsx:267` | `16/10`, or `21/9` when solo |
| `TrackItems.tsx:112` (gallery, solo) | `3/2` |
| `TrackItems.tsx:160` (gallery, grid) | `4/3`, or `21/9` when wide |
| `TrackItems.tsx:211` (work, solo) | `21/9` |
| `TrackItems.tsx:276` (work, grid) | `16/7` / `16/10` |
| `Lightbox.tsx:126` (thumbnails) | `4/3` |
| `app/(site)/[track]/[slug]/page.tsx:165` | via `Cover` default |

`Cover` also draws a `21:9`-style ratio badge on the placeholder
(`Cover.tsx:68-72`) parsed out of the `aspect` string — so making `aspect`
optional has a second, easily-missed consequence.

---

## 3. What the plan never mentions

### Parallax and aspect-honesty are in direct conflict

`Cover`'s inner layer is inset **negatively** (`absolute inset-[-9%]`,
`Cover.tsx:45`) so ScrollAnimations can move it ±8% on scroll
(`ScrollAnimations.tsx:158-168`) without exposing an edge. That only works
because the image overflows its frame — i.e. because it is cropped.

An aspect-honest frame has no overflow to spend. Move it and you show the
ground through the gap. This is *why* the plan's §5 table says photography
"refuses parallax", but the plan presents that as art direction; it is a
structural requirement. Any honest-aspect image must opt out of `data-parallax`
in the same change, or it will visibly tear on scroll.

### A room silently overrides the visitor's own theme choice

`data-theme` on `<html>` is the visitor's explicit pick, stored in
`localStorage` and applied before first paint (`ThemeProvider.tsx:35`, `:79-96`).
A track that forces `dark` overrides that on its page, with the toggle still
sitting in the header appearing to do nothing.

This is a real decision, not a detail. Three defensible answers: the room always
wins (art direction), the room wins only in "system" mode, or the room only
adjusts *surfaces* and never the ground.

**Decided: the room always wins, and the theme toggle is hidden on a room
page.** A control that visibly does nothing is worse than an absent one. The
middle option was rejected on the grounds that it makes the site render
differently for two visitors with no way to predict which — untestable, and
unreviewable in a screenshot.

### Column galleries break the sequence, which for a photo set is the work

CSS `columns` fills top-to-bottom, column by column. DOM order is preserved
(so screen readers and the lightbox index stay correct) but the *visual* order
stops matching it: image 2 lands under image 1, not beside it. For a set where
the edit order is the point, that silently reorders the work.

Also `data-reveal-delay={String((i % 3) * 60)}` (`Lightbox.tsx:115`) hardcodes a
three-across row for its stagger, which is wrong the moment the layout is
column-based or the count is not a multiple of three.

**Recommendation: not columns.** A justified-rows layout keeps left-to-right
reading order and gives mixed portrait/landscape sets even optical weight. If
that is too much for this phase, a plain grid of aspect-honest cells with
`align-items: start` is still strictly better than today and keeps sequence.

### `priority` is deprecated in Next 16

Next 16 deprecated the `priority` prop in favour of `preload`
(`node_modules/next/dist/docs/01-app/03-api-reference/02-components/image.md:293`,
and the v16.0.0 row of the version table at `:1404`). `Cover` accepts it and
forwards it (`Cover.tsx:29,35,52`), and three call sites pass it
(`TrackItems.tsx:114`, `TrackItems.tsx:213`,
`app/(site)/[track]/[slug]/page.tsx:168`). `AGENTS.md` instructs heeding
deprecation notices; this phase rewrites `Cover` anyway, so it costs nothing
here and becomes a migration later.

### `images.qualities` is unset, so quality is pinned at 75

Next 16 defaults `qualities` to `[75]` and coerces any non-matching `quality`
prop to the nearest allowed value (`image.md:698-726`). `next.config.ts` sets
`remotePatterns` only. Photographs and small-type screenshots both want more
than 75. One line, and it belongs with the media work.

### The `.well` hover ring is accent-coloured

`.well:hover` draws `0 0 0 1px var(--accent)` (`globals.css:1486-1491`). A paper
room that redeclares the ground but not `--accent` gets a cyan ring on cream.
Any new palette has to be complete, not partial — which is the same point as §2
above, arriving from a different direction.

---

## 4. The work, in order

Each step is independently shippable and leaves the site correct.

1. **Aspect-honest `Cover`.** Derive the box from `image.width`/`height` when
   both are present; keep the current `aspect` prop as the fallback for
   placeholders and as an explicit override. Switch `object-cover` →
   `object-contain` only on the honest path. Opt that path out of
   `data-parallax`. Fix the ratio badge to read the derived ratio. Replace
   `priority` with `preload`.
2. **Call-site sweep.** Decide per call site whether it wants honest or
   art-directed proportions. The home showcase and the work grid keep a fixed
   box on purpose — a row of screenshots reads as a set. Galleries and the
   lightbox go honest.
3. **`images.qualities`** in `next.config.ts`.
4. **The `.caption` tier** in `globals.css`, and swap the two `.label-quiet`
   caption uses to it.
5. **Gallery layout**: aspect-honest cells, `align-items: start`, sequence
   preserved. Fix the hardcoded `% 3` stagger.
6. **Header over-dark fix.** Generalise the detector from `[data-light]` to any
   `[data-dark-ground]`, and mark both the hero field and the room wrapper with
   it. Eight lines, same commit as step 7.
7. **`track.room`, `dark` only.** Schema field, `tracksQuery`, `Track` type,
   `CheckTrackRoom` conformance assertion, and a wrapper on the track page.
   Hide the theme toggle on a room page.
8. ~~**The paper palette**, then `room: "paper"`.~~ **Deferred to Phase 3.** It
   is a full third token set, nothing else in this phase depends on it, and the
   drawing track has no published content waiting on it. `room` still ships as
   a field in step 7 with `page` and `dark` as its only options, so adding
   `paper` later is an option in a list rather than a migration.

Steps 1–6 leave the site better with no schema change at all. Step 7 is the
first that touches the CMS, and is where the room decision above is
implemented.

---

## 5. Corrections owed to `expansion-plan.md`

Carried forward from `phase-1-plan.md` §5 and still unapplied, plus this
phase's:

- `noun` belongs in `tracksQuery`, not `trackDetailQuery`.
- `track.summary` was added in the tracks rebuild (`a29a0c0`), not with the CMS.
- The one-item fix is two branches, not one; "three or more untouched" is false
  for every even count.
- Phase 1's 3-day estimate covered about two-thirds of its actual scope.
- **New:** the Lightbox viewer already honours proportions; only its grid crops.
- **New:** `dark` and `paper` are not comparable in cost; paper is a third
  palette.
- **New:** parallax requires crop, so honest media must opt out of it.
- **New:** `basis` gained a sixth option, `team`, after the field met real
  content — coursework fits none of the original five.
