"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

type Gsap = typeof import("gsap").default;
type ScrollTriggerType = typeof import("gsap/ScrollTrigger").ScrollTrigger;

/**
 * The scroll layer: TrackItems' card grids ([data-lift]) fade in as they
 * arrive, scrubbed — tied to scroll position rather than fired once, so a card
 * responds while you move and reverses when you scroll back.
 *
 * THE HOME PAGE'S HERO IS NOT HERE ANY MORE. It used to be pinned by GSAP for
 * most of a screen while its contents faded, and measured on real input that
 * pin was the source of every fault in the hand-off to the first chapter: the
 * first third of a screen of scrolling changed nothing, a refresh after the
 * chapter's images landed replayed the whole fade (the headline came back at
 * full opacity over the chapter), and on a landscape phone the buttons sat
 * under the fold while pinned and faded out unseen. The hero now leaves on a
 * CSS scroll-driven animation (see "THE OPENING LEAVES" in globals.css), which
 * the compositor runs and nothing has to refresh. docs/hero-scroll.md has the
 * measurements.
 *
 * REDUCED MOTION keeps the cards' fade, which is opacity only. The resolved
 * branch is written to the root element as `data-scroll-fx`, so which one ran
 * is visible in devtools rather than a matter of inference.
 */
export default function ScrollAnimations() {
    const pathname = usePathname();

    useEffect(() => {
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        document.documentElement.dataset.scrollFx = reduced ? "reduced" : "full";

        // GSAP and ScrollTrigger are the heaviest script on the site, and only
        // TrackItems' card grids give them anything to do. So they are fetched
        // on demand, and only where one exists — every other page, the home
        // page included, never downloads them.
        if (!document.querySelector("[data-lift]")) return;

        let cancelled = false;
        let teardown: (() => void) | undefined;
        Promise.all([import("gsap"), import("gsap/ScrollTrigger")])
            .then(([{ default: gsap }, { ScrollTrigger }]) => {
                // The route changed while the chunks were in flight.
                if (cancelled) return;
                gsap.registerPlugin(ScrollTrigger);
                teardown = animate(gsap, ScrollTrigger);
            })
            // Offline, or a chunk that failed to load: the page stays still,
            // which is a complete page — every effect here is an enhancement.
            .catch(() => {});

        return () => {
            cancelled = true;
            teardown?.();
        };
    }, [pathname]);

    return null;
}

/** Builds every scroll effect on the current page; returns its teardown. */
function animate(gsap: Gsap, ScrollTrigger: ScrollTriggerType): () => void {
    const ctx = gsap.context(() => {
        gsap.utils.toArray<HTMLElement>("[data-lift]").forEach((group) => {
            const items = gsap.utils.toArray<HTMLElement>(":scope > li", group);
            items.forEach((item, i) => {
                gsap.fromTo(
                    item,
                    { opacity: 0 },
                    {
                        opacity: 1,
                        ease: "power2.out",
                        scrollTrigger: {
                            trigger: item,
                            start: `top ${88 - (i % 2) * 4}%`,
                            end: "top 55%",
                            scrub: 0.7,
                        },
                    },
                );
            });
        });
    });

    /* ====================================================================
       MEASUREMENTS SETTLE LONG AFTER FIRST PAINT

       Every start and end above is a pixel offset measured once, and a
       gallery's images decode over seconds, each one that lands moving
       everything below it. So listen for the things that actually change
       the page — images finishing, the webfont swapping in — and refresh
       after they stop arriving.

       `refresh(true)` IS THE SAFE FORM, AND IT MATTERS. The bare
       `refresh()` runs at once, even mid-scroll, and a refresh scrolls the
       page to the top and back in one frame to measure it. On a phone that
       write cancels the fling under the reader's thumb. The safe form waits
       for scrolling to end first.
       ==================================================================== */
    const abort = new AbortController();
    let settle = 0;

    const scheduleRefresh = (delay = 200) => {
        window.clearTimeout(settle);
        settle = window.setTimeout(() => ScrollTrigger.refresh(true), delay);
    };

    scheduleRefresh(300);

    // `img.complete` covers anything already cached, so only genuinely
    // pending images cost a listener. `once` is not enough on its own —
    // the signal also has to be dropped if the route changes first.
    Array.from(document.images).forEach((img) => {
        if (img.complete) return;
        const onSettled = () => scheduleRefresh();
        img.addEventListener("load", onSettled, { once: true, signal: abort.signal });
        img.addEventListener("error", onSettled, { once: true, signal: abort.signal });
    });

    document.fonts?.ready.then(() => {
        if (!abort.signal.aborted) scheduleRefresh();
    });

    return () => {
        window.clearTimeout(settle);
        abort.abort();
        ctx.revert();
    };
}
