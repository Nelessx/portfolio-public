"use client";

import { useActionState, useEffect, useId, useMemo, useRef, useState } from "react";

import SelectField from "@/components/SelectField";
import { submitEnquiry } from "@/app/actions/enquiry";
import { HONEYPOT, STARTED_AT, fieldsFor, type EnquiryField } from "@/lib/enquiry/fields";
import { EMPTY_ENQUIRY } from "@/lib/enquiry/types";

/**
 * The one place this site asks a visitor for something.
 *
 * Two modes, one component. A track page passes a single `track` and the
 * discipline is fixed; `/contact` passes `tracks` and the visitor picks, which
 * changes the questions live — choose Photography there and the form starts
 * asking what the shoot is. Both post the same field, and the server resolves
 * it from the CMS rather than trusting it, so the two modes cannot disagree
 * about what a valid discipline is.
 *
 * Every field is drawn from `lib/enquiry/fields.ts`, which the Server Action
 * also validates against. One edit there adds the question, its validation, its
 * stored answer and its line in the fallback email.
 *
 * It works without JavaScript. `<form action={…}>` posts to the action either
 * way; what JS adds is the pending state, the live question swap, and focus
 * moving to the first thing that needs fixing. The two checks that would
 * otherwise punish a no-JS visitor are written not to: the timing floor treats
 * a missing timestamp as "unknown, allow", and the returned `values` refill the
 * form after the full-page reload that a no-JS submit causes.
 */

export interface EnquiryTrack {
    slug: string;
    title: string;
}

/**
 * How the form is DRESSED, which is separate from what it asks.
 *
 * `flat` is the original: labels above bare controls on whatever ground the
 * page provides. It is what /contact keeps, and the reason is the page rather
 * than the form — /contact IS the ask, the whole page is already the container,
 * and a panel there would be a box drawn around a box.
 *
 * `panel` is for a track page, where the form is the last band of a long page
 * about something else and has to read as an object rather than as more page.
 * Every control moves inside its own nested surface and the whole thing sits on
 * one sheet.
 *
 * Nothing about the questions, the validation, the honeypot or the submitted
 * payload changes between them — this is CSS classes and one wrapper element.
 */
export type EnquiryVariant = "flat" | "panel";

