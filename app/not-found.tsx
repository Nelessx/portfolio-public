import type { Metadata } from "next";

import NotFoundContent from "@/components/NotFoundContent";
import SiteChrome from "@/components/SiteChrome";

/**
 * `noindex` matters more here than it looks.
 *
 * The track routes keep `dynamicParams` on, so a discipline published in the
 * Studio is reachable immediately instead of waiting for a redeploy — that is
 * the whole point of tracks being content. The cost is that an unknown path is
 * rendered on demand and cached, and Next serves it with a 200 rather than a
 * 404, so this page is a soft 404.
 *
 * Turning `dynamicParams` off would fix the status but break new tracks until
 * the next build, which is the worse trade. `noindex` removes the actual harm:
 * search engines will not index the bogus URLs either way.
 */
export const metadata: Metadata = {
    title: "Not found",
    robots: { index: false, follow: false },
};

/**
 * Wrapped in the chrome by hand, unlike every page under (site).
 *
 * Next unwinds to the root layout to render a root not-found, so the group's
 * layout never runs and this would otherwise arrive as bare text on a blank
 * page — no header, no footer, no way back.
 *
 * THIS FILE ONLY SERVES URLS THAT MATCH NO ROUTE. A URL that matches one and
 * then calls `notFound()` is answered by `app/(site)/not-found.tsx`, inside a
 * layout that already has the chrome — see `NotFoundContent` for why both
 * exist.
 */
export default function NotFound() {
    return (
        <SiteChrome>
            <NotFoundContent />
        </SiteChrome>
    );
}
