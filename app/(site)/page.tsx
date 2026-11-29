import Link from "next/link";

import GrainFilter from "@/components/GrainFilter";
import HeroLight from "@/components/HeroLight";
import HeroHold from "@/components/home/HeroHold";
import HeroStop from "@/components/home/HeroStop";
import NotesChapter from "@/components/home/NotesChapter";
import PhotoChapter from "@/components/home/PhotoChapter";
import WorkChapter from "@/components/home/WorkChapter";
import WorkWithMe from "@/components/home/WorkWithMe";
import SplitText from "@/components/SplitText";
import LocalClock from "@/components/LocalClock";
import ResumeLink from "@/components/ResumeLink";
import {
  getAbout,
  getEducation,
  getGalleries,
  getPosts,
  getProjects,
  getSiteSettings,
  getTrackDetail,
  getTracks,
} from "@/lib/content";
import { jsonLdHtml, personNode, websiteNode, PERSON_ID, SITE_ID } from "@/lib/schema";
import { SITE_URL } from "@/lib/site";

import type { CSSProperties } from "react";
import type { Metadata } from "next";

/**
 * The one page with no metadata of its own, which meant it inherited a
 * canonical from the root layout that every OTHER route inherited too. Now the
 * home page names its own, and nothing else gets one by accident.
 *
 * The description leads with the name so a snippet has the query to bold. The
 * tagline stays in the CMS; this only decides what precedes it.
 */
export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    description: `${settings.name} — ${settings.roles.join(" and ")} in ${settings.location}. ${settings.tagline}`,
    alternates: { canonical: "/" },
  };
}

/** The opening line, in two parts, because it is two sentences and it is now
 *  set as two.
 *
 *  IT IS A SETUP AND A CLAIM, AND THE TYPOGRAPHY SAYS SO. As one wrapping
 *  string both sentences set at 92% and 91% of the measure — a 6px spread,
 *  which is neither justified nor ragged and reads as a red rectangle, and
 *  which gave equal weight to two sentences that are not equal. The first is
 *  borrowed and impersonal; the second is the only claim on the page. So the
 *  borrowed half is set small and at 65% strength and the claim takes the full
 *  160px at full red — an epigraph and a headline, not two halves of a slab.
 *
 *  The tone does the work the indent used to. See the note on the markup for
 *  why the indent could not stay once the answer became the larger line.
 *
 *  Hardcoded rather than pulled from the CMS because it is a fixed piece of
 *  voice, not a field anyone should be editing between visits — unlike the
 *  tagline under it, which stays in Sanity. Move it to a `heroLine` object on
 *  siteSettings if that ever stops being true.
 *
 *  NO QUOTE MARKS, AND `.hero-line` IS COUPLED TO THAT. The line it replaced
 *  was a film quotation and opened with a curly “, so that rule carries
 *  `text-indent: -0.16em` to hang the mark into the margin. A quote mark is
 *  mostly white space; an M is not. Put a quotation back here and the indent
 *  has to come back with it, or the first line starts late. Take one away and
 *  the indent has to go, or the first letter starts outside the left edge the
 *  whole hero is aligned to. The note on that rule in globals.css says the
 *  same thing from the other end.
 *
 *  Length is not free either. --fs-hero is a clamp with no shrink-to-fit, so a
 *  longer line does not get smaller, it wraps: measured in the real face at
 *  1512px, this sets as THE PLAY GOES ON. / HERE IS MY VERSE. — two lines at
 *  262px, filling 92% and 91% of the measure. That is the same height as the
 *  line before it, which is why nothing below had to move. Whitman's sentence
 *  entire — "and you may contribute a verse" — runs to five lines and 656px,
 *  three quarters of the fold, which is why it is cut here rather than quoted.
 *
 *  SplitText splits on whitespace, and globals.css staggers the first three
 *  words then holds the rest, so this arrives as THE / PLAY / GOES and then
 *  ON. HERE IS MY VERSE. together — the same shape as the four-word line it
 *  replaces, with a longer held beat.
 *
 *  Authored in sentence case and uppercased in CSS rather than typed in caps,
 *  so the text a screen reader receives is a sentence rather than a shout. */
const HERO_LINE = {
    opening: "The play goes on.",
    answer: "Here is my verse.",
};

