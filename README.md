# Portfolio starter

The design of [nileshkarn.com.np](https://nileshkarn.com.np), as a portfolio
anyone can make their own. No CMS and no database: the content is plain
files in [content/](content/), the pictures are in [public/images/](public/images/).

**Start here: [docs/make-it-yours.md](docs/make-it-yours.md).**

```bash
npm install
npm run dev        # http://localhost:3000
```

## Stack

| | |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack) · React 19 |
| Language | TypeScript, `strict` |
| Styling | Tailwind CSS v4 — CSS-first `@theme`, no config file |
| Content | TypeScript files and Markdown in `content/` |
| Images | `public/images/`, sized and blurred by sharp, served by `next/image` |
| Icons | lucide-react |

## Routing

```
/                    Home — intro and the index of tracks
/[track]             A section, from content/tracks.ts
/[track]/[slug]      One project, photo set, or note
/about               Background, capabilities, education
/contact             Ways to get in touch
```

`/[track]` is a single route that serves **every** section. The track's
`layout` decides how its page renders:

| Layout | Renders | Reads |
| --- | --- | --- |
| `work` | project cards with links and tech | `content/projects.ts` |
| `gallery` | image grid with a full-screen viewer | `content/galleries.ts` |
| `writing` | list of notes | `content/notes/*.md` |

Adding a section is one entry in `content/tracks.ts`: its page, its menu entry,
its row on the home page and its sitemap entries all appear.

## Content

[lib/content/index.ts](lib/content/index.ts) is the **only** place the app
reads content. It turns the files in `content/` into the shapes the pages
render ([lib/content/types.ts](lib/content/types.ts)): it reads each image's
size and blur preview from the file, and turns Markdown into blocks
([lib/content/markdown.ts](lib/content/markdown.ts)). What you write is typed
by [lib/content/input.ts](lib/content/input.ts).

## Design

Editorial minimal, near-monochrome, light and dark.

**Colour carries no meaning.** There is no accent hue — hierarchy comes from
size, weight and whitespace, which is what lets photographs be the only real
colour on the page.

Tokens are semantic CSS variables on `:root`, swapped per theme, with Tailwind's
utilities mapped onto them via `@theme inline`. That means `bg-bg`, `text-fg`,
`border-line` and friends follow the active theme with no `dark:` variants
anywhere in the markup.

Theme resolves in three layers, in order: an explicit `data-theme` attribute, the
OS preference, then light. An inline script in `<head>` applies the stored choice
before first paint, so there is no flash. Leaving it on "system" means the page
follows the OS live.

Primitives live in [app/globals.css](app/globals.css): `.shell` `.label`
`.display-xl/lg/md` `.lede` `.rule` `.link` `.btn` `.tag`.

**Motion** is a fade and a 10px rise. Add `data-reveal` to any element, and
`data-reveal-delay="120"` to stagger it. Reduced motion is honoured in CSS and in
the observer. The home page's opening holds and leaves on CSS scroll-driven
animations; see [docs/hero-scroll.md](docs/hero-scroll.md).

## Deploying

Fully static apart from the contact form. On Vercel, import the repository
and deploy; nothing to configure. Optional: `RESEND_API_KEY` so the contact
form emails you (see [.env.example](.env.example)).

`/resume` permanently redirects to the PDF named in `content/site.ts`.

The other files in `docs/` are the original site's design notes. They describe
it while it still used the Sanity CMS.
