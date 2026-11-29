import type { ContentImage, Project } from "./content/types";

/**
 * Pure selection logic for the home page's Development and Photography
 * chapters (docs/home-redesign-plan.md). Nothing here touches the network —
 * both functions take content the page has already fetched and decide what
 * to show and in what shape, so they can be checked against real content
 * without a browser.
 */

export interface WorkPlan {
    /** The first written-up project, shown large with its own screenshot. */
    lead: Project | null;
    /** The next few, shown as image rows. */
    rows: Project[];
    /** Everything else, shown as text-only rows — never a placeholder frame. */
    plain: Project[];
}

const hasOutcome = (project: Project) =>
    Boolean(project.outcome?.trim()) || Boolean(project.metrics && project.metrics.length > 0);

/**
 * What the Development chapter shows, from whatever is actually published.
 * Studio order (featured first, then `order`) is kept throughout — this only
 * filters and slices it.
 *
 * A project needs a cover AND an outcome or a metric to lead or get an image
 * row; a text row asks for neither. If nothing clears that bar (a brand-new
 * track with covers but no outcomes yet), the bar drops to "has a cover" and
 * the row text falls back to `description` — see `projectText`.
 */
export function planWork(projects: Project[]): WorkPlan {
    let pool = projects.filter((project) => project.cover && hasOutcome(project));
    if (pool.length === 0) pool = projects.filter((project) => project.cover);

    const lead = pool[0] ?? null;
    const rows = pool.slice(1, 4);

    const shown = new Set(
        [lead, ...rows].filter((project): project is Project => Boolean(project)).map((project) => project.slug),
    );
    const plain = projects.filter((project) => !shown.has(project.slug)).slice(0, lead ? 4 : 6);

    return { lead, rows, plain };
}

/** A project's own outcome, or its description when it has none. */
export function projectText(project: Project): string {
    return project.outcome?.trim() || project.description;
}

/**
 * Splits off the first sentence, so a phone-width row can show a claim and
 * hide the rest. Falls back to the whole string when no sentence boundary is
 * found.
 */
export function leadSentence(text: string): { first: string; rest: string } {
    const match = text.match(/^(.+?[.!?])(\s+|$)([\s\S]*)$/);
    if (!match) return { first: text, rest: "" };
    return { first: match[1], rest: match[3] };
}

/** Width over height, or a 4:3 guess for an asset with no recorded size — the
 *  same fallback the photo set page's viewer uses. */
export function photoRatio(image: ContentImage): number {
    return image.width && image.height ? image.width / image.height : 4 / 3;
}

export interface PhotoPick {
    image: ContentImage;
    /** 1-based position in the set, for "#photo-N" and the accessible name. */
    index: number;
    total: number;
}

/**
 * Spreads `count` picks evenly across a set by position, rather than taking
 * the first N — so a strip shows the range of a set instead of whatever was
 * uploaded first.
 */
export function pickPhotos(images: ContentImage[], count: number): PhotoPick[] {
    const n = images.length;
    if (n === 0) return [];
    const m = Math.min(count, n);
    const indices = new Set<number>();
    for (let j = 0; j < m; j++) {
        indices.add(m === 1 ? 0 : Math.round((j * (n - 1)) / (m - 1)));
    }
    return [...indices].sort((a, b) => a - b).map((i) => ({ image: images[i], index: i + 1, total: n }));
}

/**
 * Splits picks into two rows of the same height: the split point where the
 * two sides' aspect-ratio sums differ least, so a row of portraits never
 * dwarfs a row of landscapes. Under 4 picks, everything stays in one row —
 * there is not enough to balance.
 */
export function balanceRows(picks: PhotoPick[]): PhotoPick[][] {
    if (picks.length === 0) return [];
    if (picks.length < 4) return [picks];

    const ratios = picks.map((pick) => photoRatio(pick.image));
    const total = ratios.reduce((sum, r) => sum + r, 0);

    let best = { at: 1, diff: Infinity };
    let running = 0;
    for (let i = 1; i < picks.length; i++) {
        running += ratios[i - 1];
        const diff = Math.abs(running - (total - running));
        if (diff < best.diff) best = { at: i, diff };
    }
    return [picks.slice(0, best.at), picks.slice(best.at)];
}
