import type { SiteSettings } from "./content/types";
import { SITE_URL } from "./site";

/**
 * The structured description of who this site is about.
 *
 * One entity, described once. Every graph on the site points at these two ids
 * rather than restating the person, so there is no second copy to drift — a
 * Person node on the home page and another on /about would be two assertions
 * about one human that can disagree after any edit.
 *
 * Be clear about what this buys, because it is easy to oversell. Google
 * publishes no rich result for `Person` and states plainly that structured data
 * is not a ranking factor. `BreadcrumbList` is the one node here with a
 * documented effect on the result itself — it replaces the bare URL with a
 * trail. The rest is correctness: it lets a machine reading the page resolve
 * "Nilesh Karn" to a specific person in Kathmandu with four known profiles,
 * which increasingly matters to consumers that are not Google at all.
 */

export const PERSON_ID = `${SITE_URL}/#person`;
export const SITE_ID = `${SITE_URL}/#website`;

/**
 * Serialises a graph for `dangerouslySetInnerHTML`.
 *
 * `JSON.stringify` does not escape `<`, and every value in these graphs is
 * editable through the Studio — the name, the roles, the social hrefs. A single
 * stray tag in any of them closes the script element early: at best the graph
 * silently stops parsing, at worst it is stored XSS on every page that renders
 * it. Next's own JSON-LD guide escapes the same character for the same reason.
 *
 * Centralised here so the next graph added cannot forget to do it.
 */
export function jsonLdHtml(data: unknown): string {
    return JSON.stringify(data).replace(/</g, "\\u003c");
}

/**
 * LinkedIn's canonical host is `www`. A `sameAs` that redirects is a weaker
 * edge than one that resolves, and this is the single most important profile in
 * the set — it already outranks this site for the name. Normalised here rather
 * than in the CMS, so the visible link keeps whatever was typed.
 */
function canonicalProfile(href: string): string {
    return href.replace(/^https:\/\/linkedin\.com/, "https://www.linkedin.com");
}

export function personNode(
    settings: SiteSettings,
    extra: {
        description?: string;
        knowsAbout?: string[];
        alumniOf?: string[];
        /** The current employer, from a "Work" entry still running. */
        worksFor?: { name: string; url?: string };
    } = {},
) {
    return {
        "@type": "Person",
        "@id": PERSON_ID,
        name: settings.name,
        givenName: settings.firstName,
        familyName: settings.lastName,
        // An array, because two roles are two values. Joined into a string it
        // asserted one invented job title, "Full-Stack Developer, Photographer",
        // held by nobody.
        jobTitle: settings.roles,
        url: SITE_URL,
        email: `mailto:${settings.email}`,
        // No `telephone`. Google's structured-data policy is explicit that you
        // must not mark up content invisible to readers of the page, and the
        // number is on /contact, not here.
        //
        // `image` only when a real photograph exists. It was left out for as
        // long as the only image available was the generated Open Graph card:
        // labelling a human entity with a typographic title card is worse
        // than not answering.
        //
        // The photograph is NOT shown on any page, by choice, and that is not
        // the same situation as `telephone` above. That rule is about marking
        // up page content a reader cannot see. This is the documented
        // exception: Google's image guidance lists `image` on the page's main
        // entity, alongside `primaryImageOfPage` and `og:image`, as the ways to
        // nominate a preview image, and does not require it to appear on the
        // page — only that it represent it. A photograph of the person a
        // profile is about is the most representative image it has.
        // https://developers.google.com/search/docs/appearance/google-images
        //
        // Full resolution rather than a thumbnail-sized transform: the
        // consumer picks its own crop and size, and a search engine asked to
        // represent a person should not be handed the smallest version.
        ...(settings.portrait ? { image: new URL(settings.portrait.url, SITE_URL).href } : {}),
        address: {
            "@type": "PostalAddress",
            addressLocality: "Kathmandu",
            addressRegion: "Bagmati",
            addressCountry: "NP",
        },
        sameAs: settings.socials.map((social) => canonicalProfile(social.href)),
        ...(extra.description ? { description: extra.description } : {}),
        ...(extra.knowsAbout?.length ? { knowsAbout: extra.knowsAbout } : {}),
        ...(extra.alumniOf?.length
            ? {
                  alumniOf: extra.alumniOf.map((name) => ({
                      "@type": "EducationalOrganization",
                      name,
                  })),
              }
            : {}),
        ...(extra.worksFor
            ? {
                  worksFor: {
                      "@type": "Organization",
                      name: extra.worksFor.name,
                      ...(extra.worksFor.url ? { url: extra.worksFor.url } : {}),
                  },
              }
            : {}),
    };
}

/**
 * The site as a thing the person publishes.
 *
 * Not here for the sitelinks search box — Google removed that feature in
 * November 2024 and the markup for it is unsupported. It exists so the graph
 * has a `publisher` anchor and so pages can say which site they are part of.
 */
export function websiteNode(settings: SiteSettings) {
    return {
        "@type": "WebSite",
        "@id": SITE_ID,
        url: SITE_URL,
        name: settings.name,
        inLanguage: "en",
        publisher: { "@id": PERSON_ID },
    };
}

/** Home > Development > SNS, in place of a bare URL path in the result. */
export function breadcrumbNode(trail: { name: string; path: string }[]) {
    return {
        "@type": "BreadcrumbList",
        "@id": `${SITE_URL}${trail.at(-1)?.path ?? "/"}#breadcrumb`,
        itemListElement: trail.map((crumb, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: crumb.name,
            item: `${SITE_URL}${crumb.path === "/" ? "" : crumb.path}`,
        })),
    };
}
