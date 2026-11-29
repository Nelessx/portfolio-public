/**
 * Which disciplines are on offer right now.
 *
 * Photography is shown, not sold: the photographs stay on the site, but
 * nothing may suggest the shoots are for hire. Each place that would say so
 * checks this file and HIDES itself rather than being deleted, so taking
 * photography work again is this one line set to `true`:
 *
 *  - /photography: the Ask band and its shoot form, and any offer, process,
 *    questions or testimonial bands the Studio adds for the track
 *    (app/(site)/[track]/page.tsx); the empty state's "Ask" button
 *    (components/TrackItems.tsx).
 *  - Home "Work with me" and /about "Currently": "Open to opportunities as a
 *    … and photographer" loses its photographer half (`hireableRoles`).
 *  - /contact: "a question about development and photography" and the
 *    Photography choice in the form's "What about" (`forHire`).
 *
 * Saying who he is stays: "Photographer" in the hero's heading, the /about
 * roles and the contact page's details card names a practice, not an offer.
 *
 * The enquiry Server Action still accepts the photography track, so an old
 * link or a cached form never fails — the form just never offers it.
 */
export const PHOTOGRAPHY_FOR_HIRE = false;

const PHOTOGRAPHY = "photography";

/** Whether a track's page and the contact form may ask for work in it. */
export function forHire(trackSlug: string): boolean {
    return PHOTOGRAPHY_FOR_HIRE || trackSlug !== PHOTOGRAPHY;
}

/** The roles an availability line may offer. Roles are CMS strings, so the
 *  photography one is matched by its word ("Photographer"), not by a key. */
export function hireableRoles(roles: string[]): string[] {
    return PHOTOGRAPHY_FOR_HIRE ? roles : roles.filter((role) => !/photograph/i.test(role));
}
