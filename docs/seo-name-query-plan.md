# Ranking first for "Nilesh Karn" — implementation plan

Split into work the repo can do alone (do it now) and work that needs the owner
(do it on his return). Ordered by honest impact on the **name query specifically**,
not by how satisfying the change is.

Read the honest expectation at the bottom first if you only read one section.

---

## 1. AGENT WORK — repo changes, in order

### A1. Stop the Vercel alias serving a second copy of the site
**File:** `next.config.ts`

`https://nileshkarn.vercel.app` returns 200 with byte-identical content, and it is
the origin the GitHub README currently links to. A cross-domain `rel=canonical` is
a hint; a 308 is not.

```ts
async redirects() {
  return [
    { source: "/resume", destination: personalInfo.resume, permanent: true },

    // The preview alias serves a byte-identical copy of this site, and it is
    // the only origin anything on the web currently links to. The cross-domain
    // canonical it already emits is a hint Google may override; this is not.
    // Host-matched, so hash-suffixed preview deployments are untouched.
    {
      source: "/:path*",
      has: [{ type: "host", value: "nileshkarn.vercel.app" }],
      destination: "https://nileshkarn.com.np/:path*",
      permanent: true,
    },
  ];
}
```

**Why it matters for the name query:** the site has approximately one external
reference in existence and it points at the wrong host. This is the only change in
this document that touches which origin accumulates signals. Note it cannot fix the
`www` 307 — Vercel's domain-level redirect fires before the Next app ever runs, so
that one is an owner item (O3).

**Honest label:** the nearest thing to a real lever in the repo, and still modest —
the GitHub link is `rel="nofollow"`, so it passes discovery, not equity.

---

### A2. Delete the two `loading.tsx` files
**Files:** delete `app/(site)/[track]/loading.tsx` and
`app/(site)/[track]/[slug]/loading.tsx`. Keep `components/Skeleton.tsx`.

This fixes two separate defects at once.

1. **Real 404 status codes on unknown paths.** `/nonexistent-page` and
   `/development/nonexistent` currently return **200**. Per
   `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/loading.md:118`:
   "The response body starts streaming when a Suspense fallback renders (for
   example, a `loading.tsx`)... Place `notFound()` before those boundaries and
   before any `await` that may suspend." Both route files already call
   `notFound()` immediately after resolving the slug — the `loading.tsx` above
   them is what commits the 200 before that line is reached.
2. **Real content in the static HTML.** Because those files create Suspense
   boundaries, 8 of 10 URLs prerender with only `animate-pulse` placeholders
   between `<main>` and `</main>`, with the actual page appended in a
   `<div hidden id="S:0">`. On `/development`, `</main>` closes at byte 10344
   while "Business website build" first appears at byte 26342.

