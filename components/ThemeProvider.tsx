"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type Theme = "system" | "light" | "dark";

const STORAGE_KEY = "nk:theme";

interface ThemeState {
    /** What the visitor chose. "system" means follow the OS. */
    theme: Theme;
    /** What is actually on screen right now — never "system". */
    resolved: "light" | "dark";
    setTheme: (theme: Theme) => void;
    /** Flip between light and dark, leaving "system" behind. */
    toggle: () => void;
}

const ThemeContext = createContext<ThemeState | null>(null);

export function useTheme(): ThemeState {
    const context = useContext(ThemeContext);
    if (!context) throw new Error("useTheme must be used inside <ThemeProvider>");
    return context;
}

/**
 * Runs before first paint, from <head>, so the correct theme is painted on the
 * very first frame — no white flash for someone in dark mode. It only writes
 * `data-theme` for an explicit choice; "system" is left to the CSS media query,
 * which means the page follows the OS live if the visitor changes it.
 *
 * Also sets `.js`, which is what arms the reveal animations in globals.css.
 */
export const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem('${STORAGE_KEY}');if(t==='light'||t==='dark'){document.documentElement.setAttribute('data-theme',t)}}catch(e){}document.documentElement.classList.add('js')})()`;

const systemTheme = (): "light" | "dark" =>
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";

export default function ThemeProvider({ children }: { children: React.ReactNode }) {
    // Starts as "system" on both server and client so hydration matches; the
    // effect below reconciles with what the inline script already painted.
    const [theme, setThemeState] = useState<Theme>("system");
    const [resolved, setResolved] = useState<"light" | "dark">("light");

    // rAF keeps the first update out of the effect body. A frame's delay costs
    // nothing visually: the painted theme comes from the inline script and CSS,
    // and this state only drives the toggle's icon.
    useEffect(() => {
        const raf = requestAnimationFrame(() => {
            const stored = (() => {
                try {
                    return localStorage.getItem(STORAGE_KEY) as Theme | null;
                } catch {
                    return null;
                }
            })();

            const initial: Theme = stored === "light" || stored === "dark" ? stored : "system";
            setThemeState(initial);
            setResolved(initial === "system" ? systemTheme() : initial);
        });
        return () => cancelAnimationFrame(raf);
    }, []);

    // Track the OS while the visitor is on "system".
    useEffect(() => {
        if (theme !== "system") return;
        const media = window.matchMedia("(prefers-color-scheme: dark)");
        const sync = () => setResolved(media.matches ? "dark" : "light");
        sync();
        media.addEventListener("change", sync);
        return () => media.removeEventListener("change", sync);
    }, [theme]);

    const setTheme = useCallback((next: Theme) => {
        setThemeState(next);
        try {
            if (next === "system") localStorage.removeItem(STORAGE_KEY);
            else localStorage.setItem(STORAGE_KEY, next);
        } catch {
            // Private browsing can refuse storage; the choice still applies for
            // this visit, it simply will not be remembered.
        }

        if (next === "system") {
            document.documentElement.removeAttribute("data-theme");
            setResolved(systemTheme());
        } else {
            document.documentElement.setAttribute("data-theme", next);
            setResolved(next);
        }
    }, []);

    const toggle = useCallback(() => {
        setTheme(resolved === "dark" ? "light" : "dark");
    }, [resolved, setTheme]);

    /**
     * Keep the browser chrome in step with the page.
     *
     * The `theme-color` metas in the layout are declared with media queries, so
     * they follow the OS. Someone on a dark machine who picks light would get a
     * light page inside dark browser chrome. Writing the resolved colour into
     * every theme-color meta makes whichever one the browser picks correct.
     */
    useEffect(() => {
        const colour = resolved === "dark" ? "#020207" : "#efece4";
        document
            .querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')
            .forEach((meta) => meta.setAttribute("content", colour));
    }, [resolved]);

    const value = useMemo(
        () => ({ theme, resolved, setTheme, toggle }),
        [theme, resolved, setTheme, toggle],
    );

    return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
