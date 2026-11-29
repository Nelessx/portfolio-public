import type { SkillGroup } from "@/lib/content/types";

/**
 * The stack, in the header, at full measure.
 *
 * These documents have always existed and rendered on `/about` alone — so a
 * visitor who came to decide whether this person knows .NET landed on the one
 * page that never said. Full measure rather than a column beside the lede:
 * the Tools group holds six entries and wraps badly in anything narrower.
 *
 * NO COUNT IS PRINTED. The obvious `meta` here is "24 technologies", and it
 * would be a second source of truth for something the list itself states
 * completely — the about page's own count already disagrees with the payload.
 */
export default function StackStrip({ groups }: { groups: SkillGroup[] }) {
    const shown = groups.filter((group) => group.items.length > 0);
    if (shown.length === 0) return null;

    return (
        <dl
            data-reveal
            data-reveal-delay="200"
            className="groove-t mt-12 grid gap-y-3 pt-5 lg:grid-cols-5 lg:gap-x-8 lg:gap-y-0"
        >
            {shown.map((group) => (
                <div
                    key={group.category}
                    className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-x-4 lg:block"
                >
                    <dt className="label text-fg">{group.category}</dt>
                    {/* `.tag` draws its own trailing middle dot, so the run
                        separates itself and needs no delimiter here. */}
                    <dd className="flex flex-wrap gap-x-2 gap-y-1 lg:mt-2">
                        {group.items.map((item) => (
                            <span key={item} className="tag">
                                {item}
                            </span>
                        ))}
                    </dd>
                </div>
            ))}
        </dl>
    );
}
