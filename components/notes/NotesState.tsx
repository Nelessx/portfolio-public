import Link from "next/link";

import type { Track } from "@/lib/content/types";

/**
 * The whole empty state, said once, in the first screen.
 *
 * It replaces a five-row ledger: a `01` row carrying a `display-md` heading, a
 * lede and a button, then four aria-hidden numbered rows standing in for
 * content that does not exist. Those rows were built to say "this page has a
 * shape waiting to be filled"; what they actually read as is a loading
 * skeleton that never resolves, and they pushed the one useful control 430px
 * down the page.
 *
 * A skeleton is not improved by being a smaller skeleton, so it is gone
 * rather than trimmed. What is left is the fact and the exit.
 *
 * The second clause is only printed when there is something below to point
 * at, so the sentence can never forward-reference a band that did not render.
 *
 * Sits in the slot — and takes the reveal delay — that `StackStrip` takes on
 * /development, so the empty page opens on the same shape as the full one.
 */
export default function NotesState({ track, hasBuilds }: { track: Track; hasBuilds: boolean }) {
    return (
        <div
            data-reveal
            data-reveal-delay="200"
            className="groove-t mt-12 flex flex-wrap items-center justify-between gap-x-8 gap-y-5 pt-5"
        >
            <p className="title-md max-w-xl text-balance">
                Nothing published yet. The first {track.nounPlural} are being written
                {hasBuilds ? ", from the builds below" : ""}.
            </p>
            {/* `.lit-pill` is a keyboard state, not decoration: `.btn-ghost`
                defines a hover and no focus-visible anywhere, and this site
                turns outlines off globally — so this control has been
                invisible to a keyboard since that rule landed. */}
            <Link href="#ask" className="btn btn-ghost lit-pill">
                Ask about {track.nounPlural}
            </Link>
        </div>
    );
}
