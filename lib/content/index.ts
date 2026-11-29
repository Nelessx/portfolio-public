import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

import { galleries as galleryInputs } from "@/content/galleries";
import { projects as projectInputs } from "@/content/projects";
import { about, education, site, skills } from "@/content/site";
import { testimonials as testimonialInputs, tracks as trackInputs } from "@/content/tracks";

import { toContentImage, toContentImages } from "./images";
import type { GalleryInput, ProjectInput, TrackInput } from "./input";
import { markdownToBlocks, parseFrontmatter, type Block } from "./markdown";
import type {
    AboutContent,
    EducationEntry,
    Gallery,
    Post,
    Project,
    SiteSettings,
    SkillGroup,
    Testimonial,
    Track,
    TrackDetail,
    TrackItem,
} from "./types";

/**
 * The app's only content entry point.
 *
 * Everything comes from the files in `content/` at the root of the project:
 * site.ts, tracks.ts, projects.ts, galleries.ts, and one Markdown file per
 * note in content/notes/. Pages only ever call the functions below, so they
 * never learn where the content lives.
 */

/** Bodies arrive as Markdown; images inside them are resolved here. */
async function toBody(markdown: string | undefined): Promise<unknown[] | undefined> {
    if (!markdown?.trim()) return undefined;
    const blocks = markdownToBlocks(markdown);
    return Promise.all(
        blocks.map(async (block: Block) =>
            block._type === "richImage"
                ? { _type: "richImage", _key: block._key, image: await toContentImage(block) }
                : block,
        ),
    );
}

/** `featured` first, otherwise in the order they were written. */
function featuredFirst<T extends { featured?: boolean }>(items: T[]): T[] {
    return items
        .map((item, index) => ({ item, index }))
        .sort((a, b) => Number(Boolean(b.item.featured)) - Number(Boolean(a.item.featured)) || a.index - b.index)
        .map(({ item }) => item);
}

// ---- Site ----------------------------------------------------------------

export async function getSiteSettings(): Promise<SiteSettings> {
    const { portrait, ...rest } = site;
    return {
        ...rest,
        socials: [...rest.socials],
        roles: [...rest.roles],
        portrait: await toContentImage(portrait, site.name),
    };
}

export async function getAbout(): Promise<AboutContent> {
    return about;
}

// ---- Tracks --------------------------------------------------------------

/**
 * What one entry in a track is called, when the track does not say. It names
 * the ENTRY, not the medium: a gallery track's entries are galleries, each
 * holding many photographs.
 */
const DEFAULT_NOUN: Record<Track["layout"], [string, string]> = {
    work: ["project", "projects"],
    gallery: ["gallery", "galleries"],
    writing: ["note", "notes"],
};

/** A slug that can be one segment of a URL: lowercase words and hyphens. */
const ROUTABLE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function visibleTracks(): TrackInput[] {
    return trackInputs.filter((track) => !track.hidden && ROUTABLE.test(track.slug));
}

export async function getTracks(): Promise<Track[]> {
    const notes = await readNotes();
    return visibleTracks().map((track, order) => {
        const [fallback, fallbackPlural] = DEFAULT_NOUN[track.layout] ?? DEFAULT_NOUN.work;
        const noun = track.noun?.trim() || fallback;
        // The count agrees with what the track's page lists: one type, picked
        // by its layout.
        const count =
            track.layout === "gallery"
                ? visibleGalleries().filter((gallery) => gallery.track === track.slug).length
                : track.layout === "writing"
                  ? notes.filter((note) => note.trackSlug === track.slug).length
                  : visibleProjects().filter((project) => project.track === track.slug).length;
        return {
            slug: track.slug,
            title: track.title,
            layout: track.layout,
            room: track.room,
            tagline: track.tagline,
            summary: track.summary,
            noun,
            nounPlural: track.nounPlural?.trim() || (track.noun?.trim() ? `${noun}s` : fallbackPlural),
            order,
            count,
        };
    });
}

export async function getTrack(slug: string): Promise<Track | null> {
    const tracks = await getTracks();
    return tracks.find((track) => track.slug === slug) ?? null;
}

export async function getTrackSlugs(): Promise<string[]> {
    const tracks = await getTracks();
    return tracks.map((track) => track.slug);
}

