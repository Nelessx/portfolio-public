import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import Enquiry from "@/components/Enquiry";
import Room from "@/components/Room";
import { Section } from "@/components/Section";
import { Faqs, Offers, Process, Proof } from "@/components/Selling";
import SplitText from "@/components/SplitText";
import TrackItems from "@/components/TrackItems";
import OfferRail from "@/components/work/OfferRail";
import StackStrip from "@/components/work/StackStrip";
import WorkLedger from "@/components/work/WorkLedger";
import NotesMaterial from "@/components/notes/NotesMaterial";
import NotesState from "@/components/notes/NotesState";
import Hang from "@/components/photography/Hang";
import LineArt from "@/components/photography/LineArt";
import {
  getProjects,
  getSkillGroups,
  getTestimonials,
  getTrack,
  getTrackDetail,
  getTrackItems,
  getTrackSlugs,
} from "@/lib/content";
import { forHire } from "@/lib/hire";
import { breadcrumbNode, jsonLdHtml } from "@/lib/schema";
import { pluralise, splitTitle } from "@/lib/text";
import { exampleForOffer, rankProjects } from "@/lib/work";
import type { Gallery, Project } from "@/lib/content/types";

/**
 * One route serves every discipline. Adding a track in the Studio publishes its
 * page here — the layout it renders with is a field on the track itself.
 *
 * `dynamicParams` stays on (the default) so a newly published track works
 * immediately, rendered on demand, rather than waiting for a rebuild.
 */
export async function generateStaticParams() {
  const slugs = await getTrackSlugs();
  return slugs.map((track) => ({ track }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ track: string }>;
}): Promise<Metadata> {
  const { track: slug } = await params;
  const track = await getTrack(slug);
  // An unknown slug renders not-found. Metadata still resolves from here, so
  // the noindex has to be set here — not-found.tsx exporting it is not enough.
  //
  // `canonical: null` is not decoration. Without it this response would inherit
  // whatever canonical an ancestor declares and announce itself as some other
  // page, while simultaneously asking not to be indexed.
  if (!track) {
    return {
      title: "Not found",
      robots: { index: false, follow: false },
      alternates: { canonical: null },
    };
  }

  return {
    title: track.title,
    // The fallback carries the name because this is the one description a
    // track can reach with nothing written in the CMS, and an empty
    // description hands the snippet back to Google to invent.
    description:
      track.tagline ??
      track.summary ??
      `${track.title} by Nilesh Karn — .NET and full-stack developer in Kathmandu, Nepal.`,
    alternates: { canonical: `/${track.slug}` },
  };
}

