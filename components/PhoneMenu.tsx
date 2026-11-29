"use client";

import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import type { Track } from "@/lib/content/types";
import { brandFor, iconFor, relFor } from "@/lib/socials";
import LocalClock from "./LocalClock";
import ResumeLink from "./ResumeLink";
import { useSettings } from "./SettingsProvider";

/**
 * The phone menu — an index of the site, not a list of links.
 *
 * It replaced a translucent glass panel whose five 20px links sat at the
 * bottom of an otherwise empty sheet. The glass was the deeper problem: behind
 * it was whatever the page happened to be showing — the hero's red light, a
 * photograph — so the menu looked different, and read worse, on every page.
 * This sheet is opaque and made of the page's own ground, so it reads the same
 * everywhere and the type can do the work.
 *
 * Each track says what it holds (its count, from the CMS) and what it is (its
 * tagline), so the menu answers "where should I go" rather than only listing
 * names. The bottom is the reach zone: availability, the local time, the
 * profiles and the one action that matters, all under the thumb.
 *
 * Header mounts this on the first open and keeps it, so the close can animate
 * and desktop never renders it at all. Every visual rule — the curtain, the
 * staggered rise, the type — is in globals.css under THE PHONE MENU.
 */
export default function PhoneMenu({
    open,
    tracks,
    isActive,
    onClose,
}: {
    open: boolean;
    tracks: Track[];
    isActive: (href: string) => boolean;
    onClose: () => void;
}) {
    const { availability, location, socials, resume } = useSettings();
    const elsewhere = [...socials, { label: "Résumé", href: resume }];

    const rows = [
        ...tracks.map((track) => ({
            href: `/${track.slug}`,
            label: track.title,
            note: track.tagline,
            count: track.count,
            noun: track.count === 1 ? track.noun : track.nounPlural,
        })),
        { href: "/about", label: "About", note: undefined, count: 0, noun: "" },
    ];

    return (
        <div
            id="phone-menu"
            className="phone-menu md:hidden"
            data-open={open ? "" : undefined}
            // Closed, it is still in the DOM for the exit animation; inert
            // takes it out of the tab order and the accessibility tree.
            inert={!open}
        >
            <nav aria-label="Menu" className="phone-menu-index">
                {rows.map((row, i) => {
                    const active = isActive(row.href);
                    return (
                        <Link
                            key={row.href}
                            href={row.href}
                            onClick={onClose}
                            aria-current={active ? "page" : undefined}
                            className="phone-menu-row"
                            style={{ "--i": i } as CSSProperties}
                        >
                            <span className="phone-menu-title">
                                {row.label}
                                {row.count > 0 && (
                                    <>
                                        <sup aria-hidden="true" className="phone-menu-count">
                                            {row.count}
                                        </sup>
                                        <span className="sr-only">
                                            , {row.count} {row.noun}
                                        </span>
                                    </>
                                )}
                            </span>
                            {row.note && <span className="phone-menu-note">{row.note}</span>}
                            <span aria-hidden="true" className="phone-menu-mark">
                                {active ? (
                                    <span className="phone-menu-here" />
                                ) : (
                                    <ArrowRight size={18} strokeWidth={1.5} />
                                )}
                            </span>
                        </Link>
                    );
                })}
            </nav>

            <div className="phone-menu-reach" style={{ "--i": rows.length } as CSSProperties}>
                <div className="phone-menu-status">
                    {availability && (
                        <p className="label flex items-center gap-2 text-fg">
                            <span
                                aria-hidden="true"
                                className="status-dot h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                            />
                            {availability}
                        </p>
                    )}
                    <p className="label">
                        {location} — <LocalClock />
                    </p>
                </div>

                <div className="phone-menu-elsewhere">
                    {elsewhere.map((link) => {
                        const Icon = iconFor(link.label);
                        // A button while the PDF is not ready, so it carries
                        // the size the anchor rule (.phone-menu-elsewhere > a)
                        // would otherwise give it.
                        if (link.label === "Résumé") {
                            return (
                                <ResumeLink
                                    key={link.label}
                                    href={link.href}
                                    rel={relFor(link.label)}
                                    label={link.label}
                                    style={{ "--brand": brandFor(link.label) } as CSSProperties}
                                    className="brand-chip grid h-11 w-11 place-items-center rounded-full"
                                    align="end"
                                >
                                    <Icon size={18} strokeWidth={1.6} aria-hidden="true" />
                                </ResumeLink>
                            );
                        }
                        return (
                            <a
                                key={link.label}
                                href={link.href}
                                target="_blank"
                                rel={relFor(link.label)}
                                aria-label={link.label}
                                style={{ "--brand": brandFor(link.label) } as CSSProperties}
                                className="brand-chip"
                            >
                                <Icon size={18} strokeWidth={1.6} aria-hidden="true" />
                            </a>
                        );
                    })}
                </div>

                <Link
                    href="/contact"
                    onClick={onClose}
                    aria-current={isActive("/contact") ? "page" : undefined}
                    className="btn btn-solid phone-menu-cta"
                >
                    Get in touch
                    <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
                </Link>
            </div>
        </div>
    );
}
