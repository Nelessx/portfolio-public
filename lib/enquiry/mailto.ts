import { fieldsFor } from "./fields";

/**
 * Builds the prefilled email that carries an enquiry when the server cannot.
 *
 * Written from the manifest rather than from the submitted keys, so the order
 * matches the form the person just filled in and a question added to the
 * manifest appears here without a second edit.
 *
 * The length cap is not cosmetic. A `mailto:` is a URL, and several mail
 * clients — Outlook worst of all — silently truncate or refuse one past a few
 * thousand characters. A truncated body would lose the end of the message
 * without telling anybody, so the message is cut deliberately, with a line
 * saying so, and the address itself is always present so the rest can be
 * pasted in.
 */
const MAX_BODY = 1600;

export function buildMailto({
    to,
    trackTitle,
    trackSlug,
    values,
}: {
    to: string;
    trackTitle: string;
    trackSlug: string;
    values: Record<string, string>;
}): string {
    const subject = `${trackTitle} enquiry — ${values.name ?? "no name given"}`;

    const lines: string[] = [];
    for (const field of fieldsFor(trackSlug)) {
        const value = values[field.name];
        if (value) lines.push(`${field.label}: ${value}`);
    }

    let body = lines.join("\n\n");
    if (body.length > MAX_BODY) {
        body = `${body.slice(0, MAX_BODY)}\n\n[cut here — the rest did not fit in an email link]`;
    }

    return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