**Why it matters for the name query:** the 404 half is genuine crawl hygiene —
soft 404s burn crawl budget on a site whose entire discovery surface is a sitemap.
The content half does **not** matter for Google (it renders JS, and
`loading.md:99` says so outright: "Since streaming is server-rendered, it does not
impact SEO"). It matters for LLM/AI crawlers and preview bots that read HTML
without executing it — increasingly the surface that answers "who is Nilesh Karn".

**The trade:** a newly published track, rendered on demand via `dynamicParams`,
loses its skeleton and navigates with no feedback until the data resolves. Every
already-published route is prerendered and cached, so nothing changes there.

**Verify after:**
```
curl -o /dev/null -w '%{http_code}\n' https://nileshkarn.com.np/development/nonexistent   # expect 404
curl -s https://nileshkarn.com.np/development | grep -c 'animate-pulse'                    # expect 0
```

---

### A3. Make the sitemap tell the truth
**Files:** `sanity/lib/queries.ts`, `lib/content/types.ts`, `lib/content/index.ts`,
`app/sitemap.ts`

All ten URLs currently carry one identical `<lastmod>` that advances on every
deploy. Google's documented behaviour is to disregard `lastmod` for a sitemap once
the values look machine-stamped — so the site gets nothing from the field, on a site
where the sitemap is one of only two discovery mechanisms it has.

1. Add `_updatedAt` to the projection in `tracksQuery` (`sanity/lib/queries.ts`,
   alongside `title`, `"slug": slug.current`) and to `itemSlugsQuery`.
2. Add `_updatedAt?: string` to `Track` in `lib/content/types.ts:90-108`, and widen
   the `getItemSlugs` return type at `lib/content/index.ts:478` to
   `{ slug: string; track: string; _updatedAt?: string }[]`. Optional, so the
   fallback shapes in `lib/content/fallback.ts` need no change.
3. Rewrite `app/sitemap.ts`:

```ts
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const [tracks, items] = await Promise.all([getTracks(), getItemSlugs()]);

    // Only a row whose timestamp came from its own document gets a lastmod.
    // Stamping `new Date()` on all ten is what teaches Google to ignore the
    // field, and no lastmod is strictly better than a false one.
    const when = (iso?: string) => (iso ? { lastModified: new Date(iso) } : {});

    return [
        { url: `${SITE_URL}/`, changeFrequency: "monthly", priority: 1 },
        { url: `${SITE_URL}/about`, changeFrequency: "yearly", priority: 0.8 },
        { url: `${SITE_URL}/contact`, changeFrequency: "yearly", priority: 0.8 },
        // A discipline holding nothing renders "not yet published". It stays
        // linked, crawlable and indexable — it is simply not *offered* for
        // crawl until it holds something. Reverts itself on first publish.
        ...tracks
            .filter((track) => track.count > 0)
            .map((track) => ({
                url: `${SITE_URL}/${track.slug}`,
                ...when(track._updatedAt),
                changeFrequency: "monthly" as const,
                priority: 0.9,
            })),
        ...items.map((item) => ({
            url: `${SITE_URL}/${item.track}/${item.slug}`,
            ...when(item._updatedAt),
            changeFrequency: "yearly" as const,
            priority: 0.7,
        })),
    ];
}
```

Note `${SITE_URL}/` on the home entry: the bare origin trips several sitemap
validators against the sitemaps.org schema, and it is the one place the site's
stated canonical form disagrees with the form its own redirects produce. The
canonical tag will still render as the bare origin regardless — `resolve-url.js:110`
collapses a pathname of `/` to `result.origin` — so this changes the sitemap only.

`priority` and `changeFrequency` are ignored by Google. They are kept because they
cost nothing and other consumers read them; they are not part of the fix.

**Honest label:** crawl-prioritisation hygiene. It does not raise a ranking; it
makes one of two discovery channels trustworthy.

---

### A4. Stop every unmatched URL claiming to be the home page
**Files:** `app/layout.tsx`, `app/(site)/page.tsx`, `app/(site)/[track]/page.tsx`,
`app/(site)/[track]/[slug]/page.tsx`

`app/layout.tsx:112` sets `alternates: { canonical: SITE_URL }` on the root layout,
so `/nonexistent-page` and `/studio` both serve
`<link rel="canonical" href="https://nileshkarn.com.np"/>` — a 200-status page
asserting it is canonically the home page, alongside a `noindex`. Two directives in
direct conflict on the same response.

1. **Delete** `alternates: { canonical: SITE_URL }` from `app/layout.tsx:112`. No
   route should inherit a canonical by accident.
2. **Add** to `app/(site)/page.tsx` (which currently exports no metadata at all):

```ts
export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    // Leads with the name so a snippet has the query to bold. The tagline stays
    // in Sanity; this only decides what precedes it.
    description: `${settings.name} — ${settings.roles.join(" and ")} in ${settings.location}. ${settings.tagline}`,
    alternates: { canonical: "/" },
  };
}
```
   `"/"` resolves to the bare origin, so the served tag is byte-identical to today's.
   (`getSiteSettings` is already awaited inside the component; the read is cached,
   so this is not a second round trip.)
3. **Add** `alternates: { canonical: null }` to the two not-found branches —
   `app/(site)/[track]/page.tsx:40` and `app/(site)/[track]/[slug]/page.tsx:31`:

```ts
if (!track) return {
  title: "Not found",
  robots: { index: false, follow: false },
  alternates: { canonical: null },
};
```
   Verified mechanics: `resolveCanonicalUrl` returns null on any falsy value
   (`node_modules/next/dist/lib/metadata/resolvers/resolve-basics.js:103`), and a
   present-but-null `alternates` key replaces the parent's wholesale
   (`resolve-metadata.js`, `case 'alternates'`).

**Leave the duplicate `<meta name="robots">` alone.** The second one is emitted by
the framework — `node_modules/next/dist/client/components/http-access-fallback/error-boundary.js:81`
renders `<meta name="robots" content="noindex"/>` on every triggered `notFound()`.
The two agree, so there is no conflict, and removing the export in
`app/not-found.tsx` would only strip the `nofollow` that file's own comment argues for.

**Honest label:** correctness. It removes a conflicting-signal shape that has almost
certainly cost nothing yet, because nothing links to a bogus URL.

---

### A5. One entity, described once — `lib/schema.ts`
**New file:** `lib/schema.ts`. **Call sites:** `app/(site)/page.tsx`,
`app/(site)/about/page.tsx`, `app/(site)/[track]/page.tsx`,
`app/(site)/[track]/[slug]/page.tsx`

Three things here. Only the first is urgent, and it is not an SEO fix.

**(a) The escaping is a live XSS hole.** `app/(site)/page.tsx:77` does
`JSON.stringify(jsonLd)` straight into `dangerouslySetInnerHTML`, and every value in
that object is CMS-editable through `/studio` (`settings.name`, `roles`, `email`,
`phone`, `socials[].href`). A `<` in any of them closes the script element. The local
doc calls this out at `node_modules/next/dist/docs/01-app/02-guides/json-ld.md:11`
and its own sample at `:34` uses `.replace(/</g, '\\u003c')`. Fix it in a helper so
the next graph added cannot forget.

**(b) `telephone` breaches Google's structured-data policy.** The home page marks up
`+977 9761677067` and does not display it — the number lives on `/contact`. "Don't
mark up content that is not visible to readers of the page." One-line removal.

**(c) The rest is entity hygiene, not a ranking lever.** Google supports no `Person`
rich result and states structured data does not improve ranking. Do it because the
graph should describe the entity correctly and because `BreadcrumbList` is the one
node here with a documented SERP effect (a breadcrumb trail replacing the bare URL).

```ts
// lib/schema.ts
import { SITE_URL } from "./site";
import type { SiteSettings } from "./content/types";

/** Stable node ids. Every graph on the site points at these two, so the entity
 *  is described once and referenced everywhere instead of re-asserted. */
export const PERSON_ID = `${SITE_URL}/#person`;
export const SITE_ID = `${SITE_URL}/#website`;

/**
 * JSON.stringify does not escape `<`, and every value below is editable in the
 * Studio, so a stray tag would close this script element — at best the graph
 * silently stops parsing, at worst it is stored XSS. See
 * node_modules/next/dist/docs/01-app/02-guides/json-ld.md:11 and :34.
 */
export function jsonLdHtml(data: unknown): string {
    return JSON.stringify(data).replace(/</g, "\\u003c");
}

/** LinkedIn's canonical host is www; a sameAs that redirects is a weaker edge.
 *  Normalised here rather than in Sanity, so the visible link is untouched. */
function canonicalProfile(href: string): string {
    return href.replace(/^https:\/\/linkedin\.com/, "https://www.linkedin.com");
}

export function personNode(
    settings: SiteSettings,
    extra: { description?: string; knowsAbout?: string[]; alumniOf?: string[] } = {},
) {
    return {
        "@type": "Person",
        "@id": PERSON_ID,
        name: settings.name,
        givenName: settings.firstName,
        familyName: settings.lastName,
        // An array, not a comma-joined string. Two roles are two values, not
        // one invented job title called "Full-Stack Developer, Photographer".
        jobTitle: settings.roles,
        url: SITE_URL,
        email: `mailto:${settings.email}`,
        // No `telephone`: the number is not visible on the page this renders on.
        // No `image`: there is no photograph yet, and pointing it at the
        // generated /opengraph-image card would mislabel the entity, not fill it.
        address: {
            "@type": "PostalAddress",
            addressLocality: "Kathmandu",
            addressRegion: "Bagmati",
            addressCountry: "NP",
        },
        sameAs: settings.socials.map((social) => canonicalProfile(social.href)),
        ...(extra.description ? { description: extra.description } : {}),
        ...(extra.knowsAbout?.length ? { knowsAbout: extra.knowsAbout } : {}),
        ...(extra.alumniOf?.length
            ? {
                  alumniOf: extra.alumniOf.map((name) => ({
                      "@type": "EducationalOrganization",
                      name,
                  })),
              }
            : {}),
    };
}

export function websiteNode(settings: SiteSettings) {
    return {
        "@type": "WebSite",
        "@id": SITE_ID,
        url: SITE_URL,
        name: settings.name,
        inLanguage: "en",
        publisher: { "@id": PERSON_ID },
    };
}

/** Home > Development > SNS, instead of a bare URL path in the result. */
export function breadcrumbNode(trail: { name: string; path: string }[]) {
    return {
        "@type": "BreadcrumbList",
        "@id": `${SITE_URL}${trail.at(-1)?.path ?? "/"}#breadcrumb`,
        itemListElement: trail.map((crumb, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: crumb.name,
            item: `${SITE_URL}${crumb.path === "/" ? "" : crumb.path}`,
        })),
    };
}
```

**`app/(site)/page.tsx`** — replace the inline `jsonLd` object and the script tag.
`education` is a new read; `getEducation` already exists at `lib/content/index.ts:508`.

```tsx
const graph = {
  "@context": "https://schema.org",
  "@graph": [
    personNode(settings, {
      description: about.statement,
      knowsAbout: tracks.map((track) => track.title),
      alumniOf: education.map((row) => row.institution),
    }),
    websiteNode(settings),
    {
      "@type": "WebPage",
      "@id": `${SITE_URL}/#webpage`,
      url: SITE_URL,
      isPartOf: { "@id": SITE_ID },
      about: { "@id": PERSON_ID },
      inLanguage: "en",
    },
  ],
};
```
```tsx
<script
  type="application/ld+json"
  dangerouslySetInnerHTML={{ __html: jsonLdHtml(graph) }}
