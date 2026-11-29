"use client";

import {
    useCallback,
    useEffect,
    useLayoutEffect,
    useMemo,
    useRef,
    useState,
    type ComponentType,
    type CSSProperties,
    type PointerEvent as ReactPointerEvent,
} from "react";
import { flushSync } from "react-dom";
import Image from "next/image";

import type { ContentImage } from "@/lib/content/types";
import type { PhotoViewerProps, ViewerCloseVia } from "./PhotoViewer";
import { warmViewerImage } from "./photo-viewer/stage";

type Slot = { c: number; y: number; n: number };
type CloseVia = ViewerCloseVia | "history";

/**
 * Masonry packing by aspect ratio. Sanity sends every asset's dimensions, so
 * this is arithmetic at render time: the same answer on server and client, no
 * measuring and no reflow.
 *
 * Each photo goes into the leftmost column within `tol` of the shortest. Pure
 * "shortest column" lets a later photo jump above an earlier one; the tolerance
 * keeps the set reading left to right. `c` is the 1-based column, `y` the ratio
 * sum above the photo and `n` the count above it, which `.sheet` in globals.css
 * turns into a top margin.
 */
function pack(images: readonly ContentImage[], cols: number, tol = 0.25): Slot[] {
    const H = new Array<number>(cols).fill(0);
    const N = new Array<number>(cols).fill(0);
    return images.map((img) => {
        const ratio = img.width && img.height ? img.height / img.width : 0.75;
        const min = Math.min(...H);
        let pick = 0;
        while (H[pick] > min + tol + 1e-9) pick++;
        const slot = { c: pick + 1, y: +H[pick].toFixed(4), n: N[pick] };
        H[pick] += ratio;
        N[pick]++;
        return slot;
    });
}

/**
 * Column counts at base / middle / lg. The middle tier is md for sheets, sm for views.
 * Clamped to the image count, but never below 2 above base, so one photo is not a full-shell poster.
 */
const TIERS = { sheet: [2, 3, 4], views: [1, 2, 3] } as const;
/** Rendered column width per column count, for `sizes`. PX is at the 1136px shell cap. */
const VW: Record<number, string> = { 1: "100vw", 2: "46vw", 3: "30vw", 4: "22vw" };
const PX: Record<number, number> = { 1: 1136, 2: 560, 3: 368, 4: 272 };

// Not next/dynamic: the module has to be resolved BEFORE startViewTransition,
// or the transition snapshots an empty fallback.
let viewerP: Promise<typeof import("./PhotoViewer")> | null = null;
const loadViewer = () =>
    (viewerP ??= import("./PhotoViewer").catch((e) => {
        viewerP = null;
        throw e;
    }));
const warmViewer = () => {
    loadViewer().catch(() => {});
};

const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const canVT = () => typeof document.startViewTransition === "function" && !reduced();
const inViewport = (el: Element) => {
    const r = el.getBoundingClientRect();
    return r.bottom > 0 && r.top < innerHeight;
};
const saveData = () =>
    Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);
/** Viewer keys pressed before its dialog is up: held, then replayed once it is. */
const HELD_KEYS = new Set(["Escape", "ArrowLeft", "ArrowRight", "PageUp", "PageDown", "Home", "End"]);

/**
 * A photo set as one masonry list, plus the full-screen viewer it opens.
 *
 * `sheet` is a photo set page: 2 / 3 / 4 columns, the first two rows load eagerly,
 * and the viewer keeps its place in the URL as #photo-N. `views` is a project's
 * "More views": 1 / 2 / 3 columns, all lazy, and the URL is left alone.
 *
 * The viewer (PhotoViewer) is a separate chunk, fetched at idle or on intent.
 * This component owns whether it is open, the history entry, and the morph
 * between a plate and the viewer.
 */
