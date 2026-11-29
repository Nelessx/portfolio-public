"use client";

import {
    useEffect,
    useLayoutEffect,
    useRef,
    useState,
    type KeyboardEvent as ReactKeyboardEvent,
    type PointerEvent as ReactPointerEvent,
} from "react";
import { flushSync } from "react-dom";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

import type { ContentImage } from "@/lib/content/types";
import {
    VIEWER_QUALITY,
    constrainedConnection,
    estimateStage,
    ratioOf,
    viewerSizes,
    warmViewerImage,
    type Stage,
} from "./photo-viewer/stage";

export type ViewerNavVia = "key" | "button" | "zone" | "strip" | "swipe";
export type ViewerCloseVia = "button" | "escape" | "swipe" | "native";
export type PhotoViewerProps = {
    /** The full sequence, the same array Lightbox renders. */
    images: ContentImage[];
    /** Controlled, 0-based, always in range while mounted. */
    index: number;
    title?: string;
    meta?: string;
    noun: "photograph" | "image";
    /** The current photo box carries view-transition-name "viewer-photo". */
    morph: boolean;
    /** Written to data-entrance; the CSS @starting-style fade applies only to "fade". */
    entrance: "morph" | "fade";
    /** First-frame src for slot j: the decoded grid thumbnail, else the lqip data URL. */
    seedFor: (j: number) => string | undefined;
    onIndexChange: (j: number, via: ViewerNavVia) => void;
    onRequestClose: (via: ViewerCloseVia) => void;
};

const EASE = "cubic-bezier(0.22,1,0.36,1)";
/** --d-bg, the dialog's ground. */
const GROUND = "rgb(2 2 7)";

const pad2 = (v: number) => String(v).padStart(2, "0");
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const aspectOf = (img: ContentImage) => (img.width && img.height ? `${img.width} / ${img.height}` : "4 / 3");

type Gesture = {
    id: number;
    x0: number;
    y0: number;
    t0: number;
    axis: "x" | "y" | null;
    samples: { t: number; x: number; y: number }[];
};

const arrowClass =
    "items-center justify-center text-muted transition-colors duration-[var(--t-fast)] hover:text-fg focus-visible:text-fg aria-disabled:opacity-40";

/**
 * Full-screen photo viewer. Mounted only by Lightbox, which owns the open state,
 * the history entry, both view transitions and focus return; everything inside
 * the dialog is this component's.
 *
 * Always dark: data-theme="dark" re-declares the theme tokens on the dialog.
 */