/>
```
A native `<script>` in the page component is the documented Next 16 way —
`json-ld.md:9` ("render structured data as a `<script>` tag in your `layout.js` or
`page.js` components") and `:87` ("a native `<script>` tag is the right choice here",
not `next/script`). The existing page already uses the right mechanism in the right
place; only the escaping and the contents change.

**`app/(site)/about/page.tsx`** — add, after making the page `async`-aware of
`getSiteSettings` (it already awaits it):

```tsx
<script
  type="application/ld+json"
  dangerouslySetInnerHTML={{
    __html: jsonLdHtml({
      "@context": "https://schema.org",
      "@type": "ProfilePage",
      "@id": `${SITE_URL}/about#webpage`,
      url: `${SITE_URL}/about`,
      isPartOf: { "@id": SITE_ID },
      // The one required property. It references the Person rather than
      // re-declaring it, so the entity stays described in exactly one place.
      mainEntity: { "@id": PERSON_ID },
    }),
  }}
/>
```
Be clear-eyed: `ProfilePage`'s only Google surface is Discussions and Forums, which
a portfolio About page will not enter. This buys correctness and a valid author
target for future markup. It buys no rich result and no rank.

**`app/(site)/[track]/page.tsx`** and **`[slug]/page.tsx`** — emit a breadcrumb:

```tsx
// track page
breadcrumbNode([
  { name: "Home", path: "/" },
  { name: track.title, path: `/${track.slug}` },
])

