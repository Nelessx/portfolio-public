import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import Cover from "./Cover";
import { EmptyState } from "./Section";
import { forHire } from "@/lib/hire";
import type { Track, TrackItem } from "@/lib/content/types";
import { basisLabel, coverLabel, pluralise } from "@/lib/text";

/**
 * Which items span both columns.
 *
 * `rhythm` is the layout's own idea of emphasis — the work grid leads with one
 * wide card, the gallery grid promotes every fifth. On top of that comes one
 * correction neither had: in a two-column grid a trailing single sits beside an
 * empty cell, and an empty cell reads as missing work. It happened on every
 * even count in the work grid — four items, six, eight — which is the same
 * visual as the one-item case, just less obvious.
 *
 * The tail after the last wide item is what decides it: an odd number of
 * singles there means the final row holds one card, so one card in that tail is
 * promoted to full width instead.
 *
 * Which one is `canWide`'s call — a full-width slot is wasted on a placeholder.
 * Only every other card counting back from the end can go wide without leaving
 * an odd run on either side of it, so those are the only ones tried, latest
 * first. If none qualifies the last card is promoted anyway: an empty cell is
 * still worse than a wide placeholder.
 */
function wideIndices(
    count: number,
    rhythm: (i: number) => boolean,
    canWide: (i: number) => boolean = () => true,
): Set<number> {
    const wide = new Set<number>();
    for (let i = 0; i < count; i++) if (rhythm(i)) wide.add(i);

    const last = wide.size ? Math.max(...wide) : -1;
    if ((count - 1 - last) % 2 === 1) {
        let promote = count - 1;
        for (let i = count - 1; i > last; i -= 2) {
            if (canWide(i)) {
                promote = i;
                break;
            }
        }
        wide.add(promote);
    }
    return wide;
}

/**
 * Renders a track's contents in the shape its layout calls for.
 *
 * One component rather than three routes: a track's layout is content, so the
 * page cannot know at build time which of these it needs.
 *
 * THE SHAPES ARE COUNT-DRIVEN, which matters more than it sounds. A track holds
 * one thing for months before it holds three — that is email marketing's whole
 * first year — and a single half-width card beside an empty cell is the most
 * obviously unfinished thing this site can render. One item gets the full
 * measure and reads as a deliberate feature; two get a stacked pair; three or
 * more get the grid.
 */
