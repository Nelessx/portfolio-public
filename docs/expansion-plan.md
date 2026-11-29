# Five tracks, one ask

An architecture and build plan for turning this developer portfolio into one site
for five disciplines — without a rebuild, a second front door, or a new page type.

**Status:** Phases 1 and 2 are built and live. Phase 3 onward is still plan only.
**Scope:** ~20 focused days across six shippable phases.

> **Read this before planning from this document.** It was written ahead of any
> implementation, and a survey against the actual tree found it fully correct on
> only 26 of 102 claims. Rather than rewrite it — the reasoning is worth keeping
> even where the facts moved — every passage that turned out wrong now carries a
> blockquote saying so, marked **Corrected**, **Fixed**, **Still open** or
> **Partly fixed**. An unmarked passage has not been re-checked against the tree
> and should be verified before it is costed.
>
> The two phases that shipped have their own survey-grounded plans, which
> supersede this one where they disagree: `docs/phase-1-plan.md` and
> `docs/phase-2-plan.md`.

---

## Contents

1. [The spine](#1-the-spine)
2. [Positioning](#2-positioning)
3. [Routes](#3-routes)
4. [The track page](#4-the-track-page)
5. [Five rooms](#5-five-rooms)
6. [Content model](#6-content-model)
7. [Email marketing](#7-email-marketing)
8. [Engineering foundations](#8-engineering-foundations)
9. [Decisions and their flip conditions](#9-decisions-and-their-flip-conditions)
10. [Phases](#10-phases)
11. [Open questions](#11-open-questions)
12. [Live bugs](#12-live-bugs)

---

## 1. The spine

The good news is structural: the architecture is already most of the answer.
`track` is a CMS document with a `layout` field, and `/[track]` and
`/[track]/[slug]` are already generic dynamic routes. Creating a discipline is
already a content operation, not an engineering one.

So the expansion is not about inventing routes for photography and email. It is
about what a track can **contain**, how it can **sell**, and how it can **look
like itself**.

Three moves carry the whole plan.

### One work type

Relax two fields on `project` and it becomes the universal work item. A dev
build, an email campaign, a video edit and a photo commission are the same
thing — a commissioned piece with a brief, an outcome, and somewhere it lives.

Today `kind` is a required enum of `["Full-stack","Frontend"]` and `shortTitle`
is required at 12 characters, so a campaign literally cannot be saved without
lying. Both are one-line fixes.

### Five rooms

One new field, `track.room`, gives each discipline its own surface.
`components/Lightbox.tsx` already proves the mechanism: it stamps
`data-theme="dark" data-viewer` on a subtree and becomes a locally dark surface
without one hardcoded hex. Lift that to a band and photography gets a dark room,
drawing gets paper, code keeps the page — for two CSS blocks, not five design
systems.

### One ask

Commerce is a footer to the work, on every track, always. The offer lives
beneath the work on the page the work already lives on. No `/services`, no
second nav axis, no reserved-slug edit. Five disciplines, five hire paths, zero
new routes.

### The rule that keeps this from becoming a stall

**Work is ink; commerce is apparatus.**

A title, a summary, a quote is sans, in `--fg`, at a display tier. A price, a
turnaround, a deliverable, a rate is mono, in `--muted`, on a grooved row. The
type system already carries that distinction and already has it written down in
`globals.css`.

A stall is a grid of pricing cards. This is a document with a ledger at the
bottom of it.

> **Review test:** put the drawing track's offer beside the email track's offer.
> If one has grown a shape the other has not, the rule has been broken.

---

## 2. Positioning

The current tagline is the loudest thing on the site arguing that this is only a
developer's portfolio:

> "I design and build web applications end to end — from the data model to the
> last pixel."

That is a good sentence and it is a developer's sentence. It is also the single
highest-value edit available, because it costs zero engineering: it lives in
Sanity under `siteSettings.tagline`, and `roles` is already an array feeding the
metadata title.

The polymath risk is real — five disciplines read as range or as unfocused, and
the difference is almost entirely in how the site frames the through-line. Do
not list the five. Name the thing underneath them.

**Direction, not final copy:** something in the register of *"I make the thing
and the reason people look at it — software, pictures, and the emails that carry
them."* The test is not elegance. It is whether a stranger can tell this is one
person with a coherent practice rather than a freelancer collecting skills.
Write three, read them cold the next morning, keep the one that still sounds
like you.

### Where the through-line actually shows

Not in the tagline — in the work. A dev case study that includes the photography
for its own marketing site; an email campaign whose creative you shot and
edited. Those prove range in a way no sentence can.

That is an argument for cross-linking work between tracks eventually, and an
argument for making sure the first few pieces in each discipline are not
hermetically sealed from the others.

---

## 3. Routes

Two new files. That is the whole routing change.

| Route | Status | What it becomes |
| --- | --- | --- |
| `/` | change | Hero untouched. Index rows gain a positioning line and an optional face. Selected Work becomes cross-discipline. One quiet closing ask. |
| `/[track]` | change | The discipline page becomes the product page: statement → work → notes → proof → offer → ask. Everything commercial renders only when its CMS field is filled. |
| `/[track]/[slug]` | change | The universal case study: basis chip, client, metrics ledger, aspect-honest creative, Portable Text body, one testimonial, one CTA back to the track's offer. |
| `/contact` | change | Keeps the mailto ledger (fastest path, works with no JS). Gains the same enquiry form with `track="general"`. |
| `/about` | keep | Unchanged. Its stats `<dl>` becomes the first consumer of the new metrics component, so the page gets shorter. |
| `/[track]/[slug]/opengraph-image` | **new** | Per-item social card. Today every case study pasted into a pitch email renders the same generic site card. |
| `/api/subscribe` | **new** | The Klaviyo slot's endpoint. Real from day one, writing to Sanity; Klaviyo is one function body later. |
| `/studio`, `/api/revalidate`, `/sitemap`, `/robots` | keep | Untouched. |

### Why no `/services` or `/hire`

A services page would be a sixth top-level door that is not a discipline,
sitting in the same nav row as the five that are — which re-opens the
audience-split option already rejected. It would also need a `RESERVED` entry in
`sanity/schemas/documents/track.ts` and a hardcoded exception in
`components/Header.tsx`, which has no CMS mechanism for non-track nav entries.

### One invariant to preserve

`app/api/revalidate/route.ts` drops `body._type` verbatim, so every new document
type revalidates for free — **provided its cache tag string equals its `_type`
string exactly.** Break that and published content silently never appears.

---

## 4. The track page

This is the structural centre of the plan. Every track uses it; drawing and
email marketing differ only in the words.

| Band | Contents |
| --- | --- |
| Header | Unchanged: rule, title, count, tagline. **Plus `track.summary` as a lede** — a field read by nothing except a metadata fallback. Free positioning paragraph. (Correction: it arrived with the tracks rebuild in `a29a0c0`, not "since the CMS was added". Shipped in Phase 1.) |
| The work | `TrackItems`, first and largest. The work owns the top two-thirds of every track page. This is the anti-stall device. |
| Notes | Rendered only when the track also holds `post` documents. This is how the marketing track shows one campaign *and* six teardowns without touching `getTrackItems` or the `TrackItem` union. |
| Proof | Testimonials for this discipline. Renders nothing when empty. |
| Offer | A grooved ledger, not pricing cards: what it is, who it is for, what is included, turnaround, and a price that may be the literal word *Enquire*. |
| Ask | The enquiry form in a `.band-accent` band, carrying this discipline's questions. Always renders. |

**Order is fixed and never inverted**, including on the track that sells
hardest. Inverting it once tells the visitor that page is trying harder than the
others, which is precisely the tell.

### The one-item problem

This is the email-marketing track's situation for months, so it is a
requirement, not polish.

Today `wide = items.length >= 3 && i === 0`, so a track with a single item
renders one half-width card with an empty cell beside it — the most obviously
unfinished thing the site can produce.

- **Count-driven shapes.** One item → full-measure feature: cover at its own
  ratio, title at `display-md`, description as a lede, its own CTA. Two →
  stacked full-measure pair with alternating text sides. Three or more → the
  existing grid, untouched. One `if` at the top of the branch.

  > **Corrected in Phase 1.** Two errors here, both found by survey and both
  > fixed in `93d7929`. It is **two branches, not one**: the gallery layout has
  > its own separate one-item bug, and photography and drawing both render
  > there — fixing only the work branch would have left two disciplines showing
  > a lone half-width card. And "three or more → untouched" is false for
  > **every even count**: the `wide` rhythm promotes index 0 and then every
  > fifth, so at 4 items the last card sits half-width beside an empty cell.
  > Development was doing exactly that with four projects while this document
  > claimed the case was handled. `wideIndices()` now promotes the final card
  > when an odd number of cells would otherwise remain.
- **The offer must render at zero items.** Today `items.length === 0` returns
  `EmptyState` and nothing else, which would take the entire sales page down
  with it. `EmptyState` must replace only the *work* section. A track with a
  clear offer, a process and a price is a complete page about a discipline even
  with nothing shipped.
- **Use `data-reveal="mask"` for the solo feature.** It is fully implemented in
  `globals.css`, described there as "reserved for the one headline that owns a
  page", and referenced by zero markup today. A solo item is exactly that. Costs
  no CSS.

---

## 5. Five rooms

A photography page using the same cropped 16:10 card grid as a list of .NET
projects has already failed, whatever its schema says. But five bespoke designs
is how weeks becomes months.

`track.room` is the compromise that holds: it separates **shape** (which layout
renders the list) from **surface** (what ground it sits on).

| Discipline | Room | Layout | Refuses | First content to publish |
| --- | --- | --- | --- | --- |
| Development | `page` | `work` | Nothing new — this dialect *is* the current site. | Already there. Add `role` and `outcome` to the two best builds. |
| Photography | `dark` | `gallery` | `.well` frames, parallax, grain — a print in a dark room needs no ring. | One complete take, not four hero shots. The whole-set gap is the entire sale. |
| Drawing | `paper` | `gallery` | Every frame. This is the one surface with *no* frame — that absence is the signature. | A sketchbook set plus one commission shown thumbnail → line → ink → final. |
| Video | `dark` | `work` | Autoplay, loop, hover-preview. Told apart from photography by an affordance, not a hue. | Two edits with raw-runtime vs cut-runtime as metrics. Poster + click to play. |
| Email marketing | `page` | `work` | The dark room — an email is read in daylight on a phone, and pretending otherwise lies about the artefact. | Two teardowns and one spec rebuild, all labelled. See §7. |

Photography and video deliberately share a ground. Giving them different colours
would be decoration; giving them different **affordances** — a play control and
a duration badge — is art direction.

> **Corrected in Phase 2.** The table costs `dark` and `paper` as two values of
> one field. They are not comparable. `dark` reuses the `--d-*` palette the
> dark theme already ships and joins the selector the hero already uses, so it
> is an attribute and a background paint — it shipped in `508e485`. `paper` has
> no palette anywhere: `globals.css` carries exactly two complete sets, and a
> third means authoring every token in the mapping block, roughly forty of
> them, including the glass dialect, the shadows and the accent that `.well`
> draws its hover ring in. Costed as one field, paper is most of a phase; it is
> deferred to Phase 3.
>
> Two more facts the table implies but never states. **The dark room made the
> header unreadable** and would have shipped that way — see the contrast bug
> below, which was worse than described. And **"refuses parallax" is structural,
> not stylistic**: `Cover`'s parallax layer is inset negatively so it can move
> without exposing an edge, and that overflow exists only because the image is
> cropped. An aspect-honest frame has none to spend, so honest media and the
> scroll drift are mutually exclusive by construction rather than by taste.

### A contrast bug this would otherwise ship

`components/Header.tsx`'s over-dark detector queries only `[data-light]`, which
exists on the home page alone. A mid-page dark band on a track page would leave
the floating bar inheriting the *light* theme's ink while sitting over charcoal
— roughly 1.4:1, the exact failure the `[data-focus]` token block exists to
prevent, reappearing one layer up.

It is about eight lines, and it has to land in the same commit as the room, not
after it.

> **Confirmed and fixed in Phase 2** (`508e485`), and it was slightly worse
> than written: the detector did not merely fail to find a marker, it returned
> `false` on not finding one, so the bar actively asserted it was over a light
> ground. It now reads a list of `[data-dark-ground]` marks, which both the
> hero's field and a room carry. It did land in the same commit as the room.

---

## 6. Content model

A new Sanity **document** type costs roughly 13 coordinated edits across schema,
registration, desk structure, `ITEM_TYPES`, two queries, a getter, the
`TrackItem` union, `getTrackItems`, a `TrackLayout` value, `itemNoun`, a
`TrackItems` branch and the detail route. A new **object** costs three to five
and never touches routing.

That ratio drives most of the decisions below.

| Type | | Change | Files |
| --- | --- | --- | --- |
| `project` → "Work" | extend | Relax `kind` (drop required + closed list) and `shortTitle` (drop required, keep max 12). Add `basis` **(required, no default)**, `basisNote`, `client`, `outcome`, `role`, `metrics[]`, `video`, `published`, and a Portable Text `body` sharing `post.body`'s array definition. Type *name* stays `project` — renaming breaks the cache tag and every reference. | ~10 |
| `track` | extend | Add `room`, `cover`, `noun`/`nounPlural`, `accent`, `offers[]`, `process[]`, `faqs[]`, `leadMagnet`. Fetched by a **separate** `trackDetailQuery` — `tracksQuery` runs in the root layout on every route and must stay lean. **Correction: `noun`/`nounPlural` and `room` belong in `tracksQuery`, not the detail query.** The home page index prints a count per discipline, so it needs the noun on every route; the header decides whether to show the theme toggle from the track's room, and it only ever has the list. Both shipped in `tracksQuery` (Phase 1 and Phase 2). | ~9 |
| `gallery` | extend | Add `basis`, `deliverables`, `published`. Retitle `location` → "Place" and `shotAt` → "Made on" so it reads right for a drawing. Label edits only, no migration. | ~5 |
| `richImage` | extend | Add `stage` ("Line art", "Inks", "Before", "Email 3 of 5"). One field reaches every cover, gallery image and in-body image — the entire cost of process stages and before/after labelling. | 4 |
| `testimonial` | **new doc** | The one content type that genuinely needs to be a document: authored by someone else, reused across a track page, an item page and the home page. Required `track` ref, optional `work` ref, `featured`. No slug, not in `ITEM_TYPES`, no URL — which is why it costs ~7 rather than 13. | ~7 |
| `client` | **new doc** | Name, logo, industry, url. Ships with testimonial (one concern), optional everywhere. | ~6 |
| `metric`, `offer`, `processStep`, `faq`, `video`, `stage` | **objects** | All objects, no routing. | 3–5 each |
| `post` | keep | Schema unchanged. Stays the vehicle for notes and learning logs. | 0 |

### Notes on specific fields

**`metric.value` is a string** — "61%", "4.1x", "NPR 240k". A number field
forces a formatting engine, a currency field and a locale decision nobody asked
for, and still cannot express "4.1x". `metric.note` carries the denominator
("of 312 recipients, 30-day window") and is not optional in spirit: a metric
without a denominator is noise.

**A logo wall needs four or more clients.** A five-slot grey wall holding two
logos is the canonical fake-proof tell. The `basis` chip carries the weight
until then.

**A teardown is work, not a note.** A teardown with a subject, a rewrite and a
narrative is a work item with `basis: "teardown"`. A note is a note. Keeping
them distinct is what lets the marketing track render both without a fifth item
type.

### The field that makes the email track credible with zero clients

`basis` — required, no initial value, one of *Client work · Spec · Teardown ·
Personal · Collaboration* — rendered as a chip on the card and at the top of the
detail page.

This is the highest-leverage single field in the plan, and two independent
analyses arrived at it separately. A clearly labelled spec piece with excellent
diagnosis **beats** an unlabelled vague "case study", because the buyer's first
job is deciding whether you are honest, and the label answers that before the
work does.

The day a real client lands you create the same document, set
`basis: "client"`, and fill in real metrics. Identical card, identical page,
identical code. The difference between spec and client was always one field —
that is the whole design.

> Required with **no** initial value, deliberately: it forces the honest choice
> at authoring time rather than defaulting to the flattering one.

---

## 7. Email marketing

The discipline being learned is the one with the most demanding page. It is also
the most numerate and most sceptical buyer on the site — a DTC owner on Shopify
doing roughly $20k–200k/month, arriving from a cold email.

### Three domain facts worth more than any layout decision

- **Open rate is a tell, not a metric.** Apple Mail Privacy Protection preloads
  tracking pixels and roughly 58% of opens now route through Apple Mail, so
  opens are inflated and click-to-open is deflated. "We lifted open rate 38%"
  marks you as junior to anyone who knows. Report placed-order rate per flow,
  revenue per recipient, click rate on delivered, share of email revenue from
  flows vs campaigns, and spam-complaint rate.
- **Klaviyo's default attribution over-credits email.** For accounts created
  after October 2024 it is last-touch with a 5-day window on *both* opens and
  clicks. Presenting "Klaviyo attributed revenue" as incremental revenue is the
  most common dishonesty in this field. The publishable setting is click-only —
  and whichever is used, say which.
- **State a lift in four parts, never as a bare percentage:** metric → before →
  after → the frame (period compared, comparison basis, attribution model and
  window, what else changed). Always show the absolute pair beside the
  percentage; a percentage without absolutes is exactly where people hide.

### What to publish before there is a single client

In ascending order of proof, all labelled rather than disguised:

| | |
| --- | --- |
| **Teardown** | Join a real brand's list from a burner address, screenshot the actual sequence with timestamps, annotate what it does, what it misses, and the rewrite. Claims no metric, so shows none. Honest, verifiable, and the highest-value asset producible this week. |
| **Spec rebuild** | Rebuild that brand's welcome flow in your own Klaviyo. Real flow-builder screenshots, real segment logic, real copy, sent to a seed list. Metrics present and labelled as your own test send. |
| **Own audience** | Your newsletter. Small real numbers with a stated denominator — "sent to my own list of 312, 61% open" — are more persuasive than large unsourced ones. |
| **Client work** | The real thing. Anonymise the *name* if you must, never the numbers or the category: "UK DTC candle brand, ~22k list, £48 AOV" outperforms "Client X". And label the withholding — "name withheld at their request" is a trust signal; an unexplained "Client A" is not. |

### The block that makes a spec piece credible

End every spec case study with what you would need before running it live —
"their purchase data and a 60-day holdout". A case study that names its own
limits is more trustworthy than one that does not, and it is uniquely disarming
from someone junior.

Same for a real one: one honest paragraph on what did not work. Its absence
tells an informed buyer the rest was cherry-picked.

### The lead magnet

**A free Klaviyo flow audit** as the ungated primary offer, and **The Teardown**
— one real brand's emails pulled apart, fortnightly — as the gated list-builder.

The audit is the industry-standard offer for this service, it needs no client
history because it converts on demonstrated skill, it qualifies hard (running
one requires their Klaviyo access), and every permissioned audit becomes an
anonymised teardown on the site. The newsletter **manufactures the portfolio**
at two pieces a month instead of competing with it.

**Placement:** the marketing track page and the foot of each case study. Not the
home page (it would dilute the single unified statement), and not the global
footer (three glass panes reading as a page ending; a form breaks that shape).

---

## 8. Engineering foundations

### Sanity TypeGen — do this before adding a single field

> **Done — 2026-09-02.** `npm run typegen` regenerates `sanity/types.generated.ts`
> (13 queries, 23 schema types); `npm run typecheck` runs `tsc --noEmit`.
> `sanity/types.check.ts` is what gives the generated types teeth — see the note
> at the end of this section.

Every proposal named the same top risk: GROQ projections are hand-written with
no type generation, so a field added to the schema and the TypeScript type but
missed in the projection arrives `undefined` and renders as **nothing** — no
error, no warning, no failing build.

Verified against the installed toolchain:

- All 13 queries in `sanity/lib/queries.ts` already use `defineQuery`.
- `sanity typegen generate` ships in the `sanity@6.10.1` CLI already installed.
- `defineQuery` is the **entire** prerequisite.

```bash
npx sanity schema extract
npx sanity typegen generate
```

Every query gets a generated result type derived from the schema and the
projection together. The #1 risk class in this whole plan becomes a compile
error, for zero new dependencies and zero query rewrites.

**Generating the types is not enough on its own.** Nothing imports
`types.generated.ts`, so on its own it is a file that describes reality
accurately and changes nothing. `sanity/types.check.ts` closes that gap: it
asserts, at the type level, that every field the app's own types read is still
selected by the corresponding query, and that the two string unions the code
switches on — `TrackLayout` and `EducationEntry["type"]` — still cover every
value the schema can produce. `tsconfig.json` includes `**/*.ts`, so those
assertions are checked by `next build` as well as `npm run typecheck`, on
Vercel as well as locally.

Verified by deliberately renaming `"cover"` to `"coverImage"` in
`PROJECT_FIELDS`: three compile errors, naming the field and all three affected
queries. Reverted after.

**The one gap left.** The generated file is committed, and the build does not
regenerate it — `npm run typegen` takes 24s, which would roughly double a
20s build. So a query edited without re-running typegen leaves stale types that
still pass. `npm run typegen:check` regenerates and fails if the committed file
would change; wire it into CI when there is one. Until then it is a habit:
**edit a schema or a query, run `npm run typegen`.**

Full null-safety wiring — making `lib/content/index.ts` consume the generated
types directly instead of its hand-written `ProjectResult`/`GalleryResult`/
`PostResult` — is deliberately *not* done. The generated types are nullable on
every field where GROQ can return null; the app's types are strict. Bridging
them means a decision per field about what a null becomes, across three
normalisers plus `merge()` and `resolveImages()`. That is a real change in
runtime behaviour on a live site, and it belongs in its own commit rather than
riding along with the codegen setup.

### Two motion-layer landmines to fix once, rather than route around forever

Fixing them properly is about twenty lines and unlocks load-more, filtering,
tabs and any lazily-mounted UI.

**Anything mounted after first paint is permanently invisible.**
`.js [data-reveal]` sets `opacity: 0` and `lib/useReveal.ts` snapshots
`querySelectorAll("[data-reveal]")` once per route. A form success panel, an
expanded image, a swapped-in video player — all invisible forever, with nothing
in the console.

*Fix:* an idempotent `arm(el)` guarded by a data attribute, plus a
`MutationObserver` on `document.body` that arms added nodes. Keep the callback
trivial — it fires on every React commit.

*Subtle variant:* an element inside a closed `<details>` **is** in the DOM at
mount, so the observer claims it, but `display: none` means it never intersects
— so it stays at `opacity: 0` forever once opened. Nothing inside an FAQ answer
may carry `data-reveal`.

**ScrollTrigger measures essentially once**, via a single
`setTimeout(refresh, 300)` in `components/ScrollAnimations.tsx`. Anything that
changes document height after that leaves every trigger and the hero pin
measured against a stale page.

*Fix:* add `ScrollTrigger.config({ autoRefreshEvents })` and a debounced
custom-event listener that **skips while a pinned trigger is active** —
refreshing mid-pin can jump the scroll position. The deeper fix is free:
reserving every media box's height from CMS dimensions means image loading never
changes document height at all.

### Media delivery

- **Never host video on Sanity.** The free plan permits *no overage* — 100GB
  assets and 100GB bandwidth are a hard stop, not a bill — and video would share
  that bucket with every photograph. One popular 1080p edit can take the
  photography track offline. Use a YouTube/Vimeo click-to-play facade now (4
  files, no dependency, no `next.config` change), and move to Mux when the video
  track has more than three pieces worth caring about: free to 10 videos and
  100k delivery minutes, and it writes `aspect_ratio` and `duration` back into
  the CMS, which is exactly the metadata the frame needs.
- **Consider a custom Sanity image loader.** Vercel's Hobby tier includes 5,000
  image transformations a month and answers the 5,001st with a 402 — which
  `next/image` renders as *alt text where a photograph should be*. One
  200-image gallery across six device widths can spend that in a single crawl. A
  ten-line `loaderFile` moves every resize onto Sanity's CDN, and as a side
  effect `remotePatterns` stops being enforced, so no future media host ever
  needs a config entry.
- **`images.qualities` is unset**, which under Next 16 permits quality 75 alone
  — a `quality={90}` prop is silently coerced. Email creative and dashboard
  screenshots are small-type images and 75 is visibly soft on them. This one
  matters for the discipline being monetised.

### Also worth a line each

| | |
| --- | --- |
| **Commit the tree** | ~~Roughly 1,200 uncommitted lines of `globals.css`, plus untracked `app/fonts/`.~~ **Done.** The tree is clean and every phase since has shipped from `HEAD`. |
| **Revalidation is dead** | ~~`SANITY_REVALIDATE_SECRET` is empty… the webhook 401s on every publish.~~ **Fixed and verified.** The secret is set in both Sanity and Vercel, and the webhook's delivery log shows `200 {"revalidated":true}` on every publish — `project`, `track`, `siteSettings`, `sanity.imageAsset`. Confirmed independently by posting a correctly signed payload. Note the filter box is deliberately empty, so every document type fires. |
| **Add a typecheck gate** | ~~There is no `typecheck` script in `package.json`.~~ **Half done.** `typecheck` and `typegen:check` both exist and both pass; `typegen:check` compares the generated types against the committed ones, which is the drift gate. There is still **no CI job running them** — nothing stops a push that fails either. That is the remaining half. |
| **Vercel Hobby is non-commercial** | The Fair Usage Policy restricts Hobby to non-commercial personal use, and this plan puts rates and a hire path on every track. Not a media decision, but it sits directly against the image-optimisation one. Resolve deliberately rather than discovering it. |

---

## 9. Decisions and their flip conditions

Four independent proposals and three domain deep-dives fed this plan. They
converged on most of the architecture and split on the following. Each decision
is reversible and each has a stated flip condition.

### Extend `project` rather than add a `caseStudy` document

One analysis argued for a dedicated `caseStudy` type, on the grounds that
`project`'s required `kind` enum and 12-char `shortTitle` make it unusable for a
campaign. True — but both are one-line relaxations, and `project` is *already*
in `ITEM_TYPES`, so extending it costs zero routing edits against roughly
fourteen for a new type.

The deeper reason: "a commissioned piece with a brief, an outcome and somewhere
it lives" describes a dev build, an email campaign, a video edit and a photo
commission equally well. One work type across five disciplines is the structural
win, and it makes the home page's Selected Work cross-discipline the moment a
photo shoot is entered.

**Flip if:** you pass ~30 case studies and filtering by `basis` in the Studio
gets tedious, or you want a global cross-discipline case-study index ordered
independently of notes. Migration is a scripted `_type` rewrite — cheap, because
the field shapes are identical by construction.

### `testimonial` is a document; `offer` is an object on `track`

Four of five analyses said testimonial should be a document, and they are right:
it is authored by someone else, reused across three page types, and needs a
`work` reference. It follows the existing `skillGroup` precedent — track-scoped,
absent from `ITEM_TYPES`, no URL — so it costs ~7 files, not 13.

Offers go the other way. There will be one to three per discipline, they are
always rendered on the track page, and an object array rides along on the
`trackDetailQuery` needed anyway. A `service` document would cost a Studio list,
a query, a getter, a type and a cache tag to buy nothing.

**Flip if:** a track exceeds ~4 offers, or an offer ever needs its own page.

### Video ships as a facade now; Mux is the named upgrade

The rigorous media analysis recommends Mux via `sanity-plugin-mux-input`, and
the reasoning is sound — free at this volume, it decouples video bandwidth from
the Sanity quota the photographs depend on, and it writes aspect ratio and
duration back into the CMS.

The facade goes first because a `video` object on `project` costs four files and
no dependency, and it gets the discipline live in phase one. A `provider`
discriminator means adding Mux later is additive, not a re-architecture.

**The honest cost:** a video editor whose reel plays inside someone else's chrome
is a real loss. If video is closer to the centre of the practice than assumed,
invert this and do Mux in phase 3.

### No positive/green colour token

Three analyses wanted one so "+38%" has somewhere to sit. Siding with the
fourth. The palette has `--red` and no counterpart, adding one costs five
coordinated edits across four theme-mapping blocks, and the values would have to
be screenshot-measured — `globals.css` records a closed-form model being wrong
by 3×.

More to the point, the README's doctrine is that colour carries no meaning, and
this is a site whose subject includes *honesty about numbers*. A green number is
a persuasion device. Carry direction with an arrow glyph and the visible
before→after pair in `--muted` → `--fg`.

**Flip if:** a real design review says the ledger reads flat. It is an additive
change with no structural consequence.

### Enquiry fields live in a TypeScript manifest, not the CMS

One analysis put the per-discipline questions in the CMS as an `enquiryField`
object so they can be tuned without a deploy. Tempting, but it means the Server
Action must validate structurally-but-never-semantically, and it adds an object
type, a projection, a type and a general-purpose renderer.

You are the only editor and you deploy by pushing. A `lib/enquiry/fields.ts`
manifest consumed by both the renderer and the validator is cheaper, type-safe,
and makes adding a question a one-line edit.

**Flip if:** you find yourself iterating on qualification questions weekly.

### Leads are stored in Sanity, not just emailed

The Studio is already deployed, already authenticated, and already the admin UI.
A write client costs zero new dependencies — `@sanity/client` is already a
transitive dependency of `next-sanity`.

The decisive argument is consent: store the **verbatim consent copy shown at the
time** on every subscriber record. Without it, addresses collected in phase one
are not legitimately importable into Klaviyo in phase two, which would quietly
waste the entire capture period. An email in an inbox is not a consent record.

**The cost to accept:** the write token is Editor-scoped on Sanity's free plan,
so a leak grants write access to all content. Use a token created solely for
this, import it only inside server modules, and filter the Sanity webhook by
document type so every lead does not fire a revalidation.

---

## 10. Phases

Each phase ships something a visitor can see — except phase 0, which is what
makes the rest safe.

### Phase 0 — Foundations · 2 days

~~TypeGen wired into the build.~~ The two motion-layer fixes. Accent triplets
comma → space. `published` on all three item types with the six query filters.
The `/resume` case fix. ~~The revalidation secret.~~ ~~A `typecheck` script.~~
~~Commit the working tree.~~

Done so far: the working tree is committed and pushed; Sanity is connected to
production with the revalidation secret set; TypeGen, `typecheck` and the
conformance check are in. Remaining: the two motion-layer fixes, the accent
triplets, `published`, and the `/resume` case divergence.

**Ships:** nothing visible — and everything after this is safe. Do not skip it;
it is the difference between a plan that lands and one that fails silently.

### Phase 1 — Unblock the disciplines · 3 days

Relax `kind` and `shortTitle`. Add `basis`, `client`, `outcome`, `role`.
`track.noun` and the deletion of two competing noun maps. The count-driven
1 / 2 / 3+ listing shapes. Render `track.summary`. Home index rows gain their
positioning line; Selected Work becomes cross-discipline.

**Ships:** photography, drawing, video and email work can be entered tonight, on
layouts that already exist. A one-item track stops looking broken.

> **Shipped** in `9eac1f8`, `93d7929`, `0c707fb`, plus `1107594` after the
> field met real content and gained a sixth `basis` option, `team` — university
> coursework fits none of the original five. The 3-day estimate covered about
> two thirds of the work: the survey found three blockers the plan did not
> know about, the largest being that a cross-discipline Selected Work would
> have put 404s in the sitemap, because the detail route decided a track's
> membership by *layout* rather than by the item's own track. See
> `docs/phase-1-plan.md`.

### Phase 2 — Rooms and honest media · 4 days

`track.room` with the dark and paper grounds. The aspect-honest media primitive
reading the `width`/`height` already in the pipeline and read by nothing. The
`.caption` tier. Column galleries. The Header over-dark fix. Lightbox split into
grid + viewer.

**Ships:** photography and drawing look like themselves. The site stops cropping
portraits. Every image renders at its true proportions.

> **Shipped** in `508e485`, minus the paper ground, which moved to Phase 3 for
> the reason given in §5. Three departures from the text above, all in
> `docs/phase-2-plan.md`:
>
> - **Column galleries were rejected, not deferred.** CSS `columns` fills
>   top-to-bottom, so image 2 lands under image 1 rather than beside it. DOM
>   order survives — screen readers and the viewer index stay correct — but the
>   reading order does not, and in a photo set the edit order *is* the work.
>   Shipped as rows with `items-start` instead.
> - **The Lightbox split fixes nothing about proportions.** Its viewer was
>   already `object-contain` and already honest; only the thumbnail grid
>   cropped. The split remains worth doing on its own merits and was not done.
> - **"Every image renders at its true proportions" is not what shipped, on
>   purpose.** Honest framing is opt-in. A row of screenshots reads as a set
>   precisely by sharing a box, so work grids keep an art-directed ratio and
>   only galleries and the lightbox take their frame from the image.

### Phase 3 — The case study · 4–5 days

The `metric` object and the metrics ledger. Portable Text `body` on work items,
sharing `post.body`'s definition. The tall-creative frame for full-length email
renders. `richImage.stage` for process sequences and before/after. New Portable
Text blocks. Per-item OG images.

**Ships:** a real email case study with an outcome ledger and creative that is
not cropped to a sliver. A drawing process page. A shared link that looks
designed.

> **Corrected before building** — see `docs/phase-3-plan.md`. `post.body`'s
> array is declared inline in `post.ts`, so there is no definition to share
> until it is extracted. The tall-creative frame is largely already delivered by
> Phase 2's honest media; what is left is a width cap for a very tall image, not
> a new frame. And adding `body` to `project` is not an additive field: the page
> already has a long-form prose field in `longDescription`, so shipping both
> without deciding which is which leaves an author guessing. `metric.note`
> should be `required()` rather than "not optional in spirit".

### Phase 4 — Every track sells · 5–6 days

Offers, process and FAQ objects on `track`. The `testimonial` and `client`
documents. The first form primitives this codebase has ever had. The enquiry
Server Action with honeypot, timing check, structural validation and a prefilled
mailto fallback. Lead storage in Sanity. The newsletter block.

**Ships:** five disciplines with a price, a process, an objection answered, and
an enquiry that arrives already knowing which discipline it is about.

### Phase 5 — Klaviyo live · 1–2 days

Two env vars and one function body. The bulk profile-subscription endpoint with
a pinned `revision` header. Double opt-in is a **list setting**, not a parameter
— so the endpoint returns `pending`, not `ok`, and the success copy has to say
"check your inbox". Keep the Sanity write as the source of truth so a vendor
failure never loses a lead.

**Ships:** The Teardown starts collecting, and the list becomes the first case
study fully under your control.

---

**≈ 20 focused days.** Part-time around a job, five to seven weeks.

The most expensive single item is the enquiry system in phase 4 — roughly three
days, because this codebase has no form styling, no server-write surface and no
validation of any kind. It is genuinely from zero, and it is also the thing that
converts every other day of work into money.

---

## 11. Open questions

**Are all five really equal?** The plan honours one front door with equal doors.
But email marketing is being learned while development pays. If in three months
the email track has two spec pieces and the dev track has eight builds, equal
billing may read as padding. `track.order` already lets this be decided without
code.

**Rates: published or not?** Bounded creative work (drawing, photography, video)
can carry a real "from" number; open-scope work (development, email) probably
says *Enquire*. Both render in the identical slot with identical mono typography
so the page never reads as a mix of confidence and evasion. A stale "from"
figure is worse than silence — it anchors the conversation against you.

**Local or international pricing?** A single currency will either underprice
internationally or price you out of Kathmandu. The enquiry form's budget field
needs an NPR option or it silently excludes the home market — that one is not
optional.

**Video: facade or Mux?** If video editing is closer to the centre of the
practice than assumed, move Mux into phase 3 and drop the facade entirely.

---

## 12. Live bugs

Found while surveying. Worth fixing regardless of what is decided above.

### The résumé filename differs between git and the working tree

Git tracks `public/resume.pdf` (lowercase). The Windows working tree shows
`Resume.pdf` (capital R) — a local rename git never registered, because Windows
is case-insensitive and git saw no change.

**The link is correct as-is** (`/resume.pdf`), because production serves what git
tracks. But `ls` on Windows reports the wrong name, so anyone "fixing" the path
to match what they see on disk will break a working link. Verified in production:
`/resume.pdf` returns `application/pdf`; `/Resume.pdf` returns the HTML 404 page.

Worth making the two agree — `git mv` the tracked file to `Resume.pdf` and update
the path together, or rename the disk file back to lowercase. Until then it is a
trap, and the `/resume` redirect is `permanent: true`, so getting it wrong caches
the failure in visitors' browsers.

### The accent hover has never painted

The eight `--a-*` triplets are comma-separated, so
`rgb(var(--row-accent) / 0.07)` expands to `rgb(85, 239, 228 / 0.07)` — invalid,
mixing legacy commas with slash-alpha. The row wash and inset ring at
`globals.css:1352` and `:1354` are dead; only the accent text colour at `:1358`
works.

The hero tokens got this right (`--l-hero-floor-rgb: 17 17 17`), so it is 16
mechanical edits. Per-discipline colour depends on it.

> **Fixed** in `307d647`. All sixteen triplets are space-separated
> (`--a-cyan: 85 239 228`), verified in-browser: the wash previously computed
> to `rgba(0,0,0,0)` and the whole `box-shadow` to `none`, taking
> `var(--shadow-md)` down with it.

### Hotspot has never worked

The `IMAGE` fragment does not project `hotspot`/`crop`, and `urlFor` is called
with no width — and `@sanity/image-url` only computes a hotspot-aware crop when
both width and height are passed. So `options: { hotspot: true }` on `richImage`
has never had any effect at render time. Every portrait cover centre-crops.

> **Still open**, and narrowed by Phase 2. `IMAGE` still projects neither
> `hotspot` nor `crop`. But "every portrait cover centre-crops" is no longer
> true everywhere: gallery frames and lightbox thumbnails now take their ratio
> from the image, so there is nothing left to crop there. It still bites every
> art-directed frame — the work grid, the home showcase, the project hero —
> which is where a chosen focal point matters most.

### `track.count` over-counts

It counts every referencing item regardless of the track's layout and regardless
of whether the item has a slug, while the track page uses `items.length`. A home
page saying 6 beside a page showing 5 is a small credibility leak on a site
whose whole job is credibility.

> **Partly fixed, still open.** Phase 1 added `published != false` to the
> count, so hidden work no longer inflates it. The count still ignores the
> track's layout and still counts items with no slug, so a gallery filed under
> a `work` track is counted and never listed.

### Stale comments that will mislead

- ~~`README.md` and `lib/useReveal.ts` both still claim the motion system
  "replaces GSAP, ScrollTrigger and Lenis".~~ **Fixed** — neither file contains
  the claim any more; `useReveal.ts` was rewritten in `307d647` and again in
  `508e485`.
- `app/page.tsx`'s note about the headline finishing at 1145ms predates the
  rubato override that pushed the last word to ~1475ms — which means the tagline
  now lands *before* the headline finishes, inverting the ordering that comment
  exists to protect.

---

## How this was made

A six-agent survey mapped the existing system — design tokens, motion layer,
content pipeline, routing, components, platform. Four independent proposals and
three domain deep-dives (media architecture, Klaviyo case-study practice, the
commercial layer) then argued the expansion from different stances.

One proposal and the automated judging pass were lost to a session limit, so the
judging and synthesis are one person's rather than the panel's — which makes §9
the section most worth arguing with.