// item page
breadcrumbNode([
  { name: "Home", path: "/" },
  { name: track.title, path: `/${track.slug}` },
  { name: title, path: `/${track.slug}/${slug}` },
])
```

Optionally on the item page, a `CreativeWork` (projects) / `BlogPosting` (notes) /
`ImageGallery` (sets) node whose `author` is `{ "@id": PERSON_ID }`, so each piece of
work points back at the same entity. Cheap, correct, no expected SERP change.

**Honest label:** (a) is a security fix, (b) is a policy fix, (c) is hygiene.
Structured data is not a ranking factor and nothing here will move a position.

---

### A6. Put the name in the descriptions, and stop wasting three title slots
**Files:** `app/(site)/about/page.tsx:12-16`, `app/(site)/contact/page.tsx:9-13`,
`app/(site)/[track]/page.tsx:42-46`

Not one of the five meta descriptions contains "Nilesh Karn", and three are under
55 characters. `About — Nilesh Karn` is 19 characters against a ~60-character slot.

```ts
// app/(site)/about/page.tsx
export const metadata: Metadata = {
  // `absolute` overrides the layout's "%s — Nilesh Karn" template, which would
  // otherwise leave this title 19 characters long in a 60-character slot.
  title: { absolute: "About Nilesh Karn — Full-Stack Developer in Kathmandu" },
  description:
    "Nilesh Karn is a full-stack developer and photographer in Kathmandu, Nepal — BSc CSIT at Nagarjuna College of IT, MERN stack. Background, capabilities, and the route here.",
  alternates: { canonical: "/about" },
};
```
```ts
// app/(site)/contact/page.tsx
export const metadata: Metadata = {
  title: { absolute: "Contact Nilesh Karn — Full-Stack Developer, Kathmandu" },
  description:
    "Contact Nilesh Karn — full-stack developer and photographer in Kathmandu, Nepal. Available for work, commissions and collaboration.",
  alternates: { canonical: "/contact" },
};
```
```ts
// app/(site)/[track]/page.tsx generateMetadata
const description =
  track.tagline ?? track.summary ??
  `${track.title} by Nilesh Karn — full-stack developer and photographer in Kathmandu, Nepal.`;
