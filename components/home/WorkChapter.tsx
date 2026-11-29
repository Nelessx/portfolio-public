import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import Cover from "@/components/Cover";
import { Chapter } from "@/components/Section";
import { planWork } from "@/lib/home";
import { coverLabel, pluralise, splitTitle } from "@/lib/text";
import type { Project, Track } from "@/lib/content/types";

/**
 * The Development chapter — the first thing after the hero on a normal day.
 *
 * FOUR THINGS, SHOWN LARGE. This chapter used to show eight projects in three
 * different shapes — one leading with a paragraph and two rows of tags, three
 * image rows, four text rows — which made the home page a second copy of
 * /development, and a denser one. It now shows the projects that have both a
 * screenshot and a written outcome (`planWork`'s lead and rows), as image-first
 * cards with a name and a descriptor. Everything else is one click away, and
 * the rail says how many there are.
 *
 * With an odd number the first card takes the full width, so the grid never
 * ends on one card beside an empty cell.
 */
export default function WorkChapter({
    track,
    projects,
    isFirst,
}: {
    track: Track;
    projects: Project[];
    isFirst: boolean;
}) {
    const { lead, rows, plain } = planWork(projects);
    const withCovers = [lead, ...rows].filter((project): project is Project => Boolean(project));
    // A new track can have projects but no screenshots yet; Cover sets each
    // one's name in the frame instead, which is still better than nothing.
    const shown = withCovers.length > 0 ? withCovers : plain.slice(0, 4);
    if (shown.length === 0) return null;

    const all = pluralise(track.count, track.noun, track.nounPlural);

    return (
        <Chapter
            title={track.title}
            count={track.count}
            countLabel={all}
            aside={track.tagline}
            action={
                track.count > shown.length ? (
                    <Link
                        href={`/${track.slug}`}
                        className="link inline-flex items-center gap-1.5 bg-origin-content py-3 -my-3 text-base text-fg"
                    >
                        {`All ${all}`}
                        <ArrowUpRight size={14} aria-hidden="true" />
                    </Link>
                ) : undefined
            }
            beat="none"
            className={isFirst ? "index-after-hero home-first" : undefined}
        >
            <ul
                data-reveal-stagger="80"
                className="grid gap-x-8 gap-y-[var(--space-lg)] md:grid-cols-2"
            >
                {shown.map((project, i) => (
                    <WorkCard
                        key={project.slug}
                        track={track}
                        project={project}
                        wide={shown.length % 2 === 1 && i === 0}
                        preload={i === 0}
                    />
                ))}
            </ul>
        </Chapter>
    );
}

function WorkCard({
    track,
    project,
    wide,
    preload,
}: {
    track: Track;
    project: Project;
    wide: boolean;
    preload: boolean;
}) {
    const { name, descriptor } = splitTitle(project.title);

    return (
        <li data-reveal className={wide ? "md:col-span-2" : undefined}>
            <Link href={`/${track.slug}/${project.slug}`} className="work-card group block">
                {/* One ratio for the set, so the grid reads as a set. 16:10 is
                    what most of these screenshots already are (2880 x 1798 is
                    1.6), so the crop costs a few pixels, not the interface. */}
                <Cover
                    image={project.cover ? { ...project.cover, alt: "" } : undefined}
                    fallbackText={coverLabel(project.shortTitle, project.title)}
                    aspect={wide ? "aspect-[16/10] md:aspect-[21/9]" : "aspect-[16/10]"}
                    sizes={
                        wide
                            ? "(min-width: 1280px) 844px, (min-width: 1024px) 68vw, 92vw"
                            : "(min-width: 1280px) 406px, (min-width: 1024px) 33vw, (min-width: 768px) 46vw, 92vw"
                    }
                    preload={preload}
                />

                {/* Name and descriptor, nothing else: the basis, the kind and
                    the stack are on /development and on the project page. */}
                <div className="mt-5">
                    <h3 className="card-title text-balance">{name}</h3>
                    {descriptor && (
                        <p className="mt-1 text-base leading-snug text-muted">{descriptor}</p>
                    )}
                </div>
            </Link>
        </li>
    );
}