export default function TrackItems({ track, items }: { track: Track; items: TrackItem[] }) {
    if (items.length === 0) {
        // Writing has no finished pieces waiting to be sent, so "ask and I will
        // send them" would be a promise about work that does not exist yet.
        const writing = track.layout === "writing";
        return (
            <EmptyState
                title={writing ? "Nothing published yet." : `${track.title}, not yet published.`}
                // The body used to restate the title in four words. A line that
                // adds nothing still costs a reader the time to read it and
                // find out.
                body={
                    writing
                        ? `The first ${track.nounPlural} are being written. Ask what they cover.`
                        : `The work exists — it is not on the site yet. Ask and I will send ${track.nounPlural}.`
                }
                action={
                    // The track page's own Ask band, whose form is already set
                    // to this track; /contact starts on the first track instead.
                    // None on a track that is not for hire: its Ask band is
                    // hidden (lib/hire.ts), so the button would point nowhere.
                    forHire(track.slug) ? (
                        <Link href="#ask" className="btn btn-ghost">
                            {writing ? `Ask about ${track.nounPlural}` : `Ask to see ${track.nounPlural}`}
                        </Link>
                    ) : undefined
                }
            />
        );
    }

    if (track.layout === "writing") {
        return (
            <>
            <span data-reveal="rule" aria-hidden="true" className="rule origin-left" />
            <ul>
                {items.map((item, i) => {
                    if (item.type !== "post") return null;
                    return (
                        <li key={item.slug}>
                            <Link
                                href={`/${track.slug}/${item.slug}`}
                                data-reveal
                                data-reveal-delay={String(i * 60)}
                                className="groove-b group grid gap-2 py-7 transition-colors hover:[--groove-a:var(--fg)] focus-visible:[--groove-a:var(--fg)] md:grid-cols-[9rem_1fr_auto] md:items-baseline md:gap-6"
                            >
                                <time className="label" dateTime={item.publishedAt}>
                                    {new Date(item.publishedAt).toLocaleDateString("en-GB", {
                                        day: "2-digit",
                                        month: "short",
                                        year: "numeric",
                                    })}
                                </time>
                                <h2 className="title-md">{item.title}</h2>
                                <ArrowUpRight
                                    size={16}
                                    className="hidden shrink-0 text-faint transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-fg group-focus-visible:translate-x-0.5 group-focus-visible:-translate-y-0.5 group-focus-visible:text-fg md:block"
                                />
                            </Link>
                        </li>
                    );
                })}
            </ul>
            </>
        );
    }

    if (track.layout === "gallery") {
        const only = items.length === 1 && items[0].type === "gallery" ? items[0] : null;
        if (only && only.type === "gallery") {
            // The same solo treatment as the work branch, and needed just as
            // badly: photography and drawing both render here, so fixing only
            // the work grid would have left two of the five disciplines
            // showing a lone half-width card.
            return (
                <>
                    <span data-reveal="rule" aria-hidden="true" className="rule origin-left" />
                    <div className="pt-12">
                        <Link
                            href={`/${track.slug}/${only.slug}`}
                            className="group block sm:grid sm:grid-cols-2 sm:gap-x-6"
                        >
                            {/* The left column holds the photograph AND its
                                caption row and summary, so the label ends at
                                the photo's edge rather than the page's.

                                Half width from sm: the full-measure cover read
                                as oversized against the title and summary
                                sitting under it at their own, much narrower
                                measure — halving it brings the photograph in
                                line with the rest of the block instead of
                                dwarfing it. Full width stays below sm: a
                                phone's own column is already narrow, and a
                                photo cut to half of that would read as cramped
                                rather than restrained. `sizes` is adjusted to
                                match, so next/image keeps requesting a source
                                no bigger than what actually renders at each
                                width. */}
                            <div>
                                {/* `.mask-clip` carries the actual clip-path; see
                                    the note on it in globals.css.
                                    `[data-reveal="mask"]` itself must stay a
                                    plain, unclipped box, or the observer that
                                    lifts the clip never sees this element as on
                                    screen at all. */}
                                <div data-reveal="mask">
                                    <div className="mask-clip">
                                        {/* Honest, unlike the work branch's solo
                                            hero. This is one photograph shown as
                                            a photograph, at the top of a page
                                            about photographs — cropping a
                                            portrait to 3:2 here is the exact
                                            failure the whole discipline is judged
                                            on. `aspect` stays as the
                                            placeholder's frame. */}
                                        <Cover
                                            image={only.cover}
                                            fallbackText={only.title.slice(0, 2).toUpperCase()}
                                            aspect="aspect-[3/2]"
                                            sizes="(max-width: 639px) 100vw, (max-width: 1024px) 50vw, 584px"
                                            preload
                                            honest
                                        />
                                    </div>
                                </div>
                                <div className="mt-7 flex items-baseline justify-between gap-6">
                                    <h2 data-reveal className="display-md max-w-3xl text-balance">
                                        {only.title}
                                    </h2>
                                    <span className="flex shrink-0 items-baseline gap-3">
                                        <span className="label">
                                            {only.location
                                                ? `${only.location} · ${only.images.length}`
                                                : pluralise(only.images.length, "photograph")}
                                        </span>
                                        <ArrowUpRight
                                            size={19}
                                            className="shrink-0 text-faint transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-fg group-focus-visible:translate-x-0.5 group-focus-visible:-translate-y-0.5 group-focus-visible:text-fg"
                                        />
                                    </span>
                                </div>
                                {only.summary && (
                                    <p data-reveal data-reveal-delay="60" className="lede lede-measure mt-5">
                                        {only.summary}
                                    </p>
                                )}
                            </div>

                            {/* A look inside the set, which the cover alone never
                                gave. Hidden from assistive tech: the photos have
                                no alt here and the count repeats the caption, so
                                the link's name stays what the left column says. */}
                            {only.images.length > 0 && (
                                <div
                                    data-reveal
                                    data-reveal-delay="90"
                                    aria-hidden="true"
                                    className="mt-10 sm:mt-0"
                                >
                                    {/* Heights step with the column so six portraits
                                        take two rows beside the left cell, not six. */}
                                    <div className="flex flex-wrap gap-6">
                                        {only.images.slice(0, 6).map((img, i) => (
                                            <div
                                                key={`${img.url}-${i}`}
                                                className="h-32 max-w-full sm:h-24 md:h-30 lg:h-44 xl:h-48"
                                                style={{
                                                    aspectRatio:
                                                        img.width && img.height
                                                            ? `${img.width} / ${img.height}`
                                                            : "4 / 3",
                                                }}
                                            >
                                                <Cover
                                                    image={{ ...img, alt: "" }}
                                                    fallbackText={String(i + 1).padStart(2, "0")}
                                                    aspect="aspect-[4/3]"
                                                    sizes="(min-width: 640px) 260px, 50vw"
                                                    honest
                                                />
                                            </div>
                                        ))}
                                    </div>
                                    <span className="label mt-6 block">
                                        {only.images.length > 1 ? "All " : ""}
                                        {pluralise(only.images.length, "photograph")}
                                    </span>
                                </div>
                            )}
                        </Link>
                    </div>
                </>
            );
        }

        const galleryWide = wideIndices(
            items.length,
            (i) => items.length === 2 || (items.length >= 5 && i % 5 === 0),
        );
        return (
            <>
            <span data-reveal="rule" aria-hidden="true" className="rule origin-left" />
            <ul data-lift className="grid gap-x-6 gap-y-12 pt-12 sm:grid-cols-2">
                {items.map((item, i) => {
                    if (item.type !== "gallery") return null;
                    const wide = galleryWide.has(i);
                    return (
                        <li key={item.slug} className={wide ? "sm:col-span-2" : undefined}>
                            <Link
                                href={`/${track.slug}/${item.slug}`}
                                data-reveal
                                data-reveal-delay={String((i % 2) * 70)}
                                className="group block"
                            >
                                <Cover
                                    image={item.cover}
                                    fallbackText={item.title.slice(0, 2).toUpperCase()}
                                    // 21:9 only where the row is two columns wide;
                                    // on a phone it would be the shortest card.
                                    aspect={wide ? "aspect-[4/3] sm:aspect-[21/9]" : "aspect-[4/3]"}
                                    sizes={wide ? "(max-width: 640px) 100vw, 1168px" : "(max-width: 640px) 100vw, 50vw"}
                                />
                                <div className="mt-4 flex items-baseline justify-between gap-4">
                                    <h2 className="title-sm">{item.title}</h2>
                                    <span className="flex shrink-0 items-baseline gap-3">
                                        {/* This counts the IMAGES INSIDE one entry,
                                            which is a different thing from
                                            `track.noun` — that names the entry
                                            itself. The two read as the same idea
                                            and are not, so they are deliberately
                                            not wired together. Said "photos" here
                                            and "photographs" on the detail page,
                                            for the identical number. */}
                                        <span className="label">
                                            {item.location
                                                ? `${item.location} · ${item.images.length}`
                                                : pluralise(item.images.length, "photograph")}
                                        </span>
                                        <ArrowUpRight
                                            size={15}
                                            className="shrink-0 text-faint transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-fg group-focus-visible:translate-x-0.5 group-focus-visible:-translate-y-0.5 group-focus-visible:text-fg"
                                        />
                                    </span>
                                </div>
                            </Link>
                        </li>
                    );
                })}
            </ul>
            </>
        );
    }

    // Default: work.
    const solo = items.length === 1 && items[0].type === "project" ? items[0] : null;
    if (solo && solo.type === "project") {
        return (
            <>
                <span data-reveal="rule" aria-hidden="true" className="rule origin-left" />
                {/*
                  NOT inside `<ul data-lift>`, deliberately. ScrollAnimations
                  tweens every `[data-lift] > li` from opacity 0, and a parent
                  at zero opacity hides a masked child however the mask itself
                  is set — so the reveal below would silently do nothing from
                  inside the list.

                  `data-reveal="mask"` is described in globals.css as reserved
                  for the one headline that owns a page, and until now nothing
                  used it. A track's only piece of work is exactly that.

                  `.mask-clip` carries the clip-path itself; `[data-reveal="mask"]`
                  has to stay unclipped or the observer that lifts it never
                  sees this element as on screen — see the note on it in
                  globals.css, found via the gallery branch below, which hits
                  the identical shape.
                */}
                <div className="pt-12">
                    <Link href={`/${track.slug}/${solo.slug}`} className="group block">
                        <div data-reveal="mask">
                            <div className="mask-clip">
                                <Cover
                                    image={solo.cover}
                                    fallbackText={coverLabel(solo.shortTitle, solo.title)}
                                    aspect="aspect-[21/9]"
                                    sizes="(max-width: 1024px) 100vw, 1168px"
                                    preload
                                />
                            </div>
                        </div>

                        <div className="mt-7 flex items-baseline justify-between gap-6">
                            <h2 data-reveal className="display-md max-w-3xl text-balance">
                                {solo.title}
                            </h2>
                            <ArrowUpRight
                                size={19}
                                className="shrink-0 text-faint transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-fg group-focus-visible:translate-x-0.5 group-focus-visible:-translate-y-0.5 group-focus-visible:text-fg"
                            />
                        </div>

                        <p data-reveal data-reveal-delay="60" className="lede lede-measure mt-5">
                            {solo.description}
                        </p>

                        <div
                            data-reveal
                            data-reveal-delay="110"
                            className="mt-6 flex flex-wrap gap-1.5"
                        >
                            {basisLabel(solo.basis) && (
                                <span className="tag text-fg">{basisLabel(solo.basis)}</span>
                            )}
                            {solo.tech.slice(0, 4).map((tech) => (
                                <span key={tech} className="tag">
                                    {tech}
                                </span>
                            ))}
                        </div>
                    </Link>
                </div>
            </>
        );
    }

    // Three or more lead with one wide card: the first project that has a
    // cover, kept in Studio order. Only an even index can lead without leaving
    // a card beside an empty cell above it; with no such project, index 0 leads.
    const lead = Math.max(
        0,
        items.findIndex((item, i) => i % 2 === 0 && item.cover),
    );
    const workWide = wideIndices(
        items.length,
        // Two items are a stacked full-measure pair rather than a thin row: a
        // track holding two things should not look like a grid with most of it
        // missing.
        (i) => items.length === 2 || (items.length >= 3 && i === lead),
        (i) => Boolean(items[i].cover),
    );
    return (
        <>
        <span data-reveal="rule" aria-hidden="true" className="rule origin-left" />
        <ul data-lift className="grid gap-x-6 gap-y-14 pt-12 sm:grid-cols-2">
            {items.map((item, i) => {
                if (item.type !== "project") return null;
                const wide = workWide.has(i);
                return (
                    <li key={item.slug} className={wide ? "sm:col-span-2" : undefined}>
                        <Link
                            href={`/${track.slug}/${item.slug}`}
                            data-reveal
                            data-reveal-delay={String((i % 2) * 70)}
                            className="group block"
                        >
                            <Cover
                                image={item.cover}
                                fallbackText={coverLabel(item.shortTitle, item.title)}
                                // 16:7 only where the row is two columns wide;
                                // on a phone it would be the shortest card.
                                aspect={wide ? "aspect-[16/10] sm:aspect-[16/7]" : "aspect-[16/10]"}
                                sizes={wide ? "(max-width: 640px) 100vw, 1168px" : "(max-width: 640px) 100vw, 50vw"}
                            />

                            <div className="mt-5 flex items-baseline justify-between gap-4">
                                <h2 className="title-sm">
                                    {item.title}
                                </h2>
                                <ArrowUpRight
                                    size={15}
                                    className="shrink-0 text-faint transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-fg group-focus-visible:translate-x-0.5 group-focus-visible:-translate-y-0.5 group-focus-visible:text-fg"
                                />
                            </div>

                            <div className="mt-4 flex flex-wrap gap-1.5">
                                {/* The basis chip leads, because it is the
                                    thing a reader is deciding about before
                                    they read anything else. Null on documents
                                    written before the field existed. */}
                                {basisLabel(item.basis) && (
                                    <span className="tag text-fg">{basisLabel(item.basis)}</span>
                                )}
                                {item.tech.slice(0, 3).map((tech) => (
                                    <span key={tech} className="tag">
                                        {tech}
                                    </span>
                                ))}
                            </div>
                        </Link>
                    </li>
                );
            })}
        </ul>
        </>
    );
}
