import type { CSSProperties } from "react";

/**
 * A row of figures — the about page's "At a glance" and a case study's results,
 * which are the same object seen twice.
 *
 * IT IS A `<dl>`, AND THAT IS NOT INCIDENTAL. Term and value is exactly what
 * this is, and a screen reader announces the pair — "Open rate, 61%" — where a
 * grid of divs reads two unrelated fragments in a row. The about page already
 * had it right; the only risk in extracting was losing it on the way through.
 *
 * `note` is what separates a measurement from a boast, so it is rendered inside
 * the same `<dd>` as the figure rather than beside it: it is part of the value,
 * not a second value. Multiple `<dd>`s per `<dt>` would also be valid, but they
 * read as alternatives, which these are not.
 */
type Entry = { label: string; value: string; note?: string };

/**
 * Column counts are written out because Tailwind reads class names from source
 * — an interpolated `sm:grid-cols-${n}` produces no CSS at all.
 */
const COLUMNS: Record<number, string> = {
    1: "sm:grid-cols-1",
    2: "sm:grid-cols-2",
    3: "sm:grid-cols-3",
    4: "sm:grid-cols-4",
};

export default function Ledger({ items }: { items: Entry[] }) {
    if (items.length === 0) return null;

    // Four is the ceiling: past that the figures shrink below the tier that
    // makes them read as figures, and a fifth number is usually one nobody
    // asked for. A value longer than a short figure ("Kathmandu") overflows a
    // quarter-width cell at figure-lg, so any such value drops the row to two.
    const longest = Math.max(...items.map((item) => item.value.length));
    const columns = COLUMNS[Math.min(items.length, longest > 6 ? 2 : 4)];
    // A word cannot wrap, so the longest one decides the phone layout (.ledger-grid).
    const longestWord = Math.max(...items.flatMap((item) => item.value.split(/\s+/)).map((word) => word.length));

    return (
        <dl
            className={`ledger-grid grid gap-x-6 gap-y-10 ${columns}`}
            style={{ "--ledger-word": longestWord } as CSSProperties}
        >
            {items.map((item, i) => (
                <div key={item.label} data-reveal data-reveal-delay={String(i * 60)}>
                    <dt className="label">{item.label}</dt>
                    <dd className="mt-2">
                        <span className="figure-lg block">{item.value}</span>
                        {item.note && <span className="caption mt-1.5 block">{item.note}</span>}
                    </dd>
                </div>
            ))}
        </dl>
    );
}