export default function Lightbox({
    images,
    variant = "views",
    title,
    meta,
}: {
    images: ContentImage[];
    variant?: "sheet" | "views";
    title?: string;
    meta?: string;
}) {
    const n = images.length;
    const deepLink = variant === "sheet";
    const noun = variant === "sheet" ? "photograph" : "image";
    const Noun = variant === "sheet" ? "Photograph" : "Image";

    const [index, setIndex] = useState<number | null>(null);
    const [Viewer, setViewer] = useState<ComponentType<PhotoViewerProps> | null>(null);
    const [morph, setMorph] = useState(false);
    const [entrance, setEntrance] = useState<"morph" | "fade">("fade");

    const sheetRef = useRef<HTMLUListElement>(null);
    // Mirrors `index`, written wherever it is set, so handlers never read a stale one.
    const indexRef = useRef<number | null>(null);
    const pushedRef = useRef(false);
    const closingRef = useRef(false);
    const openingRef = useRef(false);
    const pendingViaRef = useRef<CloseVia | null>(null);
    const restorationRef = useRef<ScrollRestoration | null>(null);
    const heldKeysRef = useRef<string[]>([]);
    const stopHoldingRef = useRef<(() => void) | null>(null);
    const hoverTimer = useRef<number | undefined>(undefined);
    const backTimer = useRef<number | undefined>(undefined);

    const { tiers, packs, sizes } = useMemo(() => {
        const tiers = TIERS[variant].map((c, k) => Math.min(c, Math.max(k > 0 ? 2 : 1, images.length)));
        const packs = tiers.map((c) => pack(images, c));
        const mid = variant === "sheet" ? "48rem" : "40rem";
        const sizes = `(min-width: 78rem) ${PX[tiers[2]]}px, (min-width: 64rem) ${VW[tiers[2]]}, (min-width: ${mid}) ${VW[tiers[1]]}, ${VW[tiers[0]]}`;
        return { tiers, packs, sizes };
    }, [images, variant]);

    // Fade in only the plates still loading at hydration. Anything already
    // decoded never blinks, and without JS nothing is hidden.
    useEffect(() => {
        const cleanups: (() => void)[] = [];
        sheetRef.current?.querySelectorAll("img").forEach((img) => {
            if (img.complete && img.naturalWidth > 0) return;
            img.dataset.pending = "";
            const done = () => {
                delete img.dataset.pending;
            };
            img.addEventListener("load", done, { once: true });
            img.addEventListener("error", done, { once: true });
            cleanups.push(() => {
                img.removeEventListener("load", done);
                img.removeEventListener("error", done);
                done();
            });
        });
        return () => cleanups.forEach((cleanup) => cleanup());
    }, [images]);

    // Warm the viewer chunk once the page is idle, so the first open is not a download.
    useEffect(() => {
        if (n === 0 || saveData()) return;
        if (typeof window.requestIdleCallback === "function") {
            const id = window.requestIdleCallback(warmViewer, { timeout: 4000 });
            return () => window.cancelIdleCallback(id);
        }
        const id = window.setTimeout(warmViewer, 2500);
        return () => window.clearTimeout(id);
    }, [n]);

    useEffect(
        () => () => {
            window.clearTimeout(hoverTimer.current);
            window.clearTimeout(backTimer.current);
            stopHoldingRef.current?.();
            if (restorationRef.current) history.scrollRestoration = restorationRef.current;
        },
        [],
    );

    const plateAt = useCallback(
        (j: number) =>
            sheetRef.current?.querySelector<HTMLButtonElement>(`[data-photo-index="${j}"]`) ?? null,
        [],
    );

    // The viewer's first frame: the grid thumbnail if it is already decoded, else the blur.
    const seedFor = useCallback(
        (j: number) => {
            const im = plateAt(j)?.querySelector("img");
            return im?.complete && im.naturalWidth ? im.currentSrc : images[j]?.lqip;
        },
        [images, plateAt],
    );

    /**
     * `push` adds the #photo-N entry. `back` says the current #photo-N entry already
     * sits on the page's own entry (the forward button), so close is Back either way.
     */
    const open = useCallback(
        async (
            i: number,
            plate?: HTMLElement | null,
            {
                push = deepLink,
                back = false,
                morph: tryMorph = true,
            }: { push?: boolean; back?: boolean; morph?: boolean } = {},
        ) => {
            if (indexRef.current !== null || openingRef.current) return;
            openingRef.current = true;

            // Until the dialog is up, a quick Escape or arrow would be lost, and End would scroll the page.
            heldKeysRef.current = [];
            const hold = (e: KeyboardEvent) => {
                if (e.altKey || e.metaKey || e.ctrlKey || !HELD_KEYS.has(e.key)) return;
                e.preventDefault();
                heldKeysRef.current.push(e.key);
            };
            document.addEventListener("keydown", hold, true);
            stopHoldingRef.current = () => {
                document.removeEventListener("keydown", hold, true);
                stopHoldingRef.current = null;
            };

            let mod: typeof import("./PhotoViewer");
            try {
                mod = await loadViewer();
            } catch {
                openingRef.current = false;
                stopHoldingRef.current?.();
                return;
            }

            const frame = plate?.querySelector<HTMLElement>(".plate-frame");
            const img = frame?.querySelector("img");
            const doMorph =
                tryMorph && canVT() && !!img?.complete && img.naturalWidth > 0 && !!frame && inViewport(frame);

            if (deepLink && push) {
                // Close is history.back(); "auto" would scroll back to where the viewer opened.
                restorationRef.current ??= history.scrollRestoration;
                history.scrollRestoration = "manual";
                history.pushState({ ...history.state }, "", `#photo-${i + 1}`);
                // pushState copied "manual" onto the new entry, where nothing would ever put it back.
                history.scrollRestoration = restorationRef.current;
            }
            pushedRef.current = (deepLink && push) || back;

            const show = (withMorph: boolean, how: "morph" | "fade") => {
                setViewer(() => mod.default);
                setMorph(withMorph);
                setEntrance(how);
                indexRef.current = i;
                setIndex(i);
            };

            if (doMorph && frame) {
                frame.style.viewTransitionName = "viewer-photo";
                const t = document.startViewTransition(() => {
                    frame.style.viewTransitionName = "";
                    flushSync(() => show(true, "morph"));
                });
                // Aborted (e.g. in a background tab): the update still runs, only the animation is skipped.
                t.ready.catch(() => {});
                t.finished.finally(() => {
                    openingRef.current = false;
                });
            } else {
                show(canVT(), "fade");
                openingRef.current = false;
            }
        },
        [deepLink],
    );

    const onIndexChange = useCallback(
        (j: number) => {
            indexRef.current = j;
            setIndex(j);
            if (deepLink) history.replaceState({ ...history.state }, "", `#photo-${j + 1}`);
        },
        [deepLink],
    );

    const finishClose = useCallback(
        (via: CloseVia, traversed = false) => {
            const j = indexRef.current;
            if (j === null) return;
            const plate = plateAt(j);
            const frame = plate?.querySelector<HTMLElement>(".plate-frame");
            const img = frame?.querySelector("img");

            // Back onto an "auto" entry (a viewer reopened by Forward): right after popstate the browser
            // restores that entry's old scroll, smoothly under html's scroll-behavior. Make it instant, then undo it.
            const root = document.documentElement.style;
            const pin = traversed && history.scrollRestoration === "auto";
            if (pin) root.scrollBehavior = "auto";

            // Behind the opaque dialog, so the jump is never seen.
            if (plate && frame && !inViewport(frame)) {
                plate.scrollIntoView({ block: "center", behavior: "instant" });
            }
            const keepY = window.scrollY;
            const unpin = () => {
                if (!pin || !root.scrollBehavior) return;
                window.scrollTo({ top: keepY, behavior: "instant" });
                root.scrollBehavior = "";
            };
            if (pin) requestAnimationFrame(unpin);
            if (!pushedRef.current && deepLink && location.hash.startsWith("#photo-")) {
                history.replaceState({ ...history.state }, "", location.pathname + location.search);
            }

            const doMorph =
                morph && via !== "swipe" && via !== "native" && canVT() && !!img?.complete && !!frame;
            const hide = () => {
                indexRef.current = null;
                setIndex(null);
            };
            const done = () => {
                closingRef.current = false;
                pendingViaRef.current = null;
                if (restorationRef.current) {
                    history.scrollRestoration = restorationRef.current;
                    restorationRef.current = null;
                }
                plate?.focus({ preventScroll: true });
            };

            if (doMorph && frame) {
                const t = document.startViewTransition(() => {
                    unpin();
                    flushSync(hide);
                    frame.style.viewTransitionName = "viewer-photo";
                });
                // Aborted (e.g. in a background tab): the update still runs, only the animation is skipped.
                t.ready.catch(() => {});
                t.finished.finally(() => {
                    frame.style.viewTransitionName = "";
                    done();
                });
            } else {
                flushSync(hide);
                done();
            }
        },
        [deepLink, morph, plateAt],
    );

    const requestClose = useCallback(
        (via: ViewerCloseVia) => {
            if (closingRef.current || indexRef.current === null) return;
            closingRef.current = true;
            pendingViaRef.current = via;

            // Opening pushed #photo-N, so Back is the close: the browser button and
            // Android's back gesture then do the same thing as the Close button.
            if (pushedRef.current) {
                history.back();
                window.clearTimeout(backTimer.current);
                backTimer.current = window.setTimeout(() => {
                    pushedRef.current = false;
                    finishClose(via);
                }, 400);
                return;
            }
            finishClose(via);
        },
        [finishClose],
    );

    useEffect(() => {
        if (!deepLink) return;
        const onPop = () => {
            const m = location.hash.match(/^#photo-(\d+)$/);
            if (indexRef.current !== null && !m) {
                pushedRef.current = false;
                window.clearTimeout(backTimer.current);
                finishClose(pendingViaRef.current ?? "history", true);
            } else if (indexRef.current === null && m && +m[1] >= 1 && +m[1] <= n) {
                // The forward button, back onto a photo. Closing with replaceState would leave a duplicate entry.
                open(+m[1] - 1, plateAt(+m[1] - 1), { push: false, back: true, morph: false });
            }
        };
        window.addEventListener("popstate", onPop);
        return () => window.removeEventListener("popstate", onPop);
    }, [deepLink, n, finishClose, open, plateAt]);

    // The dialog is up (this runs in the same commit as its showModal): replay what open() held.
    const shown = index !== null && Viewer !== null;
    useLayoutEffect(() => {
        if (!shown || !stopHoldingRef.current) return;
        stopHoldingRef.current();
        const keys = heldKeysRef.current.splice(0);
        if (keys.length === 0) return;
        const id = window.setTimeout(() => {
            if (keys.includes("Escape")) return requestClose("escape");
            const from = indexRef.current;
            if (from === null) return;
            const to = keys.reduce(
                (j, key) =>
                    key === "Home"
                        ? 0
                        : key === "End"
                          ? n - 1
                          : Math.max(0, Math.min(n - 1, j + (key === "ArrowLeft" || key === "PageUp" ? -1 : 1))),
                from,
            );
            if (to !== from) onIndexChange(to);
        }, 0);
        return () => window.clearTimeout(id);
    }, [shown, n, requestClose, onIndexChange]);

    // Arriving on #photo-N opens that photo.
    useEffect(() => {
        if (!deepLink) return;
        const m = location.hash.match(/^#photo-(\d+)$/);
        if (!m || +m[1] < 1 || +m[1] > n) return;
        open(+m[1] - 1, plateAt(+m[1] - 1), { push: false, morph: false });
    }, [deepLink, n, open, plateAt]);

    const onPlateEnter = (e: ReactPointerEvent, img: ContentImage) => {
        if (e.pointerType !== "mouse") return;
        window.clearTimeout(hoverTimer.current);
        hoverTimer.current = window.setTimeout(() => {
            warmViewer();
            warmViewerImage(img);
        }, 80);
    };
    const onPlateLeave = () => window.clearTimeout(hoverTimer.current);
    const onPlateDown = (e: ReactPointerEvent, img: ContentImage) => {
        if (e.pointerType !== "touch" && e.pointerType !== "pen") return;
        warmViewer();
        warmViewerImage(img);
    };

    if (n === 0) return null;

    // Two rows at 4 columns and nearly three at 3: on tall tablets the LCP plate sits in row 2.
    const eagerCount = variant === "sheet" ? Math.min(8, n) : 0;
    const highCount = variant === "sheet" ? 2 : 0;
    const count = `${n} ${noun}${n === 1 ? "" : "s"}`;

    return (
        <>
            <ul
                ref={sheetRef}
                className="sheet"
                data-variant={variant}
                aria-label={variant === "sheet" ? count : `${title ? `${title}, ` : ""}${count}`}
                style={
                    {
                        "--cols0": String(tiers[0]),
                        "--cols1": String(tiers[1]),
                        "--cols2": String(tiers[2]),
                    } as CSSProperties
                }
            >
                {images.map((img, i) => {
                    const [p0, p1, p2] = packs.map((p) => p[i]);
                    return (
                        <li
                            key={`${img.url}-${i}`}
                            style={
                                {
                                    "--c0": String(p0.c),
                                    "--y0": String(p0.y),
                                    "--n0": String(p0.n),
                                    "--c1": String(p1.c),
                                    "--y1": String(p1.y),
                                    "--n1": String(p1.n),
                                    "--c2": String(p2.c),
                                    "--y2": String(p2.y),
                                    "--n2": String(p2.n),
                                } as CSSProperties
                            }
                        >
                            <button
                                type="button"
                                className="plate"
                                data-photo-index={i}
                                aria-haspopup="dialog"
                                aria-label={`${Noun} ${i + 1} of ${n}${img.alt ? `: ${img.alt}` : ""}`}
                                onClick={(e) => open(i, e.currentTarget)}
                                onPointerEnter={(e) => onPlateEnter(e, img)}
                                onPointerLeave={onPlateLeave}
                                onPointerDown={(e) => onPlateDown(e, img)}
                                onFocus={warmViewer}
                            >
                                <span
                                    className="plate-frame"
                                    style={
                                        {
                                            aspectRatio:
                                                img.width && img.height ? `${img.width} / ${img.height}` : "4 / 3",
                                            "--lqip": img.lqip ? `url("${img.lqip}")` : undefined,
                                        } as CSSProperties
                                    }
                                >
                                    {/* Eager only because this list is never display:none. */}
                                    <Image
                                        src={img.url}
                                        alt=""
                                        fill
                                        quality={75}
                                        sizes={sizes}
                                        loading={i < eagerCount ? "eager" : "lazy"}
                                        fetchPriority={i < highCount ? "high" : "auto"}
                                        className="object-cover"
                                    />
                                </span>
                            </button>
                        </li>
                    );
                })}
            </ul>

            {index !== null && Viewer && (
                <Viewer
                    images={images}
                    index={index}
                    title={title}
                    meta={meta}
                    noun={noun}
                    morph={morph}
                    entrance={entrance}
                    seedFor={seedFor}
                    onIndexChange={onIndexChange}
                    onRequestClose={requestClose}
                />
            )}
        </>
    );
}
