"use client";

import {
    useCallback,
    useEffect,
    useId,
    useMemo,
    useRef,
    useState,
    useSyncExternalStore,
} from "react";

/**
 * A select whose OPTION LIST this site can actually draw.
 *
 * The note that used to sit on `select.field` in globals.css said the closed
 * control follows the room but the popup does not — that list is drawn by the
 * operating system in every browser and no stylesheet reaches it. That was
 * true, and it meant one control on the site opened a Windows list box in
 * Segoe UI with a #0078d4 highlight, on a page built entirely from hairlines,
 * condensed display type and a monochrome palette. It was the only piece of
 * chrome here that belonged to someone else.
 *
 * IT IS PROGRESSIVE, NOT A REPLACEMENT, and that is load-bearing. The real
 * `<select>` is always rendered and is always the control the form submits:
 * without JavaScript it is simply visible and works exactly as it did. The
 * custom list appears only once `useSyncExternalStore` reports the client
 * snapshot, which is the one moment you know scripting is available. A listbox
 * that assumed JS would have taken the form's stated no-JS guarantee away
 * silently.
 *
 * `hidden` rather than unmounted once enhanced. A hidden form control is still
 * a submitted one — the form data set skips DISABLED controls, not
 * display:none ones — so the value posts from the same element in both modes
 * and there is no second source of truth to drift.
 *
 * CONTROLLED, WHICH ALSO RETIRES A BUG THE OLD SELECTS NEEDED AN EFFECT FOR.
 * React 19 resets an uncontrolled form after an action completes, and the HTML
 * reset algorithm restores a select to its `defaultSelected` option — which is
 * whatever was there at first render, not what the visitor chose. Enquiry.tsx
 * carried a whole effect to put those answers back. A controlled select is
 * re-rendered from state that the reset never touched, so the answer survives
 * on its own.
 *
 * The pattern is ARIA 1.2's select-only combobox: a button that owns
 * `aria-expanded` and `aria-controls`, a listbox that never takes focus, and
 * `aria-activedescendant` to say which option is current. Focus stays on the
 * button the whole time, which is what lets Escape and Tab behave the way a
 * native select does.
 */

/**
 * A bare string is an option whose value IS its label — every question in the
 * manifest is written that way, because the answer stored on the lead should
 * read the same as the answer the visitor picked. The discipline picker is the
 * exception: it posts a slug and shows a title.
 */
export type SelectOption = string | { value: string; label: string };

/* Module scope, so the identities are stable across renders — a subscribe
   function that changed every render would make useSyncExternalStore
   resubscribe on every one. Nothing is ever published, because "is this the
   client" cannot change once it is true. */
const subscribeNever = () => () => {};
const onClient = () => true;
const onServer = () => false;

export interface SelectFieldProps {
    id: string;
    name: string;
    /** `readonly`, because the field manifest freezes its option lists and a
     *  mutable parameter type would make every call site copy them. */
    options: readonly SelectOption[];
    /** Uncontrolled seed. Re-seeds when it changes, so a rejected submit can
     *  hand the visitor's own answer back. */
    defaultValue?: string;
    /** Controlled value — /contact's discipline picker drives the questions. */
    value?: string;
    onValueChange?: (value: string) => void;
    invalid?: boolean;
    describedBy?: string;
    /** Read by Enquiry's focus-the-first-error effect, which cannot focus the
     *  hidden select and needs the visible trigger instead. */
    focusName?: string;
}