export default function Enquiry({
    track,
    tracks,
    variant = "flat",
}: {
    /** Fixed discipline — a track page. */
    track?: EnquiryTrack;
    /** Let the visitor choose — /contact. */
    tracks?: EnquiryTrack[];
    variant?: EnquiryVariant;
}) {
    const panelled = variant === "panel";
    const [state, formAction, pending] = useActionState(submitEnquiry, EMPTY_ENQUIRY);
    const uid = useId();
    const form = useRef<HTMLFormElement>(null);

    // The chosen discipline in `tracks` mode. `track` mode never reads it.
    //
    // Seeded from the action's answer where there is one, for the no-JS path: a
    // submit there is a full page load, so this component mounts fresh and
    // would otherwise re-initialise to the FIRST discipline in the list —
    // someone who chose Photography and got an error back would find the form
    // quietly asking about something else.
    const [chosen, setChosen] = useState(state.track || tracks?.[0]?.slug || "");
    const slug = track?.slug ?? chosen;
    const fields = useMemo(() => fieldsFor(slug), [slug]);
    const trackOptions = useMemo(
        () => (tracks ?? []).map((option) => ({ value: option.slug, label: option.title })),
        [tracks],
    );

    // Stamped on the client because the page itself is prerendered — a
    // timestamp rendered on the server would be the time the page was BUILT,
    // which for a static route is days ago and would wave every submission
    // through. Set here, so the value is when this visitor's form appeared.
    //
    // Re-stamped on every action result, not just on mount. React 19 resets an
    // uncontrolled form after an action completes, which restores this hidden
    // input to its empty `defaultValue` — so a second attempt used to arrive
    // with no timestamp at all. Harmless, since a missing one is allowed
    // through, but it quietly meant the check only ever ran once per page.
    useEffect(() => {
        const input = form.current?.elements.namedItem(STARTED_AT);
        if (input instanceof HTMLInputElement) input.value = String(Date.now());
    }, [state]);

    // THE SELECT-RESTORE EFFECT THAT USED TO LIVE HERE IS GONE, and the reason
    // is worth recording because the bug it fixed was a real one.
    //
    // React 19 resets an uncontrolled form after an action completes, and the
    // HTML reset algorithm restores each select to the option marked
    // `defaultSelected` — which react-dom sets at the FIRST render and never
    // updates. So a reset did not restore what was chosen; it restored what was
    // there when the form appeared, and it fired no `change` event, so nothing
    // noticed. Budget snapped back to "Not sure yet", replacing a stated budget
    // with its opposite in the stored lead and in the fallback email; on
    // /contact the discipline snapped back to the first track while the
    // questions on screen stayed with the one that was picked.
    //
    // Every select on this form is a SelectField now, and that component holds
    // its value in React state rather than in the DOM. A reset cannot reach
    // React state, and the component re-renders from it, so the answer survives
    // without anyone putting it back. The effect had nothing left to do.

    // Send focus to the first field that needs fixing. Without this a rejected
    // form scrolls nowhere and says nothing to anyone not looking at the exact
    // spot the message appeared — which includes every screen reader user.
    const firstError = Object.keys(state.errors)[0];
    useEffect(() => {
        if (!firstError) return;
        // The visible trigger first, the named control second. An enhanced
        // SelectField keeps its <select> in the form under the same name but
        // hides it, and a display:none element cannot take focus — so looking
        // the name up in `elements` alone would send focus nowhere at all, on
        // exactly the fields whose error is hardest to spot unaided.
        const target =
            form.current?.querySelector<HTMLElement>(`[data-focus-name="${firstError}"]`) ??
            form.current?.elements.namedItem(firstError);
        if (target instanceof HTMLElement) target.focus();
    }, [firstError, state]);

    if (state.done) {
        return (
            <div data-reveal role="status" className="py-2">
                <p className="display-md text-balance text-fg">
                    Thank you &mdash; that&rsquo;s with me.
                </p>
                <p className="lede lede-measure mt-4">{state.note}</p>
            </div>
        );
    }

    return (
        // `noValidate` turns off the browser's own bubbles so there is ONE
        // mechanism telling someone what is wrong, in this site's words rather
        // than "Please fill out this field" — and in the same place every time,
        // under the field, where `aria-describedby` already points. The cost is
        // a round trip on an empty submit; the gain is that a person never sees
        // two different error systems disagree about the same field.
        <form
            ref={form}
            action={formAction}
            noValidate
            // NO `glass` CLASSES HERE, AND THAT IS THE COLOUR DECISION.
            // Every glass dialect is a translucent tint, so on a track page it
            // sampled the `band-accent` behind it and the whole form came out
            // green on /photography and violet elsewhere — the accent leaking
            // through a material designed to let it. The panel paints an opaque
            // neutral instead, mixed from the room's own --fg into its --bg, so
            // it is grey in every room and still follows the theme. It keeps
            // the grain and the sheen, which were the parts worth having.
            //
            // `data-ask` scopes every rule to this variant, so the flat form on
            // /contact is untouched by all of it.
            data-ask={panelled ? "panel" : undefined}
            className={panelled ? "ask-panel relative" : "relative"}
        >
            {/* The discipline. A hidden input in `track` mode, so the answer is
                the page the person was actually standing on. */}
            {track ? (
                <input type="hidden" name="track" value={track.slug} />
            ) : (
                <div className="mb-6">
                    <label htmlFor={`${uid}-track`} className="field-label">
                        What about
                    </label>
                    <SelectField
                        id={`${uid}-track`}
                        name="track"
                        options={trackOptions}
                        value={chosen}
                        onValueChange={setChosen}
                    />
                </div>
            )}

            <input type="hidden" name={STARTED_AT} defaultValue="" />

            {/* Off-screen rather than display:none, and out of the tab order.
                A field a person cannot see or reach but a naive script fills in
                anyway. It is a speed bump, not a defence, and the server treats
                it as one — a filled honeypot gets the same reply as a real
                submission, because telling a script which check caught it is
                free tuition.

                NO LABEL, and the name carries no real word. Both were bait for
                the wrong catch: it read "Company website" over a field named
                `company_website`, and Chrome's address autofill matched its
                company heuristic on the name, the id and the label at once —
                so a visitor picking their saved business profile filled the
                honeypot without ever seeing it and had their enquiry thrown
                away behind a thank-you. The label was announced to nobody
                anyway, sitting inside this `aria-hidden` wrapper. See the note
                on HONEYPOT in the manifest.

                AND IT SITS AFTER THE REAL FIELDS, which is the second half of
                the same lesson. Renaming it was not enough: it was still the
                FIRST text input in the form, and Chrome classifies an unlabelled
                leading text field by position when the name gives it nothing to
                go on — so it kept getting filled as though it were the name box.
                A real person was dropped that way. Below the fields it has no
                position worth guessing at, and the form's own name and email
                inputs are the obvious candidates they should always have been.

                None of this makes the trap reliable, which is why the server no
                longer treats it as proof on its own. */}
            {/* One grid for both dresses. The panel used to run tighter gutters
                because every control sat in its own bordered cell and 24px read
                as the cells drifting apart; with the cells gone the fields need
                the same air here as they do on /contact, and the panel's own
                padding is what separates them from its edge. */}
            <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
                {fields.map((field) => (
                    <Field
                        key={field.name}
                        field={field}
                        uid={uid}
                        error={state.errors[field.name]}
                        defaultValue={state.values?.[field.name] ?? ""}
                    />
                ))}
            </div>

            <div
                aria-hidden="true"
                className="pointer-events-none absolute left-[-9999px] top-0 h-px w-px overflow-hidden"
            >
                <input
                    id={`${uid}-${HONEYPOT}`}
                    name={HONEYPOT}
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    defaultValue=""
                />
            </div>

            {/* THE SEND ROW, and it is the same row in both dresses now.
                It used to sit inside a tinted foot in the panel variant — a
                strip a shade darker than the sheet, there to mark the end and
                to hold the consent sentence above the button. With the sentence
                gone the strip was a wide empty box around one small control,
                and a shape that exists to contain nothing reads as an accident.
                What marks the end is the button; it does not need a plinth.

                ask-foot-lede INSETS THE ROW to the same 1.375rem the labels and
                help text take. Every piece of type in this form reads off that
                spine; the button is the heaviest object on it and was the only
                one starting a full field-inset further left, so it jutted out
                of the column it belongs to. */}
            <div className="ask-foot-lede mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
                <button type="submit" disabled={pending} className="btn btn-solid">
                    {pending ? "Sending…" : "Send this"}
                </button>

                {/* aria-live so the outcome reaches someone who is not looking
                    at this spot. Polite, because it must not interrupt the field
                    they are still typing in. */}
                <p aria-live="polite" className="caption max-w-prose">
                    {state.note}
                </p>
            </div>

            {state.mailto && (
                <p className="ask-foot-lede mt-4">
                    <a href={state.mailto} className="btn btn-ghost">
                        Send it as an email instead
                    </a>
                </p>
            )}
        </form>
    );
}

