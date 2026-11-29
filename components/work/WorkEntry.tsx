import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import Cover from "@/components/Cover";
import { projectText } from "@/lib/home";
import { basisLabel, coverLabel, splitTitle } from "@/lib/text";
import type { Project } from "@/lib/content/types";

/**
 * One entry in the ledger, in either of the two densities.
 *
 * `full` is for a project with a screenshot: the image whole, one claim, two
 * features, the stack, and two ways to go and check it. `compact` is for one
 * without, and carries MORE words rather than fewer — the description, the
 * long description and the complete tech array — because the thing it cannot
 * show has to be made up for by the thing it can.
 *
 * The title is a `.stretch-link`, so the whole row is one click target while
 * the repository, live-site and offer links stay their own (each raised with
 * `relative z-[1]` above the overlay). Two nested `<a>` would be invalid HTML;
 * this is the same device the home chapter uses.
 */
export default function WorkEntry({
    project,
    trackSlug,
    number,
    density,
    offerName,
    preload = false,
}: {
    project: Project;
    trackSlug: string;
    number: number;
    density: "full" | "compact";
    offerName: string | null;
    preload?: boolean;
}) {
    const { name, descriptor } = splitTitle(project.title);
    const href = `/${trackSlug}/${project.slug}`;
    const full = density === "full";

    const chips = full
        ? [basisLabel(project.basis), project.client?.trim(), project.kind, project.role]
        : [basisLabel(project.basis), project.kind];
    // A full row has a screenshot doing some of the talking, so it shows four
    // technologies; a compact row shows every one it has.
    const tech = full ? project.tech.slice(0, 4) : project.tech;

    const links = (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {project.github && (
                <a
                    href={project.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Source code for ${name} on GitHub`}
                    className="link relative z-[1] inline-flex items-center gap-1.5 text-sm text-fg"
                >
                    Repository
                    <ArrowUpRight size={13} />
                </a>
            )}
            {project.demo && (
                <a
                    href={project.demo}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Live site for ${name}`}
                    className="link relative z-[1] inline-flex items-center gap-1.5 text-sm text-fg"
                >
                    Live site
                    <ArrowUpRight size={13} />
                </a>
            )}
            {offerName && (
                <a href="#offer" className="link relative z-[1] text-sm text-muted">
                    Closest offer — {offerName}
                </a>
            )}
        </div>
    );

    const chipRun = (
        <div className="flex flex-wrap gap-x-2 gap-y-1.5">
            {chips.filter((chip): chip is string => Boolean(chip)).map((chip) => (
                <span key={chip} className="tag text-fg">
                    {chip}
                </span>
            ))}
            {tech.map((item) => (
                <span key={item} className="tag">
                    {item}
                </span>
            ))}
        </div>
    );

    // The name on its own line and the descriptor under it, as on the home
    // page's cards. Run together at 18px, "Nepali Calendar — A Bikram Sambat
    // Desktop App" broke inside the descriptor and read as one long string.
    const title = (
        <h3 className="work-title card-title text-balance">
            <Link href={href} className="stretch-link">
                {name}
            </Link>
            {descriptor && (
                <span className="mt-1 block text-base leading-snug tracking-normal text-muted [font-weight:var(--wt-body)]">
                    {descriptor}
                </span>
            )}
        </h3>
    );

    if (!full) {
        return (
            <li
                id={`work-${project.slug}`}
                data-reveal
                className="work-entry groove-b relative flex flex-col gap-y-4 py-9 md:grid md:grid-cols-[4rem_minmax(0,1fr)] md:gap-x-8 md:gap-y-0 md:py-12"
            >
                {/* --muted, not --faint: at 18px the faint tier sits under the
                    contrast floor, where the full rows' much larger numeral
                    clears it. */}
                <span aria-hidden="true" className="figure-md text-muted">
                    {String(number).padStart(2, "0")}
                </span>
                <div className="min-w-0">
                    {title}
                    <p className="prose-measure mt-2 text-base leading-[1.6] text-fg">
                        {project.description}
                    </p>
                    {project.longDescription && (
                        <p className="prose-measure mt-2 text-sm leading-[1.7] text-muted">
                            {project.longDescription}
                        </p>
                    )}
                    <div className="mt-6 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-3">
                        {chipRun}
                        {links}
                    </div>
                </div>
            </li>
        );
    }

    const features = project.features.slice(0, 2);

    return (
        <li
            id={`work-${project.slug}`}
            data-reveal
            className="work-entry groove-b relative flex flex-col gap-y-6 py-10 md:grid md:grid-cols-[4rem_minmax(0,1fr)] md:gap-x-8 md:gap-y-0 md:py-16"
        >
            <span aria-hidden="true" className="figure-lg text-faint md:pt-1">
                {String(number).padStart(2, "0")}
            </span>

            <div className="flex min-w-0 flex-col gap-y-6 lg:grid lg:grid-cols-12 lg:gap-x-10 lg:gap-y-8">
                {/* `honest` takes the frame from the image, so a 2880x1798
                    dashboard is shown whole rather than cut to a ratio written
                    in a component — and five rows end up five different
                    heights, which is the set reading as a set. `alt=""`: the
                    title is right beside it, so a described screenshot would
                    prefix every accessible name with a restatement of it. */}
                <div className="lg:col-span-7 lg:row-start-1">
                    <Cover
                        image={project.cover ? { ...project.cover, alt: "" } : undefined}
                        fallbackText={coverLabel(project.shortTitle, project.title)}
                        honest
                        preload={preload}
                        sizes="(max-width: 767px) calc(100vw - 48px), (max-width: 1023px) calc(100vw - 170px), 593px"
                    />
                </div>

                <div className="min-w-0 lg:col-span-5 lg:row-start-1">
                    {title}
                    <p className="prose-measure mt-4 text-base leading-[1.65] text-fg">
                        {projectText(project)}
                    </p>
                    {features.length > 0 && (
                        <ul className="work-feats mt-6 space-y-3">
                            {features.map((feature) => (
                                <li
                                    key={feature}
                                    className="text-sm leading-[1.6] text-muted"
                                >
                                    {feature}
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-3 lg:col-span-12 lg:row-start-2">
                    {chipRun}
                    {links}
                </div>
            </div>
        </li>
    );
}
