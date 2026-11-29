"use client";

import { useEffect, useState } from "react";
import { useSettings } from "./SettingsProvider";

/**
 * Live local time in the timezone set in the CMS. Rendered only after mount so
 * the server and client markup can never disagree.
 *
 * The server renders NOTHING here, not a placeholder. `--:--:--` used to ship
 * in the static HTML of every page, twice, immediately after the one geographic
 * term the site states — so the crawlable sentence read "Kathmandu, Nepal —
 * --:--:--". Harmless to a browser, which replaces it within a frame; not
 * harmless to anything that reads the HTML without running it, which is most of
 * what now summarises a person from their website.
 *
 * Baking the render-time clock in instead would be worse: these pages are
 * prerendered, so it would freeze one specific wrong time into the HTML and
 * state it as fact rather than obviously withholding it.
 *
 * The width is reserved so the line does not reflow when the time arrives.
 */
export default function LocalClock({ className = "" }: { className?: string }) {
    const { timezone } = useSettings();
    const [time, setTime] = useState<string | null>(null);

    useEffect(() => {
        const format = () =>
            new Intl.DateTimeFormat("en-GB", {
                timeZone: timezone,
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
                hour12: false,
            }).format(new Date());

        const tick = () => setTime(format());
        // rAF keeps the first update out of the effect body (avoids a
        // synchronous setState) while still showing the time immediately.
        const raf = requestAnimationFrame(tick);
        const id = setInterval(tick, 1000);
        return () => {
            cancelAnimationFrame(raf);
            clearInterval(id);
        };
    }, [timezone]);

    return (
        <span
            className={`inline-block min-w-[8ch] tabular-nums ${className}`}
            suppressHydrationWarning
        >
            {time}
        </span>
    );
}
