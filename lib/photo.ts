import type { ContentImage, Gallery } from "./content/types";

/**
 * Pure aggregation for the photography page.
 *
 * Nothing here touches the network or the DOM. It takes the albums the page
 * has already fetched and returns a flat sequence, so the whole thing can be
 * checked against the real content without a browser — the same contract
 * `lib/work.ts` and `lib/home.ts` hold.
 */

/** One photograph, in the page's own sequence and in its album's. */
export interface Plate {
    image: ContentImage;
    /**
     * 1-based position in the WHOLE page's sequence.
     *
     * This is the `#photo-N` the page's own viewer resolves, because the
     * viewer is given the aggregated list. It is NOT the number the album
     * page would use for the same photograph once there is more than one
     * album — that is `inAlbum`, and the two are deliberately kept apart so
     * neither link can quietly address the wrong frame.
     */
    folio: number;
    album: { slug: string; title: string };
    /** 1-based position within its own album, for a link into the album page. */
    inAlbum: number;
}

/**
 * Every photograph from every album, flattened in the order the albums came
 * back from the CMS (featured first, then `order`) and, within each, the order
 * the photographs were arranged in.
 *
 * NO SORTING, NO INTERLEAVING, NO DE-DUPLICATION. Re-ordering across albums
 * would invent a sequence nobody chose, and the only key that could dedupe —
 * the asset URL — would silently drop a photograph the owner had deliberately
 * filed in two places.
 */
export function allPhotographs(albums: Gallery[]): Plate[] {
    const plates: Plate[] = [];
    for (const album of albums) {
        album.images.forEach((image, i) => {
            plates.push({
                image,
                folio: plates.length + 1,
                album: { slug: album.slug, title: album.title },
                inAlbum: i + 1,
            });
        });
    }
    return plates;
}

/** Albums that actually hold something, so an empty one never prints a row. */
export function withPhotographs(albums: Gallery[]): Gallery[] {
    return albums.filter((album) => album.images.length > 0);
}

/**
 * The index grouped by album — one group when there is one album, which is the
 * flat list it was before.
 *
 * Grouping rather than printing the album beside every row: with two albums
 * the album name would repeat on forty rows, and a heading says it once.
 */
export function byAlbum(plates: Plate[]): { album: Plate["album"]; plates: Plate[] }[] {
    const groups: { album: Plate["album"]; plates: Plate[] }[] = [];
    for (const plate of plates) {
        const last = groups[groups.length - 1];
        if (last && last.album.slug === plate.album.slug) last.plates.push(plate);
        else groups.push({ album: plate.album, plates: [plate] });
    }
    return groups;
}
