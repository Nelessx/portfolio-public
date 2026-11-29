# Your turn — the things I can't do

Everything in here needs a login, an account, or your own words. Ordered by what
actually matters. The long technical version is in `seo-name-query-plan.md`.

---

## 1. Google Search Console — 20 minutes. Do this first.

Nothing else on this page substitutes for it. The site may simply not be
indexed, and if it isn't, no amount of work on the code changes anything.

1. Go to **search.google.com/search-console** → Add property → **URL prefix** →
   `https://nileshkarn.com.np`
2. Choose the **HTML tag** method and copy the token
3. In `app/layout.tsx` find the line `// verification: { google: "PASTE_TOKEN_HERE" },`
   — uncomment it, paste the token, push
4. Back in Search Console, click Verify
5. Go to **Sitemaps** → submit `sitemap.xml`
6. Go to **URL Inspection** → enter `https://nileshkarn.com.np` → **Request
   Indexing**. Repeat for `/about`.

**While you're there, answer one question:** search `site:nileshkarn.com.np` in
Google. Does anything come back? Tell me the answer — everything else depends on
it.

## 2. www — DONE (13 October 2026)

**Fixed and verified.** `www.nileshkarn.com.np` had been dropped from the Vercel
project entirely, so its certificate expired on 11 October with nothing to
renew it. It is now back in the project as a **308 Permanent** redirect to
`nileshkarn.com.np`, with a fresh certificate valid to 11 January 2027.
`www.nileshkarn.com.np/about` lands on `nileshkarn.com.np/about` in one hop.

**If this ever breaks again**, look at Vercel → Settings → Domains first. The
list should hold three entries: `nileshkarn.com.np` (Production),
`www.nileshkarn.com.np` (308 → `nileshkarn.com.np`) and
`nileshkarn.vercel.app` (Production — the code redirects it to the main
domain). Never tick "Redirect apex domains to www": this site lives at the
address without www, and every canonical tag says so.

## 3. GitHub profile — DONE

**Checked 13 October:** name is "Nilesh Karn", website is
`https://nileshkarn.com.np`, and the bio is set. Nothing left here except the
README link below, if you haven't already changed it.

The original note, for reference: it's the strongest profile your site points
at, and it used to point nowhere back.

- **Name** → `Nilesh Karn`
- **Location** → `Kathmandu, Nepal`
- **Website** → `https://nileshkarn.com.np`
- **Bio** → one line saying what you do

Also: your profile README links to `nileshkarn.vercel.app`, not your real
domain. Change it.

## 4. LinkedIn, Instagram, Facebook — 10 minutes

Your LinkedIn is already the **#2 result** when someone searches your name. It
doesn't link to your site.

Add `https://nileshkarn.com.np` to the Website field on all three. Make sure the
display name is exactly **Nilesh Karn** on each.

Your site tells Google "these profiles are me". Right now that's a one-way
claim. These edits are the other half of the handshake, and they're worth more
than everything I changed in the code.

## 5. Clear the Weather Dashboard case study — 2 minutes

Studio → **Projects → Weather Dashboard → Case study**. It currently contains
the field's own help text, pasted in by mistake:

> "Case studyOptional, and where the real writing goes — the problem, what you
> tried, what it cost, what happened..."

That is live and public on `/development/weather` right now. Delete the contents
of the field. The section disappears cleanly when it's empty.

## 6. Decide about "Photographer" — RESOLVED

**Checked 13 October:** `/photography` now publishes 20 photographs, so the
role has work behind it. Nothing to do. The original note is below.

Every page title, every share card and your structured data all say you're a
photographer. `/photography` published nothing at the time.

Either put a first gallery up, or remove "Photographer" from **Site settings →
roles** until there's work behind it. One edit either way — all three places
read from that one field.

## 7. Your photo in search results — done on the site, waiting on Google

**Done (13 October 2026).** Your photo is in the Studio under **Site settings
→ Identity → Your photograph**, and Google is given it three ways that agree:
`Person.image`, the home page's `primaryImageOfPage`, and the share card
(`og:image`).

The share card is now your face too, so links on WhatsApp, LinkedIn and X show
the photo instead of the old text card.

**Metadata alone was not enough (15 October 2026).** Google then showed the
pharmacy dashboard screenshot as the home page's thumbnail — it prefers
pictures a visitor can actually see, and the photo was only in the metadata.
So the photo is now **the full stop of "HERE IS MY VERSE."** on the home page:
full-stop sized (24px on a laptop, 14px on a phone), in its own colours, with
nothing drawn over it — its size keeps it quiet. The picture behind it is the same
file the metadata names. Nothing else on the page moved.

**What's left is Google's side, and it is not instant:**

1. Search Console → **URL Inspection** → `https://nileshkarn.com.np/` →
   **Request indexing**. Do the same for `/about`.
2. Wait. Expect **days to a few weeks** before the thumbnail changes.
3. There is no guarantee. Google's choice of preview image is automated, and a
   picture this small may still lose to the larger project screenshots. If the
   dashboard is still there after 2–3 weeks, the next step is a normal-sized
   photo on the home page, such as a small strip under the opening.

To check the share card now, paste the URL into
**linkedin.com/post-inspector** — it re-fetches on demand, so you will see the
new image immediately.

To change the photo later, replace it in the Studio. To move the crop on the
share card, click the image there and drag the **hotspot** onto your face.

## 8. Bing Webmaster Tools — 5 minutes