```

**Why it matters for the name query:** it does not, directly. Meta descriptions are
a snippet input, not a ranking input, and Google rewrites them freely. The `<title>`
already carries the name on every URL and is what gets bolded. What this buys is a
better snippet candidate and three titles that use their slot.

**Honest label:** CTR and copy quality. Cheap, correct, not a lever.

---

### A7. Fix the Open Graph / Twitter layer — one file, one edit
**File:** `app/layout.tsx:92-106`

Every one of the ten URLs currently emits the home page's `og:title`,
`og:description`, `og:url`, `twitter:title`, `twitter:description` and
`twitter:image`. `/development/sns` has a bespoke per-item card that wins for
`og:image` and loses for `twitter:image`.

```ts
openGraph: {
  type: "website",
  locale: "en_US",
  // "./" is resolved against the current pathname (resolve-url.js:87-92), so
  // each route reports its own og:url instead of six pages claiming to be home.
  // Deleting `url` entirely would emit no og:url at all — resolve-opengraph.js:153
  // only emits the tag when the value is set.
  url: "./",
  siteName: settings.name,
  // No title, no description: postProcessMetadata backfills both from each
  // page's own resolved title/description (resolve-metadata.js:658).
  // No images: declaring them here suppresses app/opengraph-image.tsx's own
  // emission for this segment (resolve-metadata.js:149), which is why the home
  // card ships without og:image:type and without a content hash — so scrapers
  // can serve a stale card forever. Dropping the key lets the file convention
  // supply the hashed URL, and lets [track]/[slug]/opengraph-image.tsx still
  // override it per item.
},
twitter: {
  card: "summary_large_image",
  // Everything else auto-fills from the resolved openGraph, including the
  // per-item card (resolve-metadata.js:620-654).
},
```

**Verify after** — this is the change most likely to regress silently:
```
for p in / /about /contact /development /notes /development/sns; do
  curl -s "https://nileshkarn.com.np$p" | grep -oE 'og:(url|title|image)" content="[^"]*'
done
```
Assert: `og:image` present on **every** page; `/development/sns` still shows the
hashed `/development/sns/opengraph-image-<hash>` and not the root card; `og:url`
differs per page.

**Honest label:** zero ranking effect. `og:*` is not a Google canonicalization,
snippet or ranking input. This is a share-preview bug — every paste of an inner page
into LinkedIn, Slack, WhatsApp or X currently renders as the home page.

---

### A8. Heading structure
**Files:** `app/(site)/page.tsx:139-146`, `app/(site)/about/page.tsx:48-54`

The home page's only `<h1>` is `"Are you watching closely?"` — and SplitText emits it
twice (an `sr-only` copy plus an `aria-hidden` split copy), so the extracted h1 text
is the quotation doubled. No `<h1>` on the site contains the name.

**Home — the minimal, zero-visual-risk version:**
1. Change the `<h1 className="hero-line …">` at `page.tsx:139-146` to
   `<p className="hero-line …">`. Verified safe: `grep -n "h1" app/globals.css` finds
   no element selector, `.hero-line` (globals.css:1082) and `.hero-line .hero-squeeze`
   (2075-2130) are class-keyed. The render is pixel-identical.
2. Add a real `<h1>`, **not** routed through SplitText (or the name lockup is emitted
   twice exactly as the quotation is today):

```tsx
<h1 className="sr-only">
  {settings.name} — {settings.roles.join(" and ")} in {settings.location}
