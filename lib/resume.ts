/**
 * Whether the résumé PDF may be opened.
 *
 * False while the résumé is being rewritten: the published PDF still says
 * "student" and "aspiring", which the site no longer does. Every résumé
 * control stays where it is — the hero's button, the home and /about links,
 * the footer and phone-menu icons — but a click shows a short note instead of
 * opening the file (components/ResumeLink.tsx), and /contact's row reads
 * "Currently updating".
 *
 * The file itself is untouched in the Studio. Upload the new PDF there, then
 * set this to `true` and every control opens it again.
 */
export const RESUME_READY = false;

/** What a visitor is told while it is not ready. */
export const RESUME_NOTE = "My résumé is being updated. Check back soon.";
