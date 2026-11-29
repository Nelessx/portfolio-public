"use client";

import { useEffect } from "react";

/**
 * Reveals `[data-reveal]` elements as they enter the viewport.
 *
 * One observer, one class toggle; the transition itself lives in CSS. Elements
 * reveal once and are then unobserved, so scrolling back up does not replay
 * anything.
 *
 * IT ARMS CONTINUOUSLY, NOT ONCE, and that is the whole point of the rewrite.
 *
 * The old version took a single `querySelectorAll` snapshot per effect run.
 * Since `.js [data-reveal]` sets `opacity: 0`, anything that mounted after
 * that snapshot — a load-more page, a filtered list, the contents of a tab,
 * anything lazy — was left permanently invisible rather than merely
 * unanimated. It failed silently and looked like a rendering bug, so the
 * practical effect was that no such UI could be built at all.
 *
 * A MutationObserver re-arms whatever appears. `armed` keeps that idempotent:
 * re-observing an element already revealed would not break anything, but
 * re-observing on every mutation would mean an IntersectionObserver callback
 * per element per frame during a scrub. A WeakSet rather than a data attribute
 * so nothing is written into the DOM and detached nodes stay collectable.
 *
 * Only `childList` is watched. GSAP writes inline styles on every scrubbed
 * frame, and observing `attributes` would wake this on all of them.
 *
 * On a first page load the first screen has usually been revealed already, by
 * REVEAL_BOOT (lib/reveal-boot.ts) before hydration, using these same rules.
 * Keep the two in step if the rules change.
 */
export function useReveal(deps: unknown[] = []) {
    useEffect(() => {
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const armed = new WeakSet<HTMLElement>();

        // Reduced motion still has to arm new content — it just resolves it
        // immediately instead of waiting for an intersection.
        const observer = reduced
            ? null
            : new IntersectionObserver(
                  (entries) => {
                      // Sorted into document order first. The spec does not
                      // promise entries arrive that way, and an unsorted batch
                      // would stagger a row right-to-left at random.
                      const shown = entries
                          .filter((entry) => entry.isIntersecting)
                          .sort((a, b) =>
                              a.target.compareDocumentPosition(b.target) &
                              Node.DOCUMENT_POSITION_FOLLOWING
                                  ? -1
                                  : 1,
                          );

                      // Position WITHIN THIS BATCH, per stagger root.
                      //
                      // A grid's column count is a media query, so no index
                      // written into the markup can be right at every width:
                      // the gallery used `(i % 3) * 60`, which staggers a
                      // three-across row correctly and turns into arbitrary
                      // jitter at one column, where each item crosses alone.
                      //
                      // Elements that cross together are exactly the ones that
                      // need separating, and they arrive here in one callback.
                      // Counting within the batch is therefore correct at any
                      // column count without either the markup or this file
                      // knowing how many columns there are.
                      const batch = new Map<HTMLElement, number>();

                      shown.forEach((entry) => {
                          const el = entry.target as HTMLElement;

                          // An authored delay always wins — the hero sequence
                          // is a composition, not a grid.
                          let delay = Number(el.dataset.revealDelay ?? 0);

                          if (el.dataset.revealDelay === undefined) {
                              const root = el.closest<HTMLElement>("[data-reveal-stagger]");
                              if (root) {
                                  const n = batch.get(root) ?? 0;
                                  batch.set(root, n + 1);
                                  delay = n * (Number(root.dataset.revealStagger) || 60);
                              }
                          }

                          window.setTimeout(() => el.classList.add("is-visible"), delay);
                          observer?.unobserve(el);
                      });
                  },
                  { rootMargin: "0px 0px -12% 0px", threshold: 0.08 },
              );

        const arm = () => {
            document.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => {
                if (armed.has(el)) return;
                armed.add(el);
                if (observer) observer.observe(el);
                else el.classList.add("is-visible");
            });
        };

        arm();

        // Coalesced to one pass per frame: a React commit can fire hundreds of
        // childList records, and each would otherwise cost a full document
        // query.
        let frame = 0;
        const mutations = new MutationObserver(() => {
            if (frame) return;
            frame = window.requestAnimationFrame(() => {
                frame = 0;
                arm();
            });
        });
        mutations.observe(document.body, { childList: true, subtree: true });

        return () => {
            mutations.disconnect();
            if (frame) window.cancelAnimationFrame(frame);
            observer?.disconnect();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, deps);
}
