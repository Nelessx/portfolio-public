import Link from "next/link";

import type { Faq, Offer, ProcessStep, Testimonial } from "@/lib/content/types";

/**
 * The four bands that turn a discipline's page into a page that can be hired.
 *
 * One file because they are one concern and are only ever used together, the
 * same way `Section.tsx` holds three. Each renders nothing when it has nothing,
 * so a track that sells nothing loses no space to an empty heading.
 *
 * They take their layout from the page rather than providing it: the track page
 * wraps each in a `<Section>`, exactly as `/about` wraps `<Ledger>`. That is
 * also what keeps them clear of the bug this phase was planned around — the
 * bands are siblings of `<TrackItems>` in the page, so the early return that
 * `TrackItems` makes at zero items cannot take the offer down with it. Two of
 * the three tracks on this site hold no items, so that is the common path.
 *
 * Everything here is written in tokens (`text-fg`, `text-muted`, `groove-b`),
 * never a literal colour, because these bands render inside `<Room>` on
 * photography and on any future paper track.
 */

/* ---------- Proof ------------------------------------------------------ */

/**
 * `<figure>` + `<blockquote>` + `<figcaption>`, and the attribution is outside
 * the quote on purpose: the HTML spec is explicit that attribution does not
 * belong inside `<blockquote>`, because it was not part of what the person
 * said.
 *
 * A quote linked to the work it is about is worth several that float free, so
 * the link renders whenever the reference was set.
 */
export function Proof({ items }: { items: Testimonial[] }) {
    if (items.length === 0) return null;

    return (
        <div data-reveal-stagger="70" className="space-y-12 md:space-y-16">
            {items.map((item, i) => (
                <figure key={`${item.author}-${i}`} data-reveal>
                    <blockquote className="lede lede-measure text-fg">
                        &ldquo;{item.quote}&rdquo;
                    </blockquote>
                    <figcaption className="groove-t mt-5 pt-4">
                        <span className="title-sm block">{item.author}</span>
                        <span className="caption mt-1 block">{item.attribution}</span>
                        {item.workSlug && item.workTitle && (
                            <Link
                                href={`/${item.trackSlug}/${item.workSlug}`}
                                className="link label-quiet mt-3 inline-block"
                            >
                                On {item.workTitle}
                            </Link>
                        )}
                    </figcaption>
                </figure>
            ))}
        </div>
    );
}

/* ---------- The offer -------------------------------------------------- */

/**
 * A grooved ledger rather than pricing cards.
 *
 * Cards would ask the reader to compare three things across a row and pick one,
 * which is the shape of a subscription page and the wrong shape for commissioned
 * work — there is usually one right answer and the page's job is to say which.
 * Rows read in order and let one sit above another without implying a tier.
 *
 * NO PRICE IS RENDERED. There used to be a figure opposite each name, and the
 * reasoning for it was sound in isolation — a published number qualifies the
 * enquiry before it arrives and spares both sides a call. What it could not do
 * is hold for two markets at once. The figures were in NPR because that is
 * where the work is, which quietly quoted the same number to a Kathmandu
 * business and to a foreign client whose budget for it is several times
 * larger, and anchored the conversation there before the scope had been
 * described.
 *
 * So the ledger now says what each offer IS and who it is FOR, and the figure
 * is settled in the reply, where it can account for the actual job. The price
 * field still exists in the Studio and still rides along on the query — it is
 * simply not published, which keeps restoring it a one-line change rather than
 * a content re-entry.
 */
export function Offers({ items }: { items: Offer[] }) {
    if (items.length === 0) return null;

    return (
        <div data-reveal-stagger="80">
            {items.map((offer, i) => (
                <article
                    key={`${offer.name}-${i}`}
                    data-reveal
                    className="groove-b py-10 first:pt-0 last:bg-none last:pb-0 md:py-12"
                >
                    {/* The two-column flex that used to sit here existed only
                        to put the price opposite the name and keep a long name
                        from pushing its figure onto a second line. With no
                        figure there is nothing to sit opposite, and a flex row
                        of one item is a heading with extra steps. */}
                    <h3 className="card-title">{offer.name}</h3>

                    <p className="prose-measure mt-3 text-base leading-[1.6] text-fg text-pretty">
                        <span className="label-quiet mr-2 align-[0.1em]">For</span>
                        {offer.audience}
                    </p>

                    {offer.summary && (
                        <p className="prose-measure mt-4 text-base leading-[1.75] text-muted">
                            {offer.summary}
                        </p>
                    )}

                    {offer.includes.length > 0 && (
                        <ul className="mt-7 space-y-3">
                            {offer.includes.map((line) => (
                                <li
                                    key={line}
                                    className="flex items-start gap-3 text-sm leading-[1.6] text-muted"
                                >
                                    <span className="mt-[0.6em] block h-px w-3 shrink-0 bg-line-strong" />
                                    {line}
                                </li>
                            ))}
                        </ul>
                    )}

                    {offer.turnaround && (
                        <p className="label-quiet mt-7">Turnaround — {offer.turnaround}</p>
                    )}
                </article>
            ))}
        </div>
    );
}

