# Make it yours

This is the design of https://nileshkarn.com.np, set up so you can build your
own portfolio on it. There is no CMS and no database: every word and picture
lives in plain files in this repo. You edit a file and the page changes.

It ships with Nilesh's content in place, so you can see every page working.
Replace it with your own.

## 1. Run it

You need **Node.js 20.9 or newer** (https://nodejs.org, the LTS version).

```bash
npm install
npm run dev
```

Open http://localhost:3000. No `.env.local` is needed. While `npm run dev` is
running, saving a content file and reloading the page shows the change.

## 2. Where everything lives

| What | File |
| --- | --- |
| Your name, roles, tagline, email, phone, city, time zone, social links, portrait | `content/site.ts` (`site`) |
| The /about page text, stats, skills, work and study | `content/site.ts` (`about`, `skills`, `education`) |
| The site's sections ("tracks") and what each one sells | `content/tracks.ts` |
| Projects | `content/projects.ts` |
| Photo sets | `content/galleries.ts` |
| Notes (blog posts) | `content/notes/*.md`, one Markdown file each |
| Pictures | `public/images/` |
| Your résumé | `public/resume.pdf` |

Every file has a comment at the top saying what goes in it. Your editor will
underline a mistake (a missing field, a misspelled layout) because the files
are typed; `npm run typecheck` lists them all.

### Tracks

A track is a section with its own page at `/{slug}` and its own entry in the
menu. Its `layout` decides what it lists:

| `layout` | Lists | From |
| --- | --- | --- |
| `"work"` | projects | `content/projects.ts`, where `track` is this slug |
| `"gallery"` | photo sets | `content/galleries.ts`, where `track` is this slug |
| `"writing"` | notes | `content/notes/*.md`, where `track:` is this slug |

So a new "Design" section is one new entry in `content/tracks.ts` plus some
projects with `track: "design"`. No page code changes. To remove a section,
delete it or add `hidden: true`.

### Pictures

Put the file in `public/images/` and point at it with a path starting with a
slash:

```ts
cover: { src: "/images/projects/my-app.jpg", alt: "The dashboard of My App" },
```

The width, height and blurred preview are read from the file itself, and
Next.js serves each picture resized for the screen, so a large photo is fine.
`alt` is what a screen reader says; write what is in the picture.

### Notes

Each note is a Markdown file in `content/notes/`. The file name is the
address: `my-first-note.md` becomes `/notes/my-first-note`.

```markdown
---
title: "My first note"
excerpt: "One sentence that appears in the list of notes."
track: notes
publishedAt: 2026-12-01
tags: [CSS, Next.js]
---

The first paragraph.

## A section

Sections (`##`) appear in the note's "On this page" list. Also: **bold**,
*italic*, `code`, [links](https://example.com), lists, > quotes, and
fenced code blocks with a language, like ```ts.

![What the picture shows](/images/notes/diagram.png "An optional caption")
```

Add `featured: true` to pin a note, or `hidden: true` to keep a draft off the
site. Notes are listed newest first, by `publishedAt`.

## 3. Things that are not in `content/`

A few things are written straight into the code. Change these too:

| What | Where |
| --- | --- |
| The site's address (used for search engines and link previews) | `lib/site.ts`, `SITE_URL` |
| The big headline on the home page ("The play goes on. Here is my verse.") | `app/(site)/page.tsx`, search for `opening:` |
| Page titles and descriptions for Google on /about and /contact | `app/(site)/about/page.tsx`, `app/(site)/contact/page.tsx`, the `metadata` at the top |
| The description of each track page for Google | `app/(site)/[track]/page.tsx`, search for `by Nilesh Karn` |
| The city in the structured data for Google | `lib/schema.ts`, `addressLocality` |
| The alt text of the link-preview images | `app/opengraph-image.tsx` and `app/(site)/[track]/[slug]/opengraph-image.tsx`, `export const alt` |
| The questions on the contact form | `lib/enquiry/fields.ts` |
| Nilesh's Google Search Console file | delete `public/google8ae7ea1a8e71e862.html` |

Search the project for "Nilesh" and "Kathmandu" to be sure nothing is left.

The résumé buttons say "being updated" until you set `RESUME_READY` to `true`
in `lib/resume.ts`. Do that once your own PDF is at `public/resume.pdf`.

## 4. The contact form

Without setup, the form checks what the visitor typed and then opens their
own email app with the message already written to you, so nothing is lost.

To have it email you directly instead, sign up at https://resend.com, create
an API key, and put it in a file called `.env.local` at the root of the
project (see `.env.example`):

```
RESEND_API_KEY=re_...
```

Never commit `.env.local`; git already ignores it.

## 5. Put it online

The simplest host is Vercel (free for personal sites):

1. Push your copy to your own GitHub repository.
2. At https://vercel.com, choose **Add New → Project** and import that
   repository. Leave every setting as it is.
3. If you use Resend, add `RESEND_API_KEY` under **Settings → Environment
   Variables**.
4. Every push to `main` then goes live in about a minute.

## Commands

```bash
npm run dev        # work on it, at http://localhost:3000
npm run build      # make a production build (stop `npm run dev` first)
npm start          # serve that build
npm run lint       # check the code
npm run typecheck  # check the types, including your content files
```

## If something goes wrong

| Problem | Fix |
| --- | --- |
| `npm` or `node` is "not recognized" | Node isn't installed, or the terminal was open before you installed it. Open a new terminal. |
| `Port 3000 is in use` | Run `npm run dev -- -p 3001` and open http://localhost:3001. |
| A picture doesn't show | Check the `src` starts with `/` and matches the file name in `public/` exactly, including capitals. The terminal prints "could not read image" with the path. |
| A new note doesn't appear | Its `track:` must be the slug of a track with `layout: "writing"`, and the file must end in `.md`. |
| Pages are slow to open in `npm run dev` | Normal: dev mode builds each page the first time you open it (a second or two), then it's quick. To feel the real speed, stop it and run `npm run build` then `npm start`. Clicking between pages there takes under a tenth of a second. |
| Styles look broken after a build | Stop the server, delete the `.next` folder, and run `npm run dev` again. |
