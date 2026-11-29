import {
    Facebook,
    FileText,
    Github,
    Instagram,
    Linkedin,
    Link2,
    type LucideIcon,
} from "lucide-react";

/**
 * The "elsewhere" links — socials plus the résumé — as the footer and the
 * phone menu both draw them. One map, so a network added in the Studio gets
 * the same icon and colour in both places.
 */

/**
 * Label -> icon.
 *
 * Keyed on the label rather than the URL because the list is editable in the
 * Studio: someone adding a fifth network there should get its icon without a
 * deploy, and someone typing a label this map has never heard of should still
 * get a working link rather than a blank square.
 */
const ICONS: Record<string, LucideIcon> = {
    github: Github,
    linkedin: Linkedin,
    instagram: Instagram,
    facebook: Facebook,
    resume: FileText,
    cv: FileText,
};

/**
 * Brand hues, deliberately one value each rather than a light/dark pair.
 *
 * These are mid-tones picked to hold up on BOTH grounds — the near-black and
 * the warm paper — because a brand colour is not a theme token and should not
 * shift with the theme the way ink and lines do. LinkedIn's own #0A66C2 is too
 * dark to read on #020207, so these sit a step brighter than the official hex
 * while staying unmistakably the same colour.
 *
 * GitHub and Résumé point at site tokens on purpose: GitHub's mark really is
 * monochrome, and a résumé has no brand at all.
 */
const BRANDS: Record<string, string> = {
    github: "var(--fg)",
    linkedin: "#3d9be0",
    instagram: "#e8548c",
    facebook: "#4a8dff",
    resume: "var(--accent)",
    cv: "var(--accent)",
};

/**
 * "Résumé" lowercases to "résumé", which is not the key anyone would write in
 * the maps above, so the accents come off before the lookup. NFD splits an
 * accented character into its base letter plus a combining mark, and the mark
 * is what gets stripped.
 */
const key = (label: string) =>
    label.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();

export const iconFor = (label: string): LucideIcon => ICONS[key(label)] ?? Link2;
export const brandFor = (label: string): string => BRANDS[key(label)] ?? "var(--fg)";

/**
 * `me` marks a link to another profile of the same person, which is what lets
 * an identity consumer treat the two as one. The Résumé entry rides along in
 * the same list and is a PDF rather than a profile, so it is excluded.
 *
 * Not a Google signal — nothing published says it is. It is the microformats
 * convention, it costs one attribute, and it is read by Mastodon and IndieAuth.
 */
export const relFor = (label: string): string =>
    label === "Résumé" ? "noopener noreferrer" : "me noopener noreferrer";
