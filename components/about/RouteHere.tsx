import { SectionHeader } from "@/components/Section";
import type { EducationEntry } from "@/lib/content/types";

/**
 * The route here — the dated entries, work and study together, on the page's
 * own margin axis. Named "Experience & education" since it holds a job: the
 * old name read as a story when a visitor is scanning for a record.
 *
 * THE POINT IS A SINGLE VERTICAL SPINE. The grid here is byte-for-byte
 * `Section`'s own (`md:grid-cols-12`, `md:col-span-3`, `gap-x-8`), so the
 * periods land on exactly the x that `Background` and `Capabilities` land on
 * above them. The band therefore has no empty quarter because the dates
 * occupy it — and it reclaims the ~200px sub-column the old
 * `md:grid-cols-[11rem_1fr]` spent INSIDE an already-inset content column.
 *
 * `type` and `location` become two `.tag`s instead of a hand-joined
 * "Degree — Kathmandu, Nepal" in shouting uppercase: the em-dash can no
 * longer strand at a line break, and `.tag` supplies the separator itself.
 *
 * No `whitespace-nowrap` on the period: inside a fixed twelve-track grid that
 * would push a future long string into the content column instead of wrapping.
 */
export default function RouteHere({ entries }: { entries: EducationEntry[] }) {
    if (entries.length === 0) return null;

    return (
        <>
            <SectionHeader label="Experience & education" className="pt-16 md:pt-24" />
            {/* A stagger root rather than an authored per-index delay: the
                rows cross the viewport together on a desktop and one at a time
                on a phone, and `useReveal` counts position within the batch. */}
            <ol data-reveal-stagger="70" className="mt-6 md:mt-8">
                {entries.map((entry, i) => (
                    <li
                        key={`${entry.institution}-${i}`}
                        data-reveal
                        className="groove-b grid gap-x-8 gap-y-2 py-6 first:pt-4 last:bg-none last:pb-0 md:grid-cols-12"
                    >
                        <span className="label md:col-span-3 md:pt-1.5">{entry.period}</span>
                        <div className="min-w-0 md:col-span-9 md:col-start-4">
                            <h3 className="title-md">
                                {/* The employer or school, linked when the Studio
                                    has its site. */}
                                {entry.url ? (
                                    <a
                                        href={entry.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="link bg-origin-content"
                                    >
                                        {entry.institution}
                                    </a>
                                ) : (
                                    entry.institution
                                )}
                            </h3>
                            <p className="mt-1 text-sm text-muted">{entry.degree}</p>
                            <p className="mt-3 flex flex-wrap gap-x-2 gap-y-1">
                                <span className="tag text-fg">{entry.type}</span>
                                {entry.location && <span className="tag">{entry.location}</span>}
                            </p>
                        </div>
                    </li>
                ))}
            </ol>
        </>
    );
}
