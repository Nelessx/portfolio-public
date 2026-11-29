import Link from "next/link";

/**
 * The body of the not-found page, without any chrome around it.
 *
 * Shared by two files because Next reaches "not found" by two routes, and they
 * arrive with different amounts of layout already in place:
 *
 * - `app/not-found.tsx` handles a URL that matches NO route — `/a/b/c`. Next
 *   renders it inside the root layout only, so it has to bring the header and
 *   footer itself.
 * - `app/(site)/not-found.tsx` handles a URL that matches a route whose page
 *   then calls `notFound()` — `/no-such-track`, `/development/no-such-project`.
 *   That happens INSIDE the (site) layout, which has already rendered the
 *   chrome.
 *
 * Before the second file existed, the second case fell through to the first,
 * and the page arrived with two headers and two footers, stacked — measured in
 * the DOM at every width, desktop included. One body, two thin wrappers, so
 * the copy cannot drift between them.
 */
export default function NotFoundContent() {
    return (
        <div className="shell flex min-h-[60vh] flex-col justify-center py-24">
            <p className="label">404</p>
            <h1 className="display-lg mt-5 max-w-2xl text-balance">
                That page doesn&rsquo;t exist.
            </h1>
            <p className="lede mt-5 max-w-md">
                It may have moved, or the link may be out of date.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
                <Link href="/" className="btn btn-solid">
                    Back home
                </Link>
                <Link href="/contact" className="btn btn-ghost">
                    Get in touch
                </Link>
            </div>
        </div>
    );
}
