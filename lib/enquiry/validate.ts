import { fieldsFor, HONEYPOT, MIN_SECONDS, STARTED_AT, type EnquiryField } from "./fields";

/**
 * Reads a submitted form against the manifest.
 *
 * Pure, and separate from the Server Action on purpose: the action does I/O
 * (writes a document, reads settings), and everything worth being sure about
 * here is a decision made from a `FormData` and nothing else.
 *
 * A Server Action is a POST endpoint reachable by anyone who can send the
 * request, not only by someone who loaded the page. Nothing rendered can be
 * trusted, so the manifest — not the markup — decides what a valid submission
 * is: which fields exist, which are required, how long they may be, and for a
 * select, which answers were actually offered.
 */

export interface Parsed {
    /** Trimmed answers, keyed by field name. Only fields in the manifest. */
    values: Record<string, string>;
    /** Per-field messages. UI copy, because the action's return is rendered. */
    errors: Record<string, string>;
    /**
     * Which automation checks fired. Empty for an ordinary submission.
     *
     * A LIST, not a verdict, and that distinction was bought the hard way. This
     * returned a single reason and the action treated any reason as proof, so
     * one heuristic tripping was enough to discard a message in silence. The
     * first real person to use the form was thrown away that way: Chrome's
     * autofill wrote into the honeypot, which a person cannot see and therefore
     * cannot avoid, and the site thanked them for an enquiry that no longer
     * existed.
     *
     * So the checks now report what they saw and nothing more. Whether one
     * signal is grounds for anything is a policy question, and it belongs in the
     * action next to the consequences, not in a validator.
     */
    signals: BotSignal[];
}

export type BotSignal = "honeypot" | "timing";

/**
 * Permissive on purpose. Anything close to RFC 5322 rejects real addresses,
 * and the only claim being made here is "this could be delivered to" — the
 * reply itself is the real test.
 */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function messageFor(field: EnquiryField, value: string): string | null {
    if (!value) {
        if (!field.required) return null;
        return field.requiredMessage ?? `${field.label} is needed to reply to you.`;
    }
    if (field.maxLength && value.length > field.maxLength) {
        return `That's longer than the ${field.maxLength} characters this field takes.`;
    }
    if (field.kind === "email" && !EMAIL.test(value)) {
        return "That email address doesn't look right — check it and try again.";
    }
    // A select whose answer was never offered is either a stale page or a
    // hand-made request. Either way the honest response is to ask again.
    if (field.kind === "select" && field.options && !field.options.includes(value)) {
        return "Pick one of the options listed.";
    }
    return null;
}

export function parseEnquiry(trackSlug: string, data: FormData): Parsed {
    const values: Record<string, string> = {};
    const errors: Record<string, string> = {};

    for (const field of fieldsFor(trackSlug)) {
        const raw = data.get(field.name);
        const value = typeof raw === "string" ? raw.trim() : "";
        const message = messageFor(field, value);
        if (message) errors[field.name] = message;
        if (value) values[field.name] = value;
    }

    const honeypot = data.get(HONEYPOT);
    const started = Number(data.get(STARTED_AT));

    // The timestamp is stamped by the VISITOR'S browser and compared here
    // against the SERVER'S clock, so this subtraction measures clock
    // disagreement as well as elapsed time. `elapsed >= 0` is what keeps that
    // from being a trap.
    //
    // Without it, a device whose clock runs fast — a desktop with a dead CMOS
    // battery, a phone with the time set by hand, a VM resumed from sleep —
    // produces a NEGATIVE elapsed time, which is below any floor. Someone could
    // spend two minutes writing and still be dropped as a script, and the
    // failure is one-sided and invisible on a correctly-synced machine, so it
    // would never have shown up in testing.
    //
    // A missing timestamp is treated the same way, and for the same reason: it
    // means the form ran without JavaScript, which is a person on an old
    // browser far more often than it is a script. The principle in both cases
    // is that an unreadable signal is not evidence of guilt.
    const elapsed = Date.now() - started;
    const timed = Number.isFinite(started) && started > 0;
    const tooFast = timed && elapsed >= 0 && elapsed < MIN_SECONDS * 1000;

    // Both are reported, rather than the first one winning. The action's rule
    // is about how MANY independent checks fired, so a function that stopped
    // looking after the first would decide that question by accident.
    const trapped = typeof honeypot === "string" && honeypot.trim().length > 0;

    const signals: BotSignal[] = [];
    if (trapped) signals.push("honeypot");
    if (tooFast) signals.push("timing");

    return { values, errors, signals };
}
