import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { Chapter } from "@/components/Section";
import { pluralise } from "@/lib/text";
import type { Post, Track } from "@/lib/content/types";

const SHOW = 3;

/**
 * The Notes chapter — only rendered once there is something to read.
 *
 * The old Index advertised the writing track as "In progress" even with
 * nothing published; this renders nothing at all until the first post
 * exists, so the front door never promises an empty shelf.
 *
 * The row markup is `TrackItems`' writing branch, copied rather than
 * imported: that component's own empty-state and heading level (`h2`, right
 * for a page whose only heading it is) are both wrong for a home-page
 * teaser sitting under this chapter's own `h2`.
 */
export default function NotesChapter({
    track,
    posts,
    isFirst,
}: {
    track: Track;
    posts: Post[];
    isFirst: boolean;
}) {
    if (posts.length === 0) return null;
    const shown = posts.slice(0, SHOW);

    return (
        <Chapter
            title={track.title}
            count={track.count}
            countLabel={pluralise(track.count, track.noun, track.nounPlural)}
            aside={track.tagline}
            action={
                track.count > SHOW ? (
                    <Link
                        href={`/${track.slug}`}
                        className="link inline-flex items-center gap-1.5 bg-origin-content py-3 -my-3 text-base text-fg"
                    >
                        {`All ${pluralise(track.count, track.noun, track.nounPlural)}`}
                        <ArrowUpRight size={14} aria-hidden="true" />
                    </Link>
                ) : undefined
            }
            className={isFirst ? "index-after-hero home-first" : undefined}
        >
            {/* No lines between the rows: the chapter's own rule is the only
                one, as in every other chapter. Space separates them. */}
            <ul data-reveal-stagger="60" className="grid gap-y-[var(--space-md)]">
                {shown.map((post) => (
                    <li key={post.slug}>
                        <Link
                            href={`/${track.slug}/${post.slug}`}
                            data-reveal
                            className="group grid gap-2 md:grid-cols-[9rem_1fr_auto] md:items-baseline md:gap-6"
                        >
                            <time className="label" dateTime={post.publishedAt}>
                                {new Date(post.publishedAt).toLocaleDateString("en-GB", {
                                    day: "2-digit",
                                    month: "short",
                                    year: "numeric",
                                })}
                            </time>
                            <h3 className="card-title text-balance decoration-1 underline-offset-[0.22em] group-hover:underline group-focus-visible:underline">
                                {post.title}
                            </h3>
                            <ArrowUpRight
                                size={16}
                                className="hidden shrink-0 text-faint transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-fg group-focus-visible:translate-x-0.5 group-focus-visible:-translate-y-0.5 group-focus-visible:text-fg md:block"
                            />
                        </Link>
                    </li>
                ))}
            </ul>

        </Chapter>
    );
}