export default async function Home() {
  const [settings, about, tracks, education] = await Promise.all([
    getSiteSettings(),
    getAbout(),
    getTracks(),
    getEducation(),
  ]);

  // Below the hero, the page is built from whichever tracks actually hold
  // something — picked by layout and a live count, never by slug, so a track
  // renamed or reordered in the Studio still lands in the right chapter.
  const workTrack = tracks.find((track) => track.layout === "work" && track.count > 0);
  const galleryTrack = tracks.find((track) => track.layout === "gallery" && track.count > 0);
  const writingTrack = tracks.find((track) => track.layout === "writing" && track.count > 0);

  const [projects, galleries, trackDetail, posts] = await Promise.all([
    workTrack ? getProjects(workTrack.slug) : Promise.resolve([]),
    galleryTrack ? getGalleries(galleryTrack.slug) : Promise.resolve([]),
    workTrack ? getTrackDetail(workTrack.slug) : Promise.resolve({ offers: [], process: [], faqs: [] }),
    writingTrack ? getPosts(writingTrack.slug) : Promise.resolve([]),
  ]);

  const gallery = galleries[0];
  const hasWork = projects.length > 0;
  const hasPhotos = Boolean(galleryTrack && gallery && gallery.images.length > 0);
  const hasNotes = Boolean(writingTrack && posts.length > 0);

  // Whichever chapter actually renders first clears the foot of the hero's
  // wall on the light theme (`.index-after-hero` in globals.css) — "Work with
  // me" always renders, so it is the fallback if every chapter above it is
  // empty.
  const firstChapter = hasWork ? "work" : hasPhotos ? "photo" : hasNotes ? "notes" : "ask";

  // A graph rather than a lone node, so the person, the site and this page are
  // three things that reference each other by id instead of one node asserting
  // everything at once. `knowsAbout` and `alumniOf` come from content already on
  // the page, so they cannot describe someone the site does not show.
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
        // The preview image for this page's search result. A search for the
        // name lands here more than anywhere, and until a portrait existed the
        // only image this page offered was the share card — all text, which
        // Google's image guidance names as the thing to avoid. Same asset as
        // `Person.image` and `og:image`, so the three hints agree rather than
        // leaving the choice to precedence rules Google does not publish.
        ...(settings.portrait ? { primaryImageOfPage: new URL(settings.portrait.url, SITE_URL).href } : {}),
        inLanguage: "en",
      },
    ],
  };

  return (
    <>
      {/* A native script tag in the page component is the documented way to do
          this in Next 16 — not next/script. `jsonLdHtml` escapes `<`, which
          JSON.stringify does not and which every value here could contain,
          since they are all editable in the Studio. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdHtml(graph) }}
      />

      <div className="shell">
        {/* ---------- Opening ---------- */}
        {/* The stage the opening holds in when it fits the screen: see
            HeroHold.tsx for the decision and "THE HOLD" in globals.css
            for the hold itself. */}
        <div className="hero-stage">
        <section data-focus className="pb-16 pt-10 md:pb-24 md:pt-16">
          {/* The room this line is spoken in, and the far plane.
              First in source order so everything below stacks over it. Empty,
              aria-hidden, pointer-events-none: it carries no meaning and takes
              no input, which is also exactly what makes it safe to move forever
              — an element with no text in it can hold a compositor layer for as
              long as it likes without costing a single glyph.
              [data-light] is load-bearing, not decoration: the stacking rule
              in globals.css excludes it by that attribute. It is not a
              `.hero-plane`, so it never fades: the room scrolls away whole. */}
          <HeroLight />

          {/* A PLANE IS NOT A REVEAL. Each `.hero-plane` leaves on scroll (see
              "THE OPENING LEAVES" and "THE HOLD" in globals.css):
              `--depth` sets how far it drifts, and `--leave-from`/`--leave-to`
              the stretch of the hold it leaves across, as fractions of it — the
              headline from the first pixel, the tagline a beat behind. The
              reveal sits on what is INSIDE a plane, never on the plane itself,
              so the load-in and the exit each own their element
              and cannot fight over its opacity or position. The headline is the
              one plane that also carries `data-reveal`, and only because its
              reveal moves the words inside it, never the line itself. */}
          <div className="hero-plane" style={{ "--depth": 0.5, "--leave-from": 0, "--leave-to": 0.25 } as CSSProperties}>
            <span
              data-reveal="rule"
              aria-hidden="true"
              className="rule rule-lit origin-left"
            />
          </div>
          <div className="hero-plane" style={{ "--depth": 0.75, "--leave-from": 0.02, "--leave-to": 0.28 } as CSSProperties}>
            <div
              data-reveal
              data-reveal-delay="90"
              className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 pt-4"
            >
              <span className="label">
                {settings.location} — <LocalClock />
              </span>
            </div>
          </div>

          {/* Two left edges, and only two: the statement owns the shell edge,
              everything that supports it sits in the inset column.

              This block previously used three — the statement flush, the
              tagline at col-start-4 (col-start-5 at lg), the buttons flush
              again — so the eye was returned to the margin, taken away from it,
              and returned once more inside a single screen. Three edges in
              three consecutive blocks reads as drift; two, held consistently,
              reads as a rule. */}
          {/* No `text-balance`, deliberately: balance evens the two lines,
              which pushes the break to "ARE YOU / WATCHING CLOSELY?" and puts
              the pause in the wrong place. The measure is left to break it
              after WATCHING, so CLOSELY? lands on its own line.

              `uppercase` is passed to SplitText rather than set on the h1, so
              it reaches only the visual half. SplitText also renders the line
              once for screen readers, and that copy stays in sentence case —
              a caps transform there makes some readers spell it out. */}
          {/* Zero-sized, and it has to live in the document rather than in a
              stylesheet: `filter: url(#id)` is a fragment reference into the
              DOM, so the filter it names must actually be here. Rendered beside
              the headline it belongs to rather than in the layout, because this
              is the only element on the site that uses it. */}
          <GrainFilter />

          {/* The real top-level heading, and it is not the line below.
              `HERO_LINE` is a film quotation — it names neither the person, the
              work nor the place, and SplitText renders it twice, so the h1 read
              as the quotation doubled and nothing else. That is a poor landmark
              for anyone navigating this page by heading, and the front door of
              a portfolio should be able to say whose it is.

              `sr-only` rather than visible, and deliberately: the hero's timing
              and its two-left-edges composition are a considered design, not an
              oversight, and this is not the place to overrule them. Kept out of
              SplitText for the same reason the quotation should have been —
              that component emits its text twice. */}
          <h1 className="sr-only">
            {settings.name} — {settings.roles.join(" and ")} in {settings.location}
          </h1>

          {/* ONE PLANE, TWO BLOCKS. The <p> stays a single element on purpose:
              each plane leaves at its own depth, so splitting the headline into
              two siblings would make the two halves of one sentence drift apart
              at different speeds as the hero scrolls away.

              THE ANSWER STARTS UNDER THE L OF PLAY. Measured at the ceiling:
              the setup runs at 110px, its L lands at x=359, and the hero line
              begins at x=188 — so the indent is 171px, which is 1.068 of
              --fs-hero. That is why it is set in em rather than px: the L's
              position and the indent both scale with the type, so one number
              holds at every width the clamp passes through.

              It is also the widest indent that still fits. 160px of "Here is
              my verse." needs 952px of layout width and 171px in leaves 965px.
              Thirteen pixels, at the ceiling — which is why the sweep in the
              commit message checks eight widths rather than trusting one, and
              why the indent stops below md, where --fs-hero flattens onto its
              52px floor while the column keeps shrinking and the line would
              wrap. */}
          <p
            data-reveal="words"
            data-reveal-delay="60"
            style={{ "--depth": 2.2, "--leave-from": 0, "--leave-to": 0.4 } as CSSProperties}
            className="hero-plane hero-line mt-12 md:mt-16"
          >
            <span className="hero-setup">
              <SplitText text={HERO_LINE.opening} className="uppercase hero-squeeze" />
            </span>
            {/* 150ms, not 350. The answer should read as the second half of one
                utterance, not as a second event: far enough behind that the
                sequence is felt, near enough that the headline still finishes
                inside the ~300ms of silence the tagline's 620ms delay is
                measured against. A longer offset would push the statement past
                its own support and undo the note below. */}
            {/* Its full stop is the portrait, at the size of a full stop —
                see HeroStop.tsx for why it is there at all. */}
            <span className="hero-answer">
              <SplitText
                text={HERO_LINE.answer}
                className="uppercase hero-squeeze"
                delay={150}
                stop={settings.portrait && <HeroStop image={settings.portrait} />}
              />
            </span>
          </p>

          {/* THE HOLD, AND WHY THE NUMBERS BELOW LOOK LARGE.
              The tagline used to arrive at 740ms and the buttons at 800ms —
              both BEFORE the headline finished setting at 1145ms. Support
              content overtaking the statement it supports is what made this
              read as a list of elements appearing rather than as a page
              opening. Moved after it, there are ~300ms in which nothing new
              starts while three words are still settling and the clock keeps
              ticking. That silence is the composition; it is not a stall,
              because something is still moving through it.
              Nobody is reading a tagline at 700ms, so this costs the visitor
              nothing they were using. If it ever drags, pull these three back
              to 420 / 500 / 640 — the order is what matters, not the size. */}
          <div
            className="hero-plane mt-10 grid gap-8 md:mt-14 md:grid-cols-12"
            style={{ "--depth": 1.4, "--leave-from": 0.06, "--leave-to": 0.45 } as CSSProperties}
          >
            <div className="md:col-span-8 md:col-start-4">
              <p data-reveal data-reveal-delay="620" className="lede lede-measure">
                {settings.tagline}
              </p>

              <div
                data-reveal
                data-reveal-delay="720"
                className="mt-9 flex flex-wrap items-center gap-3"
              >
                <Link href="/contact" className="btn btn-solid">
                  Get in touch
                </Link>
                <ResumeLink href={settings.resume} className="btn btn-ghost">
                  Résumé
                </ResumeLink>
              </div>
            </div>
          </div>
        </section>
        </div>
        <HeroHold />

        {/* ---------- The verse: what the work actually is ---------- */}
        {hasWork && workTrack && (
          <WorkChapter
            track={workTrack}
            projects={projects}
            isFirst={firstChapter === "work"}
          />
        )}

        {hasPhotos && galleryTrack && gallery && (
          <PhotoChapter
            track={galleryTrack}
            gallery={gallery}
            isFirst={firstChapter === "photo"}
          />
        )}

        {hasNotes && writingTrack && (
          <NotesChapter
            track={writingTrack}
            posts={posts}
            isFirst={firstChapter === "notes"}
          />
        )}

        {/* ---------- The ask ---------- */}
        <WorkWithMe
          settings={settings}
          offers={trackDetail.offers}
          workTrackSlug={workTrack?.slug}
          isFirst={firstChapter === "ask"}
        />
      </div>
    </>
  );
}
