import { getImageProps } from "next/image";

import type { ContentImage } from "@/lib/content/types";

/** The viewer's one step above the grid's 75. Must stay listed in next.config.ts `qualities`. */
export const VIEWER_QUALITY = 80;

export type Stage = { w: number; h: number };

type Connection = { saveData?: boolean; effectiveType?: string };

/** Height per unit of width. 0.75 (4:3) when Sanity sent no dimensions, the same fallback the grid packs by. */
export function ratioOf(img: Pick<ContentImage, "width" | "height">): number {
    return img.width && img.height ? img.height / img.width : 0.75;
}

/**
 * The photo stage before the ResizeObserver has measured it, from the dialog's rows.
 * md: top 56 + caption 56 + strip 76 + stage inset 16 = 204, and 88px arrow margins a side.
 * Phone: 48 + 56 + 64 = 168. Short screens (max-height 32rem) hide the strip.
 */
export function estimateStage(vw: number, vh: number): Stage {
    const md = vw >= 768;
    const short = vh <= 512;
    return {
        w: md ? vw - 176 : vw,
        h: Math.max(120, vh - (md ? (short ? 128 : 204) : short ? 104 : 168)),
    };
}

/** The photo's rendered CSS width on this stage — never 100vw, so the srcset pick is the photo, not the screen. */
export function viewerSizes(img: ContentImage, stage: Stage): string {
    return `${Math.ceil(Math.min(stage.w, stage.h / ratioOf(img)))}px`;
}

/** Save-Data or 2G: fetch only what is on screen. */
export function constrainedConnection(): boolean {
    if (typeof navigator === "undefined") return false;
    const c = (navigator as Navigator & { connection?: Connection }).connection;
    return !!c && (c.saveData === true || c.effectiveType === "slow-2g" || c.effectiveType === "2g");
}

const warmed = new Map<string, HTMLImageElement>();
const WARM_CAP = 6;

/**
 * Start fetching the file the viewer will ask for, before it asks.
 *
 * getImageProps with the same src, quality and sizes produces the same srcset the
 * viewer's <Image fill> renders (with `sizes` set, widths come from sizes, not
 * from width), through the same global loader — so the browser picks the same
 * candidate and the viewer gets a cache hit.
 */
export function warmViewerImage(img: ContentImage | undefined): void {
    if (!img || typeof window === "undefined" || constrainedConnection()) return;

    const sizes = viewerSizes(img, estimateStage(window.innerWidth, window.innerHeight));
    const key = `${img.url}|${sizes}`;
    if (warmed.has(key)) return;
    if (warmed.size >= WARM_CAP) {
        const oldest = warmed.keys().next().value;
        if (oldest !== undefined) warmed.delete(oldest);
    }

    const { props } = getImageProps({
        src: img.url,
        alt: "",
        width: img.width ?? 1600,
        height: img.height ?? 1200,
        quality: VIEWER_QUALITY,
        sizes,
    });

    const el = new window.Image();
    el.decoding = "async";
    el.fetchPriority = "low";
    el.sizes = props.sizes ?? sizes;
    el.srcset = props.srcSet ?? "";
    el.src = props.src; // last: setting src is what starts the fetch
    warmed.set(key, el);
}
