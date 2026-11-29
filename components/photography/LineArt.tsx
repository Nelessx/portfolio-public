/**
 * Continuous-line drawings, as a quiet ground for the photographs.
 *
 * Each is ONE unbroken path — a single `M`, then nothing but curves — which is
 * the whole discipline of the form: the line enters at an edge, does its work,
 * and leaves at another. That is also why these are hand-authored bezier data
 * rather than traced from stock artwork: a traced illustration is dozens of
 * filled subpaths, cannot take its colour from a theme token, and would read
 * as clip-art the moment it was drawn on.
 *
 * WHY THESE SUBJECTS. The photographs are two cats, a dog at dawn, a goat, a
 * gecko, sunrises through foliage, tea gardens, a water drop on a leaf, a boat
 * in a lily pond. Creatures and plants are the one ornament this page can
 * carry that is about its own subject rather than about decoration.
 *
 * EVERY ONE OF THESE WAS RENDERED AND LOOKED AT. Of fifteen authored, six are
 * here. A bird in flight and a butterfly both collapsed into loose loops at
 * hairline weight; a "tendril" closed into a near-perfect circle and read as a
 * lasso; a bell flower read as a stem with a stray loop. The form is
 * unforgiving — it rewards silhouettes with one clear outline and punishes
 * anything that needs interior detail to be legible.
 *
 * `pathLength="1"` is what makes the draw-on animation possible without
 * measuring anything in JavaScript: it renormalises the path's length to 1, so
 * `stroke-dasharray: 1` is always exactly one full dash and
 * `stroke-dashoffset: 1 -> 0` always draws exactly once, whatever the real
 * geometry is. The state is driven by the site's own `[data-reveal]` observer,
 * so this adds no script of its own.
 *
 * Decorative throughout: `aria-hidden`, `focusable="false"` (legacy engines
 * still tab into SVG without it), and `pointer-events: none` in CSS so it can
 * never take a click from a photograph sitting over it.
 */

export type Piece =
    | "masthead"
    | "divider"
    | "trail"
    | "albums"
    | "index"
    | "close";

const ART: Record<Piece, { viewBox: string; d: string }> = {
    /** A long stem crossing the page, one flower, one leaf. Behind the masthead. */
    masthead: {
        viewBox: "0 0 1200 260",
        d:
            "M 0 176 C 136 182, 250 160, 352 151 C 400 147, 432 143, 462 133 " +
            "C 522 129, 568 127, 620 120 " +
            "C 588 96, 534 88, 520 54 C 510 28, 552 14, 578 36 C 602 56, 606 96, 620 120 " +
            "C 642 92, 674 56, 712 64 C 746 71, 746 110, 714 122 C 682 134, 642 128, 620 120 " +
            "C 660 134, 724 148, 726 180 C 728 208, 688 216, 670 194 C 652 172, 636 140, 620 120 " +
            "C 602 142, 588 178, 558 180 C 530 182, 522 154, 546 144 C 572 133, 600 128, 620 120 " +
            "C 664 118, 704 128, 748 130 C 806 133, 866 128, 912 120 " +
            "C 936 106, 968 78, 1000 88 C 1028 97, 1014 132, 978 132 " +
            "C 1054 122, 1130 112, 1200 108",
    },

    /** A two-leaf sprig. In flow, in the air after the grid. */
    divider: {
        viewBox: "0 0 440 200",
        d:
            "M 0 158 C 58 156, 108 149, 150 138 " +
            "C 170 110, 208 76, 246 84 C 268 89, 262 118, 232 128 C 202 138, 170 138, 152 140 " +
            "C 178 154, 194 184, 228 188 C 252 191, 256 166, 230 156 C 206 147, 180 146, 158 142 " +
            "C 222 146, 300 138, 360 120 C 396 109, 424 100, 440 92",
    },

    /** A trailing vine with three hanging leaves. Opposite the sprig. */
    trail: {
        viewBox: "0 0 600 200",
        d:
            "M 0 60 C 60 66, 110 82, 148 106 " +
            "C 156 130, 150 164, 126 174 C 110 180, 104 164, 118 154 C 134 142, 152 132, 160 116 " +
            "C 200 128, 240 136, 278 136 " +
            "C 292 116, 320 92, 344 100 C 358 105, 350 126, 328 132 C 310 137, 292 138, 282 138 " +
            "C 322 150, 368 156, 410 152 " +
            "C 420 172, 442 196, 464 190 C 476 186, 470 170, 454 166 C 436 161, 420 158, 412 154 " +
            "C 462 162, 534 158, 600 144",
    },

    /**
     * A cat, sitting, tail curled at its feet. The page holds two photographs
     * of cats; this is the drawing that most obviously belongs to it.
     */
    albums: {
        viewBox: "0 0 320 320",
        d:
            "M 0 296 C 56 296, 100 294, 130 290 " +
            "C 142 258, 148 224, 152 196 " +
            "C 154 176, 160 160, 170 152 " +
            "C 174 136, 172 116, 182 114 C 192 112, 196 130, 200 142 " +
            "C 210 140, 218 142, 224 148 " +
            "C 230 136, 238 118, 247 124 C 255 130, 251 150, 248 160 " +
            "C 254 172, 257 186, 257 200 C 259 232, 254 266, 243 290 " +
            "C 237 302, 226 306, 212 306 " +
            "C 186 308, 146 312, 120 302 C 98 294, 96 276, 112 272 C 128 268, 132 288, 118 296 " +
            "C 166 308, 240 306, 320 300",
    },

    /** Three blades of grass. Behind the index, where the page is mostly air. */
    index: {
        viewBox: "0 0 520 240",
        d:
            "M 0 232 C 60 230, 108 226, 148 216 " +
            "C 150 176, 158 120, 184 78 C 190 68, 198 70, 196 82 C 186 128, 172 178, 166 220 " +
            "C 196 206, 232 170, 254 124 C 259 113, 268 117, 264 128 C 246 176, 214 210, 182 230 " +
            "C 226 226, 282 206, 322 172 C 331 164, 339 172, 331 180 C 296 214, 248 234, 208 238 " +
            "C 300 240, 430 238, 520 232",
    },

    /**
     * A small bird on a twig, tail hanging. It sits at the page's last rule,
     * where its twig and the rule read as the same line.
     */
    close: {
        viewBox: "0 0 260 320",
        d:
            "M 0 236 C 48 238, 88 236, 120 230 " +
            "C 126 208, 130 184, 142 168 " +
            "C 150 154, 166 148, 180 154 C 192 159, 196 148, 208 146 C 200 156, 198 164, 190 170 " +
            "C 198 182, 202 200, 196 218 " +
            "C 192 240, 182 268, 168 288 C 162 296, 152 294, 156 284 " +
            "C 166 260, 176 236, 178 216 " +
            "C 168 228, 146 234, 128 232 C 178 240, 224 240, 260 234",
    },
};

export default function LineArt({ piece }: { piece: Piece }) {
    const art = ART[piece];
    return (
        <div className="art" data-art={piece} data-reveal="draw" aria-hidden="true">
            <svg
                viewBox={art.viewBox}
                preserveAspectRatio="xMidYMid meet"
                focusable="false"
                role="presentation"
            >
                <path
                    className="art-line"
                    d={art.d}
                    pathLength="1"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                />
            </svg>
        </div>
    );
}
