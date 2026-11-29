# UI minimalism pass — findings

Scope respected: hero section, navbar, footer, and the enquiry/message card are
untouched by every item below. Everything here lives in the body of the home
page, about, contact, and the track/item pages.

This is an analysis only — nothing has been changed. Pick any subset; each item
is independent and can be applied on its own.

---

## 1. Rainbow-coded discipline index (home page)

`app/(site)/page.tsx:91` + `.accent-row` in `globals.css:1447`

Each row in the "Index" list (Development, Photography, …) gets its own hue —
cyan, lime, magenta, violet, amber, rose, teal, ice — cycling through an
8-colour palette for the row number and a tinted hover wash + glow ring. It's
the single most colourful thing on the site outside the hero.

**Quieter version:** one consistent accent colour (or just ink) for every row
number, hover state becomes a plain background tint / border in the neutral
line colour instead of a per-row hue.

## 2. Glass + grain texture on every card, button and chip

`.well` (image frames), `.tag` (tech/basis chips), `.btn-ghost` (Résumé,
"Ask to see…", GitHub Source), `.sel-list` dropdown, `.glass-card` —
`globals.css:1478, 2069, 1326, 2203`.

Every one of these paints a repeating fractal-noise grain texture (baked SVG,
~9-10% opacity) plus a diagonal sheen gradient, an inset highlight/lowlight
border, and a drop shadow — the same "frosted glass" material applied
everywhere something is boxed or chipped. It's intentional and consistent, but
it's the opposite of flat/minimal.

**Quieter version:** drop the grain + sheen, keep a single 1px border in the
line colour, no shadow (or a much smaller one only on hover).

## 3. Accent-glow ring on every image on hover

`.well:hover` / `.group:hover .well` — `globals.css:2080`

Hovering any project or gallery cover swaps its border for a coloured ring in
the accent colour and steps the shadow up a tier. Combined with #2, a hovered
card gets noticeably more "lit up" than a minimal treatment would want.

**Quieter version:** hover just darkens/lightens the existing neutral border
by one step, no colour, no shadow escalation.

## 4. Scroll-triggered card "lift" entrance

`[data-lift]` in `components/ScrollAnimations.tsx:126` — drives the "Selected
work" grid on the home page and the work/gallery grids on every track page.

Each card rises 90px, scales from 0.94→1, and fades in, continuously scrubbed
to scroll position (and reverses if you scroll back up). It's a fairly showy
entrance for a minimalist page.

**Quieter version:** a plain opacity fade (or drop the effect and let
`[data-reveal]`'s simpler fade-up handle it, which is already used everywhere
else on the site).

## 5. Parallax pan inside cropped cover images

`[data-parallax]` in `components/ScrollAnimations.tsx:158`, wired from
`components/Cover.tsx:74`.

Any cover shown in "cropped" mode (most of them — the "honest" full-photo mode
opts out) pans ±8% inside its frame as you scroll past it. Subtle, but it's
motion happening on every card on every grid page at once.

**Quieter version:** turn it off; the frame just shows the image still.

## 6. Pill-shaped tech/basis tags

`.tag` in `globals.css:1478`, used on track item cards and the item detail
page's "Built with" list.

Rounded-pill chips with the same grain/sheen material as #2 and a mono font.
Readable, but a heavier UI element than most minimal sites use for what is
just a list of words (tech stack, "Personal"/"Client work").

**Quieter version:** plain small-caps text separated by a middle dot or
hairline divider, no pill shape, no fill.

## 7. Tinted "Write to me" band on the contact page (dark mode only)

`.band-accent` in `globals.css:1345`, used at `app/(site)/contact/page.tsx:69`.

In dark mode the band behind the email address gets a green-tinted
background (`--surface-accent`, `#0a1614`); in light mode it's already
transparent. Minor, but it's a spot colour that breaks the otherwise neutral
contact page.

**Quieter version:** transparent in both themes, keep the hairline rules
above/below that already mark it as its own band.

---

## Not flagged

- The `data-reveal` rule-draw / word-stagger entrance used on every heading
  and section — this is motion, not visual clutter, and it's already the
  site's most restrained effect (a hairline drawing in, text fading up 8px).
  Leaving it out unless you want a broader "less motion everywhere" pass, not
  just "less busy."
- `Ledger`, `Process`, `Offers`, `Faqs`, `Proof` (the selling bands) — already
  plain text, mono figures and hairline dividers. No texture, no colour,
  nothing to remove.
- The numbered "01/02" index markers — these carry real position information
  (row order, process step, empty-state row count), not decoration.
