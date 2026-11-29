# Phase 4 — Every track sells

Survey-grounded plan, checked against the tree at `46b075a` and against the
published dataset. Where `expansion-plan.md` was wrong, §4 says so and the
correction is folded back into that document.

**Scope as written in `expansion-plan.md` §10:** offers, process and FAQ objects
on `track`; the `testimonial` and `client` documents; the first form primitives
this codebase has ever had; the enquiry Server Action with honeypot, timing
check, structural validation and a prefilled mailto fallback; lead storage in
Sanity; the newsletter block. Five to six days.

---

## 1. What the plan got right

**"The first form primitives this codebase has ever had" is literally true.**
There is no `<form>`, `<input>`, `<textarea>`, `<select>` or `"use server"`
anywhere in `app/`, `components/`, `lib/` or `sanity/`. The three-day estimate
for the enquiry system is the one estimate in that document that is not
optimistic.

**`offer` is an object and `testimonial` is a document.** The cost ratio holds:
`metric` cost five files in Phase 3 — schema, registration, projection, type,
conformance assertion — and touched no route. A document costs a Studio list, a
query, a getter, a type, a cache tag and a webhook path on top of that.

**Enquiry fields belong in a TypeScript manifest** — and the argument is
stronger than the document makes it. `sanity/types.check.ts` exists specifically
to stop query shapes and app types drifting apart. A CMS-authored form has a
shape TypeGen can describe and a validator cannot consume, so it would be the
one part of the site with no compile-time bridge between content and code.

**Store the verbatim consent copy shown at the time.** This is the only decision
in Phase 4 that cannot be retrofitted. You can add a field to old documents; you
cannot go back and discover what a form said in March.

---

## 2. Where the plan is wrong

### A `trackDetailQuery` as described would undo a deliberate invariant

`getTrack()` derives from `getTracks()` on purpose, and
`lib/content/index.ts:167-178` says why: a per-slug query cannot tell "this
track was deleted" from "the CMS has no tracks at all", and guessing differently
in two places is how the home page ends up listing a track whose own page 404s.

A second query that *returns a track* re-opens exactly that, and moves the
visibility decision to a second site.

**Recommendation:** the detail query returns the **selling fields only**, keyed
by slug, and the page merges them onto the track the list already resolved.
`getTrack` stays the single decider of what exists; the detail read only decides
what it sells. A failed detail read then renders a track page with no offer,
which is correct — rather than a 404 for a track that plainly exists.

### There is no email marketing track

The published dataset holds three tracks:

| Track | Layout | Room | Published items |
| --- | --- | --- | --- |
| Development | work | page | 4 |
| Photography | gallery | dark | 0 |
| Notes | writing | page | 0 |

"Five disciplines with a price, a process, an objection answered" describes a
site that does not exist. The machinery is per-track and generic, so it still
lands — but the honest deliverable is **three tracks, two of them empty, that
can now carry an offer**. And "the newsletter block, placed on the marketing
track page" has no page to be placed on.

### The zero-item offer bug is real, but the plan locates it wrongly

`TrackItems` returns `EmptyState` at `items.length === 0`
(`components/TrackItems.tsx:46`) — but it returns it *as itself*, and the track
page renders `<TrackItems>` as one child of the shell
(`app/(site)/[track]/page.tsx:94`). Bands added as **siblings in the page** are
untouched by that early return.

The bug only appears if the bands are added inside `TrackItems`, which is the
natural place to reach for. So the rule is: the selling bands live in the page.

This is not an edge case to guard against defensively. Two of three tracks are
at zero items today, so the empty-track page is the **majority** case.

### Rate limiting is not available here and should not be claimed

There is no middleware, no KV, no Redis and no database; a serverless function's
memory does not survive between invocations, so an in-process counter limits
nothing while looking like a defence.

What is actually available, and what the plan should say instead: Next 16's
built-in Origin/Host CSRF check on every Server Action, the 1 MB action body
cap, a honeypot field, a submit-timing floor, and a write token that never
reaches the client.

---

## 3. What the plan never mentions

### The lead has no delivery

A lead stored in Sanity is a lead nobody is told about. There is no email
provider, no notification and no env var for one — so as specified, Phase 4
ships a form whose success path is *a document appears in a CMS you have to
remember to open*. That is the most likely way the first real enquiry is missed,
and it is invisible in a build that otherwise passes every check.