</h1>
```

That leaves the design untouched and gives the page one honest top-level heading. If
he wants a *visible* name lockup instead, that is his call — the hold timing and the
"two left edges" composition are documented at length at `page.tsx:111-155` and are a
deliberate design decision, not an oversight.

**/about:** the `<h1>` is `about.statement`, which is also rendered verbatim in the
home page's About section. Two of the site's ~230 unique words appear on both pages,
and the About page's strongest heading is a sentence the crawler already read on the
URL that linked to it. Swap the h1 to a name-bearing line and demote the statement to
the lede below it. **Flag this one for him** — it changes visible copy on a page he
wrote.

**Honest label:** accessibility and structure. Google's own guidance says heading
order "doesn't matter" from Search's perspective and lists `<title>` first among
title-link sources, with `<h1>` third and only used "when we've detected an issue on
the page". Expected ranking delta: approximately zero. Do it because a screen-reader
user navigating by heading should not land on a film quote.

---

### A9. `robots.txt` — one Disallow
**File:** `app/robots.ts:7-10`

```ts
rules: { userAgent: '*', allow: '/', disallow: ['/api/'] },
```

Leave `/studio` on `noindex` only. A disallowed URL cannot have its `noindex` read,
and `/studio` is already unlinked and unindexed, so `noindex` is the correct
instrument there. Once he confirms in Search Console that `/studio` is absent from
the index, adding it to the disallow list is safe and saves Googlebot rendering the
entire Studio bundle on every crawl. That is an owner-gated follow-up (O1).

---

### A10. `rel="me"` on the profile links
**File:** `components/Footer.tsx:115`

```tsx
rel={link.label === "Résumé" ? "noopener noreferrer" : "me noopener noreferrer"}
```

The Résumé entry rides along in the same `elsewhere` array (`Footer.tsx:91`) but is a
PDF, not a profile, so it must be excluded.

**Honest label:** Google has published nothing saying `rel="me"` is a signal. This is
the microformats/IndieAuth convention and it helps non-Google identity consumers
(Mastodon, IndieAuth) verify the link. It costs one attribute. Do not oversell it.

---

### A11. Take ~75 KB off the critical path of every page
**Files:** `app/layout.tsx:10-18` and `:71-75`, `components/PostBody.tsx:33`

Four font faces preload on every route, 181 KB total. 51.6 KB of that is Inter
*italic*, which exists solely for `PostBody` blockquotes and preloads on the home
page, `/about`, `/contact` and every track page — none of which render a single
italic character. `Inter({ style: ["normal", "italic"] })` generates and preloads both
together; there is no per-style preload flag.

```ts
const sans = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  style: ["normal"],
  display: "swap",
});

// Split out solely so it can opt out of preloading. Inter ships a real italic
// and next/font requests only "normal" by default, so PostBody blockquotes were
// rendering a mechanically sheared roman with no redrawn a/e/f/g. Pairs with
// font-synthesis-style: none in globals.css:897 — which is also why the
// blockquote has to name this variable explicitly: with the italic face gone
// from the --font-inter family, nothing synthesises a slant for it.
const sansItalic = Inter({
  variable: "--font-inter-italic",
  subsets: ["latin"],
  style: ["italic"],
  display: "swap",
  preload: false,
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
  preload: false,   // incidental label and figure text; not render-path
});
```

Add `${sansItalic.variable}` to the `<body>` className at `app/layout.tsx:144`, and
point the blockquote at it — `components/PostBody.tsx:33`:

```tsx
<blockquote className="... italic font-[family-name:var(--font-inter-italic)] ...">
```

**Honest label:** page-weight hygiene. Core Web Vitals are a tiebreaker, and a
branded name query is not decided by tiebreakers. Do it because 51.6 KB of italic on
a page with no italics is indefensible on its own terms.

---

### A12. Stop serving `--:--:--` in the crawlable text of every page
**File:** `components/LocalClock.tsx`

Every page's server HTML reads `Kathmandu, Nepal — --:--:--`, twice (metadata strip
and footer). Render the server-computed time for `settings.timezone` (already
`"Asia/Kathmandu"`) as the initial value, or mark the placeholder `aria-hidden` and
keep it out of the SSR output.

**Honest label:** not a ranking factor. It sits immediately beside the one geographic
term the site surfaces, and it is exactly the kind of string that ends up inside an
LLM-generated summary of who he is.

---

### A13. The empty state says the same thing twice
**File:** `components/TrackItems.tsx:48-50`

```tsx
title={`${track.title}, not yet published.`}
body="Not published yet."
```

Give the body something that earns its line — what will appear there, or when — or
drop it. A human reader sees this; no crawler cares.

---

### A14. Leave the Search Console token a one-line paste
**File:** `app/layout.tsx`, in the returned metadata object alongside `robots`

```ts
// Paste the token from Search Console → Add property → HTML tag. The site has
// no DNS TXT records and no analytics tag, so this is the fastest verification
// route available.
verification: { google: "PASTE_TOKEN_HERE" },
```

Commit it commented out or with an env var, so the moment he has the token this is a
ten-second edit rather than a hunt.

---

### Do NOT do these
Each was proposed during investigation and each is wrong:

- **Do not `noindex` `/photography` and `/notes`.** At 181 and 203 words they are the
  third- and fourth-longest pages on the site — longer than the home page (139) and
  every project page (91-130). Noindexing them would suppress two of the better pages
  while leaving six thinner ones indexed, must be manually reverted, and costs weeks
  of re-indexing. Removing them from the sitemap while empty (A3) is the defensible
  version.
- **Do not set `Person.image` to `${SITE_URL}/opengraph-image`.** That route returns
  a generated typographic card, not a portrait. It mislabels the entity rather than
  filling the property. Leave `image` out until he supplies a photo (O8).
- **Do not add `alternateName` for the handles** as an SEO fix. It helps queries for
  "Nelessx", which have no competition and which the site already wins. It does
  nothing for "Nilesh Karn", which matches `name` verbatim.
- **Do not add a `WebSite` node for the sitelinks search box.** Google removed that
  feature globally in November 2024 and the markup is unsupported. The `WebSite` node
  in A5 exists as a `publisher` anchor for the graph, nothing more.
- **Do not pad `/about` to a word count.** Google's helpful-content guidance names
  that as a warning sign explicitly.
- **Do not add a redundant hero lede restating the name, roles and location.** The
  `<title>`, `og:title`, `keywords` and Person JSON-LD already say all of it, and the
  hero already renders `settings.tagline` in that slot.
- **Do not add hreflang.** The site is single-language. Its absence costs nothing.

---

## 2. OWNER WORK — on his return

**1. Google Search Console — verify, submit, request indexing. ~20 minutes. Do this
first; nothing else in this document substitutes for it.**
Add `https://nileshkarn.com.np` as a URL-prefix property, HTML-tag method, and paste
the token into the slot left at A14. Then: submit `sitemap.xml`, and run URL
Inspection → Request Indexing on `/` and `/about`. While there, answer the one
question no one outside the account can: **does `site:nileshkarn.com.np` return
anything?** The entire plan branches on that answer — see the expectation section.

