"use client";

/**
 * Last-resort boundary: catches failures in the root layout itself, which is
 * why it has to render its own <html> and cannot use any of the app's tokens
 * or providers — none of them are mounted at this point.
 */
export default function GlobalError({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    return (
        <html lang="en">
            <body
                style={{
                    margin: 0,
                    minHeight: "100vh",
                    display: "grid",
                    placeItems: "center",
                    background: "#212529",
                    color: "#f8f9fa",
                    fontFamily: "ui-sans-serif, system-ui, sans-serif",
                    padding: "2rem",
                }}
            >
                <div style={{ maxWidth: "32rem" }}>
                    <p
                        style={{
                            fontSize: "0.6875rem",
                            letterSpacing: "0.12em",
                            textTransform: "uppercase",
                            color: "#adb5bd",
                            margin: 0,
                        }}
                    >
                        Application error
                    </p>
                    <h1 style={{ fontSize: "2rem", fontWeight: 500, letterSpacing: "-0.03em", margin: "1rem 0 0" }}>
                        The site failed to start.
                    </h1>
                    <p style={{ color: "#adb5bd", lineHeight: 1.6, marginTop: "1rem" }}>
                        Reloading usually clears it.
                    </p>
                    <button
                        type="button"
                        onClick={reset}
                        style={{
                            marginTop: "1.75rem",
                            border: 0,
                            borderRadius: 999,
                            padding: "0.6875rem 1.25rem",
                            background: "#f8f9fa",
                            color: "#212529",
                            fontSize: "0.8125rem",
                            fontWeight: 500,
                            cursor: "pointer",
                        }}
                    >
                        Reload
                    </button>
                    {error.digest && (
                        <p style={{ color: "#6c757d", fontSize: "0.75rem", marginTop: "2rem" }}>
                            Reference: {error.digest}
                        </p>
                    )}
                </div>
            </body>
        </html>
    );
}
