import type { CSSProperties, ReactNode } from "react";

/**
 * Splits a line into words so each can rise out of its own mask.
 *
 * The reveal itself needs no library: the split is markup, the stagger is a
 * `transition-delay` computed from an index custom property, and the trigger is
 * the IntersectionObserver this site already runs. The split happens on the
 * server, so there is no frame where the headline is one block and the next
 * where it is fragments.
 *
 * ACCESSIBILITY. The real string is rendered once, visually hidden, and the
 * visible pieces are hidden from assistive technology. An earlier version put
 * `aria-label` on the wrapping span instead — which is invalid: a bare span has
 * the implicit role `generic`, and ARIA forbids naming a generic element. A
 * browser that honours that rule would have dropped the label, and since every
 * piece of visible text inside is `aria-hidden`, the heading would have had no
 * accessible name at all. A real text node cannot be ignored.
 *
 * Without JS the `.js` class never lands and every word simply sits at rest.
 */
export default function SplitText({
    text,
    className = "",
    delay = 0,
    stop,
}: {
    text: string;
    className?: string;
    /** Milliseconds before the first word moves, for sequencing against
     *  whatever sits above it. */
    delay?: number;
    /** Set in place of the line's closing full stop, inside the last word so
     *  it rises out of the same mask. Only the visible copy changes — the
     *  screen-reader copy keeps the plain full stop. */
    stop?: ReactNode;
}) {
    // Split on whitespace EXCEPT the non-breaking space. A plain `\s+` matches
    // U+00A0 and would re-emit it as an ordinary space, silently undoing the
    // one piece of typesetting an editor sets by hand — the bound pair in
    // something like "Nilesh Karn" or a figure and its unit.
    const words = (stop ? text.replace(/\.$/, "") : text)
        .split(/[^\S\u00a0]+/)
        .filter(Boolean);

    const copy = (layer = false) => (
        <span
            aria-hidden="true"
            className={layer ? `${className} split-stop-layer` : className}
            style={
                delay
                    ? ({ "--split-delay": `${delay}ms` } as CSSProperties)
                    : undefined
            }
        >
            {words.map((word, i) => (
                <span key={`${word}-${i}`}>
                    <span className="split-line">
                        <span
                            className="split-word"
                            style={{ "--i": i } as CSSProperties}
                        >
                            {word}
                            {i === words.length - 1 &&
                                stop &&
                                (layer ? stop : <span className="split-stop">.</span>)}
                        </span>
                    </span>
                    {i < words.length - 1 ? " " : null}
                </span>
            ))}
        </span>
    );

    return (
        <>
            <span className="sr-only">{text}</span>
            {copy()}
            {/* THE STOP GETS A LAYER OF ITS OWN. A headline can carry a filter
                — the hero's grain does — and a filter reaches every
                descendant, so a photograph set inside the line came out
                eroded into a smudge. Instead the line is set a second time on
                top, words hidden: same classes, so the same width, breaks and
                rise, and the only thing showing is `stop`. The copy beneath
                holds a transparent full stop so the two lines match. */}
            {stop && copy(true)}
        </>
    );
}
