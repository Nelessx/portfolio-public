import type { ReactNode } from "react";

/** Vertical interval between major blocks.
 *
 * Two values, not one. Every interval on every route used to be the identical
 * 64/96px, so the page had no way to say "a new part starts here" as opposed to
 * "the next section". The long beat is reserved for the one or two places on a
 * page where the subject actually changes — text giving way to images, the
 * argument giving way to the evidence. Ratio 1.75:1 mobile, 1.67:1 desktop.
 */
const BEAT = {
    short: "pt-20 md:pt-32",
    long: "pt-28 md:pt-40",
    /** No top padding at all — for the one section on a page that opens on
     *  its own rule instead of following another section. Never reach for
     *  `!pt-0` to get the same effect: on the home page's first section that
     *  `!important` utility would beat the unlayered reduced-motion padding
     *  rule on `.index-after-hero` in globals.css, and the label would sit
     *  under the hero's dark tail in light theme. */
    none: "",
} as const;

/**
 * The section primitive.
 *
 * The layout it produces is a marginal column beside a content column, rather
 * than a full-width header stacked above one.
 *
 * That change is the point. The previous version put the label in a strip
 * across the whole measure and the content in a twelve-column grid holding a
 * single child at `col-start-4` — which is `margin-left: 25%` written in twelve
 * parts. It allocated nothing and related nothing: the left quarter was emptied
 * on every section of every page and never carried anything, while the label
 * above it cost a whole vertical step. Six sections, six identical stacks, two
 * left edges alternating down the page.
 *
 * Putting the label into that quarter uses the space, removes the step, and
 * gives the page its first real horizontal relationship — the label and the
 * text it names now sit on the same line rather than in sequence.
 */
export function Section({
    id,
    label,
    meta,
    aside,
    children,
    className = "",
    beat = "short",
}: {
    /** An anchor target, for a section another part of the page links down to.
     *  Left undefined everywhere else, and React omits the attribute entirely
     *  then — so no existing call site's markup changes. */
    id?: string;
    label?: string;
    meta?: ReactNode;
    /** A short line under the label and meta — the home page uses it for a
     *  track's own tagline, so a chapter still says what it names even
     *  though the Index it used to sit in is gone. */
    aside?: ReactNode;
    children: ReactNode;
    className?: string;
    beat?: keyof typeof BEAT;
}) {
    return (
        <section id={id} className={`${BEAT[beat]} ${className}`}>
            {label && (
                /* The rule is its own element rather than a border on the row
                   below, so it can draw itself in from the left as the section
                   enters. A border cannot be transformed without transforming
                   the content it belongs to. */
                <span
                    data-reveal="rule"
                    aria-hidden="true"
                    className="rule origin-left"
                />
            )}

            {/* The name sits a full --space-md under its rule, not 16px: at
                16px the rule read as underlining the text below it rather
                than as the edge of the section above. The content column
                starts on the same line, so name and text still pair. */}
            <div className="grid gap-x-8 gap-y-8 md:grid-cols-12">
                {label && (
                    <div
                        data-reveal
                        data-reveal-delay="90"
                        className="section-rail pt-[var(--space-md)] md:sticky md:top-28 md:col-span-3 md:self-start md:pr-4"
                    >
                        <h2 className="section-title">{label}</h2>
                        {meta && <p className="label mt-3">{meta}</p>}
                        {aside && (
                            <div className="mt-5 text-sm leading-relaxed text-muted">{aside}</div>
                        )}
                    </div>
                )}

                {/* min-w-0: a grid item's default min-width is auto — "at
                    least as wide as its content" — which every other
                    section's text or image content shrinks under with no
                    visible effect, and which the home page's photo strip
                    (non-wrapping flex content) hit directly: below md, with
                    no explicit column count, the single implicit track
                    grew to fit it instead of the item shrinking to the
                    track, and the page gained a horizontal scrollbar. */}
                <div className="min-w-0 md:col-span-9 md:col-start-4 md:pt-[var(--space-md)]">
                    {children}
                </div>
            </div>
        </section>
    );
}

/**
 * A home-page chapter: Section's rail, with a name that carries it.
 *
 * The same pairing as every inner section — the name in the left quarter,
 * the work beside it — but the name is set as a chapter title (30 → 40px,
 * light) rather than a section title, with its count, one line and one link
 * under it, and the rail stays in view while the work scrolls past. That is
 * what the live site's version lacked: its name was 11px mono, the same as
 * the metadata, so the quarter it sat in read as empty.
 *
 * The rail sits beside the work from `lg`, not `md`. At 768 a quarter is
 * 149px, narrower than "Development" at any size that reads as a chapter
 * name; below 1024 the rail stacks above the work instead.
 *
 * The name's cap line and the first image's top edge are the same line
 * (`text-box` trim on `.chapter-title`), so name and work start together.
 *
 * `count` is shown as a footnote figure and read out as `countLabel`, so a
 * screen reader hears "Development, 8 projects", not "Development 8".
 */
