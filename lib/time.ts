/**
 * "UTC+05:45", from a timezone the CMS already holds.
 *
 * The offset is what turns a place name into a fact a reader can act on —
 * Kathmandu is one of three zones on a 45-minute boundary, and the number is
 * the part nobody can guess. Resolved at render rather than inside the ticking
 * clock because Asia/Kathmandu has no DST, so the value is permanently
 * correct; a zone WITH a DST rule would freeze at whichever offset was current
 * when the page was built, and this would have to move into `LocalClock`,
 * which re-reads its zone every second. An unresolvable zone returns null and
 * the caller falls back to the location alone.
 */
export function utcOffset(timeZone: string): string | null {
    try {
        const name = new Intl.DateTimeFormat("en-GB", { timeZone, timeZoneName: "longOffset" })
            .formatToParts(new Date())
            .find((part) => part.type === "timeZoneName")?.value;
        return name ? name.replace("GMT", "UTC") : null;
    } catch {
        return null;
    }
}
