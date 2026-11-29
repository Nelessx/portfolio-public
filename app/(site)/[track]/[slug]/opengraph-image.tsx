import { ImageResponse } from "next/og";

import { getSiteSettings, resolveItem } from "@/lib/content";
import { basisLabel } from "@/lib/text";
import { SITE_DOMAIN } from "@/lib/site";

export const alt = "Nilesh Karn";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * The card a shared case study renders as.
 *
 * Until now every link into this site previewed the same generic card — the
 * root one, naming the disciplines. A shared case study looked identical to a
 * shared photograph and to the home page, which is the one moment where the
 * work has someone's attention and nothing to say.
 *
 * Committed to one look rather than following a theme, exactly as the root card
 * is: link previews are rendered once and cached, with no way to know the
 * viewer's setting.
 *
 * Text, not the cover image. Compositing the cover would mean fetching it at
 * build time for every item and cropping it to 1200×630 — which is the same
 * centre-crop this phase spent effort removing, and it would bury the title
 * under whatever the photograph happens to be. The discipline and the basis are
 * what a reader needs from a preview.
 */
export default async function Image({
    params,
}: {
    params: Promise<{ track: string; slug: string }>;
}) {
    const { track: trackSlug, slug } = await params;
    const [resolved, settings] = await Promise.all([
        resolveItem(trackSlug, slug),
        getSiteSettings(),
    ]);

    // A URL that resolves to nothing still gets a card: this route is reachable
    // for any slug, and a broken image in a preview reads worse than a plain
    // one. Falls back to the site's own line.
    const title = resolved
        ? resolved.kind === "project"
            ? resolved.project.title
            : resolved.kind === "gallery"
              ? resolved.gallery.title
              : resolved.post.title
        : settings.name;

    const standfirst = resolved
        ? resolved.kind === "project"
            ? resolved.project.description
            : resolved.kind === "gallery"
              ? (resolved.gallery.summary ?? "")
              : resolved.post.excerpt
        : settings.tagline;

    // The chip: what discipline this is, and — for a project — how it came
    // about. The same two facts the page puts above its own title.
    const marks = [
        resolved?.track.title,
        resolved?.kind === "project" ? basisLabel(resolved.project.basis) : null,
    ].filter(Boolean);

    // The title carries the card, so it has to shrink when it is long rather
    // than overflow a fixed box. Three steps, chosen against the 940px measure
    // below at weight 500.
    const titleSize = title.length > 64 ? 56 : title.length > 34 ? 70 : 82;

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
                        gap: 14,
                        alignItems: "center",
                        fontSize: 21,
                        letterSpacing: 3,
                        textTransform: "uppercase",
                        color: "#adb5bd",
                    }}
                >
                    {marks.map((mark) => (
                        <span
                            key={mark}
                            style={{
                                display: "flex",
                                border: "1px solid #343a40",
                                borderRadius: 999,
                                padding: "8px 20px",
                            }}
                        >
                            {mark}
                        </span>
                    ))}
                </div>

                <div style={{ display: "flex", flexDirection: "column" }}>
                    <div
                        style={{
                            display: "flex",
                            fontSize: titleSize,
                            lineHeight: 1.04,
                            fontWeight: 500,
                            letterSpacing: -3,
                            maxWidth: 940,
                        }}
                    >
                        {title}
                    </div>
                    {standfirst && (
                        <div
                            style={{
                                display: "flex",
                                marginTop: 30,
                                fontSize: 27,
                                lineHeight: 1.45,
                                color: "#adb5bd",
                                maxWidth: 820,
                            }}
                        >
                            {/* next/og has no line clamp, so a long standfirst
                                is cut here rather than allowed to push the
                                footer off the card. */}
                            {standfirst.length > 150
                                ? `${standfirst.slice(0, 147).trimEnd()}…`
                                : standfirst}
                        </div>
                    )}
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
                    <span>{settings.name}</span>
                </div>
            </div>
        ),
        { ...size },
    );
}