/* ---------- How it runs ------------------------------------------------ */

/**
 * The one numbered list on the site where the numbers carry information: a
 * process is a sequence, and the reader is working out what happens to them and
 * in what order.
 *
 * The number comes from the array position and nowhere else. A stored `order`
 * beside it would be a second source of truth that the Studio's own drag handle
 * contradicts the first time a step moves.
 *
 * `<ol>` rather than a `<div>` stack, with the visible number hidden from
 * assistive tech — the list already announces its own position, and a screen
 * reader saying "one, one, agree the shot list" is the marker read twice.
 */
export function Process({ steps }: { steps: ProcessStep[] }) {
    if (steps.length === 0) return null;

    return (
        <ol data-reveal-stagger="60">
            {steps.map((step, i) => (
                <li
                    key={`${step.title}-${i}`}
                    data-reveal
                    className="groove-b grid gap-2 py-8 first:pt-0 last:bg-none last:pb-0 md:grid-cols-[4rem_1fr] md:gap-6"
                >
                    <span aria-hidden="true" className="figure-lg text-faint">
                        {String(i + 1).padStart(2, "0")}
                    </span>
                    <div>
                        <h3 className="title-sm">{step.title}</h3>
                        {step.detail && (
                            <p className="prose-measure mt-2 text-sm leading-[1.7] text-muted">
                                {step.detail}
                            </p>
                        )}
                    </div>
                </li>
            ))}
        </ol>
    );
}

/* ---------- Questions -------------------------------------------------- */

/**
 * Each answer sits behind its question, and the question is the control.
 *
 * This band used to render every answer open, on the argument that an accordion
 * puts every objection on the page in full view and hides every answer behind a
 * click. What that reasoning missed is the shape of the band as it grew: eight
 * long answers stacked open is a wall, and a visitor scanning for the one
 * objection that is actually theirs has to read past seven that are not. Closed,
 * the whole set is legible at a glance and the click is spent only on the
 * question they came with.
 *
 * `<details>` RATHER THAN STATE. It needs no client boundary, so this file stays
 * a server component; it opens, closes and takes focus from the keyboard with no
 * script at all; and it is the one disclosure pattern a screen reader already
 * knows how to announce. An accordion built from buttons and `aria-expanded`
 * would be more code for less.
 *
 * The cost is the `<dl>`: question and answer really are a term and its
 * definition, and that pairing is what a screen reader used to announce.
 * `<summary>` carries the same information as a control, which is the trade
 * this makes — the pairing survives as structure, not as vocabulary.
 *
 * Only one thing here is optional: `::details-content` animates the open, and
 * where the browser has no such pseudo-element the panel simply appears. Nothing
 * about the disclosure depends on it.
 */
export function Faqs({ items }: { items: Faq[] }) {
    if (items.length === 0) return null;

    return (
        <div data-reveal-stagger="60">
            {items.map((item, i) => (
                <details key={`${item.question}-${i}`} data-reveal className="faq groove-b">
                    <summary className="faq-q">
                        <h3 className="title-sm">{item.question}</h3>
                        <span aria-hidden="true" className="faq-mark">
                            <svg
                                viewBox="0 0 16 16"
                                width="14"
                                height="14"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <path d="M4 6.5 8 10.5 12 6.5" />
                            </svg>
                        </span>
                    </summary>
                    <div className="faq-a">
                        <p className="prose-measure text-base leading-[1.75] text-muted">
                            {item.answer}
                        </p>
                    </div>
                </details>
            ))}
        </div>
    );
}
