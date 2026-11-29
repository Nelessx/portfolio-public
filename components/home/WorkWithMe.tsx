import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import ResumeLink from "@/components/ResumeLink";
import { Chapter } from "@/components/Section";
import { hireableRoles } from "@/lib/hire";
import { availabilityPhrase } from "@/lib/text";
import type { Offer, SiteSettings } from "@/lib/content/types";

/**
 * The closing chapter — an ask, and only the ask.
 *
 * It used to close the page with seven things: the availability line, a
 * studying-and-trained ledger, two links, both offers, a five-step process and
 * two more links. Each was reasonable and together they were the densest
 * screen on the site, at the point a visitor is deciding whether to write.
 * The schooling is /about's, the process is /development's; what stays is
 * what the ask needs — who this is for, the two things on offer, and the
 * ways to start.
 *
 * The headline reuses /about's "Currently" composition (`availabilityPhrase`)
 * so the two pages agree on the article and the casing.
 */
export default function WorkWithMe({
    settings,
    offers,
    workTrackSlug,
    isFirst,
}: {
    settings: SiteSettings;
    offers: Offer[];
    workTrackSlug?: string;
    isFirst: boolean;
}) {
    const { article, text: rolesText } = availabilityPhrase(hireableRoles(settings.roles));
    const scopeHref = workTrackSlug ? `/${workTrackSlug}#offer` : "/development#offer";

    return (
        <Chapter
            title="Work with me"
            aside={
                <p className="text-fg">
                    {settings.availability} as {article}{" "}
                    {/* A hyphenated compound never breaks at its hyphen — the
                        same fix /about's closing line carries. */}
                    {rolesText.split(/(\S+-\S+)/).map((part, i) =>
                        i % 2 ? (
                            <span key={i} className="whitespace-nowrap">
                                {part}
                            </span>
                        ) : (
                            part
                        ),
                    )}
                    .
                </p>
            }
            className={`pb-4${isFirst ? " index-after-hero home-first" : ""}`}
        >
            {offers.length > 0 && (
                <div data-reveal-stagger="80" className="grid gap-x-8 gap-y-[var(--space-lg)] md:grid-cols-2">
                    {offers.map((offer) => (
                        <article key={offer.name} data-reveal>
                            {/* Trimmed to its cap line, so it starts on the
                                same line as the chapter name beside it. */}
                            <h3 className="card-title [text-box:trim-start_cap_alphabetic]">{offer.name}</h3>
                            <p className="prose-measure mt-3 text-base leading-[1.65] text-muted text-pretty">
                                {offer.audience}
                            </p>
                            {offer.turnaround && (
                                <p className="label-quiet mt-5">Turnaround — {offer.turnaround}</p>
                            )}
                        </article>
                    ))}
                </div>
            )}

            <div
                data-reveal
                data-reveal-delay="60"
                className={`flex flex-wrap items-center gap-3${offers.length > 0 ? " mt-[var(--space-lg)]" : ""}`}
            >
                <Link href="/contact" className="btn btn-solid">
                    Get in touch
                </Link>
                {settings.resume && (
                    <ResumeLink href={settings.resume} className="btn btn-ghost">
                        Résumé
                    </ResumeLink>
                )}
                {offers.length > 0 && (
                    /* The wrapper, not the link, takes the full row on a
                       phone, so the link starts flush left under the buttons
                       and its underline stays the width of its words. */
                    <div className="basis-full sm:ml-3 sm:basis-auto">
                        <Link
                            href={scopeHref}
                            className="link inline-flex items-center gap-1.5 bg-origin-content py-3 text-base text-fg"
                        >
                            Scope, process and questions
                            <ArrowUpRight size={14} aria-hidden="true" />
                        </Link>
                    </div>
                )}
            </div>
        </Chapter>
    );
}
