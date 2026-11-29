import { SectionHeader } from "@/components/Section";
import { offerNameForKind, rankProjects } from "@/lib/work";
import type { Offer, Project, Track } from "@/lib/content/types";

import WorkEntry from "./WorkEntry";

/**
 * The whole work band: a numbered ledger, 01 to n, in two densities.
 *
 * It replaces a two-column card grid whose only idea of emphasis was "wide or
 * narrow", decided by index parity. Numbering and the density break carry the
 * ranking instead, which means the order can say something true — how much was
 * built, then the specialism — and a reader can see where they are in the set.
 *
 * The sort is named in the meta line ("biggest builds first") rather than left
 * to be inferred. An order nobody explains reads as no order at all.
 */
export default function WorkLedger({
    track,
    projects,
    offers,
}: {
    track: Track;
    projects: Project[];
    offers: Offer[];
}) {
    const { full, compact } = rankProjects(projects);

    return (
        <>
            {/* The count is not repeated here — the page header already prints
                it six rules up, and at 390px the pair wrapped both halves of
                the row onto two lines each. What the header cannot say is what
                the order MEANS, and an order nobody explains reads as none. */}
            {/* A shorter beat than `Section`'s own: the stack strip already
                ends the header on a rule, so the standard interval left 176px
                of nothing between it and this one, and pushed the first
                screenshot below the fold at 1440x900. */}
            <SectionHeader label="The work" meta="Biggest builds first" className="pt-16 md:pt-24" />

            {/* Whichever list comes last drops its final hairline: the next
                section opens on its own rule, and two rules a beat apart read
                as an empty band. */}
            {full.length > 0 && (
                <ol
                    data-reveal-stagger="70"
                    className={`mt-6 md:mt-8${compact.length === 0 ? " [&>li:last-child]:bg-none" : ""}`}
                >
                    {full.map((project, i) => (
                        <WorkEntry
                            key={project.slug}
                            project={project}
                            trackSlug={track.slug}
                            number={i + 1}
                            density="full"
                            offerName={offerNameForKind(project.kind, offers)}
                            preload={i === 0}
                        />
                    ))}
                </ol>
            )}

            {compact.length > 0 && (
                <>
                    {/* The tier change is named, so three rows without an image
                        read as an editorial choice rather than as the page
                        running out of content. */}
                    <p data-reveal className="section-title pt-16 md:pt-24">
                        Without a screenshot
                    </p>
                    {/* `start` keeps one continuous 01..n sequence across the
                        two lists — they are one ledger, not two. */}
                    <ol
                        start={full.length + 1}
                        data-reveal-stagger="70"
                        className="mt-6 md:mt-8 [&>li:last-child]:bg-none"
                    >
                        {compact.map((project, i) => (
                            <WorkEntry
                                key={project.slug}
                                project={project}
                                trackSlug={track.slug}
                                number={full.length + i + 1}
                                density="compact"
                                offerName={null}
                            />
                        ))}
                    </ol>
                </>
            )}
        </>
    );
}
