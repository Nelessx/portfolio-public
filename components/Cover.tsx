import Image from "next/image";

import type { ContentImage } from "@/lib/content/types";

/**
 * An image in its frame, with a typographic placeholder when there is no image
 * yet.
 *
 * The frame is a `.well` — an outset 1px ring rather than an inset border.
 * Outset matters: a next/image `fill` child is absolutely positioned and paints
 * over anything drawn inside the box, so an inset border is the one frame it
 * can cover. Until the CMS is populated this component renders empty on most of
 * the site, and an empty well used to be a fill inside a border neither of
 * which was visible.
 *
 * TWO FRAMING MODES.
 *
 * The default is art-directed: the caller names a ratio, the image fills it,
 * and whatever does not fit is cropped. A row of screenshots reads as a set
 * because they share a box, so this is the right default for work grids.
 *
 * `honest` instead takes the ratio from the image itself. Sanity has always
 * sent `metadata.dimensions` and `toContentImage` has always copied it onto
 * `width`/`height`; until now nothing read either, so a portrait photograph was
 * cropped to landscape by a number written in a component.
 *
 * In both modes the image layer sits exactly on the frame, so the only crop is
 * the one the declared ratio makes — nothing is lost past the frame's edges.
 */
export default function Cover({
    image,
    fallbackText,
    aspect = "aspect-[16/10]",
    // Grids in TrackItems switch to two columns at sm (640px), not md.
    sizes = "(max-width: 640px) 100vw, 50vw",
    preload = false,
    honest = false,
}: {
    image?: ContentImage;
    fallbackText: string;
    aspect?: string;
    sizes?: string;
    /** Was `priority`, which Next 16 deprecated in favour of this. */
    preload?: boolean;
    /** Take the frame's proportions from the image instead of from `aspect`. */
    honest?: boolean;
}) {
    // Lightbox passes a frame number; everything else passes an initial or a
    // short title. Numbers belong in mono, at the same tier as every other
    // figure on the site.
    const isFigure = /^\d{2}$/.test(fallbackText);

    // Both dimensions or neither: an asset uploaded before the projection
    // carried metadata has no width at all, and a zero would divide badly.
    // Falling back to `aspect` there is correct — it is the same art-directed
    // frame every other caller gets.
    const trueRatio =
        honest && image?.width && image?.height ? `${image.width} / ${image.height}` : null;

    return (
        <div
            className={`well tooth relative w-full overflow-hidden rounded-lg ${trueRatio ? "" : aspect}`}
            style={trueRatio ? { aspectRatio: trueRatio } : undefined}
        >
            <div className="absolute inset-0">
                {image ? (
                    <Image
                        src={image.url}
                        alt={image.alt}
                        fill
                        sizes={sizes}
                        preload={preload}
                        // Where to crop from, when there is cropping to do.
                        // Omitted on the honest path — the frame is the
                        // image's own ratio there, so nothing is discarded and
                        // a focal point has nothing to choose between. Omitted
                        // again when no hotspot was set, leaving the CSS
                        // default of dead centre.
                        style={
                            !trueRatio && image.focus
                                ? {
                                      objectPosition: `${image.focus.x * 100}% ${image.focus.y * 100}%`,
                                  }
                                : undefined
                        }
                        placeholder={image.lqip ? "blur" : undefined}
                        blurDataURL={image.lqip}
                        // Still `cover` on the honest path, not `contain`: the
                        // box already IS the image's ratio, so the two agree to
                        // within a rounding error — and where they disagree,
                        // cover loses a sub-pixel sliver while contain shows a
                        // hairline of ground. A crop nobody can see beats a gap
                        // anybody can.
                        className="object-cover"
                    />
                ) : (
                    <div className="flex h-full w-full items-center justify-center">
                        <span
                            className={`${isFigure ? "figure-lg" : "display-lg"} text-muted select-none`}
                        >
                            {fallbackText}
                        </span>
                    </div>
                )}
            </div>
        </div>
    );
}
