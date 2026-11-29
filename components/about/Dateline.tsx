import LocalClock from "@/components/LocalClock";
import type { SiteSettings } from "@/lib/content/types";

/**
 * What the Background section's margin carries.
 *
 * Every `Section` on this page used to leave a 260px column holding one 11px
 * label and nothing else. This is the one thing a margin is actually for: the
 * facts about the writer that the three paragraphs beside it never state —
 * the hour where he is, the place, and what he is.
 *
 * Deliberately ranked BELOW /contact's plate: 18px in a margin, not 44px on a
 * pinned panel. Same material, different weight, so the two pages read as
 * related rather than as the same page twice.
 */
export default function Dateline({
    settings,
    dateline,
}: {
    settings: SiteSettings;
    dateline: string;
}) {
    return (
        <>
            {/* Clock first, not under a label: LocalClock renders nothing on
                the server by design, so a label-first layout would leave a
                visitor without JS a heading over an empty slot. min-h reserves
                exactly one figure-md line box, so nothing moves when the time
                arrives. */}
            <p className="figure-md min-h-[1.4em]">
                <LocalClock />
            </p>
            {dateline && <p className="label mt-1">{dateline}</p>}
            {settings.roles.length > 0 && (
                <p className="groove-t mt-5 flex flex-wrap gap-x-2 gap-y-1 pt-5">
                    {settings.roles.map((role) => (
                        <span key={role} className="tag">
                            {role}
                        </span>
                    ))}
                </p>
            )}
        </>
    );
}
