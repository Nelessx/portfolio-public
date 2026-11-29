"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import type { Track } from "@/lib/content/types";
import PhoneMenu from "./PhoneMenu";
import { useSettings } from "./SettingsProvider";
import ThemeToggle from "./ThemeToggle";

/**
 * Site header.
 *
 * Navigation is built from the tracks in the CMS, so adding a discipline in the
 * Studio puts it in the nav — here and in the footer — with no code change.
 */
export default function Header({ tracks }: { tracks: Track[] }) {
    const { name } = useSettings();
    const pathname = usePathname();
    const [scrolled, setScrolled] = useState(false);
    const [overDark, setOverDark] = useState(false);
    const [open, setOpen] = useState(false);

    /**
     * The phone menu mounts on the first open and then stays, so closing it
     * can animate. Desktop never opens it, so desktop never renders it — and
     * its links are not prefetched on every phone page load before anyone has
     * asked for the menu.
     */
    const [menuMounted, setMenuMounted] = useState(false);

    /**
     * Any navigation closes the menu — not only a tap on one of its rows. The
     * wordmark, the back button and a link inside the page all change the
     * path without going through the menu, and used to leave it open over the
     * new page. Adjusted during render, which is React's pattern for state
     * derived from a changing prop, rather than in an effect a frame late.
     */
    const [menuPath, setMenuPath] = useState(pathname);
    if (menuPath !== pathname) {
        setMenuPath(pathname);
        setOpen(false);
    }

    /**
     * Whether the page being viewed belongs to a track that forces its own
     * ground, in which case the theme toggle is hidden rather than left
     * visible and inert.
     *
     * Read from `tracks` — already here for the navigation — rather than by
     * looking for `[data-room]` in the DOM: this has to be right on the very
     * first render, and a DOM query is only right one frame later, which is a
     * toggle that appears and then vanishes.
     *
     * The first path segment covers `/photography` and `/photography/kirtipur`
     * together, which is deliberate: a set opened from a dark room stays in it.
     */
    const room = tracks.find((t) => t.slug === pathname.split("/")[1])?.room ?? "page";
    const inRoom = room !== "page";

    /**
     * Two things come off one scroll listener.
     *
     * `scrolled` is the shape change. `overDark` is the TONE change, and it is
     * not the same question: the hero is a dark room in both themes, so on the
     * light theme this bar spends the opening screen floating over charcoal
     * while inheriting the page's dark ink. The glass is translucent and takes
     * the charcoal on its own; the text does not, and lands around 1.4:1.
     *
     * It is answered by asking the backdrop rather than by guessing from a
     * scroll offset. [data-dark-ground] marks anything that paints charcoal
     * regardless of theme. A ground counts while its box spans the bar and it
     * is still mostly opaque. The box is read with its transform, so the
     * hero's field rising out of the top during the opening's hold (a CSS
     * scroll-driven animation) stops counting as its foot passes the bar. The
     * opacity is the COMPUTED one, so a ground faded by CSS rather than inline
     * style reads right too. It is one element, read only inside the settle
     * window below.
     *
     * IT IS A LIST, NOT ONE ELEMENT, and that is the fix. It used to query
     * [data-light] — the hero's field, which exists on the home page alone —
     * and return false the moment it found nothing. So a dark room on a track
     * page scrolled a bar carrying the LIGHT theme's near-black ink across a
     * near-black ground: the identical 1.4:1 failure this was written to
     * prevent, on the one page type that did not have the marker.
     *
     * A scroll opens a SETTLE WINDOW and the sample runs per frame inside it,
     * rather than once per scroll event. A ground that is still moving after
     * the last scroll event (a smooth scroll, a layout shift as an image
     * lands) is then read again until it stops, and rAF is where these reads
     * belong anyway — one batched forced layout before paint, rather than one
     * per scroll event mid-frame. React bails on an unchanged setState, so a
     * steady window is frames of two rect reads and no renders. `resize`
     * opens the window too: the room's geometry moves without a scroll.
     */
    useEffect(() => {
        let frame = 0;
        let settleUntil = 0;

        const sample = () => {
            setScrolled(window.scrollY > 8);

            const grounds = document.querySelectorAll<HTMLElement>("[data-dark-ground]");
            let dark = false;
            for (const ground of grounds) {
                const box = ground.getBoundingClientRect();
                if (box.top >= 64 || box.bottom <= 64) continue;
                if (parseFloat(getComputedStyle(ground).opacity) <= 0.55) continue;
                dark = true;
                break;
            }
            setOverDark(dark);
        };

        const tick = () => {
            sample();
            frame = performance.now() < settleUntil ? requestAnimationFrame(tick) : 0;
        };

        const open = () => {
            settleUntil = performance.now() + 900;
            if (!frame) frame = requestAnimationFrame(tick);
        };

        sample();
        window.addEventListener("scroll", open, { passive: true });
        window.addEventListener("resize", open, { passive: true });
        return () => {
            if (frame) cancelAnimationFrame(frame);
            window.removeEventListener("scroll", open);
            window.removeEventListener("resize", open);
        };
    }, [pathname]);

    useEffect(() => {
        if (!open) return;

        const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
        document.addEventListener("keydown", onKey);

        // The panel covers the page, so the page beneath must not scroll.
        document.body.style.overflow = "hidden";

        // The panel is md:hidden, so widening past md hides it while `open`
        // stays true — leaving the page permanently scroll-locked with no
        // visible way to release it.
        const desktop = window.matchMedia("(min-width: 768px)");
        const onDesktop = (e: MediaQueryListEvent | MediaQueryList) => {
            if (e.matches) setOpen(false);
        };
        desktop.addEventListener("change", onDesktop);

        return () => {
            document.removeEventListener("keydown", onKey);
            desktop.removeEventListener("change", onDesktop);
            document.body.style.overflow = "";
        };
    }, [open]);

    const links = [
        ...tracks.map((track) => ({ href: `/${track.slug}`, label: track.title })),
        { href: "/about", label: "About" },
        { href: "/contact", label: "Contact" },
    ];

    const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

    /**
     * One rule that slides between nav items, rather than one rule per item.
     *
     * Taken from linearity.io, which measures its active tab and writes
     * --pill-left / --pill-width to the container so a single element can be
     * positioned in CSS. Doing it this way means the marker travels between
     * sections instead of cross-fading in place, and the browser animates one
     * transform rather than toggling N scaleX values.
     *
     * Measured in an effect rather than during render because offsetLeft forces
     * layout, and re-measured on resize because the nav is fluid.
     */
    const navRef = useRef<HTMLElement>(null);
    useEffect(() => {
        const nav = navRef.current;
        if (!nav) return;

        const measure = () => {
            const active = nav.querySelector<HTMLElement>("[data-active=\"true\"]");
            if (!active) {
                nav.style.setProperty("--ind-opacity", "0");
                delete nav.dataset.navReady;
                return;
            }
            nav.style.setProperty("--ind-x", `${active.offsetLeft}px`);
            nav.style.setProperty("--ind-w", `${active.offsetWidth}px`);
            nav.style.setProperty("--ind-opacity", "1");
            // Transitions are gated on this, so the first placement is a jump
            // to the right spot rather than a slide from the left edge.
            nav.dataset.navReady = "true";
        };

        const raf = requestAnimationFrame(measure);
        const observer = new ResizeObserver(measure);
        observer.observe(nav);

        return () => {
            cancelAnimationFrame(raf);
            observer.disconnect();
        };
    }, [pathname, tracks]);

    return (
        <>
            {/* The header is only a positioning context; the bar inside it is
                the thing that changes. `pointer-events-none` on the wrapper
                stops the transparent full-width strip from swallowing clicks
                meant for the page once the bar has shrunk away from its edges. */}
            <header
                data-plane="raise"
                // The open phone menu is the page's own ground, so the bar
                // over it is never over the hero's dark field.
                data-over-dark={overDark && !open ? "true" : undefined}
                className="pointer-events-none sticky top-0 z-50 pt-3 sm:pt-4"
            >
                {/* Once scrolled the bar stops being one object and becomes two.
                    The wordmark and the navigation are different things — an
                    identity and a set of destinations — and giving each its own
                    pane says so. It also lets them sit at opposite ends without
                    a wide empty plate stretched between them.

                    The container itself never carries glass; it only positions.
                    Each pane below picks it up when scrolled. */}
                <div
                    className={`mx-auto flex w-full items-center justify-between px-3 transition-all duration-500 ease-out sm:px-5 ${
                        scrolled ? "max-w-[68rem] gap-4" : "max-w-[78rem] gap-6"
                    }`}
                >
                    <Link
                        href="/"
                        className={`glass glass-panel pointer-events-auto title-sm inline-flex shrink-0 items-center truncate transition-all duration-500 ease-out hover:opacity-70 ${
                            scrolled
                                ? "h-9 rounded-full px-3.5"
                                : "h-11 rounded-[var(--radius-xl)] px-4"
                        }`}
                    >
                        {name}
                    </Link>

                    {/* Nav is set in the same mono-uppercase language as every
                        other piece of metadata on the site, rather than in body
                        sans. It reads as apparatus around the content instead of
                        as content, which is what a nav is.

                        The active item is marked with a rule, not only a colour
                        shift — in a monochrome palette a one-step tone change
                        between muted and fg is too quiet to locate at a glance. */}
                    {/* The second pane: destinations and the theme control. The
                        toggle sits inside it rather than beside it, so the pill
                        ends on a round button that echoes its own end cap —
                        which is why the right padding is so much tighter than
                        the left. */}
                    <div
                        className={`glass glass-panel pointer-events-auto flex items-center transition-all duration-500 ease-out ${
                            scrolled
                                ? "h-9 gap-1.5 rounded-full pl-4 pr-1.5"
                                : "h-11 gap-2 rounded-[var(--radius-xl)] pl-5 pr-2.5"
                        }`}
                    >
                        <nav
                            ref={navRef}
                            // The pill overhangs its label by 0.7rem each side,
                            // which is more than the pane gap — so on /contact
                            // it ran INTO the theme button: measured -3.7px
                            // unscrolled, and only 2.3px clear when scrolled.
                            // mr-4 pays back the overhang and leaves 12.3px,
                            // the same gap the pill keeps from the label before
                            // it at lg. Keyed to the TOGGLE, not to `scrolled`:
                            // in a room the toggle is not rendered, and the
                            // margin would be dead space at the pane edge.
                            className={`relative hidden min-w-0 items-center gap-4 md:flex lg:gap-6 ${
                                !inRoom ? "md:mr-4" : scrolled ? "md:mr-2" : ""
                            }`}
                        >
                            {links.map((link) => (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    data-active={isActive(link.href) ? "true" : undefined}
                                    aria-current={isActive(link.href) ? "page" : undefined}
                                    // `relative z-[1]` puts the label above the
                                    // chip. The indicator is a SIBLING that
                                    // comes after these in source order, so
                                    // while it was a 2px rule below the text it
                                    // could never overlap; as a full-height
                                    // pill it paints straight over the word
                                    // without this.
                                    //
                                    // pt/pb rather than py: measured via CDP
                                    // (Range.getBoundingClientRect() on the
                                    // text node vs the pill's own rect), the
                                    // glyph ink sits 1.69px above the pill's
                                    // centre under the old py-1 + a bad first
                                    // attempt here — Geist Mono's ascent sits
                                    // well above its baseline, so a symmetric
                                    // line-height box centres the LINE, not
                                    // the ink. padding-top carries the extra
                                    // weight, which is what moves content
                                    // DOWN inside an unchanged box (padding-
                                    // bottom does not). Sum stays 8px, so the
                                    // link's total height — and the
                                    // indicator's own centring math — is
                                    // unchanged.
                                    className={`relative z-[1] label pt-[4.7px] pb-[3.3px] transition-colors ${
                                        isActive(link.href) ? "text-fg" : "hover:text-fg"
                                    }`}
                                >
                                    {link.label}
                                </Link>
                            ))}
                            <span aria-hidden="true" className="nav-indicator" />
                        </nav>

                        {!inRoom && <ThemeToggle />}
                        <button
                            type="button"
                            onClick={() => {
                                setMenuMounted(true);
                                setOpen((v) => !v);
                            }}
                            aria-expanded={open}
                            aria-controls={menuMounted ? "phone-menu" : undefined}
                            aria-label={open ? "Close menu" : "Open menu"}
                            className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-line bg-[var(--control-fill)] text-muted transition-colors hover:border-line-strong hover:text-fg md:hidden"
                        >
                            {/* Two strokes that turn into the ×, rather than
                                one icon swapped for another. */}
                            <span
                                aria-hidden="true"
                                className="menu-glyph"
                                data-open={open ? "" : undefined}
                            >
                                <span />
                                <span />
                            </span>
                        </button>
                    </div>
                </div>
            </header>

            {menuMounted && (
                <PhoneMenu
                    open={open}
                    tracks={tracks}
                    isActive={isActive}
                    onClose={() => setOpen(false)}
                />
            )}
        </>
    );
}
