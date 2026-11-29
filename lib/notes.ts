/**
 * What a note page needs to know about a note's body before it renders it:
 * its sections, for the "On this page" list, and how long it takes to read.
 *
 * The body is Portable Text as stored — an array of blocks — read here
 * defensively, because it arrives untyped from the CMS.
 */

interface Span {
    _type?: string;
    text?: string;
}

interface Block {
    _type?: string;
    _key?: string;
    style?: string;
    children?: Span[];
    code?: string;
}

const isBlock = (value: unknown): value is Block => typeof value === "object" && value !== null;

/** A block's plain text, the way a reader sees it. */
export function blockText(block: Block): string {
    return (block.children ?? []).map((span) => span.text ?? "").join("");
}

/** "Batches, not totals" -> "batches-not-totals". */
export function slugify(text: string): string {
    return text
        .toLowerCase()
        .normalize("NFKD")
        .replace(/[̀-ͯ]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
}

export interface NoteHeading {
    /** The block's own key, so the renderer can find the id for a heading. */
    key: string;
    /** The anchor: unique within the note, readable in a shared link. */
    id: string;
    text: string;
}

/**
 * The note's sections: every Heading (h2) block, in order, each with an id.
 * Two sections with the same name get "-2", "-3" so every anchor still lands.
 * Subheadings (h3) are left out — the list is a map of the note, not an index.
 */
export function noteHeadings(body: unknown[] | undefined): NoteHeading[] {
    const seen = new Map<string, number>();
    const headings: NoteHeading[] = [];
    for (const block of body ?? []) {
        if (!isBlock(block) || block._type !== "block" || block.style !== "h2" || !block._key) continue;
        const text = blockText(block).trim();
        if (!text) continue;
        const base = slugify(text) || "section";
        const count = (seen.get(base) ?? 0) + 1;
        seen.set(base, count);
        headings.push({ key: block._key, id: count === 1 ? base : `${base}-${count}`, text });
    }
    return headings;
}

/**
 * Minutes to read, rounded, never less than one. 200 words a minute for
 * prose; code counts by line, at the same pace as a short sentence, because
 * a reader slows down for it rather than skipping it.
 */
export function readingMinutes(body: unknown[] | undefined): number {
    let words = 0;
    for (const block of body ?? []) {
        if (!isBlock(block)) continue;
        if (block._type === "block") words += blockText(block).split(/\s+/).filter(Boolean).length;
        else if (block._type === "codeBlock" && block.code) words += block.code.split("\n").length * 5;
    }
    return Math.max(1, Math.round(words / 200));
}
