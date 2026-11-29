# The hero hand-off — November 2026

Scrolling from the home page's opening into the Development chapter felt stuck
part of the way, and sometimes the opening came back while scrolling down,
worst on phones. This is what was actually wrong, how it was found, and what
replaced it.

## How it was measured

A recorder ran in the page on every frame: scroll position, where the headline
was drawn and how opaque it was, where the first chapter was, every
programmatic scroll write and every rewrite of GSAP's pin spacer. It was driven
with real input: a mouse wheel in notches on desktop, touch drag-and-release
swipes (with momentum) on phones. The network was throttled so the chapter's
images landed mid-scroll, as they do on a phone. Ten screens: 360×640, 390×844,
430×932, 844×390 (landscape phone), 768×1024, 1024×768, 1366×768, 1440×900,
1920×1080 and 2560×1440.

Headless Chrome was run on the laptop's GPU (120fps). In software rendering it
drew at 6fps, too slow to time anything.

## What was wrong

The hero was pinned by GSAP for 85% of a screen while its contents faded in
place. Every fault came from that.

| Fault | Before | After |
|---|---|---|
| **Dead scroll**: scrolling with nothing on screen changing at all | 0.21 to 0.39 of a screen, on all ten screens | 0 on all ten |
| **The opening came back** over the chapter | 9 of 10 screens | 0 of 10 |
| **Forced scroll writes** mid-swipe | 5 to 10 per run | 0 |
| Headline lag behind the scroll | 0.7s | none (the browser runs it on scroll) |
| Landscape phone: tagline and buttons, highest opacity while on screen | 0.22 | 1.00 |

1. **Dead scroll.** The pin held the hero still, and its fade was staggered over
   six children, two of them invisible (the grain filter's `<svg>` and the
   screen-reader `<h1>`). So the headline did not start moving until about 30%
   of the way through the pin. About 240px of scrolling on a phone did nothing
   visible. That is the "stuck".
2. **The opening came back.** When the chapter's images finished loading, the
   scroll layer called `ScrollTrigger.refresh()`. The bare form runs at once,
   even mid-scroll. A refresh resets every animation to measure, scrolls the
   page to the top and back in one frame, and then the scrubbed timeline eased
   back from its start. The headline jumped from invisible to fully opaque,
   100px lower, and faded out again over about half a second, on top of the
   chapter. "Sometimes" is because it depended on when the images landed.
3. **The swipe stopped dead.** That same scroll-to-top-and-back is a
   programmatic scroll write. On a phone, a scroll write cancels the fling
   under the thumb.
4. **The headline trailed.** It carried two animations at once. GSAP wrote its
   opacity and position every frame, and a CSS `transition: 0.62s` inherited
   from the load-in reveal re-eased every write. Measured: it settled 699ms
   after the scroll stopped, against 366ms with only GSAP's own smoothing.
5. **Landscape phones never saw the buttons.** At 844×390 the hero is taller
   than the screen. Pinned at the top, the tagline and buttons sat 137px under
   the fold and faded out there. When the pin released they scrolled in at 0%
   opacity: invisible, but still clickable.

## What replaced it

The hero is no longer pinned. It scrolls with the page from the first pixel,
and each of its four planes leaves on two CSS scroll-driven animations, run by
the browser's compositor rather than JavaScript:

- **Drift**, on the page's scroll. Each plane travels a little further than the
  page, by its depth, over the first screen: the headline 101px, the hairline
  23px. The opening still leaves as a stack.
- **Fade**, on the plane's own position. It fades as it nears the header,
  starting 30% of its height before a line 5.5rem down and ending 60% of its
  height after that line (4rem at least). Because it is tied to each plane's
  own box, it is right at every screen height.

Measured on the final build, every plane loads fully opaque and reaches the bar
at 0.5 to 0.7 opacity, from 360 to 2560 wide. On a landscape phone, the tagline
reaches the bar at 0.84.

Also:

- The headline's stray transition is removed: `[data-reveal="words"]` now
  carries none. Its words still animate in at load.
- The home page no longer downloads GSAP. It loads only for the track pages'
  card grids, and no current page renders one. Their refresh now uses the safe
  form, `refresh(true)`, which waits for scrolling to end.
- `HeroSlack.tsx` and the `.pin-spacer + .home-first` rule are removed. They
  existed only to shorten the band of faded hero the pin left behind.
