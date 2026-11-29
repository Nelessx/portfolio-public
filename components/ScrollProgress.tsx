"use client";

import { useEffect, useRef } from "react";

/**
 * Hairline reading-progress indicator.
 *
 * Written straight to the DOM via a ref rather than through state: this updates
 * on every scroll frame, and re-rendering React that often to move one line
 * would be wasteful. Uses scaleX so the browser can composite it without
 * touching layout.
 */
export default function ScrollProgress() {
    const bar = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const el = bar.current;
        if (!el) return;

        let frame = 0;
        const update = () => {
            frame = 0;
            const doc = document.documentElement;
            const scrollable = doc.scrollHeight - doc.clientHeight;
            const progress = scrollable > 0 ? doc.scrollTop / scrollable : 0;
            el.style.transform = `scaleX(${Math.min(1, Math.max(0, progress))})`;
        };

        const onScroll = () => {
            // Coalesce to one write per frame; scroll fires far more often.
            if (!frame) frame = requestAnimationFrame(update);
        };

        update();
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll, { passive: true });
        return () => {
            if (frame) cancelAnimationFrame(frame);
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("resize", onScroll);
        };
    }, []);

    return (
        <div aria-hidden="true" className="fixed inset-x-0 top-0 z-[45] h-px">
            <div
                ref={bar}
                className="h-full w-full origin-left scale-x-0 bg-line-strong"
                style={{ willChange: "transform" }}
            />
        </div>
    );
}
