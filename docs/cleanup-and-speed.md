# Cleanup and speed — October 2026

What was removed, what was made faster, and how "nothing changed for the
visitor" was checked.

## Faster

Measured on the production build, at 390 × 844 with Chrome's CPU slowed 4× (a
mid-range phone) and a cold cache, median of three loads.

| Page | Script downloaded | Main-thread work | Main content visible (LCP) |
|---|---|---|---|
| Home | 201 → 203 KB | 4.06 → 3.31 s | 0.81 → 0.62 s |
| About | 197 → **154 KB** | 3.48 → **1.37 s** | 0.64 → 0.64 s |
| Contact | 201 → **158 KB** | 3.10 → **1.42 s** | 2.48 → **1.32 s** |
| Development | 210 → **167 KB** | 3.56 → **1.86 s** | 2.92 → **1.63 s** |
| Photography | 215 → **172 KB** | 2.98 → **1.70 s** | 0.85 → **0.38 s** |
| A photo set | 224 → **181 KB** | 2.50 → **1.45 s** | 0.46 → 0.37 s |
| A project page | 219 → **176 KB** | 2.92 → **0.92 s** | 2.46 → **0.40 s** |

Two changes did this.

**GSAP loads only where something animates.** The animation library and its
scroll plugin (~43 KB compressed) were bundled into every page, but only the
home page's hero and TrackItems' card grids use them. `ScrollAnimations` now
imports them on demand, and only when the page has one of those — everywhere
else they are never downloaded. The animation code itself is unchanged; it moved
into `animate()` and receives GSAP as arguments.

**The first screen no longer waits for React.** Everything on a page's first
screen fades in through the reveal system, which hid it until React had loaded
— on a slow phone, seconds after the HTML arrived. Project pages, Contact and
Development all had their largest element held back this way. A small inline
script (`lib/reveal-boot.ts`, production only) now starts those reveals as soon
as the HTML is parsed, with the same rules, delays and CSS — the sequence is the
same, it just starts earlier. The delays are handed to CSS rather than timers,
because timers fired late behind the page's own scripts.

Development's remaining 1.6 s is the browser's own bookkeeping: the paragraph is
already fading in by then, but Chrome only credits the paint on a main-thread
frame, and those queue behind the page's scripts. Faking it (starting the fade
at 1% instead of 0%) would move the number without changing what anyone sees,
so it was not done.

## Removed

- **Dead CSS** — rules for classes no component uses any more: `.display-xl`,
  `.accent-row` / `.accent-mark`, `.display-measure`, `.glass-card`,
  `.glass-sheet`; and the tokens only they read: the eight-colour accent
  palette (`--a-*`), the `--accent-rgb` chain, `--glass-sheet-fill`,
  `--measure-display`. Found by checking every class and token in
  `globals.css` against every source file. The unused steps of the type and
  spacing scales were kept on purpose: they are a system, not leftovers.
- **Dead code** — `useSocial()`, the unused `readToken` setting, and a block of
  type re-exports nothing imported. Helpers used only inside their own file are
  no longer exported.
- **The one-off CMS scripts** — `scripts/import-content.mjs` and
  `scripts/migrate-tracks.mjs`. Both had already run. The import was also a
  hazard: it uses `createOrReplace`, so running it again — which the README
  invited ("idempotent") — would have overwritten everything edited in the
  Studio since with the old local copy. They remain in git history.

## Corrected

- `.env.example` said `SANITY_WRITE_TOKEN` was only for the import script and
  could be deleted. The contact form needs it to store enquiries; deleting it
  would have silently stopped them being saved. The note now says so.

## How "nothing changed" was checked

- **Layout and styles, every page.** Before touching anything, every rendered
  element on every page was fingerprinted — position, size and ~50 computed
  styles — on the production build: 16 pages × 6 widths (360, 390, 1024, 1280,
  1440, 1920) × light and dark. After: **192 of 192 identical.**
- **With motion on.** That run uses reduced motion, which skips the new early
  reveal, so a second run left motion on, waited for every reveal to finish
  and froze the endless decorations: the live site (the old code) against the
  new build, 16 pages × 390 and 1440 × both themes. **64 of 64 identical.**
- **GSAP.** On the home page it still loads, the hero still pins, and half a
  screen of scroll still moves the headline −18.7px at 0.19 opacity. On About,
  Development, Contact and Photography it no longer loads at all. Moving
  between pages inside the site (About → home → About → back) builds and tears
  the pin down cleanly with no errors.
- **Phone menu.** All nine behaviour checks pass: opens, every way of closing,
  scroll lock, desktop never mounts it, reduced motion.
- **Studio.** Loads and opens lists on the production build.
- `tsc`, `eslint` and `next build` pass.

The measuring scripts are scratch tools and are not in the repo. Re-run the
same comparison if any of this is changed again.