/** What a track sells. Empty arrays when it sells nothing. */
export async function getTrackDetail(slug: string): Promise<TrackDetail> {
    const track = visibleTracks().find((entry) => entry.slug === slug);
    return {
        offers: (track?.offers ?? []).map((offer) => ({
            ...offer,
            includes: offer.includes ?? [],
            price: offer.price ?? "",
        })),
        process: track?.process ?? [],
        faqs: track?.faqs ?? [],
    };
}

export async function getTestimonials(trackSlug: string): Promise<Testimonial[]> {
    return testimonialInputs
        .filter((entry) => entry.track === trackSlug)
        .map((entry) => {
            const work = entry.workSlug ? visibleProjects().find((project) => project.slug === entry.workSlug) : undefined;
            return {
                quote: entry.quote,
                author: entry.author,
                attribution: entry.attribution,
                trackSlug: entry.track,
                workSlug: work?.slug,
                workTitle: work?.title,
            };
        });
}

// ---- Projects ------------------------------------------------------------

/** Only projects whose track exists and is shown, so every one has a URL. */
function visibleProjects(): ProjectInput[] {
    const tracks = new Set(visibleTracks().map((track) => track.slug));
    return featuredFirst(projectInputs.filter((project) => !project.hidden && tracks.has(project.track)));
}

async function toProject(input: ProjectInput): Promise<Project> {
    return {
        id: input.slug,
        slug: input.slug,
        title: input.title,
        shortTitle: input.shortTitle,
        kind: input.kind,
        basis: input.basis,
        client: input.client,
        role: input.role,
        outcome: input.outcome,
        metrics: input.metrics,
        description: input.description,
        longDescription: input.longDescription ?? "",
        cover: await toContentImage(input.cover, `${input.title} cover`),
        gallery: await toContentImages(input.gallery, `${input.title} screenshot`),
        tech: input.tech ?? [],
        features: input.features ?? [],
        github: input.github ?? "",
        demo: input.demo ?? null,
        featured: Boolean(input.featured),
        trackSlug: input.track,
    };
}

export async function getProjects(trackSlug?: string): Promise<Project[]> {
    const inputs = visibleProjects().filter((project) => !trackSlug || project.track === trackSlug);
    return Promise.all(inputs.map(toProject));
}

async function getProject(slug: string): Promise<(Project & { body?: unknown[] }) | null> {
    const input = visibleProjects().find((project) => project.slug === slug);
    if (!input) return null;
    return { ...(await toProject(input)), body: await toBody(input.body) };
}

// ---- Galleries -----------------------------------------------------------

function visibleGalleries(): GalleryInput[] {
    const tracks = new Set(visibleTracks().map((track) => track.slug));
    return featuredFirst(galleryInputs.filter((gallery) => !gallery.hidden && tracks.has(gallery.track)));
}

async function toGallery(input: GalleryInput): Promise<Gallery> {
    return {
        slug: input.slug,
        title: input.title,
        location: input.location,
        shotAt: input.shotAt,
        summary: input.summary,
        featured: input.featured,
        trackSlug: input.track,
        cover: await toContentImage(input.cover, `${input.title} cover`),
        images: await toContentImages(input.images, `${input.title} photograph`),
    };
}

export async function getGalleries(trackSlug: string): Promise<Gallery[]> {
    return Promise.all(visibleGalleries().filter((gallery) => gallery.track === trackSlug).map(toGallery));
}

async function getGallery(slug: string): Promise<Gallery | null> {
    const input = visibleGalleries().find((gallery) => gallery.slug === slug);
    return input ? toGallery(input) : null;
}

// ---- Notes ---------------------------------------------------------------

interface NoteFile {
    slug: string;
    trackSlug: string;
    title: string;
    excerpt: string;
    tags: string[];
    publishedAt: string;
    featured: boolean;
    cover?: string;
    coverAlt?: string;
    markdown: string;
}

const NOTES_DIR = path.join(process.cwd(), "content", "notes");

/**
 * Every note in content/notes/, newest first. The file name is the slug:
 * `my-first-note.md` is /{track}/my-first-note. Read fresh on each call, so
 * `npm run dev` shows an edit on the next reload.
 */
