import type { Offer, Project } from "./content/types";

/**
 * Pure ordering logic for the development ledger (docs/development-page-plan.md).
 * The sibling of `lib/home.ts`: no network, no React, so the order can be
 * checked against real content without a browser.
 */

/**
 * How much of a full build a `kind` represents. A desktop app outranks a
 * front-end piece because it carries its own data and lifecycle; it sits
 * under full-stack because it is one surface rather than two.
 */
const KIND_WEIGHT: Record<string, number> = {
    "full-stack": 3,
    "desktop app": 2,
    "front-end": 1,
    frontend: 1,
};

/** Sanity holds both "Front-end" and "Frontend". Fold them here rather than
 *  waiting for the Studio to agree with itself. */
function normaliseKind(kind?: string | null): string {
    return (kind ?? "").trim().toLowerCase();
}

const DOTNET = /^(\.net|c#|wpf|xaml|abp|entity framework|xunit|asp\.net)/i;

/** The stated specialism, so it breaks ties upward rather than being left to
 *  chance in an order that otherwise knows nothing about it. */
function isDotNet(project: Project): boolean {
    return project.tech.some((tech) => DOTNET.test(tech.trim()));
}

export interface WorkRanking {
    /** Has a screenshot — gets a full row. */
    full: Project[];
    /** Has none — gets a text row under its own sub-label. */
    compact: Project[];
}

/**
 * Splits the track into the two densities the page renders, and orders each.
 *
 * THE SPLIT IS ON `cover`, AND THAT IS THE POINT. A project with no screenshot
 * never reaches `<Cover>` at all, so the placeholder frame — 60px of grey
 * `display-lg` reading "Trio", "SNS", "Tasks", which is what this page used to
 * open on — is unreachable from here rather than restyled. Photography still
 * renders placeholders exactly as before, because nothing in `Cover` changed.
 *
 * Within a tier: how much was built, then the specialism, then the Studio's
 * own `featured` flag, then the order GROQ already returned. Deliberately NOT
 * `featured` first — that flag currently promotes the two projects with no
 * screenshot, which is how they came to lead the page.
 */
export function rankProjects(projects: Project[]): WorkRanking {
    const scored = projects.map((project, index) => ({
        project,
        index,
        weight: (KIND_WEIGHT[normaliseKind(project.kind)] ?? 0) + (project.basis === "client" ? 1 : 0),
        dotNet: isDotNet(project),
    }));

    const order = (a: (typeof scored)[number], b: (typeof scored)[number]) =>
        b.weight - a.weight ||
        Number(b.dotNet) - Number(a.dotNet) ||
        Number(b.project.featured) - Number(a.project.featured) ||
        a.index - b.index;

    return {
        full: scored.filter((s) => s.project.cover).sort(order).map((s) => s.project),
        compact: scored.filter((s) => !s.project.cover).sort(order).map((s) => s.project),
    };
}

/**
 * Which published offer a project is an example of.
 *
 * Matched against the offer names as fetched, not against a copy of them, so
 * renaming an offer in the Studio drops the line rather than leaving a label
 * that points at something no longer on the page. A desktop app is nothing
 * that is for sale here, so it returns null and shows no line at all.
 */
export function offerNameForKind(kind: string | undefined, offers: Offer[]): string | null {
    const want = normaliseKind(kind);
    const pattern = want === "full-stack" ? /web app/i : want.includes("front") ? /website/i : null;
    if (!pattern) return null;
    return offers.find((offer) => pattern.test(offer.name))?.name ?? null;
}

/** The reverse lookup: the strongest built example of one offer, for the
 *  link that rides beside it. */
export function exampleForOffer(offer: Offer, full: Project[], offers: Offer[]): Project | null {
    return full.find((project) => offerNameForKind(project.kind, offers) === offer.name) ?? null;
}

/*
 * NO FILTER CONTROL, DELIBERATELY.
 *
 * The obvious next move is a row of chips over the ledger — .NET, Full-stack,
 * Client. At eight projects it costs more than it returns: the only facet
 * anyone asks for is the stack, the stack strip in the header already answers
 * it without a click, and a control whose default state is a no-op teaches a
 * reader that the page was hiding something. Grouping by density and numbering
 * 01–08 gives the same triage with no interaction and no JavaScript.
 */
