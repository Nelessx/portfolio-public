/**
 * Turn a profile URL into a short display handle.
 *
 * Keeps the contact list readable without needing a second CMS field: adding a
 * social link in the Studio is enough, and the handle follows from its URL.
 */
export function handleFromUrl(href: string): string {
    try {
        const { hostname, pathname } = new URL(href);
        const segments = pathname.split("/").filter(Boolean);
        if (!segments.length) return hostname.replace(/^www\./, "");

        const last = segments[segments.length - 1];
        // GitHub-style profiles read best as @handle; deeper paths (LinkedIn's
        // /in/name) keep their leading segment for context.
        return segments.length === 1 ? `@${last}` : `${segments[0]}/${last}`;
    } catch {
        return href;
    }
}
