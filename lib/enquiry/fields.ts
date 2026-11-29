/**
 * What the enquiry form asks, per discipline.
 *
 * A TypeScript manifest rather than a CMS type, and the argument is stronger
 * here than "one editor, deploys by pushing". `sanity/types.check.ts` exists to
 * stop query shapes and app types drifting apart; a CMS-authored form has a
 * shape TypeGen can describe and a validator cannot consume, so it would be the
 * one part of this site with no compile-time bridge between content and code.
 * The server would have to validate structurally-but-never-semantically — it
 * could check that an answer is a string, never that it is one of the options
 * actually offered.
 *
 * Read by both the renderer and the Server Action, so a question added here is
 * asked, validated, stored and put in the fallback email by the same edit.
 *
 * Flip to the CMS if qualification questions start changing weekly.
 */

export type FieldKind = "text" | "email" | "textarea" | "select";

export interface EnquiryField {
    name: string;
    label: string;
    kind: FieldKind;
    required?: boolean;
    placeholder?: string;
    /** Sits under the field, in the caption tier. */
    help?: string;
    /**
     * What to say when a required field is left empty.
     *
     * Needed because several labels here are questions, and the obvious
     * template — label plus "is needed" — produced "What are you working on is
     * needed to reply to you." A message rendered under a field does not have
     * to name that field: `aria-describedby` already ties the two together, so
     * the sentence only has to be a sentence.
     */
    requiredMessage?: string;
    /** `select` only. The server rejects anything not on this list. */
    options?: readonly string[];
    maxLength?: number;
    /** Full width in the two-column grid. */
    wide?: boolean;
}

/**
 * Asked on every discipline. Kept minimal on purpose: every extra field costs
 * completions, and the only three answers that cannot be got any other way are
 * who you are, how to reply, and what you want.
 */
const COMMON_FIELDS: readonly EnquiryField[] = [
    {
        name: "name",
        label: "Your name",
        kind: "text",
        required: true,
        maxLength: 80,
    },
    {
        name: "email",
        label: "Email",
        kind: "email",
        required: true,
        maxLength: 120,
        placeholder: "you@example.com",
    },
];

const TIMING_OPTIONS = [
    "Ready to start",
    "Within a month",
    "This quarter",
    "Still planning",
] as const;

/**
 * Budget, asked as a sentence rather than as a set of bands.
 *
 * It was a select over six NPR bands, and the bands were the problem rather
 * than the control. A list of figures is the site quoting a price before the
 * enquirer has described the job: the first band anchors anyone who would have
 * said more, the top band tells anyone above it that they are off the end of
 * the scale, and both halves are decided before a single sentence about the
 * work has been read. Naming one currency in the options did the same thing to
 * geography — the escape hatch for "paying in another currency" existed only
 * because the list had already assumed one.
 *
 * Free text costs the tidy, groupable answer a select gives, and that is the
 * trade being made deliberately: an enquirer who writes "around 2 lakh, but
 * it depends what the second phase needs" has said something no band could
 * carry. These arrive a handful a month and are read by a person, not counted.
 *
 * Optional, and left genuinely optional. "Not sure yet" was the first option
 * of the old select because it is the honest answer to most first enquiries;
 * an empty field says the same thing without making anyone pick it.
 */
const BUDGET: EnquiryField = {
    name: "budget",
    label: "Budget",
    kind: "text",
    maxLength: 80,
    placeholder: "A rough range is fine",
};

const TIMING: EnquiryField = {
    name: "timing",
    label: "Timing",
    kind: "select",
    options: TIMING_OPTIONS,
};

/**
 * Per-discipline questions, keyed by track slug.
 *
 * `default` is what an unlisted track asks — including any track added in the
 * Studio tomorrow, which is the case that matters, since creating a discipline
 * here is a content operation and must not require a deploy to get a working
 * form.
 */
const BY_TRACK: Record<string, readonly EnquiryField[]> = {
    default: [BUDGET, TIMING],
    photography: [
        {
            name: "occasion",
            label: "What's the shoot",
            kind: "text",
            maxLength: 120,
            placeholder: "Product set, portraits, an event…",
        },
        {
            name: "place",
            label: "Where and when",
            kind: "text",
            maxLength: 120,
            placeholder: "Kathmandu, late March",
        },
        BUDGET,
    ],
};