export function Chapter({
    title,
    count,
    countLabel,
    aside,
    action,
    children,
    className = "",
    beat = "long",
}: {
    title: string;
    count?: number;
    countLabel?: string;
    aside?: ReactNode;
    action?: ReactNode;
    children: ReactNode;
    className?: string;
    beat?: keyof typeof BEAT;
}) {
    return (
        <section className={`${BEAT[beat]} ${className}`}>
            <span data-reveal="rule" aria-hidden="true" className="rule origin-left" />

            <div className="grid gap-x-8 gap-y-[var(--space-lg)] pt-[var(--space-md)] lg:grid-cols-12">
                <div
                    data-reveal
                    data-reveal-delay="90"
                    className="section-rail lg:sticky lg:top-28 lg:col-span-3 lg:self-start"
                >
                    <h2 className="chapter-title">
                        {title}
                        {count !== undefined && (
                            <>
                                <sup aria-hidden="true" className="title-count">
                                    {count}
                                </sup>
                                {countLabel && <span className="sr-only">, {countLabel}</span>}
                            </>
                        )}
                    </h2>
                    {aside && <div className="rail-line mt-[var(--space-sm)]">{aside}</div>}
                    {action && <div className="mt-[var(--space-xs)]">{action}</div>}
                </div>

                {/* min-w-0 for the photo strip — see Section. */}
                <div className="min-w-0 lg:col-span-9 lg:col-start-4">{children}</div>
            </div>
        </section>
    );
}

/**
 * Kept for the sections whose content is a full-measure grid, where an inset
 * content column would fight the grid's own alignment.
 */
export function SectionHeader({
    label,
    meta,
    className = "",
}: {
    label: string;
    meta?: ReactNode;
    className?: string;
}) {
    return (
        <div className={className}>
            <span
                data-reveal="rule"
                aria-hidden="true"
                className="rule origin-left"
            />
            <div
                data-reveal
                data-reveal-delay="90"
                className="flex items-baseline justify-between gap-4 pt-[var(--space-md)]"
            >
                <h2 className="section-title">{label}</h2>
                {meta && <span className="label text-right">{meta}</span>}
            </div>
        </div>
    );
}

/**
 * Shown where content will go but has not been added yet.
 *
 * Built as a ledger — the same object the home index is, simply unfilled —
 * rather than as a message in a dashed box. With two of three tracks empty and
 * staying empty until they are written, this is the single most-viewed screen
 * on the site, so it has to be a designed page rather than an apology. It was
 * previously the only centred text and the only dashed border anywhere, which
 * made the screen a half-finished site shows most often look like the one
 * screen somebody else had designed.
 *
 * The quiet rows are held back with a colour token, never with `opacity`:
 * opacity creates a group, so a child cannot exceed its parent, and the live
 * copy in row 01 would be dragged below the 4.5:1 floor along with everything
 * around it.
 *
 * The action no longer offers to send the visitor back to the index they just
 * came from. They chose this page; the useful thing to offer is a way to ask
 * about the work, not the exit.
 */
export function EmptyState({
    title,
    body,
    action,
}: {
    title: string;
    body: string;
    action?: ReactNode;
}) {
    return (
        <div>
            <span
                data-reveal="rule"
                aria-hidden="true"
                className="rule origin-left"
            />

            <div
                data-reveal
                className="groove-b flex min-h-[5.5rem] flex-col gap-4 py-8 md:flex-row md:items-baseline md:gap-8 md:py-10"
            >
                <span className="label shrink-0 md:w-8">01</span>
                <div>
                    <h2 className="display-md text-balance text-fg">{title}</h2>
                    <p className="lede lede-measure mt-3">{body}</p>
                    {action && <div className="mt-7">{action}</div>}
                </div>
            </div>

            {/* The remaining rows are furniture: they say the page has a shape
                waiting to be filled, without claiming content exists. */}
            {["02", "03", "04", "05"].map((n, i) => (
                <div
                    key={n}
                    aria-hidden="true"
                    data-reveal
                    data-reveal-delay={String(80 + i * 70)}
                    className="groove-b flex min-h-14 items-center"
                >
                    <span className="label text-faint">{n}</span>
                </div>
            ))}
        </div>
    );
}
