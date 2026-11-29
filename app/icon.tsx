import { ImageResponse } from "next/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

/**
 * Favicon. Fixed dark ground rather than theme-aware: a browser tab has no
 * concept of the page's theme, and a dark chip reads on both light and dark
 * tab bars.
 */
export default function Icon() {
    return new ImageResponse(
        (
            <div
                style={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: "#212529",
                    color: "#f8f9fa",
                    fontSize: 38,
                    fontWeight: 600,
                    letterSpacing: -2,
                    borderRadius: 14,
                }}
            >
                N
            </div>
        ),
        { ...size },
    );
}
