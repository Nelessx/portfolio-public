/**
 * The shapes the app renders.
 *
 * Both content sources — Sanity and the local fallback in `fallback.ts` —
 * normalise into these, so components never learn where the data came from.
 */

/** An image resolved to something `next/image` can render directly. */
export interface ContentImage {
    url: string;
    alt: string;
    width?: number;
    height?: number;
    /** Tiny base64 preview for `placeholder="blur"`. Sanity supplies this. */
    lqip?: string;
    caption?: string;
    /**
     * Where this image sits in a sequence — "Line art", "Before", "Email 3 of
     * 5". A label, not a sentence: it is what turns a set of images into a
     * process, and the caption still says what is in the picture.
     */
    stage?: string;
    /**
     * The point the editor marked as the subject, as fractions of the image
     * (0–1 from the top left). Absent unless a hotspot was actually set.
     *
     * Only meaningful where a frame crops: an aspect-honest frame shows the
     * whole picture, so there is no choice to make about what to keep.
     */
    focus?: { x: number; y: number };
}

export interface SocialLink {
    label: string;
    href: string;
}

export interface SiteSettings {
    name: string;
    firstName: string;
    lastName: string;
    /** One per discipline, e.g. "Developer", "Photographer". */
    roles: string[];
    tagline: string;
    availability: string;
    email: string;
    phone: string;
    location: string;
    timezone: string;
    socials: SocialLink[];
    /**
     * The one photograph of the person this site is about.
     *
     * Optional, and everything that reads it treats absence as a normal state
     * rather than a missing asset — `Person.image` is omitted from the
     * structured data and /about renders without a face, which is exactly how
     * the site shipped. Nothing degrades; it simply says less.
     */
    portrait?: ContentImage;
    resume: string;
}

export interface Stat {
    label: string;
    value: string;
}

export interface AboutContent {
    statement: string;
    description: string[];
    stats: Stat[];
}

/**
 * How a track's page renders. Adding a value here is the only code change a
 * genuinely new *kind* of track would need — a new track of an existing kind
 * needs none at all.
 */
export type TrackLayout = "work" | "gallery" | "writing";

/**
 * The ground a track's pages sit on — separate from `layout`, which decides
 * their shape.
 *
 * `page` follows the visitor's theme, like everything else. `dark` and `paper`
 * override it: the track holds its ground whichever setting the visitor chose,
 * and the theme toggle is hidden there rather than left visible and inert.
 *
 * Neither needs a palette of its own. `dark` reuses `--d-*`; `paper` reuses
 * `--l-*`, whose ground is already a warm cream rather than white. Both were
 * costed as new token sets and neither was one.
 */
export type TrackRoom = "page" | "dark" | "paper";

/**
 * A discipline. Comes from the CMS, so tracks can be added, renamed, reordered
 * or hidden without touching code.
 */
export interface Track {
    slug: string;
    title: string;
    layout: TrackLayout;
    /** Absent on tracks written before the field existed; treat as "page". */
    room?: TrackRoom;
    tagline?: string;
    summary?: string;
    /**
     * What ONE entry in this track is called. Required here but optional in
     * the CMS: getTracks() fills it in, so no page ever has to guard. Names
     * the entry, not the medium — a photography track holds "sets".
     */
    noun: string;
    nounPlural: string;
    order: number;
    /** Published items belonging to this track, for the counts in listings. */
    count: number;
    /**
     * When the CMS last changed this document. Optional because the local
     * fallback content has no such date — and that absence is load-bearing:
     * the sitemap omits `lastmod` entirely rather than substituting today, so
     * the field is never a claim nobody checked.
     */
    _updatedAt?: string;
}

/**
 * One thing a discipline can be hired for.
 *
 * `price` IS NO LONGER RENDERED ANYWHERE. It is still required, still queried
 * and still typed, because the figures are worth keeping as a private record
 * of where each offer starts — and because leaving the field in place is what
 * makes republishing prices a one-line change in `Selling.tsx` instead of a
 * schema migration and a content re-entry. A string rather than a number for
 * the same reason `Metric.value` is: "From NPR 40,000", "£450/day" and the
 * literal word "Enquire" all have to fit the same field.
 *
 * If it is ever certain that prices are gone for good, drop `.required()` in
 * the schema, run typegen, and make this optional — in that order.
 */
export interface Offer {
    name: string;
    audience: string;
    summary?: string;
    includes: string[];
    turnaround?: string;
    price: string;
}

/**
 * One step in how a job runs. Its position in the array is its number — there
 * is no `order` field to fall out of step with the array it describes.
 */
export interface ProcessStep {
    title: string;
    detail?: string;
}

export interface Faq {
    question: string;
    answer: string;
}

/**
 * What a track sells, fetched separately from the track itself.
 *
 * Three arrays, never null. `getTrackDetail` returns empty arrays on a failed
 * read as well as on a track that sells nothing, so no page has to guard and a
 * CMS outage costs the offer band rather than the page.
 */
export interface TrackDetail {
    offers: Offer[];
    process: ProcessStep[];
    faqs: Faq[];
}

/**
 * Something someone else said.
 *
 * `attribution` is required all the way through — schema, query and type —
 * because it is the only thing separating a quote from copy. `workSlug` and
 * `workTitle` arrive together or not at all; both come off one optional
 * reference, and they exist so a reader can go and check the claim.
 */
export interface Testimonial {
    quote: string;
    author: string;
    attribution: string;
    workSlug?: string;
    workTitle?: string;
    trackSlug: string;
}

/**
 * One measured result.
 *
 * `value` is a string because the figures worth showing — "4.1x", "61%",
 * "NPR 240k" — are not numbers, and `note` carries what they are out of. See
 * the schema for why that field is required rather than encouraged.
 */
export interface Metric {
    label: string;
    value: string;
    note: string;
}

export interface Project {
    id: string;
    slug: string;
    title: string;
    /**
     * Both optional since the disciplines expanded. A photo essay has no
     * two-word abbreviation worth writing, and "Full-stack | Frontend" only
     * ever described one of the five things this site now holds.
     */
    shortTitle?: string;
    kind?: string;
    /** How the work came about. Required in the Studio; absent on documents
     *  written before the field existed, so still optional here. */
    basis?: "client" | "spec" | "teardown" | "personal" | "team" | "collaboration";
    client?: string;
    role?: string;
    outcome?: string;
    metrics?: Metric[];
    description: string;
    longDescription: string;
    cover?: ContentImage;
    gallery: ContentImage[];
    tech: string[];
    features: string[];
    github: string;
    demo: string | null;
    featured: boolean;
    trackSlug: string;
}

export interface Gallery {
    slug: string;
    title: string;
    location?: string;
    shotAt?: string;
    summary?: string;
    cover?: ContentImage;
    images: ContentImage[];
    featured?: boolean;
    trackSlug: string;
}

export interface Post {
    slug: string;
    title: string;
    excerpt: string;
    cover?: ContentImage;
    tags: string[];
    publishedAt: string;
    featured?: boolean;
    trackSlug: string;
}

/** Anything that can appear in a track listing. */
export type TrackItem =
    | ({ type: "project" } & Project)
    | ({ type: "gallery" } & Gallery)
    | ({ type: "post" } & Post);

export interface SkillGroup {
    category: string;
    items: string[];
    trackSlug?: string;
}

export interface EducationEntry {
    institution: string;
    degree: string;
    period: string;
    location?: string;
    /** "Work" is a job; the rest are study. */
    type: "Work" | "Degree" | "Certification" | "Training";
    /** The institution or employer's site. */
    url?: string;
}
