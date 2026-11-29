import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { Chapter } from "@/components/Section";
import { balanceRows, photoRatio, pickPhotos } from "@/lib/home";
import { pluralise } from "@/lib/text";
import type { Gallery, Track } from "@/lib/content/types";

const PICK_COUNT = 6;

/**
 * The Photography chapter — real photographs at their real shapes, each
 * opening that exact frame in the set's own viewer (`#photo-N`).
 *
 * The two rows are a CSS-only justified gallery: every tile shares
 * `flex: <ratio> 1 0%` (globals.css, `.photo-row > .photo-tile`), so widths
 * come out proportional to each photo's own aspect ratio and every tile in a
 * row lands at the same height with no JavaScript measuring anything.
 * `balanceRows` only decides where the two-row split falls.
 *
 * The whole strip reveals as one unit (`data-reveal` on the group, not per
 * tile) rather than the usual per-row stagger: on a phone this becomes a
 * horizontal scroller, and `IntersectionObserver` treats a tile clipped by
 * the scroll container as off-screen — a per-tile reveal would leave the
 * later tiles at opacity 0 until someone happened to swipe to them.
 */
export default function PhotoChapter({
    track,
    gallery,
    isFirst,
}: {
    track: Track;
    gallery: Gallery;
    isFirst: boolean;
}) {
    const picks = pickPhotos(gallery.images, PICK_COUNT);
    const rows = balanceRows(picks);
    if (rows.length === 0) return null;

    const setHref = `/${track.slug}/${gallery.slug}`;
    const manySets = track.count > 1;
    const allHref = manySets ? `/${track.slug}` : setHref;
    const allLabel = manySets
        ? `All ${pluralise(track.count, track.noun, track.nounPlural)}`
        : `All ${pluralise(gallery.images.length, "photograph")}`;

    return (
        <Chapter
            title={track.title}
            count={gallery.images.length}
            countLabel={pluralise(gallery.images.length, "photograph")}
            aside={track.tagline}
            action={
                <Link
                    href={allHref}
                    className="link inline-flex items-center gap-1.5 bg-origin-content py-3 -my-3 text-base text-fg"
                >
                    {allLabel}
                    <ArrowUpRight size={14} aria-hidden="true" />
                </Link>
            }
            className={isFirst ? "index-after-hero home-first" : undefined}
        >
            <div
                data-reveal
                role="group"
                aria-label={`${pluralise(picks.length, "photograph")} from ${gallery.title}`}
                className="photo-rows"
            >
                {rows.map((row, i) => (
                    <div key={i} className="photo-row">
                        {row.map((pick) => (
                            <Link
                                key={pick.index}
                                href={`${setHref}#photo-${pick.index}`}
                                aria-label={`Photograph ${pick.index} of ${pick.total}: ${pick.image.alt || gallery.title}`}
                                className="photo-tile well tooth relative block overflow-hidden rounded-[var(--radius-sm)]"
                                style={{ "--r": photoRatio(pick.image) } as CSSProperties}
                            >
                                <Image
                                    src={pick.image.url}
                                    alt=""
                                    fill
                                    sizes="(min-width: 1280px) 400px, (min-width: 48rem) 30vw, 45vw"
                                    placeholder={pick.image.lqip ? "blur" : undefined}
                                    blurDataURL={pick.image.lqip}
                                    className="object-cover"
                                />
                            </Link>
                        ))}
                    </div>
                ))}
            </div>
        </Chapter>
    );
}