**bing.com/webmasters** → import your Search Console property → submit the
sitemap. Your site is confirmed absent from Bing. Worth doing on its own, and
Bing's index is what several AI answer engines read.

---

# Also outstanding, unrelated to search

## The contact form — two keys, 10 minutes

The form works today, but neither of its two destinations is switched on, so
every enquiry currently ends in a **prefilled email the visitor has to tap to
send themselves**. Nothing anyone writes is lost, but it asks them to do a
second thing, and some won't.

The two destinations are configured independently. Either one on its own is a
complete delivery path; both is the setup worth having.

### Key 1 — `SANITY_WRITE_TOKEN` (stores it in the Studio)

1. **sanity.io/manage** → your project → **API** → **Tokens** → **Add API token**
2. Name it `portfolio-enquiries`, permission **Editor**, create
3. Copy it — it is shown **once**
4. Vercel → your project → **Settings** → **Environment Variables** → add
   `SANITY_WRITE_TOKEN`, tick **all three** environments

Enquiries then appear in **nileshkarn.com.np/studio** → **Enquiries** (below the
divider, newest first). Each one has a **Replied to** toggle — the only field
you can edit; everything the visitor wrote is read-only, so the record of what
they actually said can't drift.

### Key 2 — `RESEND_API_KEY` (puts it in your inbox)

1. Sign up at **resend.com** — free tier is fine
2. **Open the account with `nilesh.karn.dev@gmail.com`.** This matters: with no
   verified domain, Resend's shared sender only delivers to the address the
   account itself was opened with. Any other address and the emails fail
   silently.
3. **API Keys** → **Create API Key** → copy it
4. Vercel → **Settings** → **Environment Variables** → add `RESEND_API_KEY`,
   all three environments

Leave `ENQUIRY_FROM` alone — unset is correct until you verify a domain.

### Then redeploy

Vercel → **Deployments** → the latest one → **⋯** → **Redeploy**. Environment
variables are read at boot, so an existing deployment will not pick them up.

### How to check it worked

Submit the form on your own site and **read the reply it gives you**:

| What it says | What that means |
|---|---|
| "Got it. I'll reply from my own address" | Stored. The Sanity token works. |
| "Almost there — one tap to send this from your own email" | Not stored. Token missing or rejected. |
| "That didn't save — my end, not yours" | Token present but refused — wrong scope, or mistyped. |

Then check your inbox for the email, and the Studio for the document. Delete
the test enquiry afterwards — the **Replied to** toggle is the only writable
field, so deleting is done from the document's **⋯** menu.

What the email looks like: subject `Photography enquiry — <their name>`, the
answers in the form's own order, a link to the Studio, and **reply-to set to
the enquirer** — so hitting reply in Gmail writes to them, not to Resend.

---

# The honest answer about ranking first

**First place for "Nilesh Karn" is not a realistic near-term target.** The whole
first page of results is LinkedIn, Instagram and Facebook profiles belonging to
at least six different people with your name, on domains no personal site can
outrank. First place *among the results that are actually you*, and top three
overall, is realistic.

**Nothing in the code raises a position.** The on-page signals a name search
runs on were already right: the domain is your name, every page title carries
it, the structured data names you and lists your profiles. What I fixed was
discovery — the site was serving a duplicate copy on another address, returning
"page found" for pages that don't exist, and telling Google its sitemap dates
were meaningless.

**The lever is items 1, 3 and 4 on this page.** Search Console, then your own
profiles linking back. Twenty minutes of clicking is worth more than everything
I changed.

**Timeline:** 1–3 weeks from Search Console verification to first appearing for
your name, 4–8 weeks for the position to settle.

**What would actually raise the ceiling:** somewhere that isn't your own site
saying "Nilesh Karn" next to a link to nileshkarn.com.np. A conference listing,
an open-source contribution, a client crediting you, a post on dev.to. One of
those beats this entire document.

---

# Studio content — the .NET fix

I changed what I could in code. These live in Sanity, so only you can edit them.

## Site settings → Roles

Replace `Full-Stack Developer` with:

```
.NET & Full-Stack Developer
```

Leave `Photographer` as the second one. Your titles become
"Nilesh Karn — .NET & Full-Stack Developer, Photographer".

## Site settings → Tagline

```
I build web applications end to end — C# and .NET on the server, React and Next.js in front of it.
```

## Skill groups

Add a new group, order it first:

- **Category** → `.NET`
- **Items** → `C#`, `ASP.NET Core`, `ABP Framework`, `Entity Framework`

Then edit the existing **Database** group to add `SQL Server`, and the
**Tools** group to add `Visual Studio` and `pgAdmin`.

## About → Statement

The current one says you are a Computer Science student. Replace with:

```
I build web applications end to end — C# and ASP.NET Core on the server, React and Next.js in front of it — and enjoy the unglamorous parts as much as the polish.
```

## About → Description

All three paragraphs say MERN. Replace with:

```
I work in .NET — C#, ASP.NET Core and the ABP Framework — building the services and data models behind web applications. Most of what I build starts as a real problem someone has, and ends as something they can actually use.
```

```
Before that I trained in the MERN stack at Zylux IT Solutions, and I still build the front end with React, Next.js and TypeScript. Working both sides means I am not handing an API over a wall and hoping.
```

```
I study Computer Science at Nagarjuna College of IT. Away from the editor I am usually reading about system design, poking at new technologies, or contributing to open source.
```

## About → Stats

Change **Specialisation** from `MERN Stack` to:

```
.NET & React
```