export default async function TrackPage({
  params,
}: {
  params: Promise<{ track: string }>;
}) {
  const { track: slug } = await params;
  const track = await getTrack(slug);
  if (!track) notFound();

  // Four reads in parallel, each tagged with the document type it actually
  // reads, so publishing a testimonial expires the testimonials and nothing
  // else. `getTrackDetail` is a separate read from `getTrack` on purpose — see
  // the note on it in lib/content.
  //
  // The skills read is the work layout's alone: it is the one page where the
  // stack is what a visitor came to check, and every other track resolves an
  // empty array without touching the network.
  const isWork = track.layout === "work";
  const isWriting = track.layout === "writing";
  const isGallery = track.layout === "gallery";
  const [items, detail, testimonials, skills, builds] = await Promise.all([
    getTrackItems(track),
    getTrackDetail(track.slug),
    getTestimonials(track.slug),
    isWork ? getSkillGroups(track.slug) : Promise.resolve([]),
    // The writing track's alone: the published builds an unwritten build log
    // would be written from. Every other track resolves an empty array
    // without touching the network.
    isWriting ? getProjects() : Promise.resolve([]),
  ]);
  const room = track.room ?? "page";
  // False on a track that is shown but not sold (photography, for now): every
  // band below that asks for work hides itself. See lib/hire.ts.
  const selling = forHire(track.slug);

  // The ledger only takes over where there is a set to rank. At two items or
  // fewer `TrackItems` already has shapes built for the case — a solo hero, a
  // stacked pair — and those are better than a list of two.
  const projects = isWork ? (items.filter((item) => item.type === "project") as Project[]) : [];
  const ledger = isWork && projects.length > 2;

  // The gallery layout's own shape. `hang` is false for a track that holds
  // sets with no photographs in them yet, so that case still falls through to
  // TrackItems and its EmptyState rather than rendering an empty page.
  const sets = isGallery ? (items.filter((item) => item.type === "gallery") as Gallery[]) : [];
  const photographs = sets.reduce((total, set) => total + set.images.length, 0);
  const hang = isGallery && photographs > 0;
  const examples = ledger
    ? detail.offers
        .map((offer) => ({ offer, project: exampleForOffer(offer, rankProjects(projects).full, detail.offers) }))
        .filter((pair): pair is { offer: typeof pair.offer; project: Project } => Boolean(pair.project))
    : [];

  return (
    // The room wraps the shell, not the other way round. <main> is full width
    // and the shell is the measure inside it, so wrapping the shell would paint
    // a dark card on a pale page rather than a dark page.
    <Room room={room}>
      {/* The one node on this site with a documented effect on the result
          itself: a breadcrumb trail replaces the bare URL path under the
          title. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdHtml({
            "@context": "https://schema.org",
            ...breadcrumbNode([
              { name: "Home", path: "/" },
              { name: track.title, path: `/${track.slug}` },
            ]),
          }),
        }}
      />

      <div className="shell pb-8 pt-10 md:pt-16">
        {/* Same opening rhythm as the home page: a hairline strip of metadata,
            then the title, then supporting copy inset into a narrower column. */}
        {/* The gallery layout closes its masthead sooner: the first
            photograph is what the page is for, and 504px of typography
            before it was the measured distance on the old design.

            `.art-bed` makes it a stacking context so the drawing behind it
            paints under the title block rather than over it. Both classes are
            gallery-only, so no other track's header markup changes. */}
        <header className={hang ? "art-bed pb-8 md:pb-12" : "pb-14 md:pb-20"}>
          {hang && <LineArt piece="masthead" />}
          <span data-reveal="rule" aria-hidden="true" className="rule origin-left" />
          <div
            data-reveal
            data-reveal-delay="90"
            className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 pt-4"
          >
            <span className="label-head">{track.title}</span>
            <span className="label">
              {/* A gallery track counts PHOTOGRAPHS, not containers. "1 set"
                  was the least useful number available on a page holding
                  twenty pictures, and it read as scarcity — the noun names
                  the entry, which is right everywhere the entry is the thing
                  and wrong where it is a folder around the thing. */}
              {hang
                ? pluralise(photographs, "photograph")
                : items.length > 0
                  ? pluralise(items.length, track.noun, track.nounPlural)
                  : isWriting
                    ? "Not yet written"
                    : "In progress"}
            </span>
          </div>

          {/* The title column and, on the work track only, the prices beside
              it. `md:items-end` sits the rail's last row on the lede's last
              line.

              THE GRID CLASSES ARE WORK-ONLY, not just the rail. A two-track
              grid applies its column gap even when the second track resolves
              to zero width, so leaving them on every track quietly took 48px
              off the content column on photography and notes — measured at
              1088px against 1136px. Nothing visible moved, because the h1 is
              capped at max-w-4xl and the lede at its own measure, but the
              guarantee here is that those two pages do not change at all. */}
          <div className={isWork ? "grid gap-y-10 md:grid-cols-[minmax(0,1fr)_auto] md:items-end md:gap-x-12" : undefined}>
            <div className={isWork ? "min-w-0" : undefined}>
              {/* The gallery layout's h1 is a focus target: its page ends in
                  a "Back to top" that moves focus here, so a keyboard user
                  lands where the eye does instead of at the foot of a very
                  long page. Focusable but never outlined — the same pairing
                  the photo set page's own h1 uses. Both attributes are
                  undefined on every other track, and React omits them. */}
              <h1
                id={isGallery ? "track-title" : undefined}
                tabIndex={isGallery ? -1 : undefined}
                data-reveal="words"
                data-reveal-delay="60"
                className={`display-lg mt-10 max-w-4xl text-balance md:mt-14${isGallery ? " outline-none" : ""}`}
              >
                <SplitText text={track.tagline ?? track.title} />
              </h1>

              {/* `summary` has been fetched, typed and rendered by nothing since
                  the tracks rebuild — every track already has good copy sitting
                  unused. It is the free positioning paragraph: the tagline says
                  what the discipline is, this says how you work in it. */}
              {track.summary && (
                <p data-reveal data-reveal-delay="120" className="lede lede-measure mt-6">
                  {track.summary}
                </p>
              )}
            </div>

            {isWork && (
              <OfferRail offers={detail.offers} className="md:w-[19rem] md:justify-self-end" />
            )}
          </div>

          {isWork && <StackStrip groups={skills} />}
          {/* The writing track's whole empty state, in the same slot, said
              once and in the first screen. */}
          {isWriting && items.length === 0 && (
            <NotesState track={track} hasBuilds={builds.length > 0} />
          )}
        </header>

        {/* The ledger is the work layout's own shape. Everything else — and
            work below three items — falls through to `TrackItems` exactly as
            before, so the gallery and writing branches are untouched. */}
        {ledger ? (
          <WorkLedger track={track} projects={projects} offers={detail.offers} />
        ) : hang ? (
          // The gallery layout's own shape: the photographs at looking size,
          // the index that names them, and the way through to the sheet.
          <Hang track={track} sets={sets} />
        ) : isWriting && items.length === 0 ? (
          // The day the first note is published this condition goes false on
          // its own and the page falls through to the writing list below —
          // the scaffolding deletes itself rather than needing a rewrite.
          <NotesMaterial track={track} builds={builds} />
        ) : (
          <TrackItems track={track} items={items} />
        )}

        {/* The selling bands are SIBLINGS of TrackItems, never children of it.
            TrackItems returns an EmptyState and nothing else at zero items, so
            a band nested inside it would vanish on exactly the pages that need
            it most — and two of the three tracks here hold no items at all.

            The order is fixed and is not inverted on the track that sells
            hardest: evidence, then price, then how it runs, then the awkward
            questions. Inverting it once tells a visitor that this page is
            trying harder than the others, which is the tell. */}
        {selling && testimonials.length > 0 && (
          <Section label="In their words">
            <Proof items={testimonials} />
          </Section>
        )}

        {selling && detail.offers.length > 0 && (
          <Section
            id="offer"
            label="The offer"
            beat="long"
            meta={ledger ? pluralise(detail.offers.length, "offer") : undefined}
            // The sticky label column was 31px of content riding beside a
            // 984px band. The one thing only it can carry is the worked
            // example — the built proof of each offer, derived from the
            // ledger's own ranking rather than authored, so a renamed offer
            // drops the line instead of leaving a dead link.
            aside={
              examples.length > 0 ? (
                <>
                  <p className="label-quiet">Worked examples</p>
                  <ul className="mt-2 space-y-1.5">
                    {examples.map(({ offer, project }) => (
                      <li key={offer.name}>
                        {/* The project's NAME, not its shortTitle: "WGU" and
                            "Pharmacy" are Studio shorthand and mean nothing to
                            a reader deciding which offer is theirs. */}
                        <Link href={`#work-${project.slug}`} className="link">
                          {offer.name} — {splitTitle(project.title).name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </>
              ) : undefined
            }
          >
            <Offers items={detail.offers} />
          </Section>
        )}

        {selling && detail.process.length > 0 && (
          <Section
            label="How it runs"
            meta={ledger ? pluralise(detail.process.length, "step") : undefined}
            aside={
              ledger
                ? "Two rounds of changes are included, and you get a live link in week one."
                : undefined
            }
          >
            <Process steps={detail.process} />
          </Section>
        )}

        {selling && detail.faqs.length > 0 && (
          <Section
            label="Questions"
            meta={ledger ? pluralise(detail.faqs.length, "question") : undefined}
            aside={
              ledger ? (
                <Link href="#ask" className="link">
                  Ask something else
                </Link>
              ) : undefined
            }
          >
            <Faqs items={detail.faqs} />
          </Section>
        )}

        {/* The ask, and it is the one band with no `length > 0` in front of it.
            A discipline with nothing shipped and nothing priced is still a
            discipline someone can ask about, and this is the page's only exit
            that is not the way back out. It renders on every track for that
            reason — including, deliberately, the two here that hold no items. */}
        {/* The grooves are hairlines in the room's own ink; they mark this as a
            separate band without a fill. */}
        {/* `id="ask"` is the empty state's button target; the root's
            scroll-padding-top already clears the header, so no scroll-mt. */}
        {/* Hidden, not removed, on a track that is not for hire. */}
        {selling && (
          <section id="ask" className="groove-y mt-24 py-14 md:mt-36 md:py-20">
            <div className="grid gap-x-8 gap-y-10 md:grid-cols-12">
              <div className="md:col-span-4">
                <span data-reveal className="label-head">
                  Ask
                </span>
                <h2
                  data-reveal
                  data-reveal-delay="60"
                  className="display-md mt-4 text-balance text-fg"
                >
                  Tell me what you&rsquo;re working on.
                </h2>
                <p data-reveal data-reveal-delay="120" className="lede mt-4">
                  A job, a maybe, or a question about {track.title.toLowerCase()}. It reaches
                  me directly and I answer it myself.
                </p>
              </div>

              <div data-reveal data-reveal-delay="90" className="md:col-span-7 md:col-start-6">
                <Enquiry track={{ slug: track.slug, title: track.title }} variant="panel" />
              </div>
            </div>
          </section>
        )}
      </div>
    </Room>
  );
}
