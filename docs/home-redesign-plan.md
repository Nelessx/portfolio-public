# Home page redesign — plan

Status: planning only. Nothing in the site has changed. Written 2026-09-17 against `main` at `022ed0a`.

How this was made:
- read the home page code and the components it uses;
- pulled the real content from Sanity (read-only);
- took screenshots of the live page below the hero (1440×900 dark and light, 390×844);
- drafted three independent directions (work-first, person-first, hire-first);
- had two judges score them, one reading as a visitor and one as the engineer who builds it.

**The pick:** work-first, with specific parts taken from the other two.

---

## 1. The idea in one paragraph

The hero ends on **"Here is my verse."** The page under it should *be* that verse:
1. **The software,** each project described by what it changed, in your own sentences.
2. **The photographs,** at their real shapes.
3. **A plain ask** at the end: availability, résumé, what you build and for how much.

The Index and the two-card showcase go, and so do the grey placeholder frames. Nothing on the page advertises the empty Notes track.

The page stops looking generic because the content is yours, not because of decoration:
- the outcome sentences only exist on your case studies today, e.g. "The BS date stops being something you look up." and "the point of sale dispenses the lot that expires first";
- the problems are Nepali: Bikram Sambat, eSewa and Khalti, a citizenship portal, a Kathmandu travel brand;
- the stack shows up as .NET 10 · WPF and .NET 10 · ABP next to React · Node, without skill bars;
- the photos keep their real proportions.

---

## 2. Decisions for you (defaults are in bold; the build uses them unless you say otherwise)

| # | Decision | Default |
|---|---|---|
| D1 | Order of the page | **Work first, ask last.** The alternative is prices and terms straight under the hero; both judges advised against it, because it puts the ask before any proof. |
| D2 | Show NPR prices on the home page? | **Yes.** They are already public on /development. Removing the offers in the Studio removes the block. |
| D3 | Which project leads | **Decided by content:** the first project (Featured first, then Order) that has a cover **and** an outcome. Today that is We Go Unplanned, the only client build with a live site. To lead with Pharmacy System (the strongest .NET piece), change Featured/Order in the Studio; no code change. |
| D4 | GitHub "Source" links on home | **No.** Keep one link per project; the case study and the footer already link GitHub. |
| D5 | Fix for the empty band after the hero | **Measured pull** (small client component, section 5), gated by a browser measurement test. The fallback is a CSS-only approximate pull. |
| D5b | A fully blank screen for a moment at the very end of the hero pin | **Accept for now.** The pull shortens it by about 150–240px but cannot remove it. Removing it fully means retiming the hero's exit in `ScrollAnimations.tsx` (a shorter pin or earlier fades), which changes how the hero feels. That needs a separate yes from you. |
| D5c | Add small optional props to the shared `Section` component (`beat="none"`, an `aside` slot) | **Yes.** They are additive, and every other page is checked afterwards. |
| D6 | Wording of availability (it becomes the closing headline) | **Keep "Open to opportunities".** A more specific line such as "Open to internships and junior .NET roles" is a Studio change. |
| D7 | Delete the old showcase code now | **Yes,** in the same change (section 6, step 6). |

---

## 3. What stays and what goes (below the hero)

