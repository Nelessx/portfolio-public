# Phase 1 — Unblock the disciplines

**Status:** planned, not started. Written 2026-09-02, after Phase 0 shipped.

This is the implementation plan for the phase described in one paragraph at
[`expansion-plan.md` §10](./expansion-plan.md). That paragraph is a sketch. This
is what the code actually requires.

---

## 0. Why this document exists

Phase 1's scope was surveyed against the real codebase — five lenses, every
claim independently checked against the files by a second reader. 102 claims
were raised and 100 survived.

Of those, the expansion plan was:

| | count |
| --- | --- |
| correct as written | 26 |
| correct but incomplete | 32 |
| **factually wrong** | **5** |
| never mentioned it at all | 39 |

That ratio is the reason this phase gets a plan of its own. Phase 0 hit the same
pattern in miniature — the plan said six query filters, the answer was nine —
and the difference there was cosmetic. Here it is not: two of the five wrong
claims describe changes that **ship 404s to production** if implemented as
written.

Nothing below is a reason to change the phase's *goal*. The goal is right. The
route to it is longer than one paragraph suggested.

---

## 1. The three blockers — all resolved

Decided 2026-09-02. Each is recorded with its section below.

| Blocker | Decision |
| --- | --- |
| **A** — cross-discipline showcase 404s | **A3.** Decouple detail-route resolution: look an item up by slug, then verify its `trackSlug` matches the URL. Any work opens from any section. |
| **B** — "View all" points nowhere | **Drop it.** The discipline index rows below already lead everywhere. |
| **C** — required `basis` locks four documents | **Fill by hand.** Nilesh sets the four in the Studio; no write token, no backfill script. Phase 1 opens all four anyway for `client`/`role`/`outcome`. |
| **Scope** | **All nine steps.** ~5–6 days. |

The original analysis follows, because the reasoning behind each choice is the
part worth keeping.

### Blocker A — "Selected Work becomes cross-discipline" produces 404s

This is the headline item of Phase 1 and, as written, it breaks the site.

