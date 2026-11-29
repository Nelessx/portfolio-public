"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

import { useTheme } from "./ThemeProvider";

/**
 * Light/dark switch.
 *
 * The icon renders only after mount: on the server there is no way to know
 * which theme the visitor's system prefers, so drawing one would guarantee a
 * wrong icon on first paint for half of them. A fixed-size placeholder holds
 * the space so nothing shifts.
 */
export default function ThemeToggle({ className = "" }: { className?: string }) {
    const { resolved, toggle } = useTheme();
    const [mounted, setMounted] = useState(false);

    // rAF rather than a bare setState, so the flag lands outside the effect body.
    useEffect(() => {
        const raf = requestAnimationFrame(() => setMounted(true));
        return () => cancelAnimationFrame(raf);
    }, []);

    return (
        <button
            type="button"
            onClick={toggle}
            aria-label={mounted ? `Switch to ${resolved === "dark" ? "light" : "dark"} mode` : "Switch theme"}
            className={`inline-flex h-6 w-6 items-center justify-center rounded-full border border-line bg-[var(--control-fill)] text-muted transition-colors duration-200 hover:border-line-strong hover:text-fg ${className}`}
        >
            {mounted ? (
                resolved === "dark" ? <Sun size={13} /> : <Moon size={13} />
            ) : (
                <span className="block h-[13px] w-[13px]" />
            )}
        </button>
    );
}
