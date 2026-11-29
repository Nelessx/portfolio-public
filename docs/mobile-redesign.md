# The phone layer

A redesign of every page for phones — under 768px — with laptops and large
screens left exactly as they were. October 2026.

## The rule it was built to

**Nothing at 768px or wider may change.** Not "should look the same" — be the
same. Every route was fingerprinted before any of this existed and again after:
16 routes × 4 widths (1024, 1280, 1440, 1920) × light and dark = 128
snapshots, each recording every rendered element's position, size and 50-odd
computed properties. Before and after had to match element for element.

The one exception was asked for: the not-found page, which was broken at every
size (see below).

## How it is built

- **One block at the end of `app/globals.css`**, inside a single
  `@media (width < 48rem)` — the exact complement of Tailwind's `md:`. A wider
  screen never matches any of it.
- **Unlayered on purpose.** Most of what it corrects was set by Tailwind
  utilities on the elements themselves (`h-6 w-6` on the header buttons,
  `w-fit` on the footer panes), and utilities sit in the highest cascade layer.
  An unlayered rule outranks every layer, so nothing needed `!important` and no
  component had to be edited to be restyled.
- **Header, footer and enquiry form are restyled from the stylesheet,** keyed
  on attributes they already carry (`data-plane="raise"`). The one exception is
  the menu, which was asked for as a full redesign: Header.tsx now renders
  `PhoneMenu` and the new menu glyph. Its desktop navigation is untouched.
- **The scroll edge was removed (15 October 2026)**, on request: the band in
  the page's colour that faded in under the header once you scrolled, and
  `components/PhoneChrome.tsx`, which existed only to switch it on. Page
  content now shows under and between the header's panes again.

## What changed on a phone

| Area | Before (measured at 390 × 844) | After |
|---|---|---|
| Header | Text slid under and through the glass panes on every screen after the first; buttons 24 × 24px | Buttons 36px with 44px touch targets; panes stay a steady 44px |
| Menu | Five links in the top half, the lower half empty | Links moved down into thumb reach |
| Footer | Three panes of three widths, stacked and centred; icons 32px; ~200px of empty space above it | One full-width group; icons 44px, spread across the width; gap above cut to 56px |
| Small type | Labels, tags and eyebrows at 11px, the quiet tier at 10px | Both at 12px, by token (`--fs-sm`, `--fs-xs`) |
| Tap targets | Project links 20px, index rows 39px, back links 41px, margin links 17px | All at least 44px |
| Links | `.link` only showed its underline on hover — never on a phone | Arrow-less links get a quiet permanent underline; links with an arrow keep the arrow |
| Touch feedback | None | Everything tappable dims while pressed |
| Photographs | Two columns inside 24px gutters, rounded, 8px gaps | Edge to edge, 3px seams, square corners — 13% larger |
| "Built with" | Eight single words, one per row (~380px) | One wrapped line with mid-dots (~70px) |
| Spacing | 112px above the offer, 96 + 56 + 56 around the enquiry band | Tightened to the space scale's phone values |

Checked at 390 (iPhone) and 360 (small Android), light and dark: no sideways
overflow, no text under 12px, no tap target under 44px on any page.

## The menu — redesigned from scratch

The first pass only moved the old menu's links lower. It was then rebuilt
outright (`components/PhoneMenu.tsx`, styles under THE PHONE MENU in
`app/globals.css`).

| | Before | After |
|---|---|---|
| Surface | Translucent glass card — the hero's red light or a photo showed through, so it looked different on every page and links fell to ~2:1 over bright ones | Opaque, edge to edge, the page's own ground and grain, with a sliver of the hero's red light in the top corner |
| Links | Five at 20px, numbered 01–05, bottom 40% of the sheet | Four destinations at 42px, each with its count from the CMS (8 projects, 1 set) and its tagline |
| Current page | Brighter text only | A lit accent point where the arrow would be |
| Contact | One more row | A full-width "Get in touch" button at the bottom, under the thumb |
| Extras | None | Availability, live Kathmandu time, and the profile links (the same set as the footer) |
| Motion | Appeared instantly | Drops from the header as a curtain; rows rise in one after another; closing runs it back up. A plain 200ms fade under reduced motion |
| Menu button | Icon swapped for a × | Two strokes that turn into the × |

Also fixed on the way: any navigation now closes the menu (the wordmark and
the back button used to leave it open over the new page), and the menu is only
mounted after its first open, so desktop never renders it and phones don't
prefetch its links on every page load.

Fits without scrolling down to 320 × 568: under 720px tall the taglines step
out, under 600px the rhythm tightens.

The footer's icon and brand-colour maps moved to `lib/socials.ts` so the menu
and the footer share one list; the footer's output is unchanged.

## The not-found page — fixed at every size

A URL like `/no-such-page` matched the `[track]` route, whose page then called
`notFound()`. That ran inside the `(site)` layout — which had already drawn the
header and footer — and fell through to `app/not-found.tsx`, which draws them
again for URLs that never reach the layout. The page arrived with two headers
and two footers.

`app/(site)/not-found.tsx` now answers those requests without chrome, and
`components/NotFoundContent.tsx` holds the copy both files render, so it cannot
drift.

## Worth knowing

- **The header circles measure 36px but take a 44px touch.** The extra is an
  invisible `::after`, exactly half the gap between them, so the two targets
  meet and never overlap.
- **Backdrop blur cannot be judged in a GPU-less browser.** Headless Chrome with
  the GPU disabled showed body text legible through the menu sheet; with GPU
  compositing — how every real phone renders — the original blur hides it
  completely. A stronger blur added to "fix" it was taken back out.
- **The tools are not in the repo.** The fingerprinting and phone-audit scripts
  were scratch work. If the phone layer changes, re-run the same comparison
  before shipping.