/** The last field on every form, so the message sits above the send button. */
const MESSAGE: EnquiryField = {
    name: "message",
    label: "What are you working on",
    kind: "textarea",
    required: true,
    maxLength: 2000,
    wide: true,
    help: "Rough is fine. What it is, what you have already, and what would count as it having worked.",
    requiredMessage: "A line or two here is the whole point — tell me what you need.",
};

/**
 * Every field one discipline's form renders, in order.
 *
 * `Object.hasOwn`, not a bare lookup, and not `??`. A plain object inherits
 * from `Object.prototype`, so `BY_TRACK["constructor"]` returns a FUNCTION —
 * truthy, so `??` never fires — and spreading a function throws "not
 * iterable". That is reachable today rather than in theory: the track slug
 * rule accepts `constructor`, `tostring` and `valueof`, so a discipline
 * slugged any of them would crash both this action and the client render of
 * its own form.
 */
export function fieldsFor(trackSlug: string): EnquiryField[] {
    const extra = Object.hasOwn(BY_TRACK, trackSlug) ? BY_TRACK[trackSlug] : BY_TRACK.default;
    return [...COMMON_FIELDS, ...extra, MESSAGE];
}

/**
 * Whether a submitted slug names a question set we know.
 *
 * Exported as a predicate rather than exporting `BY_TRACK` itself, so the
 * guard and the lookup it guards stay in one file and cannot drift apart.
 *
 * It is safe for the server to take the question set from a submitted slug it
 * cannot resolve, because every REQUIRED field lives in `COMMON_FIELDS` and
 * `MESSAGE`: a slug can only ever make validation stricter, never looser.
 */
export function isKnownTrack(trackSlug: string): boolean {
    return Object.hasOwn(BY_TRACK, trackSlug);
}

/**
 * The honeypot: a field a person never sees and a naive script fills in.
 *
 * DO NOT give it a name or a label containing a real word. It was called
 * `company_website` with a visible "Company website" label, and Chrome's
 * address autofill matched its COMPANY_NAME heuristic on the substring
 * "company" — in the name, the id and the label at once. Neither guard on the
 * field stops that: Chrome has ignored `autocomplete="off"` for address
 * autofill since 2015, and its visibility test reads the input's OWN layout
 * box, which is a normal-sized box because the clipping lives on the parent.
 *
 * So a visitor with a saved business profile — precisely the visitor most
 * likely to be a real client — picked their details from the dropdown, filled
 * the honeypot without seeing it, and got a thank-you for an enquiry that was
 * thrown away. `hp_ref` matches no autofill heuristic in any engine, and the
 * label is gone entirely: it sat inside an `aria-hidden` wrapper, so it was
 * announced to nobody and existed only as bait.
 *
 * It also has to stay out of `fieldsFor`, so no renderer can draw it as a real
 * field by accident.
 */
export const HONEYPOT = "hp_ref";

/** Name of the hidden input carrying when the form was drawn. */
export const STARTED_AT = "started_at";

/** A submission faster than this was not typed by a person. */
export const MIN_SECONDS = 3;

/**
 * The consent copy, stored verbatim on every lead alongside its id and the date
 * of the submission.
 *
 * NO LONGER RENDERED. It used to sit above the send button; it was cut from the
 * form as extra text a visitor had to read past to reach the send. The record
 * is still written on every lead, which keeps the history unbroken, but from
 * this point it documents the policy rather than a sentence someone was shown.
 *
 * This is the one decision in the whole enquiry system that cannot be
 * retrofitted. A field can be added to old documents; what a form said in
 * September cannot be discovered later. Without the record, addresses collected
 * now are not legitimately importable into an email platform later, which would
 * quietly waste the entire collection period.
 *
 * CHANGE THE ID WHENEVER THE TEXT CHANGES. Two different sentences under one id
 * is the same as having stored neither.
 */
export const CONSENT = {
    id: "enquiry-2026-09",
    text: "I'll use what you send here to reply to you about this enquiry, and for nothing else — no list, no sharing. Ask me to delete it any time.",
} as const;
