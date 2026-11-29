import type { Metadata } from "next";

import NotFoundContent from "@/components/NotFoundContent";

/**
 * Not found, for a URL that matched a route under (site) and was then turned
 * away by its page — an unknown track, an unknown project.
 *
 * NO CHROME HERE, and that is the whole fix. This renders inside the (site)
 * layout, which has already drawn the header and footer. Without this file
 * the request fell through to `app/not-found.tsx`, which wraps itself in the
 * chrome for the URLs that never reach this layout at all, and the page came
 * out with both: two headers and two footers, stacked.
 *
 * `noindex` for the same reason the root one carries it.
 */
export const metadata: Metadata = {
    title: "Not found",
    robots: { index: false, follow: false },
};

export default function NotFound() {
    return <NotFoundContent />;
}
