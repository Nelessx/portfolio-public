"use client";

import { useEffect, useRef } from "react";

/**
 * The light in the opening — and the only thing on this site that responds to a
 * pointer.
 *
 * It LEANS the light; it does not carry it. A lamp that sits under the cursor is
 * a spotlight, and a spotlight is a toy: it announces a mechanism, invites you
 * to play with it, and dies completely on a phone. A bounded offset added on top
 * of a drift that never stops reads instead as a room that has noticed someone
 * is in it. On touch the offset is simply never applied and nothing is missing,
 * because the drift was always the whole effect.
 *
 * The drift itself is not here. It is four CSS animations on four empty divs,
 * which the compositor runs with no main thread at all — so the RESTING cost of
 * this component is ZERO JavaScript per frame, and the light works with
 * JavaScript disabled. This file only adds the lean and the pause.
 *
 * Nothing in the DOM it renders contains a glyph, which is the point:
 * `will-change` is never set, no text is ever promoted, and the headline it
 * lights is never touched.
 */

/** Per-frame approach. 0.075 lands in about half a second — slow enough to read
 *  as mass, fast enough not to feel broken. Instantaneous response reads as a
 *  lookup table; the lag is what reads as a room. */
const EASE = 0.075;

/** Below this the loop STOPS rather than chasing the last thousandth. */
const SETTLED = 0.0015;

export default function HeroLight() {
    const root = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const field = root.current;
        const hero = field?.closest<HTMLElement>("[data-focus]");
        if (!field || !hero) return;

        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const fine = window.matchMedia("(pointer: fine)").matches;

        // The resolved branch, written where it can be READ — the same
        // convention the scroll layer uses for data-scroll-fx.
        hero.dataset.heroLight = reduced ? "still" : fine ? "lean" : "drift";

        // Reduced motion: the CSS has already stopped everything and left the
        // light standing. There is nothing here to drive.
        if (reduced) {
            return () => {
                delete hero.dataset.heroLight;
            };
        }

        let frame = 0;
        let onScreen = true;
        let awake = !document.hidden;
        let tx = 0;
        let ty = 0;
        let cx = 0;
        let cy = 0;
        let vw = window.innerWidth || 1;
        let vh = window.innerHeight || 1;

        const running = () => onScreen && awake;

        const setRun = () => {
            const run = running();
            hero.dataset.heroRun = run ? "on" : "off";
            if (!run && frame) {
                cancelAnimationFrame(frame);
                frame = 0;
            }
        };

        const step = () => {
            frame = 0;
            cx += (tx - cx) * EASE;
            cy += (ty - cy) * EASE;
            // Written on the FIELD, never on [data-focus]. The field's whole
            // subtree is six empty divs; the hero's contains every word span of
            // the largest type on the site. This is the difference between
            // invalidating six nodes a frame and invalidating fifty.
            field.style.setProperty("--hero-lx", cx.toFixed(4));
            field.style.setProperty("--hero-ly", cy.toFixed(4));
            if (Math.abs(tx - cx) > SETTLED || Math.abs(ty - cy) > SETTLED) {
                frame = requestAnimationFrame(step);
            }
        };

        const kick = () => {
            if (!frame && running()) frame = requestAnimationFrame(step);
        };

        // The VIEWPORT is the frame of reference, not the section: the light is
        // in the room, not inside a box. That also means the handler never reads
        // layout, so a pointer move never forces one.
        const onMove = (e: PointerEvent) => {
            if (e.pointerType === "touch" || !running()) return;
            tx = Math.max(-1, Math.min(1, (e.clientX / vw) * 2 - 1));
            ty = Math.max(-1, Math.min(1, (e.clientY / vh) * 2 - 1));
            kick();
        };

        // Pointer gone, or the window is no longer the one being looked at. The
        // light drifts back to centre over half a second. A page that goes quiet
        // when you look at your other monitor is not a page playing an animation
        // at you — and this is the whole of that idea, in one line.
        const recentre = () => {
            tx = 0;
            ty = 0;
            kick();
        };

        const onResize = () => {
            vw = window.innerWidth || 1;
            vh = window.innerHeight || 1;
        };

        const onVisibility = () => {
            awake = !document.hidden;
            setRun();
            kick();
        };

        const io = new IntersectionObserver(
            ([entry]) => {
                onScreen = entry.isIntersecting;
                setRun();
                kick();
            },
            { rootMargin: "15% 0px" },
        );
        io.observe(hero);

        document.addEventListener("visibilitychange", onVisibility);
        window.addEventListener("resize", onResize, { passive: true });

        if (fine) {
            window.addEventListener("pointermove", onMove, { passive: true });
            document.addEventListener("pointerleave", recentre);
            window.addEventListener("blur", recentre);
        }

        setRun();

        return () => {
            if (frame) cancelAnimationFrame(frame);
            io.disconnect();
            document.removeEventListener("visibilitychange", onVisibility);
            window.removeEventListener("resize", onResize);
            window.removeEventListener("pointermove", onMove);
            document.removeEventListener("pointerleave", recentre);
            window.removeEventListener("blur", recentre);
            field.style.removeProperty("--hero-lx");
            field.style.removeProperty("--hero-ly");
            delete hero.dataset.heroLight;
            delete hero.dataset.heroRun;
        };
    }, []);

    // Three boxes per lamp, one transform each — see the note in globals.css.
    // Server-rendered, so there is no frame in which the hero is unlit and no
    // fade-up to arrange: the room was lit before anyone arrived, which is the
    // difference between a room and a cue.
    // Two markers, two readers, deliberately not merged. `data-light` is this
    // element's identity — the stacking rule in globals.css excludes it by
    // that attribute. `data-dark-ground` is a claim about
    // what it PAINTS, which the header reads to know whether its ink is over
    // charcoal; a track's room makes the same claim without being this field.
    return (
        <div ref={root} data-light data-dark-ground aria-hidden="true" className="hero-field">
            <div className="hero-lamp hero-lamp--key">
                <div className="hero-lamp__drift">
                    <span className="hero-lamp__glow" />
                </div>
            </div>
            <div className="hero-lamp hero-lamp--fill">
                <div className="hero-lamp__drift">
                    <span className="hero-lamp__glow" />
                </div>
            </div>
        </div>
    );
}
