"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

import { RESUME_NOTE, RESUME_READY } from "@/lib/resume";

/**
 * Every résumé control on the site, so one switch decides what they do.
 *
 * Ready (`RESUME_READY` in lib/resume.ts): a plain link to the PDF in a new
 * tab, exactly the markup each call site rendered before.
 *
 * Not ready: the same classes on a <button>, so it looks identical where it
 * stands, and a click shows a small note above it instead of opening
 * anything. The note closes on a second click, Escape, a click elsewhere, or
 * after a few seconds.
 *
 * The note is a live region that is always mounted and only filled when it
 * opens: a region that appears at the same moment as its text is often not
 * announced, and one hidden with `visibility` is not in the accessibility
 * tree at all — so it is hidden with opacity and an empty string instead.
 */
export default function ResumeLink({
    href,
    className,
    children,
    label,
    title,
    rel = "noopener noreferrer",
    style,
    align = "center",
}: {
    href?: string;
    className?: string;
    children: ReactNode;
    /** For an icon-only control: its accessible name. */
    label?: string;
    title?: string;
    rel?: string;
    style?: CSSProperties;
    /** Which edge of the control the note lines up with. `end` for a
     *  control near the right edge of the screen, so the note stays on it. */
    align?: "center" | "start" | "end";
}) {
    const [open, setOpen] = useState(false);
    const root = useRef<HTMLSpanElement>(null);

    useEffect(() => {
        if (!open) return;
        const close = () => setOpen(false);
        const onPointer = (event: PointerEvent) => {
            if (!root.current?.contains(event.target as Node)) close();
        };
        const onKey = (event: KeyboardEvent) => {
            if (event.key === "Escape") close();
        };
        const timer = window.setTimeout(close, 4500);
        document.addEventListener("pointerdown", onPointer);
        document.addEventListener("keydown", onKey);
        return () => {
            window.clearTimeout(timer);
            document.removeEventListener("pointerdown", onPointer);
            document.removeEventListener("keydown", onKey);
        };
    }, [open]);

    if (RESUME_READY && href) {
        return (
            <a
                href={href}
                target="_blank"
                rel={rel}
                aria-label={label}
                title={title}
                style={style}
                className={className}
            >
                {children}
            </a>
        );
    }

    return (
        <span ref={root} className="resume-pending">
            <button
                type="button"
                aria-label={label}
                title={title}
                style={style}
                className={className}
                onClick={() => setOpen((value) => !value)}
            >
                {children}
            </button>
            <span role="status" className="resume-note" data-align={align} data-open={open ? "" : undefined}>
                {open ? RESUME_NOTE : ""}
            </span>
        </span>
    );
}
