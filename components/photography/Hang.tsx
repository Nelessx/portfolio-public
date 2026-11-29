import BackToTop from "@/components/BackToTop";
import Lightbox from "@/components/Lightbox";
import Albums from "./Albums";
import LineArt from "./LineArt";
import { allPhotographs, withPhotographs } from "@/lib/photo";
import { pluralise } from "@/lib/text";
import type { Gallery, Track } from "@/lib/content/types";

/**
 * The photography track's page: every photograph from every album in one
 * grid, and the albums they came from. (It also had an index naming every
 * photograph; removed, since the grid already shows them all.)
 *
 * THE GRID IS THE ALBUM PAGE'S OWN GRID. `Lightbox variant="sheet"` packs a
 * ratio-aware masonry at two, three and four columns and opens the same
 * full-screen viewer, so a visitor who has been inside an album meets exactly
 * the object they already know — only holding everything rather than one set.
 * Reusing it is not laziness: a second masonry would be a second set of
 * column rules, a second focus recipe and a second viewer to keep in step.
 *
 * WHY AGGREGATE AT ALL. An album is a folder, and a folder is a thing a
 * visitor has to open before they can see anything. This page now answers
 * "show me the photographs" directly, and the albums band below keeps the
 * other question — "what were these part of?" — answerable in one click.
 */
export default function Hang({ track, sets }: { track: Track; sets: Gallery[] }) {
    const albums = withPhotographs(sets);
    const plates = allPhotographs(albums);
    if (plates.length === 0) return null;

    const single = albums.length === 1;

    return (
        <>
            <section aria-labelledby="the-photographs">
                <span data-reveal="rule" aria-hidden="true" className="rule origin-left" />
                <div
                    data-reveal
                    data-reveal-delay="90"
                    className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 pb-8 pt-[var(--space-md)] md:pb-10"
                >
                    <h2 id="the-photographs" className="section-title">
                        The photographs
                    </h2>
                    {/* Only worth saying once there is more than one album —
                        with one it restates the band below it. */}
                    {!single && (
                        <span className="label">
                            From {pluralise(albums.length, track.noun, track.nounPlural)}
                        </span>
                    )}
                </div>

                {/* No `data-reveal` wrapper: `.js [data-reveal]` sets opacity 0,
                    and the first row of this grid is the page's largest paint.
                    Wrapping it would gate the LCP on hydration rather than on
                    the image — the same reasoning the album page states. */}
                <Lightbox
                    images={plates.map((plate) => plate.image)}
                    variant="sheet"
                    title={track.title}
                    // The viewer's running head. Named only when every
                    // photograph really did come from one album; across
                    // several it would put one album's name over another
                    // album's picture.
                    meta={single ? albums[0].title : undefined}
                />
            </section>

            {/* In flow, with their own air: between two bands there is
                nothing to sit behind, and a drawing given its own line reads
                as a breath rather than as a smudge under text. */}
            <div className="art-row">
                <LineArt piece="divider" />
                <LineArt piece="trail" />
            </div>

            <Albums track={track} albums={albums} />

            {/* The bird perches on the closing rule itself — its twig and the
                rule are placed to land on the same line. */}
            <div className="art-bed mt-14 md:mt-20">
                <LineArt piece="close" />
                <span data-reveal="rule" aria-hidden="true" className="rule origin-left" />
                <div
                    data-reveal
                    data-reveal-delay="90"
                    className="flex flex-wrap items-center justify-between gap-4 pt-4"
                >
                    <span className="label">
                        {pluralise(plates.length, "photograph")}
                        {!single && ` · ${pluralise(albums.length, track.noun, track.nounPlural)}`}
                    </span>
                    <BackToTop targetId="track-title" />
                </div>
            </div>
        </>
    );
}
