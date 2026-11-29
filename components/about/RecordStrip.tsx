import type { Stat } from "@/lib/content/types";

/**
 * The four facts, closing the masthead.
 *
 * Occupies the slot — and the reveal delay — that `StackStrip` occupies on
 * /development, so the two pages open on the same shape. It replaces a whole
 * "At a glance" `Section` that sat 900px down the page behind an empty label
 * column, which is why these figures were the last thing a reader met rather
 * than part of the introduction.
 *
 * `figure-md` rather than `Ledger`'s `figure-lg`, and that is the fix for
 * "MERN Stack & Dot Net" breaking as "Dot / Net": `Ledger` drops to two
 * columns whenever any value runs past six characters, which at 44px still
 * left a 20-character value wrapping mid-compound. At 18px it sets on one
 * line in a quarter-width cell, so the data moves to a tier where the rule
 * does not apply instead of the rule being loosened for everyone.
 */
export default function RecordStrip({ items }: { items: Stat[] }) {
    if (items.length === 0) return null;

    return (
        <dl
            data-reveal
            data-reveal-delay="200"
            className="groove-t mt-12 grid grid-cols-2 gap-x-6 gap-y-8 pt-5 lg:grid-cols-4 lg:gap-x-8"
        >
            {items.map((item) => (
                <div key={item.label}>
                    <dt className="label">{item.label}</dt>
                    <dd className="figure-md mt-2">{item.value}</dd>
                </div>
            ))}
        </dl>
    );
}