The home page showcase renders whatever `getProjects()` returns
([`page.tsx:49`](../app/(site)/page.tsx#L49)). The detail route at
`/{track}/{slug}` does **not** resolve an item by slug. It resolves membership
through `getTrackItems(track)`, which switches on `track.layout` and returns
*only* galleries for a gallery track, *only* posts for a writing track
([`lib/content/index.ts:279-290`](../lib/content/index.ts#L279-L290)).

So the moment the showcase can surface a `project` that lives under the
photography or notes track, that card links to a URL whose route calls
`notFound()`.

It is worse than a runtime miss. `itemSlugsQuery`
([`queries.ts:122-131`](../sanity/lib/queries.ts#L122-L131)) filters on the
track's *publication* but never on its *layout*, so the unreachable route is
**prerendered at build time** and enters `sitemap.xml`.

That resolution rule is deliberate. The comment above it
([`[slug]/page.tsx:17-33`](../app/(site)/[track]/[slug]/page.tsx#L17-L33))
argues for it explicitly: fetching by slug alone would let
`/photography/some-project` render a Development project, giving one item two
addresses and splitting its search ranking. Reversing it needs its own
justification, not a side effect.

**Three ways out:**

| | approach | cost | what it gives up |
| --- | --- | --- | --- |
| **A1** | Showcase only items whose track layout matches their type | small | Defeats the goal — the showcase stays projects-only in practice |
| **A2** | `getTrackItems` unions projects into the gallery and writing branches | medium | A photo track could list a project; needs a rule for what belongs where |
| **A3** | Decouple detail-route resolution from `getTrackItems` — resolve by slug *and* verify `trackSlug` matches | medium | Reverses a documented decision; must preserve the one-address invariant |

**Decided: A3.** It is the only one that makes the showcase genuinely
cross-discipline without inventing a membership rule. The invariant the comment
protects — one item, one address — is preserved by checking `item.trackSlug ===
trackSlug` explicitly rather than by deriving membership from layout. The
comment's second argument (listings disagreeing with the fallback) no longer
applies: Phase 0 removed the empty-result fallback that caused it.

Whichever is chosen must **also** fix `itemSlugsQuery`, or the sitemap keeps
advertising dead URLs.

### Blocker B — "View all" has nowhere to point

Today the showcase's meta link is
`/${showcase[0].trackSlug}` ([`page.tsx:230-234`](../app/(site)/page.tsx#L230-L234))
— the track of whichever item happens to sort first. That is already arbitrary;
once the showcase spans five disciplines it is actively wrong. "View all" beside
a set of photographs, a case study and a teardown, pointing at `/photography`,
is a broken promise.

There is no correct destination. [`expansion-plan.md` §3](./expansion-plan.md)
deliberately adds no global work index, and §9 lists one as a *future* flip
condition.

**Decided: drop it.** The options were to drop the meta entirely, replace it
with a count, or point it at `/about`. Dropping wins because the index rows
directly below already lead to every discipline, so nothing is lost.

### Blocker C — `basis` locks your four existing projects

`basis` is specified as required with no initial value, deliberately, so the
honest choice is forced at authoring time. That intent is sound and worth
keeping. Two corrections to how the plan frames the risk:

**It does not break the site.** Sanity's `required()` is enforced only in the
Studio's publish button — a client-side gate
(`sanity/lib/structureTool-*.js:837-977`). The dataset is untouched, nothing is
unpublished, and queries still return all four projects.

**But it locks re-publishing.** Until someone opens each of the four projects
and picks a value, none of them can be re-published — so the next typo fix
requires filling `basis` first.

**And `initialValue` would not have helped.** It applies only at document
*creation*; it never backfills. Phase 0 proved this in your own dataset: it
added `published` with `initialValue: true` and all four documents still have no
`published` key at all. That is precisely why every query filters
`published != false` rather than `== true`. So "required with no default" costs
nothing *relative to* "required with a default" — the plan implies the
no-default choice creates the risk, and it does not. **The mitigation lever is a
backfill, not a default.**

**Decided: no backfill.** Nilesh sets the four by hand in the Studio — Phase 1 opens all four anyway to add `client`, `role` and `outcome`, so `basis` is one extra dropdown each. The scripted alternative is kept below for the record.

A backfill would need a Sanity write token, and
[`.env.local`](../.env.local) has none — the migration token was cleared after
`migrate-tracks.mjs` ran. Mint a fresh one when we get here.

> The backfill must be modelled on
> [`scripts/migrate-tracks.mjs`](../scripts/migrate-tracks.mjs), which patches
> named fields idempotently — **not** on
> [`scripts/import-content.mjs`](../scripts/import-content.mjs), which uses
> `createOrReplace` on fixed IDs and would clobber every Studio edit you have
> made since the import.

---

## 2. What the survey found that the plan missed

### The noun problem is bigger than "delete two maps"

The plan says delete two competing noun maps in favour of `track.noun`. All
three parts of that are wrong or incomplete.

**The two maps are at different semantic levels.** `itemNounPlural` names the
*countable documents*; `NOUN` names the *medium*. The count they decorate is a
count of gallery **documents**
([`queries.ts:41`](../sanity/lib/queries.ts#L41)). Setting
`noun: "photograph"` on the photography track — the obvious instinct, and what
`NOUN` says today — makes the home row read **"3 photographs"** for three sets
holding sixty images. A false statement on the front page.

**There are four hardcoded nouns, not two.** Two more sit outside anything
`track.noun` reaches, and they disagree with each other about the number of
images inside one gallery.

**Deleting them removes the only default.** [`lib/text.ts:18`](../lib/text.ts#L18)
unconditionally returns `"project"`. No track document has a `noun` field, so
the day the maps are deleted every home row renders **"3 undefineds"** until
every track is backfilled.

**And the plan puts it in the wrong query.** The content-model table routes
`noun`/`nounPlural` through a separate `trackDetailQuery` to keep `tracksQuery`
lean — but the home index needs the noun for *every* track row and gets its
tracks from `tracksQuery`. Two strings per track is not a leanness problem; the
heavy fields that motivated `trackDetailQuery` (`cover`, `offers[]`, `faqs[]`)
are a later phase.

**Resolution:** `noun`/`nounPlural` go in `tracksQuery`, stay optional in the
schema, and are defaulted once at the read boundary in `getTracks()` so no page
ever sees `undefined`. `fallbackTracks` gains them too. The schema description
must define `noun` as *the singular name for one item in this track's listing*
and give an example that steers away from the trap — photography is `"set"`, not
`"photograph"`.

### There are two one-item bugs, not one

The plan quotes `wide = items.length >= 3 && i === 0` and says the fix is "one
`if` at the top of the branch". That is the **work** branch. The **gallery**
branch has its own separate rule with a different threshold —
`items.length >= 5 && i % 5 === 0`
([`TrackItems.tsx:76-81`](../components/TrackItems.tsx#L76-L81)) — and the
identical one-item defect. Photography *and* drawing both render through
`gallery`, so the plan's fix leaves two of the five new disciplines broken.

Also wrong: *"three or more → the existing grid, untouched."* Item 0 spans both
columns, leaving `n-1` items in a two-column grid — so **every even count ≥ 4**
orphans a trailing half-width card beside an empty cell. n=4, 6, 8 all produce
exactly the visual the plan calls "the most obviously unfinished thing the site
can produce".

And the home showcase has the same defect, unmentioned: one featured item
renders one card in a two-column grid.

### `data-reveal="mask"` cannot be used where the plan puts it

The plan proposes `data-reveal="mask"` for the solo feature and says it "costs
no CSS". True — but it costs markup restructuring, and without that it silently
does nothing.

GSAP animates every `[data-lift] > li` from `opacity: 0`
([`ScrollAnimations.tsx:126-149`](../components/ScrollAnimations.tsx#L126-L149)).
The mask rule sets `opacity: 1` on the masked element itself
([`globals.css:1792`](../app/globals.css#L1792)) — not on its ancestors. A
parent `<li>` at zero opacity hides a masked child regardless. **The solo shape
must render outside the `data-lift` list**, or drop the attribute at `count===1`.

### Relaxing `kind` and `shortTitle` is not a schema-only edit

The plan lists this as a schema change. It breaks rendering in two places and
TypeScript will not catch either.

`shortTitle` is passed straight into `Cover`'s **required** `fallbackText` prop
at three call sites. Making it optional in the CMS but leaving the app type
non-optional means the compiler stays quiet while the placeholder renders empty.

Relaxing `kind` orphans an aside on every work detail page: a **"Type"** heading
is rendered unconditionally with no guard, so a project without a kind gets a
label with nothing under it.

### Phase 0's conformance check does not protect this phase

Worth knowing, because it changes how carefully this has to be reviewed by hand.
`sanity/types.check.ts` checks field **names** only — its `Selects` helper is a
key-subset test. Opening the `kind` enum, or letting `kind`/`shortTitle` go
null, produces **zero** errors from it. Verified with an isolated `tsc` probe:
`{kind: string}` compiles clean against both `"Frontend"|"Full-stack"|null` and
`string|null`.

What it *does* still enforce is useful: adding `basis`/`client`/`outcome`/`role`
to the `Project` interface is a **hard build failure** until `PROJECT_FIELDS`
gains them and `npm run typegen` re-runs. That is the gate working as designed.

If the enum should be policed, add an explicit `Assignable<>` check modelled on
`CheckTrackLayout`.

### Cross-discipline showcase needs schema work nobody costed

The selection rule is `.filter(p => p.featured)`. On a gallery, `featured`
exists in the schema and is used in the ORDER clause but is **not in the
projection**, so it never reaches the app. On a post it does not exist at all —
and neither does `order`, so `| order(featured desc, order asc)` would sort
every post identically. Cross-type ordering needs `coalesce(order, 0)`.

The showcase card also passes `shortTitle` into `Cover`'s required
`fallbackText`, and neither `Gallery` nor `Post` has a `shortTitle`. And the
card carries no discipline signal at all — a cross-discipline pair arrives
unlabelled, where the track-page card at least shows tech chips.

### Two query rules the new cross-type getter must not break

Both are documented in the code as bugs already fixed once:

- It must carry `track->published != false`. `allProjectsQuery` is the only item
  query with that filter, and its comment explains exactly why — it is
  "addressed by nobody", which is precisely a home-page query's position.
  Copying `galleriesByTrackQuery` as a template silently reintroduces it.
- It must be tagged `["project", "gallery", "post"]`. Because every read passes
  tags, `sanityFetch` sets `revalidate: false`, so a mis-tagged read **never
  expires** and publishing a gallery would never refresh the home page. This is
  the bug Phase 0 fixed in `getTracks`.

And: **do not widen `allProjectsQuery` itself.** `getProject()` calls
`getProjects()` with no argument as its miss-resolution path and expects
`Project[]`. Add the cross-type query beside it; only
[`page.tsx:49`](../app/(site)/page.tsx#L49) switches source.

---

## 3. The work, in order

Each step ends green — build passes, site renders — so the phase can stop
anywhere.

| # | Step | Depends on |
| --- | --- | --- |
| 1 | Relax `kind` + `shortTitle`; guard the "Type" aside; default `Cover.fallbackText` | — |
| 2 | Add `basis`, `client`, `outcome`, `role` to schema + `PROJECT_FIELDS` + `Project` + `fallbackProjects`; typegen; render the basis chip **guarded for null** | 1 |
| 3 | Backfill `basis` on the four existing projects | 2, write token |
| 4 | `track.noun`/`nounPlural` in schema + `tracksQuery` + `Track` + `fallbackTracks`; default in `getTracks()`; delete the maps; fix the two stragglers | — |
| 5 | Render `track.summary` as the track-page lede | — |
| 6 | Count-driven shapes in **both** `TrackItems` branches; solo shape outside `data-lift`; even-count fix; `EmptyState` replaces only the work section | 4 |
| 7 | Resolve **Blocker A**; fix `itemSlugsQuery` | decision |
| 8 | Cross-type showcase query + getter; `featured` on gallery/post; `coalesce(order, 0)`; discipline label on the card; resolve **Blocker B** | 7 |
| 9 | Home index rows gain the positioning line | 4 |

Steps 1–6 are independent of the blockers and can start immediately. Steps 7–8
are the ones that need your decisions.

**Effort:** the plan says 3 days. Steps 1–6 are about that. Steps 7–9 are
another 2–3 on top, because Blocker A is a design change rather than an edit.
Realistically **5–6 days**, or 3 if 7–9 slip to Phase 1b.

---

## 4. Not in this phase

Stated so nobody expects them: `track.room` and the dark/paper grounds, the
aspect-honest media primitive, testimonials, offers, the enquiry form, video, and
anything Klaviyo. Those are Phases 2–5 and unchanged.

---

## 5. Corrections owed to `expansion-plan.md`

**Applied.** All four now appear as `Corrected` blockquotes at the relevant
passages in `expansion-plan.md`, alongside Phase 2's. Kept here as the record of
what the survey found.

- §6 table: `noun`/`nounPlural` belong in `tracksQuery`, not `trackDetailQuery`.
- §4: `track.summary` was **not** added with the CMS — that schema had `blurb`.
  `summary` first appears in the tracks rebuild (`a29a0c0`). Nothing rendered
  `blurb` either, so the point stands; the provenance is wrong.
- §4: the one-item fix is two branches, not one, and "three or more untouched"
  is false for even counts.
- §10 Phase 1: the estimate is 3 days for two-thirds of the stated scope.