**2. Confirm when the apex domain started serving. ~5 minutes, same dashboard.**
Certificate Transparency shows Let's Encrypt certs for `www.nileshkarn.com.np` on a
steady 60-day cadence since 2026-01-11, and **no certificate for the bare apex at any
point** until one issued 2026-09-03 — one day before this audit. If the apex was only
added to the Vercel project on 2026-09-03, then for eight months the host named in
every canonical tag, every sitemap `<loc>` and the `Sitemap:` line of robots.txt was
not the host that served. That would explain zero index presence entirely, and it
resets the clock to September rather than January. Check Vercel → Project → Settings
→ Domains and say when the apex was added.

**3. Vercel domain settings. ~5 minutes.**
`www.nileshkarn.com.np` currently redirects with a **307 Temporary**. Change it to
**308 Permanent** in the dropdown next to "Redirect to nileshkarn.com.np". A 307 tells
Google the move is temporary, so signals do not consolidate. Every other redirect on
the site is already permanent, which makes this an outlier rather than a policy. While
in that panel, confirm `www` has both A and AAAA records — `curl https://www.…` failed
to resolve on the default path and only succeeded with `-4`.

**4. GitHub profile — the highest-value off-site edit. ~10 minutes.**
`github.com/Nelessx` is listed in `sameAs` and is the strongest node there. It has
display name "Nelessx", no bio, no location, and an empty website field, so it neither
states the name nor links back. Set: **Name** → `Nilesh Karn`; **Location** →
`Kathmandu, Nepal`; **Website** → `https://nileshkarn.com.np`; **Bio** → one line
naming the role. GitHub renders the sidebar as an h-card with `itemprop="name"` and
`itemprop="url"`, so this creates the machine-readable reciprocal edge that closes the
site's one-way `sameAs`. Also update the link in the `Nelessx/Nelessx` profile README:
it points at `nileshkarn.vercel.app`, not the apex. (Both GitHub links are
`rel="nofollow"` — this is entity corroboration, not link equity. Do not expect
PageRank from it.)

**5. LinkedIn, Instagram, Facebook. ~10 minutes.**
`np.linkedin.com/in/nilesh-karn-0928ab283` is already the **#2 result for the exact
query** and is his. Put `https://nileshkarn.com.np` in its Website field, make the
headline say full-stack developer and Kathmandu, and confirm the display name matches
"Nilesh Karn" exactly. Same for the Instagram and Facebook bio links. These are the
other half of the identity handshake the site's `sameAs` is currently making alone.

**6. Clear the pasted help text out of the Weather Dashboard. ~2 minutes.**
The "Case study" section of `/development/weather` renders the Studio field's own
title and description as body copy: *"Case studyOptional, and where the real writing
goes — the problem, what you tried, what it cost, what happened…"*. It is live and
indexable and reads as a broken CMS. Clear the `body` field; the page already guards
the heading on an empty body, so the section disappears cleanly.

**7. Decide about "Photographer". ~5 minutes to decide.**
Every `<title>`, the OG card and the Person `jobTitle` all claim the role, and
`/photography` publishes nothing. Either publish a first gallery, or drop
"Photographer" from `roles` in the Sanity `siteSettings` document until there is work
behind it — all three surfaces derive from that one field, so it is a single edit.