**Recommendation:** the action calls a `notify(lead)` that is a deliberate no-op
until a provider is configured. Ten lines later it is real; without the seam it
is a refactor.

### `SANITY_WRITE_TOKEN` is empty

Present in `.env.local` with no value, and absent from Vercel. Lead storage
cannot work until one is created. So in Phase 4 the prefilled mailto is not a
fallback — **for the first deploy it is the only delivery**, and it has to be
designed as a first-class outcome rather than an error state.

### The form needs almost no new visual language

`--control-fill` is declared in all four theme blocks (`globals.css:179, 424,
610, 735`) and used by exactly two elements: the header's menu button and the
theme toggle. A field that takes `border-line`, `bg-[var(--control-fill)]` and
the base `:focus-visible` ring is the same control the site already has, at a
different size. Most of "this codebase has no form styling" is answered by one
class.

### Every new band renders inside a room

Offers, proof and the ask sit inside `<Room>` on photography, and on any future
paper track. `--surface-accent` and `--red` are both remapped in the room block
(`globals.css:2126-2157`), so `.band-accent` is safe.

A form has states the rest of the site does not, and two of them are not tokens
at all: **placeholder colour**, and the browser's own **autofill background** —
which Chrome paints a fixed near-white regardless of the page. In a dark room
that is a white block carrying the room's pale ink.

This is the same shape as the contrast bug that shipped in Phase 3: a resolved
value inherited into a subtree that changed its palette. Measure it in all three
rooms against both system settings; do not reason about it.

### `client` as a document buys nothing yet, by the plan's own rule

`expansion-plan.md` §6 says a logo wall needs four or more clients, and that a
five-slot wall holding two logos is the canonical fake-proof tell. There are
zero. A `client` document with nothing to render is six files of furniture.

**Recommendation:** defer it; let `testimonial` carry its attribution as plain
strings. Flip when there are four real logos to hang.

### `testimonial` is the one content type nothing keeps honest

`basis` protects a work item by forcing the author to say how it came about.
There is no equivalent for a quote, and adding a "Testimonials" list to the
Studio while holding none is a standing invitation to write one yourself. Worth
naming, because the whole site is an argument about being checkable.

### The consent record needs a date and a form id, not just the copy

Storing the verbatim text is right. Storing it without *when it was shown* and
*which form showed it* makes a later import audit a reconstruction. Three
fields, not one — and all three cost nothing at write time.

### Two things the Next 16 docs make explicit

- **Action returns are serialised to the client**, so every error string is UI
  copy and has to be written as such: "That email address doesn't look right",
  not `VALIDATION_FAILED`.
- **Action IDs rotate on deploy** — at most every 14 days even with unchanged
  source — and a client running the previous build gets "Failed to find Server
  Action". Rare on a portfolio, but it lands on the single most valuable
  interaction on the site, so the catch-all error state has to offer the mailto.
  It does anyway; the point is that the catch-all is not decorative.

---

## 4. Corrections owed to `expansion-plan.md`

- §6 `track` row and §10 Phase 4: `trackDetailQuery` must return the selling
  fields only, not a track. `getTrack` stays the single decider of existence.
- §10 Phase 4: "five disciplines" is three, two of which are empty.
- §4 one-item problem: the zero-item offer bug is avoided by placing the bands
  in the page rather than in `TrackItems` — it is not a fix inside the branch.
- §9 leads: rate limiting is not available on this deployment; name the
  defences that are.
- §9 leads: storage without notification is not a delivered lead.
- §6: `client` should be deferred until there are four logos, by §6's own rule.

---

## 5. The work, in order

Staged so each stage ships on its own.

**Stage A — the sellable track. Reads only, no form.**

1. `offer`, `processStep` and `faq` objects; `offers[]`, `process[]` and
   `faqs[]` on `track`.
2. `trackDetailQuery` returning selling fields only, `getTrackDetail(slug)`, and
   conformance assertions in `types.check.ts`.
3. `<Offer>`, `<Process>` and `<Faqs>` rendered as siblings in
   `app/(site)/[track]/page.tsx`, in the fixed band order, each rendering
   nothing when empty.
4. `testimonial` document — required track ref, optional work ref, `featured` —
   and the `<Proof>` band.

