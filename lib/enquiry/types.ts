/**
 * What the enquiry action hands back to the form.
 *
 * Next's own guidance is explicit that an action's return value is serialised
 * and rendered, so every string in here is UI copy rather than a status code:
 * "That email address doesn't look right", never `VALIDATION_FAILED`.
 *
 * `mailto` is the field that makes this shape different from the usual
 * form-state object. It is present on every outcome the visitor has to act on,
 * including outcomes nobody planned for, because the alternative is a page that
 * has taken someone's time and then lost what they wrote.
 */
export interface EnquiryState {
    /** True once the enquiry is somewhere it can be read. */
    done: boolean;
    /** Per-field messages, keyed by field name. */
    errors: Record<string, string>;
    /** One line under the form saying what happened. Empty before submitting. */
    note: string;
    /**
     * A prefilled email, carrying everything they typed.
     *
     * Never only a fallback. Until a write token exists this IS the delivery
     * path, so it renders as a real offer rather than as an apology — and it
     * stays useful afterwards for the cases no amount of care removes: a lost
     * connection, an expired Server Action id after a deploy, an outage.
     */
    mailto?: string;
    /** What they typed, so a rejected form comes back filled in. */
    values?: Record<string, string>;
    /**
     * The discipline this submission was about, as the server resolved it.
     *
     * Returned so the form can restore the visitor's choice on the selector at
     * `/contact`. Without JavaScript a submit is a full page load, the component
     * mounts fresh, and its state re-initialises to the FIRST discipline in the
     * list — so someone who chose Photography, submitted, and got an error back
     * would find the form quietly asking about something else.
     */
    track?: string;
}

export const EMPTY_ENQUIRY: EnquiryState = { done: false, errors: {}, note: "" };