export default function SelectField({
    id,
    name,
    options,
    defaultValue,
    value,
    onValueChange,
    invalid,
    describedBy,
    focusName,
}: SelectFieldProps) {
    const listId = useId();
    const controlled = value !== undefined;

    const items = useMemo(
        () => options.map((o) => (typeof o === "string" ? { value: o, label: o } : o)),
        [options],
    );

    const seed = defaultValue || items[0]?.value || "";
    const [inner, setInner] = useState(seed);
    const current = controlled ? value : inner;

    // Re-seed when the server hands an answer back, DURING RENDER rather than
    // in an effect. This is React's documented way to adjust state when a prop
    // changes: it re-renders immediately without painting the stale value, where
    // an effect would paint the old answer for a frame and cost a second pass.
    // Guarded on the seed itself, or any unrelated re-render would snap a
    // visitor's choice back to whatever the server last knew.
    const [lastSeed, setLastSeed] = useState(seed);
    if (seed !== lastSeed) {
        setLastSeed(seed);
        setInner(seed);
    }

    // The one thing that says scripting is available.
    //
    // useSyncExternalStore rather than an effect, and the difference is not
    // stylistic: this value has to be FALSE while the server renders and while
    // React hydrates, then true. That is exactly the three-argument contract —
    // a server snapshot, a client snapshot, and no subscription because the
    // answer never changes after mount. Setting it in an effect produces the
    // same result through a cascading second render, which is what the
    // set-state-in-effect rule is about.
    const enhanced = useSyncExternalStore(subscribeNever, onClient, onServer);

    const [open, setOpen] = useState(false);
    const [active, setActive] = useState(() => Math.max(0, items.findIndex((i) => i.value === seed)));
    const [placement, setPlacement] = useState<"bottom" | "top">("bottom");

    const root = useRef<HTMLDivElement>(null);
    const trigger = useRef<HTMLButtonElement>(null);
    const list = useRef<HTMLUListElement>(null);

    const commit = useCallback(
        (next: string) => {
            if (!controlled) setInner(next);
            onValueChange?.(next);
        },
        [controlled, onValueChange],
    );

    const openList = useCallback(
        (index?: number) => {
            setActive(index ?? Math.max(0, items.findIndex((i) => i.value === current)));
            // Flip above the trigger when the list would run off the bottom.
            // Measured against the real box rather than assumed, because the
            // form sits at the foot of a long page as often as it sits at the
            // top of a short one.
            const box = trigger.current?.getBoundingClientRect();
            if (box) {
                const room = window.innerHeight - box.bottom;
                const wanted = Math.min(items.length * 44 + 12, 272) + 8;
                setPlacement(room < wanted && box.top > room ? "top" : "bottom");
            }
            setOpen(true);
        },
        [current, items],
    );

    const choose = useCallback(
        (index: number) => {
            const next = items[index]?.value;
            if (next !== undefined) commit(next);
            setOpen(false);
            trigger.current?.focus();
        },
        [commit, items],
    );

    // Close on a click anywhere else. `pointerdown` rather than `click` so the
    // list is gone before the thing underneath reacts, which is what stops a
    // click that dismisses the list from also activating whatever it landed on.
    useEffect(() => {
        if (!open) return;
        const away = (event: PointerEvent) => {
            if (!root.current?.contains(event.target as Node)) setOpen(false);
        };
        document.addEventListener("pointerdown", away);
        return () => document.removeEventListener("pointerdown", away);
    }, [open]);

    // Keep the active option in view when the arrows walk past the fold of a
    // long list. `block: "nearest"` so it never scrolls when it does not have to.
    useEffect(() => {
        if (!open) return;
        list.current
            ?.querySelector(`[data-index="${active}"]`)
            ?.scrollIntoView({ block: "nearest" });
    }, [active, open]);

    // Type to jump, the one native behaviour a custom listbox is most often
    // missing. Buffered for a second so "st" reaches "Still planning" rather
    // than bouncing between two options starting with s and t.
    const typed = useRef("");
    const typedAt = useRef(0);
    const typeahead = useCallback(
        (char: string) => {
            const now = Date.now();
            typed.current = now - typedAt.current > 1000 ? char : typed.current + char;
            typedAt.current = now;
            const found = items.findIndex((item) =>
                item.label.toLowerCase().startsWith(typed.current.toLowerCase()),
            );
            if (found < 0) return;
            if (open) setActive(found);
            else commit(items[found].value);
        },
        [commit, items, open],
    );

    const onKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
        const { key } = event;

        if (!open) {
            if (key === "ArrowDown" || key === "ArrowUp" || key === "Enter" || key === " ") {
                event.preventDefault();
                openList();
                return;
            }
            if (key.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey) {
                event.preventDefault();
                typeahead(key);
            }
            return;
        }

        switch (key) {
            case "Escape":
                event.preventDefault();
                setOpen(false);
                break;
            case "Tab":
                // Not prevented: Tab should close this and move on, exactly as
                // it does on a native select.
                setOpen(false);
                break;
            case "ArrowDown":
                event.preventDefault();
                setActive((i) => Math.min(items.length - 1, i + 1));
                break;
            case "ArrowUp":
                event.preventDefault();
                setActive((i) => Math.max(0, i - 1));
                break;
            case "Home":
                event.preventDefault();
                setActive(0);
                break;
            case "End":
                event.preventDefault();
                setActive(items.length - 1);
                break;
            case "Enter":
            case " ":
                event.preventDefault();
                choose(active);
                break;
            default:
                if (key.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey) {
                    event.preventDefault();
                    typeahead(key);
                }
        }
    };

    return (
        <div ref={root} className="sel">
            {/* The control the form actually submits, in both modes. */}
            <select
                id={enhanced ? undefined : id}
                name={name}
                className={enhanced ? undefined : "field"}
                hidden={enhanced}
                tabIndex={enhanced ? -1 : undefined}
                aria-hidden={enhanced ? true : undefined}
                aria-invalid={!enhanced && invalid ? true : undefined}
                aria-describedby={enhanced ? undefined : describedBy}
                value={current}
                onChange={(event) => commit(event.target.value)}
            >
                {items.map((item) => (
                    <option key={item.value} value={item.value}>
                        {item.label}
                    </option>
                ))}
            </select>

            {/* The native chevron only exists on the native control, so the
                unenhanced path needs its own. */}
            {!enhanced && <Chevron className="sel-chevron-abs" />}

            {enhanced && (
                <>
                    <button
                        ref={trigger}
                        type="button"
                        id={id}
                        role="combobox"
                        aria-expanded={open}
                        aria-controls={listId}
                        aria-haspopup="listbox"
                        aria-invalid={invalid ? true : undefined}
                        aria-describedby={describedBy}
                        aria-activedescendant={open ? `${listId}-${active}` : undefined}
                        data-focus-name={focusName}
                        className="field sel-trigger"
                        onClick={() => (open ? setOpen(false) : openList())}
                        onKeyDown={onKeyDown}
                    >
                        <span className="sel-value">{items.find((i) => i.value === current)?.label ?? current}</span>
                        <Chevron />
                    </button>

                    {open && (
                        <ul
                            ref={list}
                            id={listId}
                            role="listbox"
                            aria-label={undefined}
                            data-placement={placement}
                            className="sel-list"
                        >
                            {items.map((item, index) => (
                                <li
                                    key={item.value}
                                    id={`${listId}-${index}`}
                                    role="option"
                                    aria-selected={item.value === current}
                                    data-index={index}
                                    data-active={index === active ? "true" : undefined}
                                    className="sel-option"
                                    // pointerdown, not click: the document
                                    // listener above closes on pointerdown, so a
                                    // click handler here would never be reached.
                                    onPointerDown={(event) => {
                                        event.preventDefault();
                                        choose(index);
                                    }}
                                    onMouseMove={() => setActive(index)}
                                >
                                    <span>{item.label}</span>
                                    {item.value === current && <Tick />}
                                </li>
                            ))}
                        </ul>
                    )}
                </>
            )}
        </div>
    );
}

/**
 * Drawn with `currentColor` so it takes whatever ink the room resolved. A
 * background-image cannot read `currentColor` at all, which is how a themed
 * select usually ends up with a marker stuck in one colour.
 */
function Chevron({ className }: { className?: string }) {
    return (
        <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            className={className ?? "sel-chevron"}
        >
            <path
                d="M4 6.5 8 10.5 12 6.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

/** The chosen row's mark. Not colour — the list is monochrome like the rest. */
function Tick() {
    return (
        <svg aria-hidden="true" viewBox="0 0 16 16" className="sel-tick">
            <path
                d="M3.5 8.5 6.5 11.5 12.5 4.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}
