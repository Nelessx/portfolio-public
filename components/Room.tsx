import type { ReactNode } from "react";

import type { TrackRoom } from "@/lib/content/types";

/**
 * A track's ground.
 *
 * `layout` decides the SHAPE a track renders in; `room` decides the SURFACE it
 * sits on, and the two are deliberately independent — photography and video
 * share a dark room while rendering completely differently, and email
 * marketing shares the work layout with development while refusing the dark
 * room, because an email is read in daylight on a phone and pretending
 * otherwise lies about the artefact.
 *
 * All the paint lives in `globals.css`. Each room joins an existing selector
 * rather than getting a palette: `dark` joins the block the hero already uses
 * to remap `--d-*` across a subtree, and `paper` joins the `:root` block that
 * maps `--l-*`, whose ground is already a warm cream. Nothing here needs to
 * know a colour, and neither room cost one.
 *
 * A `page` room renders no wrapper at all rather than a transparent one. That
 * is not a micro-optimisation: an extra block element between `<main>` and the
 * shell is a new containing block, and the site's pins, parallax layers and
 * sticky bar all read positions off ancestors.
 */
export default function Room({
    room,
    children,
}: {
    room?: TrackRoom;
    children: ReactNode;
}) {
    if (!room || room === "page") return <>{children}</>;

    return (
        <div
            data-room={room}
            // A claim about what this paints, not about which room it is —
            // the header reads it to know whether its ink is over charcoal.
            // A future `paper` room is a room and is not a dark ground, so
            // this is gated on the value rather than on the wrapper existing.
            data-dark-ground={room === "dark" ? true : undefined}
            // The room has to end well below its last item. Without this the
            // ground stops at the final card and the footer's own ground
            // starts immediately, which reads as a rendering seam rather than
            // as a room ending.
            className="pb-24 md:pb-36"
        >
            {children}
        </div>
    );
}
