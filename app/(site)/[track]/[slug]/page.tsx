import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Github } from "lucide-react";

import BackToTop from "@/components/BackToTop";
import Cover from "@/components/Cover";
import Ledger from "@/components/Ledger";
import Lightbox from "@/components/Lightbox";
import PostBody from "@/components/PostBody";
import Room from "@/components/Room";
import { Section, SectionHeader } from "@/components/Section";
import SplitText from "@/components/SplitText";
import NoteArticle from "@/components/notes/NoteArticle";
import { getItemSlugs, getPosts, getProjects, resolveItem } from "@/lib/content";
import type { Post, Project } from "@/lib/content/types";
import { readingMinutes } from "@/lib/notes";
import { breadcrumbNode, jsonLdHtml, PERSON_ID, SITE_ID } from "@/lib/schema";
import { SITE_URL } from "@/lib/site";
import { basisLabel, coverLabel } from "@/lib/text";

export async function generateStaticParams() {
  const items = await getItemSlugs();
  return items.map((item) => ({ track: item.track, slug: item.slug }));
}

/** Moved to `lib/content` — the Open Graph image route resolves the same URL,
 *  and two copies of "which item is this?" would disagree eventually. */
const resolve = resolveItem;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ track: string; slug: string }>;
}): Promise<Metadata> {
  const { track, slug } = await params;
  const resolved = await resolve(track, slug);
  // `canonical: null` so a 200-status miss does not inherit an ancestor's
  // canonical and claim to be a page it is not. See the note on the track route.
  if (!resolved) {
    return {
      title: "Not found",
      robots: { index: false, follow: false },
      alternates: { canonical: null },
    };
  }

  const title =
    resolved.kind === "gallery"
      ? resolved.gallery.title
      : resolved.kind === "post"
        ? resolved.post.title
        : resolved.project.title;

  const description =
    resolved.kind === "gallery"
      ? resolved.gallery.summary
      : resolved.kind === "post"
        ? resolved.post.excerpt
        : resolved.project.description;

  return { title, description, alternates: { canonical: `/${track}/${slug}` } };
}

