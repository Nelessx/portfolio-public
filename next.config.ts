import type { NextConfig } from "next";

import { site } from "./content/site";

const nextConfig: NextConfig = {
  images: {
    // Every image is a file in public/, served through Next's own optimiser,
    // which resizes it and sends AVIF/WebP to browsers that take them.
    //
    // Except under `npm run dev`. There the optimiser encodes each picture on
    // this machine the first time it is shown, at every size asked for:
    // 0.3s to 1.2s of CPU per picture, measured, and while it runs every other
    // request waits too (a page that renders in 0.9s took 2.2s while the
    // previous page's photographs were encoding). On localhost the original
    // file arrives instantly, so dev serves it as it is. `npm run build` and
    // the deployed site still resize.
    unoptimized: process.env.NODE_ENV === "development",
    formats: ["image/avif", "image/webp"],

    // The widths a srcset may list. Next's default ladder ends 1920, 2048,
    // 3840; this one trades those for 1440 and 2560, because nothing on the
    // site is drawn wide enough to earn 3840 (a landscape photo in the viewer
    // at 1440@2x asks for 2476px, served by 2560) and a 1440@1x landscape
    // (1238px) should not have to jump to 1920.
    deviceSizes: [640, 750, 828, 1080, 1200, 1440, 1920, 2560],
    imageSizes: [32, 48, 64, 96, 128, 256, 384, 512],

    // Every quality a component asks for: 75 for grids, covers and
    // thumbnails, 80 for the full-screen viewer.
    qualities: [75, 80],
  },

  // Notes are Markdown files read at request time; make sure a deployed
  // server function carries them, and the images whose sizes it reads.
  outputFileTracingIncludes: {
    "/**": ["./content/notes/**", "./public/images/**"],
  },

  async redirects() {
    return [
      // A short, memorable URL for the résumé, kept in step with content/site.ts.
      {
        source: "/resume",
        destination: site.resume,
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
