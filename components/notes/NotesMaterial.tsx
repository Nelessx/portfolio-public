import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { SectionHeader } from "@/components/Section";
import { splitTitle } from "@/lib/text";
import type { Project, Track } from "@/lib/content/types";

/**
 * What an unwritten writing page actually has to show.
 *
 * Not invented posts, not fake dates, not a newsletter box — the published
 * builds the promised build logs will be written from. Every row is a real
 * link to a live page, so the one page on this site with no content of its
 * own is the only one that never pretends otherwise. It also fills the ~500px
 * of dead page that used to sit between the last ghost row and the Ask band.
 *
 * Alphabetical, and the order is NAMED in the meta — an order nobody explains
 * reads as no order at all, and "A to Z" is unmistakably not the development
 * ledger's "Biggest builds first", so the two indexes cannot be confused.
 *
 * The grid flows row-wise, so DOM order and visual order agree; a column-wise
 * fill would have a screen reader read a different sequence from the eye.
 */
export default function NotesMaterial({ track, builds }: { track: Track; builds: Project[] }) {
    const shown = [...builds]
        .filter((project) => project.trackSlug !== track.slug)
        .sort((a, b) => splitTitle(a.title).name.localeCompare(splitTitle(b.title).name));

    if (shown.length === 0) return null;

    return (
        <>
            <SectionHeader label="What they’ll cover" meta="A to Z" className="pt-16 md:pt-24" />
            <ul data-reveal-stagger="60" className="mt-6 md:mt-8 md:grid md:grid-cols-2 md:gap-x-12">
                {shown.map((project) => (
                    <li key={project.slug}>
                        <Link
                            href={`/${project.trackSlug}/${project.slug}`}
                            data-reveal
                            // `.edge-mark` is documented in globals.css as the
                            // focus state for a row too tall to underline.
                            className="edge-mark groove-b group flex items-baseline justify-between gap-x-4 py-4"
                        >
                            {/* The name, not the Studio shorthand — "We Go
                                Unplanned", never "WGU". */}
                            <span className="title-sm">{splitTitle(project.title).name}</span>
                            <span className="flex shrink-0 items-center gap-2.5">
                                {project.kind && <span className="label">{project.kind}</span>}
                                <ArrowUpRight
                                    size={14}
                                    aria-hidden="true"
                                    className="text-faint transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-fg group-focus-visible:translate-x-0.5 group-focus-visible:-translate-y-0.5 group-focus-visible:text-fg"
                                />
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>
        </>
    );
}