**Stage B — the form. Genuinely from zero.**

5. `.field`, `.field-label` and `.field-error` in `globals.css`, built on
   `--control-fill` and the existing focus ring. Measured in all three rooms
   against both system settings before anything is built on top.
6. `lib/enquiry/fields.ts` — the manifest, consumed by both the renderer and the
   validator.
7. `<Enquiry>` — a client component using `useActionState`, with the honeypot,
   the timing floor and per-field errors.
8. `app/actions/enquiry.ts` — `"use server"`, structural validation, a Sanity
   write when a token exists, and a prefilled mailto returned on **every**
   failure path.
9. `lead` and `subscriber` documents carrying consent copy, consent date and
   form id. Filter the revalidate webhook by type so a lead never expires a
   cache tag.
10. The ask band on every track page, and the same component on `/contact` with
    a discipline selector instead of a fixed discipline.

**Stage C — deferred deliberately, not forgotten.**

- The `client` document and the logo wall, until there are four logos.
- The newsletter block, until a track sets `leadMagnet`.
- Notification, behind the `notify()` seam Stage B leaves in place.

**Blocked on the user:** `SANITY_WRITE_TOKEN`. Stage A needs nothing. Stage B
ships and works without it — every enquiry takes the mailto path — and starts
storing leads the moment the token exists, with no code change.

The `notify()` seam in Stage C was **not** built. Stage B's silent-drop branch
now logs instead, which covers the case that mattered — an enquiry thrown away
by a false positive — and a real notification still needs a provider.

---

## 6. What the build actually found

Stage B was driven by hand in a real browser and then reviewed by five
independent passes, each verified by a skeptic. Six defects survived
verification. Every one of them silently destroyed or corrupted a real
enquiry — none of them threw, logged, or failed a build.

**Found by driving the form.** Submitting an untouched form quickly returned
*"Got it, I'll reply."* The timing floor ran before validation, so an empty
submission was answered as a success and discarded. Validation now runs first,
unconditionally: answering an invalid submission honestly costs nothing against
a script, because the reply names the wrong FIELD and never the CHECK that
caught it.

**The honeypot caught the wrong thing.** It was named `company_website` with a
visible "Company website" label, and Chrome's address autofill matches its
company heuristic on the name, the id and the label at once. Chrome has ignored
`autocomplete="off"` for address autofill since 2015, and its visibility test
reads the input's own box — which was full-sized, because the clipping is on the
parent. So a visitor picking a saved business profile filled the trap without
seeing it and was thanked for an enquiry that was thrown away. The visitor most
likely to trigger it is the one with a saved business profile: a real client.

**Two clocks.** The timestamp is stamped by the visitor's browser and compared
against the server's. A device running fast makes the elapsed time negative,
which is below any floor — so a fast clock dropped every submission as a script.
One-sided, and invisible on a correctly-synced machine.

**React 19 resets a form after an action, and a reset does not restore what was
chosen.** It restores the option marked at the FIRST render, which react-dom
never updates. A visitor who stated a budget, got one field rejected, and
resubmitted had their budget silently replaced with "Not sure yet" — in the
stored lead and in the email. On `/contact` the same reset snapped the
discipline back to the first track while the questions on screen stayed put, so
a resubmit filed the enquiry under a discipline nobody chose and dropped that
discipline's answers on the way.

**One slug doing two jobs.** The track resolved from the CMS chose both the
question set and the stored record. Track pages are cached indefinitely, so a
single transient Sanity error during a POST silently swapped the question set
for the default — and `occasion` and `place` were never read out of the form
at all. Neither is required, so nothing errored.

**`fieldsFor("constructor")` threw.** `BY_TRACK["constructor"]` returns a
function off `Object.prototype`, which is truthy, so `??` never fired and
spreading it crashed. The slug rule accepts `constructor`, `tostring` and
`valueof`, so a track slugged any of them would have taken down both the action
and the client render of its own form.

Two things follow from this list. First, **a silent drop has to leave a trace**:
both spam signals are heuristics with proven false positives, and one that is
silent to the visitor *and* invisible to us is an enquiry nobody can find out
was lost. The branch now logs the reason. Second, the contrast work has to be
measured rather than reasoned about — the field border sat at 1.27:1 against a
3:1 requirement, and the placeholder used a token this repo's own stylesheet
labels "UI and large only".
