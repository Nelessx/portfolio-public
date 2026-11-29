---
title: "A night sky that costs almost nothing to run"
excerpt: "A link-in-bio page for a motorcycle-travel brand, with a moving twilight sky built so the browser has almost no work to do while it sits there."
track: notes
publishedAt: 2026-10-30
tags: [Next.js, Performance, Client work]
---

We Go Unplanned is a motorcycle-travel brand with four social profiles and no single address for them. I built them a link-in-bio page: one card, four social buttons, and a twilight scene behind it.

The scene is a dusk sky, cool teal-indigo at the top fading into a warm sunset glow, over three ranges of mountains. The horizon breathes, the stars twinkle, and once in a while a shooting star crosses. The rule was that none of it should cost anything to run.

## Only cheap motion

There are no blur filters and no `backdrop-filter`. Everything that moves changes only `transform` and `opacity`, which the browser can animate without repainting the page. So while the page sits open, it does almost no drawing work.

## The same sky twice

Next.js draws the page on the server and then again in the browser. If the stars were placed at random, the two skies would not match and React would report a hydration mismatch. So the star positions are seeded: the same seed draws the same sky on both sides.

## The small things

- It installs to a phone's home screen and works offline after the first visit.
- On a phone, Share opens the native share sheet. On a desktop, it copies the link.
- With reduced motion turned on, the sky stops moving.
- Structured data ties the four profiles to one brand, so search engines read them as one entity instead of four strangers.

See the [live page](https://we-go-unplanned.vercel.app/), or the [project write-up](/development/we-go-unplanned).
