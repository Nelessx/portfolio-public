import type { ContentImage } from "@/lib/content/types";

/**
 * The full stop of HERE IS MY VERSE., set as the portrait.
 *
 * WHY IT IS HERE AT ALL. A search for the name showed a project screenshot as
 * the result's thumbnail, because Google picks that picture from the images a
 * visitor can see, and the portrait was only named in metadata. This puts it on
 * the page at the size of the punctuation it replaces — on the page, without
 * being a feature of it. It is not a guarantee: Google decides, and an image
 * this small may still lose to a larger one.
 *
 * `src` IS THE SAME URL as `primaryImageOfPage`, `Person.image` and the asset
 * behind `og:image`, so the picture on the page and the picture the metadata
 * names are one image, not four. Browsers never fetch it: the `srcset` always
 * has a candidate, and those are a few KB, cropped square on the hotspot.
 *
 * IN ITS OWN COLOURS, WITH NOTHING OVER IT. Its size is what keeps it quiet.
 * It is not inside the grain-filtered line — SplitText sets it in a second,
 * unfiltered copy laid over the first (see `stop` there).
 *
 * THE REAL FULL STOP STAYS, transparent, after the photograph. Its advance is
 * what the line is set with, and "Here is my verse." has 13px to spare at the
 * ceiling (the note on `.hero-answer`), so the photo nets zero width — see
 * `.hero-stop` in globals.css — and the line breaks exactly where it did.
 */
export default function HeroStop({ image }: { image: ContentImage }) {
    const base = image.url.split("?")[0];
    const rect = faceRect(image);
    const crop = (px: number) =>
        `${base}?${rect ? `rect=${rect}&` : ""}w=${px}&h=${px}&fit=crop&auto=format`;

    return (
        <span className="hero-stop">
            <span className="hero-stop-photo">
                {/* eslint-disable-next-line @next/next/no-img-element -- a fixed 1x/2x pair at punctuation size; next/image would size it by viewport. */}
                <img
                    src={image.url}
                    srcSet={`${crop(48)} 1x, ${crop(96)} 2x`}
                    alt={image.alt}
                    decoding="async"
                    fetchPriority="low"
                />
            </span>
            .
        </span>
    );
}

/**
 * A square around the hotspot, 70% of the short side: head and shoulders
 * rather than the whole frame, so the few pixels there are go to the face.
 * Clamped inside the image, so a hotspot near an edge slides the square
 * rather than asking the CDN for pixels that do not exist.
 */
function faceRect(image: ContentImage): string | null {
    const { width, height } = image;
    if (!width || !height) return null;

    const side = Math.round(Math.min(width, height) * 0.7);
    const at = (focus: number, length: number) =>
        Math.min(Math.max(Math.round(focus * length - side / 2), 0), length - side);

    return [
        at(image.focus?.x ?? 0.5, width),
        at(image.focus?.y ?? 0.34, height),
        side,
        side,
    ].join(",");
}
