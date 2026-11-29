"use client";

import { usePathname } from "next/navigation";

import { useReveal } from "@/lib/useReveal";

/**
 * Runs the reveal observer for the current page.
 *
 * Re-keyed on the pathname so a client-side navigation picks up the new page's
 * `[data-reveal]` elements — otherwise only the first page ever animates.
 */
export default function RevealController() {
    const pathname = usePathname();
    useReveal([pathname]);
    return null;
}