export default async function ItemPage({
  params,
}: {
  params: Promise<{ track: string; slug: string }>;
}) {
  const { track: trackSlug, slug } = await params;
  const resolved = await resolve(trackSlug, slug);
  if (!resolved) notFound();

  const { track } = resolved;

  const itemTitle =
    resolved.kind === "gallery"
      ? resolved.gallery.title
      : resolved.kind === "post"
        ? resolved.post.title
        : resolved.project.title;

  // The same list, in the same order, the track page renders — so "next" means
  // the card after this one there. Nothing when there is no other project.
  let nextProject: Project | null = null;
  if (resolved.kind === "project") {
    const siblings = await getProjects(track.slug);
    const at = siblings.findIndex((project) => project.slug === slug);
    if (siblings.length > 1 && at !== -1) nextProject = siblings[(at + 1) % siblings.length];
  }

  // The same for a note: the next one down the Notes list, wrapping round.
  let nextNote: Post | null = null;
  if (resolved.kind === "post") {
    const siblings = await getPosts(track.slug);
    const at = siblings.findIndex((post) => post.slug === slug);
    if (siblings.length > 1 && at !== -1) nextNote = siblings[(at + 1) % siblings.length];
  }

  // Where and when: the viewer's running head. The header's colophon adds the
  // count, which the viewer already shows as its counter.
  const galleryPlaceAndDate =
    resolved.kind === "gallery"
      ? [
          resolved.gallery.location,
          resolved.gallery.shotAt
            ? new Date(resolved.gallery.shotAt).toLocaleDateString("en-GB", {
                month: "long",
                year: "numeric",
              })
            : null,
        ].filter((part): part is string => Boolean(part))
      : [];
  const galleryRunningMeta = galleryPlaceAndDate.join(" · ");
  const galleryMetaParts =
    resolved.kind === "gallery"
      ? [
          ...galleryPlaceAndDate,
          `${resolved.gallery.images.length} photograph${resolved.gallery.images.length === 1 ? "" : "s"}`,
        ]
      : [];

  const cover = resolved.kind === "project" ? resolved.project.cover : undefined;
  const coverIsPortrait = Boolean(cover?.width && cover?.height && cover.height > cover.width);

  return (
    // Same room as the track this belongs to. A set opened from a dark room
    // that arrived on a pale page would read as having left the discipline —
    // and the header hides its theme toggle on this path too, so the two would
    // otherwise disagree about which page the visitor is on.
    <Room room={track.room}>
      {/* Three levels, so the result shows Home > Development > SNS instead of
          a bare URL path. `author` points at the Person by id rather than
          restating it, so every piece of work refers back to one entity. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdHtml({
            "@context": "https://schema.org",
            "@graph": [
              breadcrumbNode([
                { name: "Home", path: "/" },
                { name: track.title, path: `/${track.slug}` },
                { name: itemTitle, path: `/${track.slug}/${slug}` },
              ]),
              {
                "@type":
                  resolved.kind === "post"
                    ? "BlogPosting"
                    : resolved.kind === "gallery"
                      ? "ImageGallery"
                      : "CreativeWork",
                "@id": `${SITE_URL}/${track.slug}/${slug}#item`,
                name: itemTitle,
                url: `${SITE_URL}/${track.slug}/${slug}`,
                author: { "@id": PERSON_ID },
                isPartOf: { "@id": SITE_ID },
                // What a reader of the page can already see: the date, the
                // summary under the title, the tags and the reading time.
                ...(resolved.kind === "post"
                  ? {
                      headline: resolved.post.title,
                      datePublished: resolved.post.publishedAt,
                      description: resolved.post.excerpt,
                      ...(resolved.post.tags.length ? { keywords: resolved.post.tags.join(", ") } : {}),
                      timeRequired: `PT${readingMinutes(resolved.post.body)}M`,
                    }
                  : {}),
              },
            ],
          }),
        }}
      />

    <article className="shell pt-10 md:pt-14">
      {/* py-3 -my-3: a finger-sized hit area without moving anything. */}
      <Link
        href={`/${track.slug}`}
        className="label -my-3 inline-flex items-center gap-1.5 py-3 transition-colors hover:text-fg focus-visible:text-fg"
      >
        <ArrowLeft size={13} />
        {track.title}
      </Link>

      {/* ---------- Project ---------- */}
      {resolved.kind === "project" && (
        <>
          {/* No bottom rule without a cover: the next Section draws its own,
              and two rules around an empty band read as a missing image. */}
          <header className={`${cover ? "groove-b " : ""}mt-8 pb-10 md:pb-14`}>
            {/* Above the title, deliberately: whether this was paid, spec or
                personal — and what kind of work, in what role — is the
                question a reader is answering while they read the headline,
                not after. */}
            {(basisLabel(resolved.project.basis) ||
              resolved.project.client ||
              resolved.project.kind ||
              resolved.project.role) && (
              <p data-reveal className="mb-5 flex flex-wrap gap-1.5">
                {basisLabel(resolved.project.basis) && (
                  <span className="tag">{basisLabel(resolved.project.basis)}</span>
                )}
                {resolved.project.client && (
                  <span className="tag">{resolved.project.client}</span>
                )}
                {resolved.project.kind && <span className="tag">{resolved.project.kind}</span>}
                {resolved.project.role && <span className="tag">{resolved.project.role}</span>}
              </p>
            )}
            <h1 data-reveal="words" className="display-lg max-w-3xl text-balance">
              {/* A no-break space before the first dash keeps "Name —" on one
                  line. Metadata and JSON-LD keep the plain title. */}
              <SplitText text={resolved.project.title.replace(" — ", " — ")} />
            </h1>
            <p data-reveal data-reveal-delay="60" className="lede lede-measure mt-5">
              {resolved.project.description}
            </p>
            {resolved.project.outcome && (
              <p data-reveal data-reveal-delay="90" className="mt-5 max-w-[calc(24*var(--fs-lede))] text-base leading-relaxed text-fg">
                {resolved.project.outcome}
              </p>
            )}

            <div data-reveal data-reveal-delay="120" className="mt-8 flex flex-wrap gap-3">
              {resolved.project.demo && (
                <a
                  href={resolved.project.demo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-solid"
                >
                  Live site
                  <ArrowUpRight size={15} />
                </a>
              )}
              {resolved.project.github && (
                <a
                  href={resolved.project.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-ghost"
                >
                  <Github size={15} />
                  Source
                </a>
              )}
            </div>
          </header>

          {/* Only when there is an image: a placeholder slab repeating the
              title at h1 size pushed the overview below the fold. Honest, so a
              screenshot shows whole; 21:9 stays the frame for images with no
              dimensions, and a portrait image keeps it rather than towering. */}
          {cover && (
            <div className="mt-12 md:mt-16">
              <div data-reveal className="group">
                <Cover
                  image={cover}
                  fallbackText={coverLabel(resolved.project.shortTitle, resolved.project.title)}
                  aspect="aspect-[21/9]"
                  sizes="(max-width: 1024px) 100vw, 1168px"
                  preload
                  honest={!coverIsPortrait}
                />
              </div>
            </div>
          )}

          {/* Above the prose. These are the reason to keep reading, and a
              reader who scrolls past them to find out whether the work did
              anything has already been asked to take it on trust. Each figure
              carries what it is out of — the schema refuses to publish one
              that does not. */}
          {resolved.project.metrics && resolved.project.metrics.length > 0 && (
            <Section label="Results">
              <Ledger items={resolved.project.metrics} />
            </Section>
          )}

          {/* The long beat marks images or figures giving way to text; straight
              under the header there is no such change, only an empty gap. */}
          <Section
            label="Overview"
            beat={cover || resolved.project.metrics?.length ? "long" : "short"}
          >
            <p
              data-reveal
              data-reveal-delay="60"
              className="prose-measure text-base leading-[1.75] text-muted"
            >
              {resolved.project.longDescription}
            </p>

            {/* Capped to the paragraph's measure (30.8em at 16px) so the two
                share a right edge. */}
            {resolved.project.features.length > 0 && (
              <ul
                data-reveal
                data-reveal-delay="100"
                className="mt-10 max-w-[30.8rem] space-y-3.5"
              >
                {resolved.project.features.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-start gap-3 text-sm leading-[1.6] text-muted"
                  >
                    <span className="mt-[0.6em] block h-px w-3 shrink-0 bg-line-strong" />
                    {feature}
                  </li>
                ))}
              </ul>
            )}
          </Section>

          {resolved.project.tech.length > 0 && (
            <Section label="Built with">
              {/* `built-with` is a hook for the phone layer in globals.css,
                  which sets this list as one wrapped line. No rule above
                  768px reads it. */}
              <ul data-reveal data-reveal-delay="60" className="built-with space-y-2">
                {resolved.project.tech.map((tech) => (
                  <li key={tech} className="text-sm text-muted">
                    {tech}
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {/* On a SectionHeader at full measure, not in a Section: a case study
              is the page's main text and wants the whole measure and nothing in
              its margin.

              Optional on purpose. A small build is finished at the overview,
              and a heading with nothing under it is worse than no heading —
              PostBody returns null on an empty body, so the heading is guarded
              rather than trusting the component to disappear. */}
          {resolved.project.body && resolved.project.body.length > 0 && (
            <section className="pt-16 md:pt-24">
              <SectionHeader label="Case study" />
              <PostBody value={resolved.project.body} />
            </section>
          )}

          {resolved.project.gallery.length > 0 && (
            <section className="pt-16 md:pt-24">
              <SectionHeader label="More views" className="mb-8 md:mb-10" />
              <Lightbox
                images={resolved.project.gallery}
                variant="views"
                title={resolved.project.title}
              />
            </section>
          )}

          {nextProject && (
            <section className="pt-16 md:pt-24">
              <SectionHeader label="Next project" />
              <Link
                href={`/${track.slug}/${nextProject.slug}`}
                data-reveal
                data-reveal-delay="120"
                className="groove-b group mt-4 flex items-center justify-between gap-6 py-8 transition-colors hover:[--groove-a:var(--fg)] focus-visible:[--groove-a:var(--fg)] md:mt-6 md:py-10"
              >
                <span className="min-w-0">
                  <span className="display-md block text-balance">{nextProject.title}</span>
                  <span className="mt-4 flex flex-wrap gap-1.5">
                    {basisLabel(nextProject.basis) && (
                      <span className="tag">{basisLabel(nextProject.basis)}</span>
                    )}
                    {nextProject.tech.slice(0, 3).map((tech) => (
                      <span key={tech} className="tag">
                        {tech}
                      </span>
                    ))}
                  </span>
                </span>
                <ArrowUpRight
                  size={17}
                  className="shrink-0 text-faint transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-fg group-focus-visible:translate-x-0.5 group-focus-visible:-translate-y-0.5 group-focus-visible:text-fg"
                />
              </Link>
            </section>
          )}
        </>
      )}

      {/* ---------- Gallery ---------- */}
      {resolved.kind === "gallery" && (
        <>
          {/* A colophon: title and lede on the left; from md up the meta
              stands on the right, one part per line, level with the lede. On
              phones it wraps into one dotted line under the lede. The h1 takes
              focus from "Back to top", so it is focusable but never outlined. */}
          <header className="groove-b mt-8 grid gap-y-6 pb-8 md:grid-cols-[minmax(0,1fr)_auto] md:items-end md:gap-x-12 md:pb-10">
            <div className="min-w-0">
              <h1
                id="set-title"
                tabIndex={-1}
                data-reveal="words"
                className="display-lg max-w-3xl text-balance outline-none"
              >
                <SplitText text={resolved.gallery.title} />
              </h1>
              {resolved.gallery.summary && (
                <p data-reveal data-reveal-delay="60" className="lede lede-measure mt-4">
                  {resolved.gallery.summary}
                </p>
              )}
            </div>
            {galleryMetaParts.length > 0 && (
              <p
                data-reveal
                data-reveal-delay="100"
                className="label flex flex-wrap items-center gap-x-3 gap-y-1 md:flex-col md:items-end md:gap-y-1.5 md:text-right"
              >
                {galleryMetaParts.map((part, k) => (
                  <span key={part} className="inline-flex items-center gap-x-3">
                    {k > 0 && (
                      <span aria-hidden="true" className="text-faint md:hidden">
                        ·
                      </span>
                    )}
                    {part}
                  </span>
                ))}
              </p>
            )}
          </header>

          {/* No reveal on the wrapper: the first row is the page's LCP and
              must paint on arrival. */}
          <div className="mt-8 md:mt-10">
            <Lightbox
              images={resolved.gallery.images}
              variant="sheet"
              title={resolved.gallery.title}
              meta={galleryRunningMeta || undefined}
            />
          </div>

          {/* A closing rule under the ragged masonry, the way back, and the way
              up without scrolling a long set by hand. */}
          <div className="mt-16 md:mt-20">
            <span data-reveal="rule" aria-hidden="true" className="rule origin-left" />
            <div
              data-reveal
              data-reveal-delay="90"
              className="flex flex-wrap items-center justify-between gap-4 pt-4"
            >
              <Link
                href={`/${track.slug}`}
                className="label -my-3 inline-flex items-center gap-1.5 py-3 transition-colors hover:text-fg focus-visible:text-fg"
              >
                <ArrowLeft size={13} />
                {track.title}
              </Link>
              <BackToTop targetId="set-title" />
            </div>
          </div>
        </>
      )}

      {/* ---------- Post ---------- */}
      {resolved.kind === "post" && (
        <NoteArticle track={track} post={resolved.post} body={resolved.post.body} next={nextNote} />
      )}
    </article>
    </Room>
  );
}