| Today | Verdict | Why |
|---|---|---|
| Hero | **Unchanged** | Off limits and "all good". |
| Index (01/02/03 rows) | **Remove** | It is a table of contents that repeats the navbar, its numbers carry no meaning, and it advertises Notes as "In progress". Routing moves into each section's heading and end link. |
| Selected work (2 cards) | **Remove** | Half of it is the grey "Trio" placeholder, the other card is titled "photos", and 7 of 8 projects never appear. |
| About teaser (statement + "More about me") | **Remove** | It repeats the /about headline word for word (design review #35) and ends the page on a sentence with no ask. The /about link moves into "Work with me". |
| `rowAccent()` / `ROW_ACCENTS` / `CSSProperties` import in page.tsx | **Remove** | Only the Index used them. The `.accent-row` CSS stays untouched. |
| `data-lift` on home | **Remove** | Home switches to one-shot `data-reveal`, which removes scrubbed ScrollTriggers from the page. |
| Footer | **Unchanged** | Off limits. |

---

## 4. The new page, top to bottom

```
Hero (unchanged, pinned)
A. Development        first section after the hero · pulled up into the dead space
B. Photography        long beat
C. Notes              only when posts exist (hidden today)
D. Work with me       closes the page, footer follows
Footer (unchanged)
```

Estimated length below the hero: about 3,000px at 1440 and about 3,600px at 390 (about 1,400px today). Every section is capped (section A caps below), so the page can't keep growing.

### A. Development

**Purpose:** the work, each piece with what it changed, how it came about and what it was built with. Replaces Index and Selected work.

**Left column** (Section's sticky label): `DEVELOPMENT` / `8 PROJECTS` / the track tagline "Full-stack web applications, built end to end." in `text-sm text-muted`.

**Today's content** (order checked against the live CDN):

1. **Lead: We Go Unplanned.**
   - The honest cover (real ratio) spans the 844px content column.
   - Title row: the name "We Go Unplanned" in `display-md`, followed by " — Link-in-Bio" in muted text.
   - On the right of the title row: a "Live site ↗" text link, only when `demo` is set. There is no separate "Case study" link; the title already goes there.
   - The full outcome in `.lede text-fg lede-measure`.
   - Two `.tag` lines: "Client work · We go unplanned · Front-end · Design and build", then the first 4 tech items.
2. **Three image rows:** Nepali Calendar, Pharmacy System, Restaurant Management System.
   - Thumbnail (honest Cover) in the first 3 of the 9 content columns, about 260px wide.
   - Text in the remaining 6 columns: `h3.title-md` name (with the muted descriptor), the outcome, and a tag line (kind · basis · first 3 tech).
   - The outcome's **first sentence** is `text-fg`; the rest is `text-muted`, and the rest is `hidden sm:inline` on phones.
3. **"Also built":** a compact grid, 2 columns from md, 1 on phones.
   - Rows: Trio-Order, SNS, Weather Dashboard, Task Manager.
   - Each row is a `groove-b` link containing the `title-sm` name, a `label-quiet` line "Team project · Full-stack", and an arrow.
   - The groove turns to ink on hover **and** focus-visible.
   - No descriptions and no tech lines here.
4. **End link:** "All 8 projects" → /development.

**No placeholder frame ever renders on home.** A project without a cover becomes an "Also built" row.

**Selection** (new pure function `planWork(projects)` in `lib/home.ts`):
- "Written up" means: has a cover **and** (an outcome **or** metrics).
- `lead` = the first written-up project. `rows` = the next 3 written-up projects. `plain` = the remaining projects in order, at most 4.
- If none are written up, projects with a cover fill the lead and rows, with `description` standing in for the outcome.
- If there are no covers at all, show text rows only (up to 6).
- 0 projects → the section is not rendered.

**Growth:**
- Metrics: an image row shows its first metric under the outcome (`figure-md` value, `.label`, `.caption` note). The lead shows up to 3 through `Ledger`.
- Testimonials: a quote whose `workSlug` matches a shown project renders under that project (`blockquote text-base text-fg` with a `label-quiet` attribution). The first quote that matches no shown project renders once through `Proof` before "Also built". No quotes → nothing renders, not even a heading.

**Data:**
- `getTracks()` → the first track with `layout === "work"` and `count > 0`.
- `getProjects(track.slug)` for the projects; it is already ordered featured desc, order asc.
- `getTestimonials(track.slug)` for quotes.
- No query or type changes.

**Titles:** new `splitTitle(title)` in `lib/text.ts` splits on the first " — " into `{ name, descriptor }`. The name is the link text and heading, the descriptor is muted. This also fixes the bad break before the dash (design review #32) and gives short accessible names.

**Phone (390):**
- Lead: image 342px wide; the title wraps to 2 lines; the links drop to their own row.
- Image rows: `grid-cols-[6rem_minmax(0,1fr)]`. A 96px thumbnail sits beside the title and tags, and the lead sentence spans both columns underneath.
- "Also built": a single column.

**Links:**
- The lead image and the title both go to `/development/{slug}`. The image link is `aria-hidden` with `tabIndex={-1}`, so there is one tab stop per project.
- **Rows use a stretched title link**, not a link wrapped around the whole row:
  - the `li` is `relative`, and the title's `<Link className="stretch-link">` gets `::after { content:""; position:absolute; inset:0 }`;
  - the link's accessible name stays the project name;
  - later metric, quote or "Live site" links never end up nested inside another link;
  - keyboard focus lights the thumbnail through `li:has(.stretch-link:focus-visible) .well { box-shadow: 0 0 0 1px var(--fg) }`, because `.group:focus-visible` never matches an inner link.
- Live site → `demo`, in a new tab with `rel="noopener noreferrer"`. It needs `position: relative; z-index: 1` so the stretched link doesn't cover it.

**Cover details:**
- `Cover` requires `fallbackText`, so pass `coverLabel(shortTitle, title)` even though home only renders covered projects.
- Wrap small thumbnails in `[&_.well]:rounded-[var(--radius-sm)]`. Cover's `rounded-lg` utility beats a component-layer rule, and 20px is too round on a 96px thumbnail.

**Motion:** one-shot `data-reveal` only (lead parts at delays 0/60/90/120; rows inside `data-reveal-stagger="70"`). Hover and focus use the existing `.group` `.well` ring and the arrow nudge. No `data-lift`, no scrub, no filters.

**Section wrapper:** `<Section label="Development" meta="8 projects" aside={tagline} beat="none" className="index-after-hero home-first">`. **Never** use `!pt-0` here: it beats the reduced-motion light-theme `padding-top: 27vh` rule.

### B. Photography

**Purpose:** your second role, shown as real photographs. Each frame opens that exact photo in the set's viewer.

**Left column:** `PHOTOGRAPHY` / `20 PHOTOGRAPHS` / the tagline "The reflections of light pigments."

**Today's content:** 6 frames spread evenly through the set "photos": numbers 1, 5, 9, 12, 16 and 20 (sun leaves, krishna mandir, Dawn, drop, monastry, amayangri), which is four portraits and two landscapes. The elephant **cover is not used** (see content task C2).
- Caption row: on the left, "photos · Chitwan" (title · location · year when `shotAt` exists); on the right, "All 20 photographs" → /photography/photos.

**Selection** (in `lib/home.ts`):
- `pickPhotos(galleries, 6)`: round-robin across sets (featured first), spread within each set at index `round(j·(n−1)/(m−1))`.
- `balanceRows(picks, 2)`: split into two rows where the aspect-ratio sums differ least. Fewer than 4 picks → one row.
- A missing width or height falls back to a 4:3 ratio, as in Lightbox.

**Desktop:** two rows of equal height, CSS only.
- Each `li` has `flex: var(--r) 1 0%` (`--r` = width/height), so every tile in a row is the same height.
- Cap each row's width at `--sum × 26rem` so a row of portraits never towers.
- Tile markup reuses the photo page's `.plate` / `.plate-frame` (rounded corners, LQIP, hover/focus rings) with `next/image` `fill`.
- `sizes`: px values only at `(min-width: 1280px)` (e.g. `187px`); use vw below that, because the tiles are narrower between 768 and 1279px.

**Phone (< 48rem):** the two rows become one horizontal swipe strip, CSS only.
- The strip: `overflow-x: auto`, `scroll-snap-type: x mandatory`, and edges that run to the screen via a negative `--gutter` margin plus matching padding.
- Each tile is 240px tall with `aspect-ratio: var(--r)`.
- The half-visible tile at the edge signals that there is more.

**Links:** each tile → `/photography/photos#photo-N` (N = 1, 5, 9, 12, 16, 20 today). Accessible name: an sr-only "Photograph 5 of 20: krishna mandir", with `alt=""` on the image.
- **Verify** that the hash opens the photo after a client-side (`next/link`) navigation as well as a hard load. If the soft path fails, use a plain `<a>`.

**Empty and growth:**
- No gallery track with images → the section is hidden.
- More sets → frames alternate across sets, each linking into its own set, and the end link becomes "All N sets" → /photography.
- Home shows **one** photo section at most.

**Data:** the first `layout === "gallery"` track with `count > 0` → `getGalleries(slug)`. No query change.

**Wrapper:** `Section label="Photography" meta="20 photographs" aside={tagline} beat="long"`. The long beat is right here, because text gives way to images.

**Motion:**
- Desktop tiles use `data-reveal` inside `data-reveal-stagger="60"`.
- Put `data-reveal` on the `li`, **not** on the `.plate`. The unlayered `[data-reveal]` transition rule would replace `.plate`'s box-shadow transition, and the ring would snap instead of fading.
- On phones, reveal the strip **as one unit**. The observer treats tiles clipped by the horizontal scroll as off-screen, so per-tile reveals would stay invisible until swiped.
- No zoom and no scroll-linked work.
- Add `cursor-pointer` on the home tiles: `.plate` sets `cursor: zoom-in`, which is wrong for a link that changes page.

### C. Notes (hidden today)

- The Notes track has 0 posts, so **nothing renders**, not even a heading.
- When posts exist: `Section label={track.title} meta={pluralise(count, noun, nounPlural)}`, then the latest 3 posts as dated rows, then "All N notes" → /notes.
- Copy the ~15 lines of writing-row markup from `TrackItems` into the new component, with `h3` titles. **Do not** refactor `TrackItems`.
- Only call `getPosts(slug)` when `count > 0`.

### D. Work with me (closes the page)

**Purpose:** the ask, for both audiences, right above the footer's email and socials.

**Left column:** `WORK WITH ME` / `KATHMANDU, NEPAL`.

**Content, in order:**
1. **Headline** (`p.display-md max-w-2xl text-balance`): "Open to opportunities as a .NET & full-stack developer and photographer."
   - Build it with a new `availabilityLine(settings)` in `lib/text.ts`, lifted from the "Currently" block in `app/(site)/about/page.tsx`: the a/an choice, and hyphenated compounds kept whole with `whitespace-nowrap`.
   - This is the only place a recruiter sees your roles as visible text on the home page. /about may switch to the same helper later.
2. **A small `<dl>`**, each row `groove-b grid grid-cols-[6.5rem_1fr] gap-4 py-3`, rendered only when it has data:
   - `STUDYING`: BSc CSIT, Nagarjuna College of IT, 2022 — Present (the first `Degree` entry).
   - `TRAINED`: MERN Stack Development, Zylux IT Solutions, then ReactJS Certification, Sikaai IT (the `Training`/`Certification` entries).
3. **Links:** "Résumé ↗" (only when `settings.resume` is set; new tab) and "About me" → /about.
4. **`<Offers>`** from `components/Selling.tsx`, fed `offers.map(o => ({ ...o, includes: [], summary: undefined }))`. This shows Business website build (From NPR 35,000, 2–3 weeks) and Web app build (From NPR 120,000, 6–10 weeks), each with its "For …" line.
5. **"How it runs"** in `label-quiet`, then an `<ol>` of the 5 process titles on one wrapping line, separated by `aria-hidden` arrows:
   - You tell me what you need → We agree what ships first → I build it where you can watch → You review a working version → It goes live in your name.
6. **Actions:**
   - `Link.btn.btn-solid` "Get in touch" → /contact;
   - `.link` "Start a build" → `/development#ask` (that anchor already exists on the track page);
   - `.link` "Scope, process and questions" → `/development`.

**Data:** `getSiteSettings()`, `getEducation()`, and `getTrackDetail(workTrack.slug)` (offers and process).

**Empty rules:**
- No offers → drop the offers, the process line and the "Scope…" link.
- The headline, the Get in touch button and the About link always render.

**Wrapper:** `Section label="Work with me" meta={settings.location} beat="long" className="pb-4"`. `pb-4` keeps the footer's rhythm, as the About section had.

The track page is not edited. Adding `#offer` / `#process` anchors there can come later if you want deeper links.

**Known small repeat:** /about ends with the same "Open to opportunities as …" sentence. It is acceptable on two different pages; change one later if it bothers you.

---

## 5. The empty band after the hero

> **Superseded, November 2026.** The pin this section works around has been removed, and `HeroSlack.tsx` with it. The hero now scrolls with the page, so there is no band of faded hero to shorten. See [hero-scroll.md](hero-scroll.md).

**Cause** (from the screenshots and code):
- The hero is at least 100lvh tall, but its content ends about 260px above its bottom (its `pb-24` plus the empty min-height).
- The pin fades every part in place, and with `pinSpacing` the next section starts at the hero's bottom edge.
- So after the pin releases, about 250px of invisible hero scrolls by before the first rule.

**Fix, without editing the hero or ScrollAnimations:**
1. New client component `components/home/HeroSlack.tsx`. It renders `null`.
   - In `useLayoutEffect`, read `[data-focus]` and compute `slack = hero.clientHeight − max(child.offsetTop + child.offsetHeight)`. The max runs over the hero's children that are not `[data-light]` and have a height above 0.
   - `offset*` values ignore GSAP transforms, so the reading does not move during the pin.
   - Write `--hero-slack: <px>` on `.home-first`.
   - A `ResizeObserver` on those children keeps it current (font swap, resize).
2. In a **new appended block** of `app/globals.css` (see section 6), add:
   ```css
   .pin-spacer + .home-first {
     position: relative;
     z-index: 2;
     margin-top: calc(-1 * max(0px, var(--hero-slack, 0px) - var(--space-sm)));
   }
   ```
   - The rule is gated on `.pin-spacer +`, **not** `:root[data-scroll-fx="full"]`. `data-scroll-fx` is never removed, so after a client-side navigation back to "/" the pull would apply before the pin exists again. The spacer exists only while the pin does, which also means the rule is off under reduced motion and without JS.
   - `z-index: 2` stops the faded (opacity 0 but still clickable) hero buttons from catching clicks meant for the section.
   - `--space-sm` already exists (16–24px), so the section's rule lands just under where the buttons row ended.
3. The first section keeps `.index-after-hero`, so the light-theme reduced-motion `27vh` rule keeps working. It uses `beat="none"`, never `!pt-0`.
4. **Fallback** if the measurement is unwanted: the same rule with `margin-top: calc(-1 * clamp(0px, 100lvh - 46rem, 30lvh))`. It is approximate, so it must pass the same test.

**What the pull does and doesn't do:**
- It **does** shorten the empty stretch after the pin by about 150–240px at desktop.
- It **doesn't** remove the single fully blank screen at the pin's very end: at that point every hero part is at opacity 0 and the section still sits in the lower part of the screen.
- Removing that blank needs a change to the hero's exit timing (decision D5b).

**Acceptance test** (headless Chrome + CDP, as the project's measure-first rule requires):
- **Sweep:**
  - widths 390, 768, 1024, 1280, 1440, 1920;
  - heights 700, 844, 900, 1080;
  - dark and light themes;
  - full and reduced motion;
  - scroll stepped by 20px from pin start to pin end plus one viewport.
- **Pass when all of these hold:**
  - (a) the section never intersects a hero child whose computed opacity is above 0.1. Check `[data-light]` explicitly too: the pin's sweep excludes it, and in the light theme it is the dark wall;
  - (b) the empty stretch after the pin is at least 150px shorter than today at 1440×900 (today the Index rule sits at y=307 when the page is scrolled to 1410);
  - (c) in light theme with reduced motion, the 27vh clearance and the label's ≥ 4.5:1 contrast still hold;
  - (d) `document.elementFromPoint` across the section's top 20px returns the section, never the hero;
  - (e) frame times through the pin are no worse than at `022ed0a`;
  - (f) a `ScrollTrigger.refresh()` (which briefly swaps the spacer) causes no visible jump.
- If any size fails (a), use a flat `4rem` pull at that breakpoint.

---

## 6. Build steps (for the implementing model)

Work on a new branch. **Stop `next dev` by PID before any `npm run build`.**

1. **`components/Section.tsx`** (additive; every page uses this component):
   - `BEAT` gains `none: ""`.
   - New optional `aside?: ReactNode`, rendered under `meta` in the sticky column as `<div className="mt-4 text-sm text-muted">`.
   - Check /about and the track pages afterwards for regressions.
2. **`lib/text.ts`:** add `splitTitle()` and `availabilityLine()`.
3. **`lib/home.ts`** (new, pure functions only): `planWork`, `leadSentence`, `pickPhotos`, `balanceRows`. The repo has no test runner, so check them with a throwaway node script against today's content: it should print the selections listed in sections 4A and 4B.
4. **New server components in `components/home/`:**
   - `WorkChapter.tsx` (section A)
   - `PhotoChapter.tsx` (section B)
   - `NotesChapter.tsx` (section C)
   - `WorkWithMe.tsx` (section D)

   Plus the one client component, `HeroSlack.tsx`.
5. **`app/(site)/page.tsx`:**
   - Keep the hero section, `generateMetadata`, and the JSON-LD graph **byte-for-byte** (keep the `getAbout()` and `getEducation()` reads the graph uses).
   - Replace everything after the hero with the four sections and `<HeroSlack />`.
   - Fetch in two stages:
     1. settings, about, tracks, education;
     2. then, by track: projects and testimonials for the work track, galleries for the gallery track, track detail for the work track, and posts for the writing track only when its count > 0.
   - Remove `rowAccent`, `ROW_ACCENTS`, the unused imports, and `coverLabel` if unused.
   - Whichever section renders first carries `index-after-hero home-first`, and the first section uses `beat="none"`. Add a comment warning against `!pt-0`.
6. **Remove the showcase:**
   - `getShowcase` and `ShowcaseResult` (`lib/content/index.ts`)
   - `showcaseQuery` (`sanity/lib/queries.ts`)
   - `ShowcaseItem` (`lib/content/types.ts`), including its re-export
   - the `ShowcaseItem` / `ShowcaseQueryResult` imports and `CheckShowcase` in `sanity/types.check.ts`

   Then run `npm run typegen`.

   Also update the now-stale Studio help text on the post `featured` field (`sanity/schemas/documents/post.ts:54`, "Eligible for the home page showcase.").
7. **`app/globals.css`:** append one block at the end, headed `HOME PAGE. Owned by app/(site)/page.tsx and components/home/*`, containing:
   - the pull rule, with a comment recording its safety bound;
   - `.stretch-link::after` and the `li:has(.stretch-link:focus-visible) .well` focus rule;
   - `.photo-rows`, `.photo-row` and `.photo-row > li`, plus the `< 48rem` scroller overrides.

   Edit no existing rule.
8. **Checks:**
   - `npx tsc --noEmit`, `npm run lint`, `npm run build`;
   - the band acceptance test (section 5);
   - screenshots at 1440 and 390 in both themes;
   - the photo deep links (soft and hard navigation);
   - keyboard tab order: one stop per project, and a visible focus on every link;
   - no horizontal page overflow at 320–1920;
   - no console errors;
   - **frame times while scrolling through the new sections**, not just through the pin.

   That last check matters for a specific reason: `ScrollAnimations.tsx` calls `ScrollTrigger.refresh()` about 200ms after every image load, and home goes from 1 image to about 10 lazy images. If this causes a hitch, report it. The fix would be in `ScrollAnimations.tsx`, e.g. skipping images whose box is already reserved, and that file belongs to the hero, so ask first.

**Do not touch:**
- files: `Header.tsx`, `ThemeToggle.tsx`, `Footer.tsx`, `Enquiry.tsx`, `SelectField.tsx`, `HeroLight.tsx`, `GrainFilter.tsx`, `SplitText.tsx`;
- the hero `<section data-focus>`;
- `ScrollAnimations.tsx` (and never re-add animated filters);
- the rules of `.btn*`, `.label*`, `.rule`, `.lede`, `.glass*`, `.nav-indicator`, `.hero-*`, `.sel-list`, `.link`;
- the `.accent-row` CSS, which becomes unused but stays.

**Performance budget:**
- no new client JS except HeroSlack (one layout read on mount plus a ResizeObserver, no scroll listener);
- no new ScrollTriggers, pins, filters or clip-paths;
- all new images below the fold, lazy, with LQIP and the Sanity loader;
- every data read already tagged for revalidation (`project`, `testimonial`, `gallery`, `track`, `post`, `education`, `siteSettings`).

**Accessibility:**
- One `h2` per section (from Section), and `h3` for project names, offers and post titles.
- The lead's duplicate image link is `aria-hidden` with `tabIndex={-1}`.
- Photo tiles are named "Photograph N of 20: {alt}".
- Every hover state has a `focus-visible` twin.
- Standalone links use the `py-3 -my-3` tap-area pattern.
- Body text uses `--fg`/`--muted`, never `--faint`.

---

## 7. Content tasks only you can do (Sanity)

The home page will show these directly, so they matter more after this change.

- **C1. Photo set:**
  - Rename "photos" and replace the summary "photos by me".
  - Set the shot date.
  - Fix the location: "Chitwan" doesn't cover the monastery, the snow or Ama Yangri. Better still, split the set into 2–4 sets by place; home then alternates across them automatically.
- **C2. The elephant cover** is a 1536×1024 PNG, while all 20 photos are camera JPEGs. Confirm it is your own photograph; if it isn't, replace it on /photography too. Home doesn't use it.
- **C3. Photo alt text** becomes each home tile's name:
  - fix "elephent", "petel", "monastry" and "Sclupture", and make each alt describe the photo;
  - remove the stray stage "1" on image 1;
  - reorder the set so the frames you want sit at positions 1, 5, 9, 12, 16 and 20.
- **C4. Trio-Order and SNS** are Featured but have no cover and no outcome, so they appear only as "Also built" rows. Add a screenshot and a one-sentence outcome to promote them, or unfeature them. The same goes for Task Manager and Weather Dashboard.
- **C5. Project fields:**
  - client "We go unplanned " → "We Go Unplanned";
  - kind "Frontend" vs "Front-end": pick one;
  - put each project's most distinctive technology first, because home shows only the first 3–4;
  - clear the Weather Dashboard case-study field that still holds help text.
- **C6. Wording:** the About stats say "MERN Stack & Dot Net" (should be ".NET") and "Projects shipped 8+" (the home page shows a live count of 8, and one project is spec work).
- **C7. Offers:** split each "What's included" into separate items. Home hides them, but /development shows them.
- **C8. Testimonial:** ask the We Go Unplanned client for one or two sentences and link the quote to that project. It then appears under the lead automatically.
- **C9. Notes:** publish a first post (the section appears on its own), or unpublish the track until you do.
- **C10. Education order:** check that the first Degree entry is BSc CSIT and that the résumé PDF is current. Both are one click from home.

---

## 8. What was considered and left out

- **A big "Nilesh Karn" intro block** (person-first). The navbar pill already names you on every screen, and the statement would repeat /about's headline again.
- **A "skills with receipts" section** (person-first). It is original, but it relies on name-matching that silently drops groups when a spelling changes, adds about 12 tab stops before the ask, and the stack already shows on every project row.
- **Terms and prices straight under the hero** (hire-first). It puts the ask before any proof, right under "Here is my verse."
- **A new all-testimonials query.** There are 0 testimonials, and `getTestimonials(track.slug)` already covers the attach-to-project rule.
- **Refactoring `TrackItems` for the Notes rows.** It has no visible effect today and touches every track page.
