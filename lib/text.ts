/** Joins a list the way a sentence would: "A, B, and C". */
export function formatList(items: string[]): string {
    if (items.length === 0) return "";
    if (items.length === 1) return items[0];
    if (items.length === 2) return `${items[0]} and ${items[1]}`;
    return `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`;
}

/** "12 projects" / "1 project" — the counts under each track. */
export function pluralise(count: number, singular: string, plural = `${singular}s`): string {
    return `${count} ${count === 1 ? singular : plural}`;
}

/**
 * How a piece of work came about, in words a reader recognises.
 *
 * The stored values are lowercase keys so they survive being renamed in the
 * copy; this is the only place the reader-facing wording lives. Returns null
 * for anything unset — documents written before the field existed have no
 * value, and a chip with no label is worse than no chip.
 */
const BASIS_LABEL: Record<string, string> = {
    client: "Client work",
    spec: "Spec work",
    teardown: "Teardown",
    personal: "Personal",
    team: "Team project",
    collaboration: "Collaboration",
};

export function basisLabel(basis: string | null | undefined): string | null {
    return basis ? (BASIS_LABEL[basis] ?? null) : null;
}

/**
 * What to print in a cover frame that has no image yet.
 *
 * `shortTitle` became optional when the disciplines expanded, and `Cover`
 * requires the prop — so without a single fallback the placeholder silently
 * renders empty. TypeScript does not catch it: the app type says `string |
 * undefined` while Sanity actually sends `null`, and both are simply falsy
 * here.
 */
export function coverLabel(shortTitle: string | null | undefined, title: string): string {
    return shortTitle?.trim() || title.slice(0, 2).toUpperCase();
}

/**
 * "We Go Unplanned — Link-in-Bio" -> { name: "We Go Unplanned", descriptor:
 * "Link-in-Bio" }. Splits on the first " — " only, so a title with none
 * returns the whole string as the name — the home page's work chapter needs
 * this to set the name as a link and the descriptor as muted text beside it,
 * without breaking the line before the dash.
 */
export function splitTitle(title: string): { name: string; descriptor: string | null } {
    const at = title.indexOf(" — ");
    if (at === -1) return { name: title, descriptor: null };
    return { name: title.slice(0, at), descriptor: title.slice(at + 3) };
}

/**
 * The "a .NET & full-stack developer and photographer" half of a closing
 * line — the same a/an choice and mid-word lowercasing /about's "Currently"
 * section already does, factored out so the home page's closing section can
 * build the identical phrase without copying the regex twice.
 */
export function availabilityPhrase(roles: string[]): { article: "a" | "an"; text: string } {
    const lowered = roles.map((role) => role.replace(/\b[A-Z](?=[a-z])/g, (c) => c.toLowerCase()));
    const text = formatList(lowered);
    return { article: /^[aeiou]/i.test(text) ? "an" : "a", text };
}