async function readNotes(): Promise<NoteFile[]> {
    let files: string[];
    try {
        files = (await readdir(NOTES_DIR)).filter((file) => file.endsWith(".md"));
    } catch {
        return [];
    }
    const tracks = new Set(visibleTracks().map((track) => track.slug));
    const notes = await Promise.all(
        files.map(async (file): Promise<NoteFile | null> => {
            const { data, body } = parseFrontmatter(await readFile(path.join(NOTES_DIR, file), "utf8"));
            const slug = file.replace(/\.md$/, "");
            const trackSlug = String(data.track ?? "notes");
            if (data.hidden === true || !ROUTABLE.test(slug) || !tracks.has(trackSlug)) return null;
            return {
                slug,
                trackSlug,
                title: String(data.title ?? slug),
                excerpt: String(data.excerpt ?? ""),
                tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
                publishedAt: String(data.publishedAt ?? ""),
                featured: data.featured === true,
                cover: typeof data.cover === "string" ? data.cover : undefined,
                coverAlt: typeof data.coverAlt === "string" ? data.coverAlt : undefined,
                markdown: body,
            };
        }),
    );
    return notes
        .filter((note): note is NoteFile => Boolean(note))
        .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

async function toPost(note: NoteFile): Promise<Post> {
    return {
        slug: note.slug,
        title: note.title,
        excerpt: note.excerpt,
        tags: note.tags,
        publishedAt: note.publishedAt,
        featured: note.featured,
        trackSlug: note.trackSlug,
        cover: note.cover
            ? await toContentImage({ src: note.cover, alt: note.coverAlt }, `${note.title} cover`)
            : undefined,
    };
}

export async function getPosts(trackSlug: string): Promise<Post[]> {
    const notes = await readNotes();
    return Promise.all(notes.filter((note) => note.trackSlug === trackSlug).map(toPost));
}

async function getPost(slug: string): Promise<(Post & { body?: unknown[] }) | null> {
    const note = (await readNotes()).find((entry) => entry.slug === slug);
    if (!note) return null;
    return { ...(await toPost(note)), body: await toBody(note.markdown) };
}

// ---- One URL, one item ---------------------------------------------------

/**
 * Resolves the one item a `/[track]/[slug]` URL points at, whatever kind it
 * is. The item must belong to that track, so nothing gets a second address.
 */
export async function resolveItem(trackSlug: string, slug: string) {
    const track = await getTrack(trackSlug);
    if (!track) return null;

    const [project, gallery, post] = await Promise.all([getProject(slug), getGallery(slug), getPost(slug)]);

    if (project?.trackSlug === trackSlug) return { track, kind: "project", project } as const;
    if (gallery?.trackSlug === trackSlug) return { track, kind: "gallery", gallery } as const;
    if (post?.trackSlug === trackSlug) return { track, kind: "post", post } as const;
    return null;
}

export async function getTrackItems(track: Track): Promise<TrackItem[]> {
    if (track.layout === "gallery") {
        const galleries = await getGalleries(track.slug);
        return galleries.map((gallery) => ({ type: "gallery" as const, ...gallery }));
    }
    if (track.layout === "writing") {
        const posts = await getPosts(track.slug);
        return posts.map((post) => ({ type: "post" as const, ...post }));
    }
    const projects = await getProjects(track.slug);
    return projects.map((project) => ({ type: "project" as const, ...project }));
}

/** Drives `generateStaticParams` for the detail routes, and the sitemap. */
export async function getItemSlugs(): Promise<{ slug: string; track: string; _updatedAt?: string }[]> {
    const notes = await readNotes();
    return [
        ...visibleProjects().map((project) => ({ slug: project.slug, track: project.track })),
        ...visibleGalleries().map((gallery) => ({ slug: gallery.slug, track: gallery.track })),
        ...notes.map((note) => ({ slug: note.slug, track: note.trackSlug })),
    ];
}

// ---- Supporting content --------------------------------------------------

export async function getSkillGroups(trackSlug?: string): Promise<SkillGroup[]> {
    const groups = skills.map((group) => ({ category: group.category, items: group.items, trackSlug: group.track }));
    return trackSlug ? groups.filter((group) => group.trackSlug === trackSlug) : groups;
}

export async function getEducation(): Promise<EducationEntry[]> {
    return education;
}
