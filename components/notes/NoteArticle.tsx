import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import PostBody from "@/components/PostBody";
import { SectionHeader } from "@/components/Section";
import SplitText from "@/components/SplitText";
import NoteToc from "@/components/notes/NoteToc";
import { noteHeadings, readingMinutes } from "@/lib/notes";
import type { Post, Track } from "@/lib/content/types";

/**
 * A note, laid out for reading.
 *
 * THE SITE'S OWN GRAMMAR. The title sits on the shell edge, where every page
 * and chapter name on the site sits; the text starts on column 4, the edge the
 * home chapters' work and the hero's tagline already share. The quarter
 * between them — empty on the old page, beside a 16px column hugging the left
 * — becomes the margin a printed essay has: the date, how long it takes, what
 * it is about, and where the reader is in it, held in view while the text
 * scrolls. Below 1024px there is no room for a margin, so the facts sit under
 * the title and the text takes the full width.
 *
 * The reading column itself is `.note-prose` (globals.css): 17 -> 19px at
 * ~66 characters, near-black rather than grey, sections set close to the text
 * size so they guide rather than interrupt. See docs/note-reading.md.
 */
export default function NoteArticle({
    track,
    post,
    body,
    next,
}: {
    track: Track;
    post: Post;
    body?: unknown[];
    /** The note after this one in the list, if there is another. */
    next: Post | null;
}) {
    const headings = noteHeadings(body);
    const minutes = readingMinutes(body);
    const date = new Date(post.publishedAt).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
    });
    const time = <time dateTime={post.publishedAt}>{date}</time>;
    const readingTime = `${minutes} min read`;

    return (
        <>
            <header className="groove-b mt-8 pb-10 md:pb-14">
                <h1 data-reveal="words" className="display-lg max-w-3xl text-balance">
                    <SplitText text={post.title} />
                </h1>
                <p data-reveal data-reveal-delay="60" className="lede lede-measure mt-5">
                    {post.excerpt}
                </p>
                {/* Below lg the margin stacks away, so its facts sit here. */}
                <div data-reveal data-reveal-delay="100" className="mt-8 lg:hidden">
                    <p className="label">
                        {time} · {readingTime}
                    </p>
                    {post.tags.length > 0 && (
                        <p className="mt-2 flex flex-wrap gap-x-2 gap-y-1">
                            {post.tags.map((tag) => (
                                <span key={tag} className="tag">
                                    {tag}
                                </span>
                            ))}
                        </p>
                    )}
                </div>
            </header>

            <div className="grid gap-x-8 pt-[var(--space-lg)] lg:grid-cols-12">
                <aside
                    data-reveal
                    data-reveal-delay="90"
                    aria-label="About this note"
                    className="note-rail hidden lg:sticky lg:top-28 lg:col-span-3 lg:block lg:self-start"
                >
                    <p className="label">{time}</p>
                    <p className="label mt-2">{readingTime}</p>
                    {post.tags.length > 0 && (
                        <p className="mt-5 flex flex-wrap gap-x-2 gap-y-1 pr-4">
                            {post.tags.map((tag) => (
                                <span key={tag} className="tag">
                                    {tag}
                                </span>
                            ))}
                        </p>
                    )}
                    {/* One section is not a map. */}
                    {headings.length > 1 && (
                        <div className="mt-10">
                            <NoteToc headings={headings} />
                        </div>
                    )}
                </aside>

                <div className="min-w-0 lg:col-span-7 lg:col-start-4">
                    <PostBody value={body} variant="note" headings={headings} />
                </div>
            </div>

            {next && (
                <section className="pt-20 md:pt-28">
                    <SectionHeader
                        label="Next note"
                        meta={
                            <Link href={`/${track.slug}`} className="link">
                                All {track.nounPlural}
                            </Link>
                        }
                    />
                    <Link
                        href={`/${track.slug}/${next.slug}`}
                        data-reveal
                        data-reveal-delay="120"
                        className="groove-b group mt-4 flex items-center justify-between gap-6 py-8 transition-colors hover:[--groove-a:var(--fg)] focus-visible:[--groove-a:var(--fg)] md:mt-6 md:py-10"
                    >
                        <span className="min-w-0">
                            <span className="display-md block text-balance">{next.title}</span>
                            <span className="mt-3 block max-w-[38em] text-base leading-relaxed text-muted text-pretty">
                                {next.excerpt}
                            </span>
                        </span>
                        <ArrowUpRight
                            size={17}
                            aria-hidden="true"
                            className="shrink-0 text-faint transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-fg group-focus-visible:translate-x-0.5 group-focus-visible:-translate-y-0.5 group-focus-visible:text-fg"
                        />
                    </Link>
                </section>
            )}
        </>
    );
}
