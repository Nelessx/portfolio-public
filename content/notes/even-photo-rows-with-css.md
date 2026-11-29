---
title: "Even photo rows with two lines of CSS"
excerpt: "How the photographs on this site's home page line up in rows of the same height, whatever their shape, with no JavaScript measuring anything."
track: notes
publishedAt: 2026-10-30
tags: [CSS, Next.js, This site]
---

The home page of this site shows six of my photographs in two rows. Some are portrait and some are landscape, yet every photo in a row is exactly the same height, and each row fills the full width. No JavaScript measures anything: the browser works it out.

## The trick

Each photo gets its shape, width divided by height, as a CSS variable called `--r`. A portrait photo might be `--r: 0.75`, a wide one `--r: 1.78`. The row is a flexbox, and each photo uses that one number twice:

```css
.photo-row {
  display: flex;
  gap: 8px;
}

.photo-row > .photo-tile {
  /* width grows with the ratio */
  flex: var(--r) 1 0%;
  /* height follows from width */
  aspect-ratio: var(--r);
}
```

## Why it works

With a flex basis of 0, the row's width is shared out in proportion to each photo's ratio, so a wide photo gets more room than a tall one. Then `aspect-ratio` sets each photo's height to its width divided by its ratio. Because every width is proportional to its ratio, every height comes out the same.

In numbers: if the row is W wide (after the gaps) and the ratios add up to R, every photo in it is W ÷ R tall.

## Two rows that match

To keep the two rows close in height as well, the photos are split where the two rows' ratio sums are closest. On a phone, the rows turn into a single strip you swipe sideways.

You can see it on the [home page](/).
