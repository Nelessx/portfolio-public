# Phase 3 — The case study

Survey-grounded plan, checked against the tree at `7cc9485`. Where
`expansion-plan.md` was wrong, §4 says so and the correction is folded back into
that document.

**Scope as written in `expansion-plan.md` §10:** the `metric` object and the
metrics ledger; Portable Text `body` on work items sharing `post.body`'s
definition; the tall-creative frame for full-length email renders;
`richImage.stage` for process sequences and before/after; new Portable Text
blocks; per-item OG images. Four to five days. Plus the **paper ground**,
carried over from Phase 2.

---

## 1. What the plan got right

**`/about`'s stats are the ready-made first consumer of a ledger component.**
They render as a `<dl>` of `.label` over `.figure-lg`
(`app/(site)/about/page.tsx:75-82`) — precisely the shape a metric wants. One
extraction serves both pages, and the about page gets shorter rather than
longer.

**`richImage.stage` is one field reaching every image on the site.** The object
carries `alt` and `caption` only (`sanity/schemas/objects/richImage.ts`), and it
is the type behind every cover, gallery image and in-body image. A `stage`
field is genuinely the entire cost of process sequences and before/after
labelling.

**`metric.value` must be a string.** "4.1x" and "NPR 240k" are not numbers, and
a number field plus a unit field cannot express either without a formatter
nobody will maintain.

**Per-item OG images are unbuilt.** `app/opengraph-image.tsx` is the only one,
and it is site-wide. The pattern is proven, which bounds the cost — but every
shared link to a case study currently shows the same generic card.

---

## 2. Where the plan is wrong

### "Sharing `post.body`'s definition" is not a thing you can do yet

`post.body`'s array is declared **inline** in `sanity/schemas/documents/post.ts`
— `block`, `richImage`, and a `codeBlock` object defined in place. There is no
named type to share.

It is a cheap fix, and cheaper than it looks: export the `of:` array from a
module and spread it into both schemas. Existing documents already store
`_type: "codeBlock"`, so nothing migrates. But it is a step the plan does not
cost, and doing it by copy-paste instead — the obvious shortcut — guarantees the
two drift the first time a block type is added.

### There is nowhere on the project page to put a body

The project branch runs: header, cover, then a 12-column grid whose left column
is **"Overview" → `longDescription`** with a features list under it, and whose
right column is the aside (`[slug]/page.tsx:179-227`).

Dropping a Portable Text `body` in leaves **two long-form prose fields on one
page** with nothing telling an author which to use. That is the trap, and it is
not a layout question — it is a content-model question the plan never asks.

**Recommendation:** `longDescription` becomes the standfirst it already is in
practice, and `body` renders full-measure *below* the grid, not inside the
7-column column. Retitle `longDescription` in the Studio to say so.

### The tall-creative frame is mostly already shipped

Phase 2 made gallery frames and in-body images take their ratio from the image.
A full-length email render dropped into a note or a gallery is therefore
already uncropped. What remains is narrower than "a frame": a very tall image at
full measure is unreadable on a wide screen, so it wants a **width cap and a
scroll-in-place container**, not a new aspect treatment.

---

## 3. What the plan never mentions

### `PostBody` has never been rendered anywhere

`components/PostBody.tsx` exists, is styled, and renders `post.body` — but no
post has ever been published, so **none of it has run against real content**.
Phase 3 makes it the centrepiece of the case study page.

Budget a pass for what that will surface: heading levels (a case-study body
starts at `h2` because the page's `h1` is the title), list styling, blockquote,
and the fact that its prose measure was written for a full-width column.

### The ledger extraction changes `/about`'s markup contract

The stats are a `<dl>` with `<dt>`/`<dd>`. A metrics ledger on a case study is
the same *semantics* — term and value — so the component must stay a `<dl>` and
not become a `<div>` grid on the way through. Easy to lose, and it is the
difference between a screen reader announcing "Open rate, 61%" and reading two
unrelated fragments.

### `metric.note` should be required, not optional in spirit

The plan says the denominator "is not optional in spirit". Spirit is not
validation. A metric reading "61%" with no "of 312 recipients, 30-day window" is
exactly the unfalsifiable number the `basis` field exists to prevent, and
Phase 1 already established the pattern: make the honest field required and let
the Studio refuse to publish without it.

### `track.count` is still wrong and is cheap here

Carried from `expansion-plan.md` §12 and still open: the count ignores the
track's layout and counts items with no slug, so a home page can say 6 beside a
page showing 5. Phase 3 touches neither, but it is a two-line GROQ change and
this is the last phase before the site starts selling.

---

## 4. Corrections owed to `expansion-plan.md`

- §10 Phase 3: `post.body`'s definition is inline and cannot be shared until it
  is extracted.
- §10 Phase 3: the tall-creative frame is largely delivered by Phase 2's honest
  media; what remains is a width cap, not a frame.
- §6: adding `body` to `project` is a content-model decision about
  `longDescription`, not an additive field.
- §7: `metric.note` should be `required()`, not a convention.

---

## 5. The work, in order

1. **Extract the body array** to a shared module; use it in `post` and nowhere
   else yet. No behaviour change, no migration.
2. **`metric` object** — `label`, `value` (string), `note` (**required**) — and
   `metrics[]` on `project`.
3. **`<Ledger>` component**, extracted from `/about`, still a `<dl>`. Point
   `/about` at it. Ships a visible simplification before anything new renders.
4. **Metrics ledger on the case study**, under the header.
5. **`body` on `project`**, rendered full-measure below the grid, with
   `longDescription` retitled as the standfirst.
6. **A pass over `PostBody` against real content** — heading levels, lists,
   quotes, measure.
7. **`richImage.stage`**, surfaced as a label on gallery and in-body images.
8. **Per-item OG images** at `app/(site)/[track]/[slug]/opengraph-image.tsx`.
9. **The paper palette**, then `room: "paper"` — the Phase 2 carry-over.
10. **`track.count`**, if it has not been fixed by then.

Steps 1–4 are additive and independently shippable. Step 5 is the first that
changes what an existing page means. Step 9 is separable and can slip again
without stranding anything.
