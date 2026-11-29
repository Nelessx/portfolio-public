import { ArrowUpRight } from "lucide-react";

import type { Offer } from "@/lib/content/types";

/**
 * What I take on, beside the opening paragraph.
 *
 * The header's right half was empty on every width above md while what a
 * prospective client came to find sat 3,400px down the page, under a heading
 * they had to scroll past eight cards to reach. This puts it in the first
 * screen without repeating the offer band — each name links down to the band
 * that explains it.
 *
 * IT USED TO CARRY PRICES, a name over a figure in two type tiers. The figures
 * are gone from the site, so the name now takes the row on its own in
 * `title-sm` rather than staying an eyebrow label over an empty slot — a rail
 * of small uppercase labels with nothing under them reads as a list that
 * failed to load.
 */
export default function OfferRail({
    offers,
    className = "",
}: {
    offers: Offer[];
    className?: string;
}) {
    if (offers.length === 0) return null;

    return (
        <nav
            aria-label="What I take on"
            data-reveal
            data-reveal-delay="160"
            className={`groove-t mt-10 md:mt-0 ${className}`}
        >
            {offers.map((offer) => (
                <a key={offer.name} href="#offer" className="groove-b block py-3">
                    <span className="title-sm block">{offer.name}</span>
                </a>
            ))}
            <a
                href="#ask"
                className="link label groove-b flex items-center gap-1.5 py-3 text-fg"
            >
                Tell me what you need
                <ArrowUpRight size={12} />
            </a>
        </nav>
    );
}
