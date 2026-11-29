import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import LineArt from "./LineArt";
import { pluralise } from "@/lib/text";
import type { Gallery, Track } from "@/lib/content/types";

/**
 * The way into a single album.
 *
 * The grid above holds every photograph from every album at once, which is
 * what the page is for — but a set is also a thing in its own right, with its
 * own page, its own running head and its own address. This is that door, and
 * it is the only place on the page where an album is named.
 *
 * ONE ALBUM STILL GETS A ROW. It reads as "here is the set these came from"
 * rather than as a list of one, and it is the same object that will hold four
 * rows later without the page changing shape.
 *
 * `track.nounPlural` rather than the literal "Albums": the CMS names what one
 * entry in a track is called, and `lib/content/index.ts` fills it in. Renaming
 * `set` to `album` in the Studio changes this heading, the home page's
 * chapter and the track listing together — hard-coding it here would change
 * one of the three.
 */
export default function Albums({ track, albums }: { track: Track; albums: Gallery[] }) {
    if (albums.length === 0) return null;

    return (
        <section aria-labelledby="the-albums" className="art-bed pt-8 md:pt-14">
            {/* Two of the photographs on this page are of cats. */}
            <LineArt piece="albums" />
            <span data-reveal="rule" aria-hidden="true" className="rule origin-left" />
            <div
                data-reveal
                data-reveal-delay="90"
                className="flex items-baseline justify-between gap-4 pt-[var(--space-md)]"
            >
                <h2 id="the-albums" className="section-title">
                    {track.nounPlural.charAt(0).toUpperCase() + track.nounPlural.slice(1)}
                </h2>
                <span className="label">{pluralise(albums.length, track.noun, track.nounPlural)}</span>
            </div>

            <ol data-reveal-stagger="70" className="mt-6">
                {albums.map((album) => {
                    const meta = [album.location, pluralise(album.images.length, "photograph")]
                        .filter(Boolean)
                        .join(" · ");
                    return (
                        <li key={album.slug} data-reveal>
                            <Link
                                href={`/${track.slug}/${album.slug}`}
                                className="groove-b group flex items-center gap-5 py-5 transition-colors hover:[--groove-a:var(--fg)] focus-visible:[--groove-a:var(--fg)]"
                            >
                                {album.cover && (
                                    <span
                                        aria-hidden="true"
                                        className="plate-frame w-16 shrink-0 sm:w-20"
                                        style={
                                            {
                                                aspectRatio:
                                                    album.cover.width && album.cover.height
                                                        ? `${album.cover.width} / ${album.cover.height}`
                                                        : "4 / 3",
                                                "--lqip": album.cover.lqip
                                                    ? `url("${album.cover.lqip}")`
                                                    : undefined,
                                            } as CSSProperties
                                        }
                                    >
                                        <Image
                                            src={album.cover.url}
                                            alt=""
                                            fill
                                            sizes="80px"
                                            className="object-cover"
                                        />
                                    </span>
                                )}

                                <span className="min-w-0 flex-1">
                                    <span className="title-md block">{album.title}</span>
                                    {meta && <span className="label mt-1.5 block">{meta}</span>}
                                </span>

                                <ArrowUpRight
                                    size={17}
                                    className="shrink-0 text-faint transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-fg group-focus-visible:translate-x-0.5 group-focus-visible:-translate-y-0.5 group-focus-visible:text-fg"
                                />
                            </Link>
                        </li>
                    );
                })}
            </ol>
        </section>
    );
}
