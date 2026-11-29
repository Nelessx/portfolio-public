"use client";

import { useLayoutEffect } from "react";

/**
 * Decides whether the opening may HOLD: stay on screen while its lines leave
 * and the first chapter rises over it (see "THE HOLD" in globals.css).
 *
 * It may only hold if all of it fits on the screen. A stage held at the top
 * with its buttons under the fold fades them out unseen, which is exactly the
 * landscape-phone bug the old GSAP pin had. So this measures how far down the
 * opening's content reaches and compares it with the SMALL viewport height
 * (100svh): the height with the phone's browser bars showing, which does not
 * change as they slide in and out mid-scroll, so the answer cannot flip while
 * someone is scrolling. Where it does not fit, the opening keeps the plain
 * scroll-away exit.
 *
 * Writes `data-hold` on the stage and nothing else. Turning the hold on makes
 * the page 70% of the hold longer, all of it below the first screen; if the
 * reader is already scrolled past it (a reload restores the position), the
 * browser's scroll anchoring keeps what they are looking at in place. No
 * scroll listener; it runs on mount and when the opening or the window
 * changes size.
 */
export default function HeroHold() {
    useLayoutEffect(() => {
        const hero = document.querySelector<HTMLElement>("[data-focus]");
        const stage = hero?.parentElement;
        if (!hero || !stage?.classList.contains("hero-stage")) return;

        const probe = document.createElement("div");
        probe.setAttribute("aria-hidden", "true");
        probe.style.cssText =
            "position:absolute;top:0;left:0;width:0;height:100svh;visibility:hidden;pointer-events:none";
        document.body.appendChild(probe);

        const measure = () => {
            let bottom = 0;
            for (const child of Array.from(hero.children)) {
                // The light field is the room, not content, and is deliberately
                // taller than the screen. GrainFilter's <svg> has no offsetHeight.
                if (!(child instanceof HTMLElement) || child.hasAttribute("data-light")) continue;
                const height = child.offsetHeight;
                if (!(height > 0)) continue;
                // Offsets, not rects: they ignore the planes' scroll-linked
                // translate, so the answer is the same at any scroll position.
                bottom = Math.max(bottom, child.offsetTop + height);
            }
            // 16px of air under the buttons, so they are not flush with the edge.
            const fits = bottom + 16 <= probe.offsetHeight;
            if (fits) stage.dataset.hold = "";
            else delete stage.dataset.hold;
        };

        measure();

        const observer = new ResizeObserver(measure);
        observer.observe(probe);
        for (const child of Array.from(hero.children)) {
            if (child instanceof HTMLElement) observer.observe(child);
        }

        return () => {
            observer.disconnect();
            probe.remove();
            delete stage.dataset.hold;
        };
    }, []);

    return null;
}
