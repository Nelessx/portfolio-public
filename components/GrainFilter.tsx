/**
 * The dissolve on the opening line.
 *
 * HOW IT WORKS. The headline's own alpha is blurred, which turns a hard-edged
 * glyph into a ramp: 1 deep inside the letter, 0 well outside it, and every
 * value in between across a band a few pixels wide. Fractal noise is added to
 * that ramp and the sum is pushed through a very steep transfer function, so
 * every pixel snaps to fully on or fully off. Deep inside, the ramp alone
 * clears the threshold and the pixel always survives. Outside, it never does.
 * In the band between, the NOISE casts the deciding vote — and that band is the
 * speckled edge. Nothing is painted by hand, nothing is an image, and it
 * re-renders at any size and for any string the CMS supplies.
 *
 * WHY THREE OF THEM. Filter primitives are measured in pixels, and --fs-hero is
 * a clamp from 52px to 160px — a three-fold range. One blur radius that reads as
 * a fine grain on a desktop headline reads as a smear on a phone, because the
 * grain would be the same size while the letters shrank. Each of these is the
 * same recipe scaled to the middle of one breakpoint band, and globals.css
 * switches between them on exactly the widths where --fs-hero changes gear:
 *
 *   s   under 640px    --fs-hero  52 → 81px    tuned at  64px
 *   m   640 → 1024px   --fs-hero  81 → 129px   tuned at 105px
 *   l   1024px and up  --fs-hero 129 → 160px   tuned at 145px
 *
 * The reference tuning is blur 7 / frequency 0.62 at a 112px cap, with the blur
 * multiplied by (target / 112) and the frequency divided by it, because
 * frequency is an inverse length.
 *
 * BUT THE SMALL ONE IS NOT JUST THE BIG ONE SCALED, and that is the part worth
 * reading. Scaling every number geometrically looks right in theory and eats the
 * headline in practice: at 52px a condensed stem is about nine pixels wide, so
 * an erosion band that is a fixed FRACTION of the cap height is a large fraction
 * of the stroke, and the letters come apart. Rendered at 390px wide it was
 * illegible. So the recipe also gets gentler as it gets smaller — a shorter
 * ramp and less noise weight, which pulls the grain in tight against the edge
 * instead of chewing into the stroke. Full erosion is a thing you can only
 * afford on a big headline.
 *
 * Read k3 as "how much say the noise gets". At 1.15 it overrules the ramp
 * across a wide band and the letter dissolves; at 0.75 it only decides the
 * pixels already sitting on the edge.
 *
 * WHY IT IS NOT ON THE h1. ScrollAnimations writes `filter: blur(Npx)` onto
 * every direct child of the hero on each scrubbed frame — the motion blur of the
 * depth stack — and clears it at the end. Anything this file put on the h1 would
 * be overwritten sixty times a second. .hero-squeeze is the h1's only child, is
 * already display:block, and is not touched by that timeline.
 *
 * It also has to sit below the per-word masks rather than on them. Each word
 * rises out of its own overflow:hidden box, and a filter applied inside that box
 * would have its spray sliced off at the mask edge. Applied to the wrapper, the
 * masks composite first and the noise spreads freely over the result.
 *
 * SEEDS ARE FIXED so the grain is identical on the server and the client, and
 * identical between two people looking at the same page. feTurbulence is
 * deterministic given a seed; leave these alone unless the pattern is the thing
 * being changed.
 */
export default function GrainFilter() {
    return (
        <svg
            aria-hidden="true"
            focusable="false"
            width="0"
            height="0"
            style={{ position: "absolute", width: 0, height: 0 }}
        >
            <defs>
                {[
                    { id: "hero-grain-s", blur: 2.6, freq: 1.5, k3: 0.75, k4: -0.44 },
                    { id: "hero-grain-m", blur: 6.0, freq: 0.7, k3: 1.0, k4: -0.52 },
                    { id: "hero-grain-l", blur: 9.06, freq: 0.479, k3: 1.15, k4: -0.58 },
                ].map(({ id, blur, freq, k3, k4 }) => (
                    <filter
                        key={id}
                        id={id}
                        // Room for the spray to finish. These are percentages of
                        // the headline's own box, which is wide and short, so a
                        // small horizontal percentage and a larger vertical one
                        // buy roughly the same number of pixels on each side.
                        // Kept tight on purpose: the filter region is the area
                        // the browser has to compute, and turbulence is the
                        // expensive primitive here.
                        x="-5%"
                        y="-14%"
                        width="110%"
                        height="128%"
                        // Without this the whole chain runs in linearRGB and
                        // every threshold below lands somewhere else.
                        colorInterpolationFilters="sRGB"
                    >
                        {/* The noise. feTurbulence writes noise into the alpha
                            channel as well as the colour channels, and the
                            un-premultiply that happens before the next primitive
                            would divide the colours by that alpha and amplify
                            the result unpredictably. Forcing alpha to a flat 1
                            makes the tile opaque, so what follows sees the RGB
                            noise and nothing else. */}
                        <feTurbulence
                            type="fractalNoise"
                            baseFrequency={freq}
                            numOctaves={2}
                            seed={4}
                            result="n0"
                        />
                        <feComponentTransfer in="n0" result="n">
                            <feFuncA type="linear" slope="0" intercept="1" />
                        </feComponentTransfer>

                        {/* The ramp, moved out of alpha and into the colour
                            channels for the same reason. */}
                        <feGaussianBlur
                            in="SourceAlpha"
                            stdDeviation={blur}
                            result="b0"
                        />
                        <feColorMatrix
                            in="b0"
                            result="b"
                            type="matrix"
                            values="0 0 0 1 0  0 0 0 1 0  0 0 0 1 0  0 0 0 0 1"
                        />

                        {/* ramp + 1.15 x noise - 0.58. The threshold below sits
                            at 10/22 = 0.4545, so: deep inside the letter the
                            ramp is 1 and the sum clears it whatever the noise
                            does; far outside the ramp is 0 and the sum cannot
                            reach it; and the crossing happens where the ramp is
                            around a third, which is a few pixels outside the
                            glyph edge. */}
                        <feComposite
                            in="b"
                            in2="n"
                            operator="arithmetic"
                            k1="0"
                            k2="1"
                            k3={k3}
                            k4={k4}
                            result="s"
                        />
                        <feComponentTransfer in="s" result="t">
                            <feFuncR type="linear" slope="22" intercept="-10" />
                            <feFuncG type="linear" slope="22" intercept="-10" />
                            <feFuncB type="linear" slope="22" intercept="-10" />
                        </feComponentTransfer>

                        {/* Back into alpha, and paint the real headline through
                            it. SourceGraphic rather than a flood, so the colour
                            is whatever the theme put on .hero-line — this filter
                            never needs to know what red is. */}
                        <feColorMatrix
                            in="t"
                            result="m"
                            type="matrix"
                            values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 0 0 0"
                        />
                        <feComposite
                            in="SourceGraphic"
                            in2="m"
                            operator="in"
                        />
                    </filter>
                ))}
            </defs>
        </svg>
    );
}