/**
 * One field, drawn from its manifest entry.
 *
 * `aria-invalid` and `aria-describedby` do the work the red border only
 * suggests. Colour has never been the signal on this site, and a border is
 * invisible to anyone not looking straight at it.
 */
function Field({
    field,
    uid,
    error,
    defaultValue,
}: {
    field: EnquiryField;
    uid: string;
    error?: string;
    defaultValue: string;
}) {
    const id = `${uid}-${field.name}`;
    const helpId = field.help ? `${id}-help` : undefined;
    const errorId = error ? `${id}-error` : undefined;
    const describedBy = [helpId, errorId].filter(Boolean).join(" ") || undefined;

    const shared = {
        id,
        name: field.name,
        className: "field",
        maxLength: field.maxLength,
        placeholder: field.placeholder,
        "aria-invalid": error ? (true as const) : undefined,
        "aria-describedby": describedBy,
    };

    const span = field.wide || field.kind === "textarea" ? "sm:col-span-2" : undefined;

    return (
        // ONE WRAPPER, AND IT ONLY DOES LAYOUT NOW.
        //
        // This used to become an `.ask-cell` in the panel variant — a bordered
        // box the control was nested inside, which existed because nesting had
        // stripped the input's own border and WCAG 1.4.11's 3:1 on a control
        // boundary had to live somewhere. The field carries its rim again, so
        // the cell would now be a box drawn around a box: the exact thing the
        // panel's own note says a panel on /contact would be. It is gone, and
        // `data-kind` with it, since nothing keys off the control type any more.
        <div className={span}>
            <label htmlFor={id} className="field-label">
                {field.label}
                {!field.required && <span className="normal-case tracking-normal"> (optional)</span>}
            </label>

            {field.kind === "textarea" ? (
                <textarea {...shared} defaultValue={defaultValue} required={field.required} rows={6} />
            ) : field.kind === "select" ? (
                /* Never `required`. The first option of every select here is a
                   real answer — "Not sure yet" is the honest reply to a budget
                   question on a first enquiry, and a form that refuses it only
                   teaches people to guess.

                   `focusName` rather than the id: the focus-the-first-error
                   effect looks a control up by NAME, and once this is enhanced
                   the element carrying that name is hidden and cannot take
                   focus. The trigger answers to it instead. */
                <SelectField
                    id={id}
                    name={field.name}
                    options={field.options ?? []}
                    defaultValue={defaultValue || field.options?.[0]}
                    invalid={Boolean(error)}
                    describedBy={describedBy}
                    focusName={field.name}
                />
            ) : (
                <input
                    {...shared}
                    defaultValue={defaultValue}
                    // `required` still earns its place under the form's
                    // `noValidate`: it is what makes a screen reader announce
                    // the field as required. It is not doing any validating —
                    // the server is, and has to, because a Server Action is a
                    // POST endpoint and nothing that was rendered is evidence
                    // of anything.
                    required={field.required}
                    type={field.kind === "email" ? "email" : "text"}
                    autoComplete={
                        field.name === "name" ? "name" : field.kind === "email" ? "email" : "off"
                    }
                />
            )}

            {field.help && (
                <span id={helpId} className="field-help caption mt-2 block">
                    {field.help}
                </span>
            )}
            {error && (
                <span id={errorId} className="field-error">
                    {error}
                </span>
            )}
        </div>
    );
}
