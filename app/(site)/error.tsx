"use client";

import { useEffect } from "react";
import Link from "next/link";

/**
 * Route-level error boundary.
 *
 * Content reads fall back to local copy when the CMS is unreachable, so this
 * catches the genuinely unexpected. It offers a retry first — most failures
 * here are transient — and a way home if retrying does not help.
 */
export default function Error({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        console.error(error);
    }, [error]);

    return (
        <div className="shell flex min-h-[60vh] flex-col justify-center py-24">
            <p className="label">Something went wrong</p>
            <h1 className="display-lg mt-5 max-w-2xl text-balance">
                That didn&rsquo;t load properly.
            </h1>
            <p className="lede mt-5 max-w-md">
                It is most likely temporary. Try again, and if it persists the homepage is still
                there.
            </p>

            <div className="mt-9 flex flex-wrap gap-3">
                <button type="button" onClick={reset} className="btn btn-solid">
                    Try again
                </button>
                <Link href="/" className="btn btn-ghost">
                    Back home
                </Link>
            </div>

            {error.digest && <p className="label mt-10">Reference: {error.digest}</p>}
        </div>
    );
}
