import type { SkillGroup } from "@/lib/content/types";

/**
 * The five skill groups at the full measure.
 *
 * This is `components/work/StackStrip.tsx` with one difference: its
 * `groove-t mt-12 … pt-5` wrapper becomes a bare `mt-5`. That difference is
 * the whole component. StackStrip's groove IS a header's closing rule; here
 * `SectionHeader` has already drawn one, and two scored rules 48px apart with
 * an 11px label between them is noise.
 *
 * Five columns rather than the old two, which is what stops `Tools` sitting
 * alone in a last row — and no label column at all, which abolishes the empty
 * quarter rather than finding something to put in it.
 *
 * NO COUNT IS PRINTED. The page used to say "24 technologies" while
 * /development's identical array prints nothing and documents why; two pages
 * disagreeing about the length of one array is the bug, not the label.
 */
export default function StackSheet({ groups }: { groups: SkillGroup[] }) {
    const shown = groups.filter((group) => group.items.length > 0);
    if (shown.length === 0) return null;

    return (
        <dl data-reveal className="mt-8 grid gap-y-4 md:mt-10 lg:grid-cols-5 lg:gap-x-8 lg:gap-y-0">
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