- On the light theme, the first chapter keeps 27vh of room so it starts below
  the foot of the hero's dark wall. This used to apply only under reduced
  motion, the one case without the pin.
- Reduced motion keeps the fade and drops the drift, as before.
- Browsers without scroll-driven animations get a hero that simply scrolls,
  which is a complete page. The feature is Baseline since October 2026.

## The hold (back, without the bugs)

Removing the pin also removed the opening's hold, the moment the stage stays
while its lines leave and the next chapter arrives. That was the part people
noticed, so it is back, built from parts that cannot fail the old way.

Wherever the whole opening fits on the screen, the stage stays put for
`--hero-hold` (70svh) of scrolling. As fractions of that hold:

| When | What happens |
|---|---|
| From the first pixel | The headline starts drifting up and fading. The small lines leave first, the tagline a beat behind. All are gone by 45%. |
| 25% to 65% | The room (the light field) rises out of the top like a stage curtain. Its foot is the wall's soft 26vh ease, so that ease sweeps up the screen and uncovers the page. |
| From about 40% | The Development chapter shows, just under the curtain's rising edge, as the last line leaves. |

How it is built:

- **The hold is `position: sticky`**, not a GSAP pin. The stage
  (`.hero-stage`) gets a spacer of `--hero-hold` after the opening, and the
  opening sticks inside it. There is no pin spacer to measure and nothing to
  refresh.
- **Every motion is a scroll-driven animation**, run by the browser: no scroll
  writes, nothing to replay. The room's rise is a `translate`, so the
  compositor runs it without repainting.
- **The chapter's position is set by its reveal.** The chapter sits 77% of the
  hold (plus 3.75rem) up into the stage. That number comes from `useReveal`:
  a part only shows once it is past 88% of the screen, so the chapter has to
  be that far up for it to show as the lines leave. Until it reveals it is
  invisible, so it never shows on the dark.
- **It only holds where the whole opening fits.** `HeroHold.tsx` compares how
  far the content reaches with the small viewport height (100svh). That height
  does not change as phone browser bars slide, so the answer cannot flip
  mid-scroll. Where it does not fit (a landscape phone), the opening keeps the
  scroll-away exit above.

Measured on the final build:

| Check | Result |
|---|---|
| The hold engages | 9 of 10 screens (not the landscape phone, by design) |
| Dead scroll, comebacks, forced scroll writes | 0 on all ten |
| Scroll with nothing on screen | 0px on all seven screens checked (1432×832, 1440×900, 1920×1080, 390×844, 360×640, 768×1024, 1366×768) |
| The chapter's first visible part against the curtain's foot | always below it, by 37 to 82px |
| Header ink | wrong for 0 frames |

### Tried and dropped on the way

1. **An opaque sheet sliding over the stage.** Its soft edge showed as a grey
   haze at the foot of the first screen, and the unfaded room above it read as
   an empty black block.
2. **Fading the room.** Half-faded charcoal over the light theme's paper is a
   muddy grey, and the screen sat in it.

### Traps found on the way

1. **Lightning CSS and the `animation` shorthand.** For a rule whose
   `animation-range` holds a var(), it expanded the shorthand and wrote
   `animation-duration: 0s`. On a scroll timeline a 0s iteration jumps to its
   last frame as soon as the range starts, so every line vanished on the first
   pixel. The hold's rules are written as longhands with
   `animation-duration: auto`.
2. **Sticky does not travel into padding.** With the room to hold given as
   `padding-bottom`, the stage measured right and reported `sticky`, but never
   stuck: the opening just scrolled away. The room is now an `::after` spacer.
3. **A production build while `next dev` runs** leaves the dev server serving
   stale CSS until it is restarted. Verify on a separate `next start` port.

## Where it lives

- `app/globals.css`: "THE OPENING LEAVES" (the two keyframes and
  `.hero-plane`), "THE HOLD" (the sticky stage, the rising room, the
  chapter’s place), the
  `.index-after-hero` rule, and `[data-reveal="words"] { transition: none }`.
- `app/(site)/page.tsx`: `.hero-stage`, the four `.hero-plane` elements with
  their `--depth`, `--leave-from` and `--leave-to`.
- `components/home/HeroHold.tsx`: whether the opening fits, so may hold.
- `components/ScrollAnimations.tsx`: now the card grids only.
- `components/Header.tsx`: reads the room’s box with its transform, and its
  computed opacity, so the bar’s ink switches as the room’s foot passes it.
