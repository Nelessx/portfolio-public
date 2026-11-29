/**
 * The shapes you WRITE in `content/`. Looser than the shapes the pages read
 * (`./types.ts`): most fields are optional, images are just a path, and
 * `lib/content/index.ts` fills in the rest (image sizes, blur previews,
 * counts, default nouns).
 */
import type {
    AboutContent,
    EducationEntry,
    Faq,
    Metric,
    Offer,
    ProcessStep,
    Project,
    SocialLink,
    Stat,
    TrackLayout,
    TrackRoom,
} from "./types";

/**
 * A picture in `public/`. `src` starts with a slash: "/images/me.jpg" is the
 * file `public/images/me.jpg`. A full https:// URL also works, but then the
 * width, height and blur preview are not known, so give `width` and `height`.
 */
export interface ImageInput {
    src: string;
    /** What is in the picture, for screen readers. Defaults to the item's title. */
    alt?: string;
    caption?: string;
    /** A short label for where it sits in a sequence, like "Before". */
    stage?: string;
    /** Where the subject is, 0 to 1 from the top left, for frames that crop. */
    focus?: { x: number; y: number };
    width?: number;
    height?: number;
}

export interface SiteInput {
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
    /** An IANA zone, like "Asia/Kathmandu". Drives the local clock. */
    timezone: string;
    socials: SocialLink[];
    portrait?: ImageInput;
    /** A file in public/, like "/resume.pdf". */
    resume: string;
}

export type AboutInput = AboutContent;
export type { Stat };

export interface TrackInput {
    slug: string;
    title: string;
    layout: TrackLayout;
    room?: TrackRoom;
    tagline?: string;
    summary?: string;
    /** What one entry is called. Defaults by layout: project, gallery, note. */
    noun?: string;
    nounPlural?: string;
    offers?: (Omit<Offer, "includes" | "price"> & { includes?: string[]; price?: string })[];
    process?: ProcessStep[];
    faqs?: Faq[];
    /** true takes the track, and everything in it, off the site. */
    hidden?: boolean;
}

export interface TestimonialInput {
    quote: string;
    author: string;
    attribution: string;
    /** The track page it shows on. */
    track: string;
    /** Optional: the slug of the project it is about, to link to it. */
    workSlug?: string;
}

export interface ProjectInput {
    slug: string;
    /** The slug of a track with layout "work". */
    track: string;
    title: string;
    shortTitle?: string;
    kind?: string;
    basis?: Project["basis"];
    client?: string;
    role?: string;
    outcome?: string;
    metrics?: Metric[];
    description: string;
    longDescription?: string;
    cover?: ImageInput;
    gallery?: ImageInput[];
    tech?: string[];
    features?: string[];
    github?: string;
    demo?: string | null;
    featured?: boolean;
    /** Optional Markdown: a longer case study under the overview. */
    body?: string;
    hidden?: boolean;
}

export interface GalleryInput {
    slug: string;
    /** The slug of a track with layout "gallery". */
    track: string;
    title: string;
    location?: string;
    /** When it was shot, as "2026-03" or "2026-03-14". */
    shotAt?: string;
    summary?: string;
    cover?: ImageInput;
    images: ImageInput[];
    featured?: boolean;
    hidden?: boolean;
}

export interface SkillGroupInput {
    category: string;
    items: string[];
    track?: string;
}

export type EducationInput = EducationEntry;