export default function PhotoViewer({
    images,
    index,
    title,
    meta,
    noun,
    morph,
    entrance,
    seedFor,
    onIndexChange,
    onRequestClose,
}: PhotoViewerProps) {
    const n = images.length;
    const current = images[index];
    const Noun = noun === "photograph" ? "Photograph" : "Image";

    const dialogRef = useRef<HTMLDialogElement>(null);
    const closeRef = useRef<HTMLButtonElement>(null);
    const trackRef = useRef<HTMLDivElement>(null);
    const boxRef = useRef<HTMLDivElement>(null);
    const stripRef = useRef<HTMLUListElement>(null);
    const movedRef = useRef(false);
    const unmountingRef = useRef(false);
    const gestureRef = useRef<Gesture | null>(null);
    /** A swipe commit or swipe-down close is animating; input waits for it. */
    const busyRef = useRef(false);
    const viaRef = useRef<ViewerNavVia | null>(null);
    const prevIndexRef = useRef(index);
    const lastStepRef = useRef(0);
    const announcedRef = useRef(false);
    const stripScrolledRef = useRef(false);

    const [stage, setStage] = useState<Stage>(() =>
        typeof window === "undefined" ? { w: 1264, h: 696 } : estimateStage(window.innerWidth, window.innerHeight),
    );
    const [constrained] = useState(constrainedConnection);
    const [hidden, setHidden] = useState(false);
    const [announcement, setAnnouncement] = useState("");
    const [armedAt, setArmedAt] = useState(-1);
    /** URLs whose viewer-size file has loaded, so a step onto one arms its neighbours at once. */
    const [loaded, setLoaded] = useState<ReadonlySet<string>>(() => new Set());

    const currentLoaded = loaded.has(current.url);
    const armed = !constrained && (armedAt === index || currentLoaded);

    const markLoaded = (url: string) => setLoaded((s) => (s.has(url) ? s : new Set(s).add(url)));

    const go = (j: number, via: ViewerNavVia) => {
        if (j < 0 || j >= n || j === index || busyRef.current) return;
        lastStepRef.current = performance.now();
        viaRef.current = via;
        onIndexChange(j, via);
    };

    // Open. The cleanup closes, flagged so the native close event is not reported as "native".
    useLayoutEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;
        unmountingRef.current = false;
        if (!dialog.open) dialog.showModal();
        closeRef.current?.focus({ preventScroll: true });
        return () => {
            unmountingRef.current = true;
            if (dialog.open) dialog.close();
        };
    }, []);

    // Already-decoded files (a neighbour that became current, a cache hit) skip the sharpen fade.
    useLayoutEffect(() => {
        trackRef.current?.querySelectorAll<HTMLImageElement>("img.viewer-img").forEach((el) => {
            if (el.complete && el.naturalWidth > 0) el.dataset.loaded = "";
        });
    });

    // Step entrance: 16px in the direction of travel. A swipe already moved the photo.
    useLayoutEffect(() => {
        const prev = prevIndexRef.current;
        prevIndexRef.current = index;
        const via = viaRef.current;
        viaRef.current = null;
        if (prev === index || via === "swipe" || reducedMotion()) return;
        const dir = index > prev ? 1 : -1;
        boxRef.current?.animate(
            [
                { opacity: 0, transform: `translateX(${dir * 16}px)` },
                { opacity: 1, transform: "none" },
            ],
            { duration: 240, easing: EASE },
        );
    }, [index]);

    useEffect(() => {
        const strip = stripRef.current;
        const thumb = strip?.children[index]?.firstElementChild as HTMLButtonElement | null | undefined;
        if (!strip || !thumb) return;
        if (strip.contains(document.activeElement) && document.activeElement !== thumb) {
            thumb.focus({ preventScroll: true });
        }
        const instant = !stripScrolledRef.current || reducedMotion();
        stripScrolledRef.current = true;
        thumb.scrollIntoView({ inline: "center", block: "nearest", behavior: instant ? "instant" : "smooth" });
    }, [index]);

    useEffect(() => {
        const img = images[index];
        const alt = img.alt ?? "";
        const caption = img.caption && img.caption.toLowerCase() !== alt.toLowerCase() ? img.caption : "";
        const text = [`${Noun} ${index + 1} of ${n}`, img.stage, alt, caption].filter(Boolean).join(". ");
        const delay = announcedRef.current ? 250 : 120;
        announcedRef.current = true;
        const t = window.setTimeout(() => setAnnouncement(text), delay);
        return () => window.clearTimeout(t);
    }, [images, index, n, Noun]);

    // Neighbours wait until the current file has loaded or 450ms have passed, so they never compete with it.
    useEffect(() => {
        if (constrained) return;
        const t = window.setTimeout(() => setArmedAt(index), 450);
        return () => window.clearTimeout(t);
    }, [index, constrained]);

    useEffect(() => {
        if (!currentLoaded) return;
        warmViewerImage(images[index + 2]);
        warmViewerImage(images[index - 2]);
    }, [images, index, currentLoaded]);

    useEffect(() => {
        const track = trackRef.current;
        if (!track) return;
        const ro = new ResizeObserver(([entry]) => {
            const w = Math.round(entry.contentRect.width);
            const h = Math.round(entry.contentRect.height);
            setStage((s) => (s.w === w && s.h === h ? s : { w, h }));
        });
        ro.observe(track);
        return () => ro.disconnect();
    }, []);

    const onKeyDown = (e: ReactKeyboardEvent<HTMLDialogElement>) => {
        setHidden(false);
        if (e.altKey || e.metaKey || e.ctrlKey) return;
        let j: number;
        switch (e.key) {
            case "ArrowLeft":
            case "PageUp":
                j = index - 1;
                break;
            case "ArrowRight":
            case "PageDown":
                j = index + 1;
                break;
            case "Home":
                j = 0;
                break;
            case "End":
                j = n - 1;
                break;
            default:
                return;
        }
        e.preventDefault();
        if (e.repeat && performance.now() - lastStepRef.current < 90) return;
        go(j, "key");
    };

    /** Put every dragged transform back, animated unless reduced motion. */
    const settle = () => {
        const duration = reducedMotion() ? 0 : 200;
        const back = (el: HTMLElement | null, prop: "transform" | "backgroundColor", to: string) => {
            const from = el?.style[prop];
            if (!el || !from) return;
            el.style[prop] = "";
            el.animate([{ [prop]: from }, { [prop]: to }], { duration, easing: EASE });
        };
        back(trackRef.current, "transform", "translate3d(0px,0,0)");
        back(boxRef.current, "transform", "translate3d(0px,0px,0) scale(1)");
        back(dialogRef.current, "backgroundColor", GROUND);
    };

    const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
        const g = gestureRef.current;
        if (g) {
            gestureRef.current = null;
            settle();
            // A second finger while the first is still down is a pinch, not a swipe.
            // Otherwise the old gesture lost its pointerup, and this one starts fresh.
            if (e.pointerId !== g.id && e.currentTarget.hasPointerCapture(g.id)) return;
        }
        movedRef.current = false;
        if ((e.pointerType !== "touch" && e.pointerType !== "pen") || !e.isPrimary || busyRef.current) return;
        if ((window.visualViewport?.scale ?? 1) > 1.01) return;
        // Capturing on the stage would retarget the click away from an arrow button.
        if ((e.target as Element).closest("button:not([data-zone])")) return;
        boxRef.current?.getAnimations().forEach((a) => a.finish());
        try {
            e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
            // The pointer is already gone; the gesture still tracks through bubbling.
        }
        gestureRef.current = {
            id: e.pointerId,
            x0: e.clientX,
            y0: e.clientY,
            t0: e.timeStamp,
            axis: null,
            samples: [{ t: e.timeStamp, x: e.clientX, y: e.clientY }],
        };
    };

    const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
        const g = gestureRef.current;
        if (!g || e.pointerId !== g.id) return;
        if ((window.visualViewport?.scale ?? 1) > 1.01) {
            gestureRef.current = null;
            settle();
            return;
        }
        const dx = e.clientX - g.x0;
        const dy = e.clientY - g.y0;
        g.samples.push({ t: e.timeStamp, x: e.clientX, y: e.clientY });
        while (g.samples.length > 2 && e.timeStamp - g.samples[0].t > 100) g.samples.shift();
        if (Math.hypot(dx, dy) > 10) movedRef.current = true;

        if (!g.axis) {
            if (Math.abs(dx) <= 8 && Math.abs(dy) <= 8) return;
            g.axis = Math.abs(dx) >= Math.abs(dy) ? "x" : "y";
        }

        if (g.axis === "x") {
            const pastEnd = (dx > 0 && index === 0) || (dx < 0 && index === n - 1);
            if (trackRef.current) {
                trackRef.current.style.transform = `translate3d(${dx * (pastEnd ? 0.35 : 1)}px,0,0)`;
            }
            return;
        }

        const d = Math.max(0, dy);
        if (boxRef.current) {
            boxRef.current.style.transform = `translate3d(0px,${d}px,0) scale(${1 - Math.min(d / 2000, 0.1)})`;
        }
        if (dialogRef.current) {
            dialogRef.current.style.backgroundColor = `rgb(2 2 7 / ${1 - Math.min(d / 500, 0.6)})`;
        }
    };

    const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
        const g = gestureRef.current;
        if (!g || e.pointerId !== g.id) return;
        gestureRef.current = null;

        const dx = e.clientX - g.x0;
        const dy = e.clientY - g.y0;
        const first = g.samples.find((s) => e.timeStamp - s.t <= 100) ?? g.samples[g.samples.length - 1];
        const span = Math.max(1, e.timeStamp - first.t);
        const vx = (e.clientX - first.x) / span;
        const vy = (e.clientY - first.y) / span;
        const reduce = reducedMotion();

        if (!g.axis) {
            if (!movedRef.current && e.timeStamp - g.t0 < 300) setHidden((h) => !h);
            return;
        }

        if (g.axis === "x") {
            const track = trackRef.current;
            // The stage, not the track: a neighbour is one stage width + 24px away (see --pv-step).
            const width = e.currentTarget.clientWidth;
            const dir = dx < 0 ? 1 : -1;
            const target = index + dir;
            const flick = Math.abs(vx) > 0.45 && Math.sign(vx) === Math.sign(dx);
            if (track && dx !== 0 && target >= 0 && target < n && (Math.abs(dx) > Math.min(96, 0.25 * width) || flick)) {
                busyRef.current = true;
                const a = track.animate(
                    [
                        { transform: track.style.transform || "translate3d(0px,0,0)" },
                        { transform: `translate3d(${-dir * (width + 24)}px,0,0)` },
                    ],
                    { duration: reduce ? 0 : 260, easing: EASE, fill: "forwards" },
                );
                a.finished
                    .then(() => {
                        viaRef.current = "swipe";
                        flushSync(() => onIndexChange(target, "swipe"));
                        a.cancel();
                        track.style.transform = "";
                    })
                    .catch(() => {})
                    .finally(() => {
                        busyRef.current = false;
                    });
                return;
            }
            settle();
            return;
        }

        const dialog = dialogRef.current;
        if (dialog && (dy > 120 || (dy > 0 && vy > 0.6))) {
            busyRef.current = true;
            dialog
                .animate([{ opacity: 1 }, { opacity: 0 }], { duration: reduce ? 0 : 180, fill: "forwards" })
                .finished.then(() => onRequestClose("swipe"))
                .catch(() => {});
            return;
        }
        settle();
    };

    const onPointerCancel = (e: ReactPointerEvent<HTMLDivElement>) => {
        const g = gestureRef.current;
        if (!g || e.pointerId !== g.id) return;
        gestureRef.current = null;
        settle();
    };

    const atStart = index === 0;
    const atEnd = index === n - 1;

    return (
        <dialog
            ref={dialogRef}
            data-theme="dark"
            data-viewer
            data-entrance={entrance}
            data-chrome-hidden={hidden || undefined}
            aria-labelledby="pv-title"
            aria-describedby="pv-help"
            aria-modal="true"
            // Focusable itself, so a click on bare caption or ground keeps key events inside the dialog.
            tabIndex={-1}
            onCancel={(e) => {
                e.preventDefault();
                onRequestClose("escape");
            }}
            onClose={() => {
                // A close queued by an unmount (or StrictMode's rehearsal of one) arrives with the dialog gone or reopened.
                if (!unmountingRef.current && !dialogRef.current?.open) onRequestClose("native");
            }}
            onKeyDown={onKeyDown}
            onFocus={(e) => {
                if ((e.target as Element).closest("[data-chrome]")) setHidden(false);
            }}
            // grid-cols-[minmax(0,1fr)]: an implicit auto column grows to the filmstrip's full width on phones.
            className="viewer fixed inset-0 m-0 grid h-dvh max-h-none w-full max-w-none grid-cols-[minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)_auto_auto] overscroll-contain border-0 bg-[var(--bg)] p-0 text-fg outline-none"
        >
            <h2 id="pv-title" className="sr-only">
                {title ?? "Gallery"}, {noun} viewer
            </h2>
            <p id="pv-help" className="sr-only">
                Left and right arrow keys move between {noun}s. Escape closes.
            </p>
            <p className="sr-only" aria-live="polite" aria-atomic="true">
                {announcement}
            </p>

            <div
                data-chrome
                className="flex h-[calc(3rem+env(safe-area-inset-top))] items-center justify-between gap-4 px-[var(--gutter)] pt-[env(safe-area-inset-top)] md:h-14"
            >
                <div className="flex min-w-0 items-baseline gap-6">
                    <span aria-hidden="true" className="label tabular-nums text-fg">
                        {pad2(index + 1)} <span className="text-muted">/ {pad2(n)}</span>
                    </span>
                    <span className="label hidden truncate md:block">{[title, meta].filter(Boolean).join(" · ")}</span>
                </div>
                <button
                    ref={closeRef}
                    type="button"
                    aria-label="Close viewer"
                    onClick={() => onRequestClose("button")}
                    className="label -mr-3 inline-flex h-11 min-w-11 items-center justify-center gap-2 px-3 text-muted transition-colors duration-[var(--t-fast)] hover:text-fg focus-visible:text-fg"
                >
                    <span className="hidden md:inline">Close</span>
                    <X size={16} strokeWidth={1.5} aria-hidden />
                </button>
            </div>

            <div
                className="relative min-h-0 overflow-hidden"
                style={{ touchAction: "pinch-zoom" }}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerCancel}
                onLostPointerCapture={onPointerCancel}
            >
                {/* --pv-step: neighbours sit a whole stage width + 1.5rem away, so md's 5.5rem arrow insets never show a sliver. */}
                <div ref={trackRef} className="absolute inset-0 [--pv-step:1.5rem] md:inset-x-22 md:inset-y-2 md:[--pv-step:12.5rem]">
                    {[-1, 0, 1].map((k) => {
                        const j = index + k;
                        if (j < 0 || j >= n) return null;
                        const img = images[j];
                        const seed = seedFor(j);
                        return (
                            <figure
                                key={j}
                                inert={k !== 0}
                                aria-hidden={k !== 0 || undefined}
                                className="absolute inset-0 m-0 grid place-items-center [container-type:size]"
                                style={{ transform: `translateX(calc(${k} * (100% + var(--pv-step))))` }}
                            >
                                <div
                                    ref={k === 0 ? boxRef : undefined}
                                    className="relative overflow-hidden"
                                    style={{
                                        width: `min(100cqw, calc(100cqh * ${1 / ratioOf(img)}))`,
                                        aspectRatio: aspectOf(img),
                                        viewTransitionName: k === 0 && morph ? "viewer-photo" : undefined,
                                    }}
                                >
                                    {seed && (
                                        // eslint-disable-next-line @next/next/no-img-element
                                        <img src={seed} alt="" className="viewer-seed" data-lqip={seed === img.lqip || undefined} />
                                    )}
                                    {(k === 0 || armed) && (
                                        <Image
                                            src={img.url}
                                            alt={k === 0 ? img.alt : ""}
                                            fill
                                            quality={VIEWER_QUALITY}
                                            sizes={viewerSizes(img, stage)}
                                            loading="eager"
                                            fetchPriority={k === 0 ? "high" : "low"}
                                            className="viewer-img object-cover"
                                            onLoad={(e) => {
                                                e.currentTarget.dataset.loaded = "";
                                                markLoaded(img.url);
                                            }}
                                        />
                                    )}
                                </div>
                            </figure>
                        );
                    })}
                </div>

                <button
                    type="button"
                    tabIndex={-1}
                    aria-hidden="true"
                    data-zone
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => !movedRef.current && go(index - 1, "zone")}
                    className={`absolute inset-y-0 left-0 hidden w-1/2 [@media(pointer:fine)]:block ${atStart ? "cursor-default" : "cursor-w-resize"}`}
                />
                <button
                    type="button"
                    tabIndex={-1}
                    aria-hidden="true"
                    data-zone
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => !movedRef.current && go(index + 1, "zone")}
                    className={`absolute inset-y-0 right-0 hidden w-1/2 [@media(pointer:fine)]:block ${atEnd ? "cursor-default" : "cursor-e-resize"}`}
                />

                <button
                    type="button"
                    aria-label={`Previous ${noun}`}
                    aria-disabled={atStart || undefined}
                    onClick={() => go(index - 1, "button")}
                    className={`absolute left-[calc(var(--gutter)-0.75rem)] top-1/2 hidden h-11 w-11 -translate-y-1/2 ${arrowClass} md:inline-flex`}
                >
                    <ChevronLeft size={22} strokeWidth={1.5} aria-hidden />
                </button>
                <button
                    type="button"
                    aria-label={`Next ${noun}`}
                    aria-disabled={atEnd || undefined}
                    onClick={() => go(index + 1, "button")}
                    className={`absolute right-[calc(var(--gutter)-0.75rem)] top-1/2 hidden h-11 w-11 -translate-y-1/2 ${arrowClass} md:inline-flex`}
                >
                    <ChevronRight size={22} strokeWidth={1.5} aria-hidden />
                </button>
            </div>

            <div
                data-chrome
                className="grid h-14 grid-cols-[2.75rem_minmax(0,1fr)_2.75rem] items-center px-[calc(var(--gutter)-0.75rem)] md:flex md:gap-5 md:px-[var(--gutter)]"
            >
                <button
                    type="button"
                    aria-label={`Previous ${noun}`}
                    aria-disabled={atStart || undefined}
                    onClick={() => go(index - 1, "button")}
                    className={`inline-flex h-11 w-11 ${arrowClass} md:hidden`}
                >
                    <ChevronLeft size={20} strokeWidth={1.5} aria-hidden />
                </button>
                <p className="caption mx-auto line-clamp-2 min-w-0 text-center md:mx-0 md:text-left">
                    {current.stage && <span className="label-quiet mr-3">{current.stage}</span>}
                    {current.caption}
                </p>
                <button
                    type="button"
                    aria-label={`Next ${noun}`}
                    aria-disabled={atEnd || undefined}
                    onClick={() => go(index + 1, "button")}
                    className={`inline-flex h-11 w-11 ${arrowClass} md:hidden`}
                >
                    <ChevronRight size={20} strokeWidth={1.5} aria-hidden />
                </button>
            </div>

            <div data-chrome data-strip className="pb-[max(0.75rem,env(safe-area-inset-bottom))] md:pb-4">
                <ul
                    ref={stripRef}
                    aria-label={`All ${noun}s`}
                    className="viewer-strip flex h-[3.25rem] gap-1 overflow-x-auto overscroll-x-contain px-[var(--gutter)] py-1 [justify-content:safe_center] md:h-[3.75rem] md:gap-1.5"
                >
                    {images.map((img, j) => (
                        <li key={j} className="relative h-11 min-w-11 shrink-0 md:h-13" style={{ aspectRatio: aspectOf(img) }}>
                            <button
                                type="button"
                                tabIndex={j === index ? 0 : -1}
                                aria-current={j === index || undefined}
                                aria-label={`${Noun} ${j + 1}${img.alt ? `: ${img.alt}` : ""}`}
                                onClick={() => go(j, "strip")}
                                className="relative block h-full w-full opacity-[0.42] transition-[opacity,box-shadow] duration-[var(--t-fast)] ease-[var(--ease-out)] hover:opacity-80 focus-visible:opacity-100 focus-visible:shadow-[0_0_0_2px_var(--bg),0_0_0_3px_var(--fg)] aria-[current]:opacity-100 aria-[current]:shadow-[0_0_0_2px_var(--bg),0_0_0_3px_var(--fg)]"
                            >
                                <Image src={img.url} alt="" fill sizes="56px" quality={75} loading="lazy" className="object-cover" />
                            </button>
                        </li>
                    ))}
                </ul>
            </div>
        </dialog>
    );
}
