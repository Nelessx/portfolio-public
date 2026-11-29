"use client";

import { useEffect, useState } from "react";

import type { NoteHeading } from "@/lib/notes";

/**
 * "On this page" — the note's sections, in the margin beside it, with the one
 * being read marked.
 *
 * The section being read is the last heading that has crossed a reading line
 * 30% down the screen: the point where the eye sits, not the top edge, so a
 * section counts as begun once its heading has scrolled up into view rather
 * than only when it reaches the top. Measured on scroll, once per frame.
 */
export default function NoteToc({ headings }: { headings: NoteHeading[] }) {
    const [active, setActive] = useState<string | null>(null);

    useEffect(() => {
        const elements = headings
            .map((heading) => document.getElementById(heading.id))
            .filter((element): element is HTMLElement => element !== null);
        if (elements.length === 0) return;

        let frame = 0;
        const update = () => {
            frame = 0;
            const line = window.innerHeight * 0.3;
            let current: string | null = null;
            for (const element of elements) {
                if (element.getBoundingClientRect().top <= line) current = element.id;
            }
            setActive(current);
        };
        const onScroll = () => {
            if (!frame) frame = window.requestAnimationFrame(update);
        };

        update();
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll);
        return () => {
            window.cancelAnimationFrame(frame);
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("resize", onScroll);
        };
    }, [headings]);

    return (
        <nav aria-label="On this page" className="note-toc">
            <p className="label">On this page</p>
            <ol>
                {headings.map((heading) => (
                    <li key={heading.id}>
                        <a
                            href={`#${heading.id}`}
                            aria-current={active === heading.id ? "location" : undefined}
                        >
                            {heading.text}
                        </a>
                    </li>
                ))}
            </ol>
        </nav>
    );
}
