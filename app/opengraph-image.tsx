import { ImageResponse } from "next/og";

import { getSiteSettings } from "@/lib/content";
import { cropToDataUrl } from "@/lib/content/images";
import type { ContentImage } from "@/lib/content/types";
import { formatList } from "@/lib/text";
import { SITE_DOMAIN } from "@/lib/site";

export const alt = "Nilesh Karn";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * The portrait, cropped to exactly the card's size before it reaches the
 * renderer (lib/content/images.ts). Satori supports a subset of CSS, and
 * leaning on `object-position` to keep a face in frame is the kind of thing
 * that works in the browser preview and silently centres the image in
 * production. A JPEG that is already 1200x630 needs no layout at all.
 *
 * The focal point is the portrait's `focus` in content/site.ts. Without one,
 * 0.34 down rather than the centre: in a head-and-shoulders portrait the eyes
 * sit about a third of the way down.
 */
async function portraitCrop(image: ContentImage): Promise<string | null> {
    return cropToDataUrl(image.url, size.width, size.height, {
        x: image.focus?.x ?? 0.5,
        y: image.focus?.y ?? 0.34,
    });
}

/**
 * Social card — and, since there is now a photograph, the photograph.
 *
 * WHY A FACE AND NOT THE TYPOGRAPHIC CARD. `og:image` is one of the three
 * signals Google's image guidance lists for choosing a page's preview image,
 * and the same guidance says to avoid images with text. The card below is
 * nothing but text. With a portrait in content/site.ts, this route serves the
 * portrait, so `og:image`, `Person.image` and the home page's
 * `primaryImageOfPage` all name the same picture instead of two of them
 * disagreeing with the third.
 *
 * No overlaid name. Every platform that renders this card prints the page
 * title beside it already, and text on the image is precisely what the search
 * guidance asks to leave out.
 *
 * THE TEXT CARD STAYS as the fallback for a site with no portrait, so
 * removing the photograph restores the old preview rather than an empty one.
 * Committed to one look rather than following a theme — link previews are
 * rendered once and cached, with no way to know the viewer's setting.
 */
export default async function OpengraphImage() {
    const settings = await getSiteSettings();
    const portrait = settings.portrait ? await portraitCrop(settings.portrait) : null;

    if (portrait) {
        return new ImageResponse(
            (
                // eslint-disable-next-line @next/next/no-img-element -- Satori renders plain <img>; next/image does not exist here.
                <img
                    src={portrait}
                    alt=""
                    width={size.width}
                    height={size.height}
                    style={{ width: "100%", height: "100%" }}
                />
            ),
            { ...size },
        );
    }

    return new ImageResponse(
        (
            <div
                style={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    background: "#212529",
                    padding: 80,
                    color: "#f8f9fa",
                    fontFamily: "sans-serif",
                }}
            >
                <div
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        fontSize: 21,
                        letterSpacing: 3,
                        textTransform: "uppercase",
                        color: "#adb5bd",
                    }}
                >
                    <span>{settings.name}</span>
                    <span>{settings.location}</span>
                </div>

                <div style={{ display: "flex", flexDirection: "column" }}>
                    <div
                        style={{
                            display: "flex",
                            fontSize: 82,
                            lineHeight: 1.04,
                            fontWeight: 500,
                            letterSpacing: -3,
                            maxWidth: 940,
                        }}
                    >
                        {formatList(settings.roles)}.
                    </div>
                    <div
                        style={{
                            display: "flex",
                            marginTop: 30,
                            fontSize: 27,
                            lineHeight: 1.45,
                            color: "#adb5bd",
                            maxWidth: 760,
                        }}
                    >
                        {settings.tagline}
                    </div>
                </div>

                <div
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        borderTop: "1px solid #343a40",
                        paddingTop: 30,
                        fontSize: 22,
                        color: "#6c757d",
                    }}
                >
                    <span>{SITE_DOMAIN}</span>
                    <span>{settings.availability}</span>
                </div>
            </div>
        ),
        { ...size },
    );
}
