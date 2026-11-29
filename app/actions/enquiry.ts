"use server";

import { randomUUID } from "node:crypto";

import { isKnownTrack } from "@/lib/enquiry/fields";
import { notify } from "@/lib/enquiry/notify";
import { buildMailto } from "@/lib/enquiry/mailto";
import type { EnquiryState } from "@/lib/enquiry/types";
import { parseEnquiry } from "@/lib/enquiry/validate";
import { getSiteSettings, getTrack } from "@/lib/content";

/**
 * The one place this site accepts something from a stranger.
 *
 * A Server Action is a POST endpoint. It is reachable by anyone who can send
 * the request — not only by someone who loaded the page — so nothing that was
 * rendered is evidence of anything. The manifest decides what a valid
 * submission is, and `parseEnquiry` applies it before a single value is used.
 *
 * WHAT ACTUALLY DEFENDS THIS, stated honestly, because the plan claimed rate
 * limiting and this deployment cannot do it: there is no middleware, no KV and
 * no database here, and a serverless function's memory does not survive between
 * invocations — so an in-process counter would limit nothing while looking like
 * a defence. What is real: Next's built-in Origin/Host check on every action,
 * the 1 MB body cap, a honeypot, a submit-timing floor, and an email key that
 * never reaches the browser. That is a speed bump against casual spam and is
 * not presented as more.
 *
 * The unusual part is the failure path. Every outcome that is not a sent email
 * returns a prefilled `mailto:` carrying everything the person typed, because
 * the alternative is a page that took someone's time and then lost their words.
 */
export async function submitEnquiry(
    _previous: EnquiryState,
    data: FormData,
): Promise<EnquiryState> {
    // Capped before anything looks at it. This is unbounded attacker-controlled
    // text off a public POST, and it ends up in an email.
    const trackSlug = String(data.get("track") ?? "")
        .trim()
        .slice(0, 64);

    // The discipline is resolved from the content rather than trusted from the
    // form, because it ends up in the email's subject.
    const track = trackSlug ? await getTrack(trackSlug) : null;
    const title = track?.title ?? "General";

    // TWO slugs, because the one value was doing two jobs that fail
    // differently.
    //
    // `fieldSlug` picks the QUESTION SET. It may fall back to the submitted
    // slug, and that is safe: every required field lives in COMMON_FIELDS and
    // MESSAGE, so a slug can only make validation stricter, never looser.
    // Deriving it from `getTrack` alone was the bug — track pages are
    // prerendered and cached indefinitely, so one transient Sanity error during
    // a POST made getTrack("photography") return null, the question set
    // silently became the default, and `occasion` and `place` were never read
    // out of the FormData at all. Neither is required, so nothing errored: the
    // visitor got a thank-you and both qualifying answers were gone from the
    // lead and from the fallback email. Renaming or unpublishing a track does
    // the same to anyone holding the page open.
    //
    // `storedSlug` is what goes in the document. It prefers what the CMS
    // confirmed and falls back to what the visitor's page said, because the
    // useful fact is which page they were standing on — which stays true even
    // when the track has since been renamed or deleted.
    const fieldSlug = track?.slug ?? (isKnownTrack(trackSlug) ? trackSlug : "");
    const storedSlug = track?.slug ?? trackSlug;

    const { values, errors, signals } = parseEnquiry(fieldSlug, data);

    // VALIDATION FIRST, ALWAYS — before the bot signals are consulted, and this
    // order is the whole point.
    //
    // The other way round, an empty form submitted quickly came back saying
    // "Got it, I'll reply" and threw the submission away, because the timing
    // floor fired before anything checked whether there was an enquiry at all.
    // Found by driving the real form: hit send on an untouched form and it
    // thanked me. Someone who mistypes their email and hits send too fast would
    // get the same fake receipt and never learn their message went nowhere.
    //
    // Answering an invalid submission honestly costs nothing against a script,
    // because the reply says which FIELD is wrong and never which CHECK caught
    // it — the honeypot and the timing floor stay invisible either way.
    if (Object.keys(errors).length > 0) {
        return { done: false, errors, note: "", values, track: storedSlug };
    }

    // HOW MANY checks fired, not whether any did — and the difference is the
    // whole of what was wrong here before.
    //
    // Any single signal used to be enough to discard a message in silence. The
    // first real person to use this form was thrown away by exactly that: they
    // filled it in, Chrome's autofill wrote into the honeypot on their behalf,
    // and the page thanked them for an enquiry that was never stored. They
    // could not have avoided it — the field they tripped is invisible by
    // definition — and they had no way to find out. On a site that might see
    // five enquiries a month, trading one real client for one spam message is
    // not a trade worth making.
    //
    // So one signal is a SUSPICION and is written down. The enquiry is sent
    // like any other, marked with which check fired, so a person can look at
    // it and decide. Nothing is lost to a guess.
    //
    // Two independent signals are still not stored — a script that fills an
    // invisible field AND beats the timing floor is not a person who mistyped,
    // and a free-tier dataset should not absorb a flood.
    //
    // But it is no longer answered with a thank-you. That reply was a lie told
    // on the strength of a guess, and the log line that was supposed to make it
    // survivable is not drained anywhere on this plan — so a person caught by
    // both checks lost their message and neither of us could find out. They get
    // the same prefilled email every other unstored outcome gets: a script
    // ignores it, a person taps it once, and nothing anyone wrote is destroyed
    // on the say-so of two heuristics.
    //
    // Logged either way, without the address. Both checks have already been
    // wrong about a real person, so the fact that they fired is worth keeping;
    // the visitor's email in a log we cannot read is a copy of their data
    // stored somewhere it does no good.
    if (signals.length > 0) {
        console.warn("[enquiry]", signals.length > 1 ? "refused" : "flagged", {
            signals,
            track: storedSlug,
        });
    }

    const settings = await getSiteSettings();
    const mailto = buildMailto({
        to: settings.email,
        trackTitle: title,
        trackSlug: fieldSlug,
        values,
    });

    if (signals.length > 1) {
        return {
            done: false,
            errors: {},
            note: "That didn't send — the form read it as automated. Send it as an email instead and nothing you wrote is lost.",
            mailto,
            values,
            track: storedSlug,
        };
    }

    // Emailed through Resend when RESEND_API_KEY is set (see .env.example).
    // Without a key, or if the send fails, the visitor gets the prefilled
    // email instead of a thank-you, so nothing they wrote is lost.
    const sent = await notify({
        to: settings.email,
        trackTitle: title,
        fieldSlug,
        values,
        suspect: signals.length > 0 ? signals.join(", ") : undefined,
        leadId: `lead.${randomUUID()}`,
    });

    if (sent) return { done: true, errors: {}, note: SENT_NOTE, track: storedSlug };

    return {
        done: false,
        errors: {},
        note: "Almost there — one tap to send this from your own email, so you have a copy of what you wrote.",
        mailto,
        values,
        track: storedSlug,
    };
}

const SENT_NOTE = "Got it. I'll reply from my own address, usually within a day or two.";
