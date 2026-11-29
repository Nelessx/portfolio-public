"use client";

import { createContext, useContext } from "react";

import type { SiteSettings } from "@/lib/content/types";

/**
 * Site-wide settings, fetched once on the server and shared with every client
 * component that needs them.
 *
 * A context rather than props: name, email, location and timezone are wanted by
 * the hero, the nav, the preloader, the footer, contact and the clock — drilling
 * them through SiteChrome and five section components would be all noise. Page
 * *content* (projects, skills, posts) still travels as props, since that varies
 * per route.
 */
const SettingsContext = createContext<SiteSettings | null>(null);

export function useSettings(): SiteSettings {
    const settings = useContext(SettingsContext);
    if (!settings) {
        throw new Error("useSettings must be used inside <SettingsProvider>");
    }
    return settings;
}

export default function SettingsProvider({
    settings,
    children,
}: {
    settings: SiteSettings;
    children: React.ReactNode;
}) {
    // `settings` is a server-fetched object with a stable identity per render,
    // so there is nothing to memoise here.
    return <SettingsContext.Provider value={settings}>{children}</SettingsContext.Provider>;
}
