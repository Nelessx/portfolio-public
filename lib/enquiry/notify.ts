import { fieldsFor } from "./fields";

/**
 * Puts a new enquiry in your inbox, through Resend (https://resend.com).
 *
 * IT NEVER THROWS, and answers whether the email went: true only when Resend
 * accepted it. The form uses that to decide between a thank-you and handing
 * the visitor a prefilled email, so nobody is thanked for a message that went
 * nowhere. Every failure is caught and logged.
 *
 * IT IS DORMANT WITHOUT A KEY. Absent configuration is a supported state: the
 * site runs, and the form hands the visitor a prefilled email instead.
 *
 * REPLY-TO IS THE ENQUIRER. The email arrives from a sending service, but
 * hitting reply writes to the person who filled in the form. Without it every
 * reply would need their address copied out of the body by hand, which is the
 * kind of small friction that turns a two-minute answer into a tomorrow.
 *
 * Written against Resend's REST API with `fetch` rather than its SDK, because
 * the SDK would be a dependency, a bundle and a version to keep current in
 * exchange for a POST with three headers.
 */

/** Resend's shared sender. Works with no domain set up, and only delivers to
 *  the address the Resend account was opened with — which is the one recipient
 *  this ever needs. Set ENQUIRY_FROM once a domain is verified. */
const DEFAULT_FROM = "Portfolio enquiries <onboarding@resend.dev>";

/**
 * The From address, treating blank as absent.
 *
 * `??` was wrong here, and wrong in the one way that mattered: it falls back
 * only on `undefined`, but a declared-and-empty variable is `""`. Both
 * `.env.example` and the Vercel dashboard invite exactly that — the example
 * file ships the key blank and says in a comment that leaving it blank uses
 * Resend's shared sender. It did not. It sent `from: ""`, Resend rejected the
 * request, and because `notify` deliberately never throws, every enquiry email
 * failed into a log line nobody reads while the visitor saw a clean receipt.
 *
 * Trimmed as well as checked, because a value pasted into a dashboard field
 * arrives with whatever whitespace came with it.
 */
function from(): string {
    return process.env.ENQUIRY_FROM?.trim() || DEFAULT_FROM;
}

export interface Notification {
    /** Where it goes. The site's own contact address. */
    to: string;
    /** "Development", "Photography" — used in the subject line. */
    trackTitle: string;
    /** Which question set was asked, so the body is ordered like the form. */
    fieldSlug: string;
    /** Trimmed answers, keyed by field name. */
    values: Record<string, string>;
    /** Which automation check fired, if any. Named at the top of the body. */
    suspect?: string;
    /** A per-submission id, so a retried request is not sent twice. */
    leadId?: string;
}

export async function notify(input: Notification): Promise<boolean> {
    // Trimmed for the same reason as the From address: this value's only route
    // into the process is a paste into a dashboard field, and a stray space
    // would be sent as part of the bearer token and come back a flat 401.
    const key = process.env.RESEND_API_KEY?.trim();
    if (!key) return false;

    const name = input.values.name ?? "someone";

    const lines: string[] = [];
    if (input.suspect) {
        // First line, not a footnote. This enquiry is here BECAUSE the server
        // refused to decide it was spam, so the person reading it has to be
        // told that a check fired — otherwise the flag exists only in the
        // Studio and the inbox copy quietly presents a guess as a certainty.
        lines.push(
            `[flagged: ${input.suspect} — one spam check fired. Usually a browser autofilling a hidden field. Read it before deciding.]`,
            "",
        );
    }

    // Built from the manifest, like the mailto, so a question added to
    // lib/enquiry/fields.ts appears here without a second edit.
    for (const field of fieldsFor(input.fieldSlug)) {
        const value = input.values[field.name];
        if (value) lines.push(`${field.label}: ${value}`);
    }

    try {
        const response = await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
                Authorization: `Bearer ${key}`,
                "Content-Type": "application/json",
                // Resend honours this for 24 hours. A Server Action retried by a
                // flaky connection would otherwise send the same enquiry twice,
                // and two identical emails read as two enquiries.
                ...(input.leadId ? { "Idempotency-Key": input.leadId } : {}),
            },
            body: JSON.stringify({
                from: from(),
                to: [input.to],
                reply_to: input.values.email,
                subject: `${input.suspect ? "[flagged] " : ""}${input.trackTitle} enquiry — ${name}`,
                text: lines.join("\n"),
            }),
        });

        if (!response.ok) {
            // The body carries Resend's own reason — an unverified domain, a
            // recipient the free tier will not deliver to, a revoked key. Worth
            // reading in full, because every one of those is a setup mistake
            // rather than a bug, and the status code alone names none of them.
            const detail = await response.text().catch(() => "");
            console.error("[enquiry] notify failed", response.status, detail.slice(0, 400));
            return false;
        }
        return true;
    } catch (error) {
        console.error("[enquiry] notify threw:", error);
        return false;
    }
}
