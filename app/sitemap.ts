import type { MetadataRoute } from "next";

import { getItemSlugs, getTracks } from "@/lib/content";
import { SITE_URL } from "@/lib/site";

/**
 * Built from the CMS, so publishing a track or a project puts it in the sitemap
 * on the next revalidation — nothing to remember to update by hand.
 *
 * Two things here are deliberate and both were wrong before.
 *
 * `lastModified` comes from the document, or it is omitted. Every URL used to
 * carry `new Date()`, which meant all ten claimed to have changed at the moment
 * of the last deploy — including pages untouched for months. Google's
 * documented response to a sitemap whose dates look machine-stamped is to stop
 * believing the field at all, and this site has only two discovery channels, so
 * spending one of them on a value nobody can trust is a poor trade. No date is
 * strictly better than a false one.
 *
 * A discipline holding nothing is not offered for crawl. It stays linked,
 * crawlable and indexable — this is not a `noindex`, which would suppress a
 * real page and need undoing by hand. It simply is not advertised while it says
 * "not yet published", and it re-appears by itself the moment the first item
 * lands, because the count comes from the same read the page does.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const [tracks, items] = await Promise.all([getTracks(), getItemSlugs()]);

    const when = (iso?: string) => (iso ? { lastModified: new Date(iso) } : {});

    return [
        // Trailing slash on the origin: a bare authority trips several sitemap
        // validators against the sitemaps.org schema. The canonical tag still
        // renders without it, because Next collapses a "/" pathname to the
        // origin — so this changes the sitemap and nothing else.
        { url: `${SITE_URL}/`, changeFrequency: "monthly", priority: 1 },
        { url: `${SITE_URL}/about`, changeFrequency: "yearly", priority: 0.8 },
        { url: `${SITE_URL}/contact`, changeFrequency: "yearly", priority: 0.8 },
        ...tracks
            .filter((track) => track.count > 0)
            .map((track) => ({
                url: `${SITE_URL}/${track.slug}`,
                ...when(track._updatedAt),
                changeFrequency: "monthly" as const,
                priority: 0.9,
            })),
        ...items.map((item) => ({
            url: `${SITE_URL}/${item.track}/${item.slug}`,
            ...when(item._updatedAt),
            changeFrequency: "yearly" as const,
            priority: 0.7,
        })),
    ];
}