**8. Supply a photograph. ~5 minutes once he has a file.**
There is no `<img>` of him anywhere on the site, and no `Person.image`. Any decent
head-and-shoulders shot, ~1200px. It gets a `portrait` field on `siteSettings`, renders
on `/about` with `alt="Nilesh Karn"`, and wires into the schema. It is not a ranking
lever — Google generates knowledge panel images from across the web and cannot be fed
one — but it is what makes his result visually distinguishable from the other people
who share the name, and it is the single most obvious gap on a portfolio that claims
photography as a discipline.

**9. Bing Webmaster Tools. ~5 minutes.**
Import the GSC property, submit the sitemap. Verified absent from Bing today, both
apex and www. Worth doing on its own, and Bing's index is what several AI answer
engines read.

**10. Write one real case study, and one third-person sentence. ~1-2 hours.**
The four project pages carry 91-130 words each. The `/about` prose is entirely
first-person and never states whose background it is. Neither is a ranking fix — but
once the site *is* indexed, they are the difference between a result someone clicks
and a result someone hires.

---

## 3. HONEST EXPECTATION

**How likely is section 1 to make the site rank first for "Nilesh Karn"? On its own,
not very.** Almost everything in the repo is hygiene. The three items with any real
claim on the outcome are A1 (stop the Vercel alias duplicating the site), A2 (real
404s and real content in the static HTML) and A3 (a sitemap Google can trust) — and
all three are about *discovery and crawl*, not about ranking. Nothing in this
codebase raises a position.

**The reason is that every ranking signal a branded query actually runs on is already
in place.** Exact-match domain. The name in every `<title>`. The name as sitewide
internal anchor text. Person JSON-LD with `sameAs` to four profiles. Correct
canonicals, `index, follow`, a valid sitemap in robots.txt. There is no on-page
deficit to fix. Six separate "critical" findings during investigation claimed
otherwise — h1 copy, name density in body text, `/about` structured data, a missing
`ProfilePage`, `og:url` — and every one of them was refuted against Google's own
documentation. Do not let volume of findings read as volume of opportunity.

**The single biggest lever is off-site, and it is not close.** Two things, in order:

1. **Search Console verification and Request Indexing (O1).** The site is confirmed
   absent from Bing after eight months live. Google index status could not be
   established from outside the account by any method available — `site:` queries
   through third-party endpoints returned nothing discriminating, and Wayback absence
   proves nothing about Googlebot. If the site is not indexed, then *no* on-page work
   matters until it is, and O1 is the only action that changes that. If it *is*
   indexed and simply not ranking, then this is a competition problem and the answer
   is item 2 plus content.
2. **His own LinkedIn linking back to the domain (O5), plus the GitHub name and
   website (O4).** His LinkedIn profile already ranks **#2 for the exact query**. It
   does not link to his site, and his GitHub says "Nelessx" with an empty website
   field. Every `sameAs` in the JSON-LD is a one-way assertion from a domain with no
   authority; the profile edits are the reciprocal edge that lets Google merge "the
   Nilesh Karn in Kathmandu" with this domain. Twenty minutes of dashboard editing is
   worth more here than everything in section 1 combined.

**The name is genuinely contested.** A captured SERP returns ten results, all
LinkedIn, Instagram or Facebook profiles, belonging to at least six different people
named Nilesh Karn — an HVAC technician, a Shiprocket employee, a DCRUST student, a
DevOps engineer at First Tek with a ZoomInfo profile, and his own LinkedIn. Those
domains carry authority a personal `.com.np` cannot match on any timescale that
matters. **First place for the string is not a realistic near-term target; first
place among results that are actually him, and top-three overall, is.**

**Timeline, assuming the apex has been reachable and the site is simply uncrawled:**
1-3 weeks from Search Console verification and Request Indexing to first appearance
for the name, and 4-8 weeks for position to settle. If O2 reveals the apex only
started serving on 2026-09-03, the clock starts there, not in January, and the whole
picture is normal rather than alarming.

**What would actually change the ceiling, beyond anything listed here:** somewhere
other than his own domain saying the words "Nilesh Karn" next to a link to
nileshkarn.com.np — a conference listing, an open-source contribution with a profile,
a client site crediting him, a dev.to or Hashnode post. One of those is worth more
than the whole of section 1. That is not a repo task and it is not a twenty-minute
task, but it is the honest answer to "what gets me to number one".
