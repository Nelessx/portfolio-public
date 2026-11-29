import type { GalleryInput } from "@/lib/content/input";

/**
 * Photo sets, for any track with layout "gallery". Each gets a page at
 * /{track}/{slug}. Put the photos in public/images/photography/{slug}/ and
 * list them here in the order they should hang. `caption` and `stage` are
 * optional; `focus` is where the subject is (0 to 1 from the top left), for
 * frames that crop.
 */
export const galleries: GalleryInput[] = [
    {
        slug: "photos",
        track: "photography",
        title: "Photos",
        location: "Your city",
        summary: "A set of photographs. Replace these placeholders with your own.",
        cover: {
            src: "/images/photography/photos/cover.jpg",
            alt: "Cover photo (placeholder)",
        },
        images: [
            {
                src: "/images/photography/photos/01.jpg",
                alt: "Photo 01 (placeholder)",
                caption: "A caption is optional",
                stage: "1",
            },
            {
                src: "/images/photography/photos/02.jpg",
                alt: "Photo 02 (placeholder)",
            },
            {
                src: "/images/photography/photos/03.jpg",
                alt: "Photo 03 (placeholder)",
            },
            {
                src: "/images/photography/photos/04.jpg",
                alt: "Photo 04 (placeholder)",
            },
            {
                src: "/images/photography/photos/05.jpg",
                alt: "Photo 05 (placeholder)",
            },
            {
                src: "/images/photography/photos/06.jpg",
                alt: "Photo 06 (placeholder)",
            },
            {
                src: "/images/photography/photos/07.jpg",
                alt: "Photo 07 (placeholder)",
            },
            {
                src: "/images/photography/photos/08.jpg",
                alt: "Photo 08 (placeholder)",
            },
            {
                src: "/images/photography/photos/09.jpg",
                alt: "Photo 09 (placeholder)",
            },
            {
                src: "/images/photography/photos/10.jpg",
                alt: "Photo 10 (placeholder)",
            },
            {
                src: "/images/photography/photos/11.jpg",
                alt: "Photo 11 (placeholder)",
            },
            {
                src: "/images/photography/photos/12.jpg",
                alt: "Photo 12 (placeholder)",
            },
            {
                src: "/images/photography/photos/13.jpg",
                alt: "Photo 13 (placeholder)",
            },
            {
                src: "/images/photography/photos/14.jpg",
                alt: "Photo 14 (placeholder)",
            },
            {
                src: "/images/photography/photos/15.jpg",
                alt: "Photo 15 (placeholder)",
            },
            {
                src: "/images/photography/photos/16.jpg",
                alt: "Photo 16 (placeholder)",
            },
            {
                src: "/images/photography/photos/17.jpg",
                alt: "Photo 17 (placeholder)",
            },
            {
                src: "/images/photography/photos/18.jpg",
                alt: "Photo 18 (placeholder)",
            },
            {
                src: "/images/photography/photos/19.jpg",
                alt: "Photo 19 (placeholder)",
            },
            {
                src: "/images/photography/photos/20.jpg",
                alt: "Photo 20 (placeholder)",
            },
        ],
    },
];
