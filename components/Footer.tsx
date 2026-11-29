"use client";

import type { CSSProperties } from "react";

import { brandFor, iconFor, relFor } from "@/lib/socials";
import LocalClock from "./LocalClock";
import ResumeLink from "./ResumeLink";
import { useSettings } from "./SettingsProvider";

/**
 * Site footer — three panes, one per zone.
 *
 * Split out of the single wide sheet so it answers the header: the page opens
 * with detached glass panes and now closes with them. It also fixes something
 * the sheet could not — three zones inside one box are three regions of one
 * object, and the eye has to be told where each begins. Three objects need no
 * telling.
 *
 * The footer element itself carries no material now; it only positions, exactly
 * like the header's wrapper, and its max-width and gutter are copied from there
 * so the panes sit on the same vertical lines as the nav above them.
 *
 * The grid is 1fr / auto / 1fr rather than justify-between, because with
 * space-between the middle item is only centred when the two ends happen to be
 * the same width. Equal fr columns either side of an auto one put the address on
 * the true centre line regardless of how wide the email or the icon row get.
 */
const PANE = "glass glass-panel inline-flex h-11 w-fit items-center rounded-full";
export default function Footer() {
    const { email, location, socials, resume } = useSettings();

    // Résumé rides along with the socials: same shape, same treatment, and it is
    // the same kind of thing — somewhere else to find me.
    const elsewhere = [...socials, { label: "Résumé", href: resume }];

    return (
        <footer data-plane="raise" className="mt-24 pb-3 sm:pb-5 md:mt-32">
            <div className="mx-auto grid w-full max-w-[78rem] justify-items-center gap-3 px-3 sm:grid-cols-[1fr_auto_1fr] sm:items-center sm:gap-4 sm:px-5">
                <a
                    href={`mailto:${email}`}
                    className={`${PANE} px-5 text-sm text-muted transition-colors hover:text-fg sm:justify-self-start`}
                >
                    {email}
                </a>

                <p className={`${PANE} label px-5`}>
                    {location} — <LocalClock />
                </p>

                <nav className={`${PANE} gap-1 px-1.5 sm:justify-self-end`}>
                    {elsewhere.map((link) => {
                        const Icon = iconFor(link.label);
                        // The résumé is the row's last chip, so its note lines
                        // up with the right edge rather than running off it.
                        if (link.label === "Résumé") {
                            return (
                                <ResumeLink
                                    key={link.label}
                                    href={link.href}
                                    rel={relFor(link.label)}
                                    label={link.label}
                                    title={link.label}
                                    style={{ "--brand": brandFor(link.label) } as CSSProperties}
                                    className="brand-chip inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-[var(--glass-btn-fill)]"
                                    align="end"
                                >
                                    <Icon size={15} strokeWidth={1.75} aria-hidden="true" />
                                </ResumeLink>
                            );
                        }
                        return (
                            <a
                                key={link.label}
                                href={link.href}
                                target="_blank"
                                // `me` on profiles, not on the résumé PDF — the
                                // reasoning lives with relFor in lib/socials.
                                rel={relFor(link.label)}
                                // The icon is the entire link, so the name has to
                                // come from somewhere. aria-label on the anchor
                                // supplies it and aria-hidden on the glyph stops
                                // the SVG contributing a second, worse one.
                                aria-label={link.label}
                                title={link.label}
                                style={{ "--brand": brandFor(link.label) } as CSSProperties}
                                // No .glass-btn here any more: the chips now sit
                                // INSIDE a glass pane, and glass on glass reads
                                // as two sheets stacked rather than one control
                                // in one bar. They keep the brand behaviour and
                                // get their shape from the pane instead.
                                className="brand-chip inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-[var(--glass-btn-fill)]"
                            >
                                <Icon size={15} strokeWidth={1.75} aria-hidden="true" />
                            </a>
                        );
                    })}
                </nav>
            </div>
        </footer>
    );
}
