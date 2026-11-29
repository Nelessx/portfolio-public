import type { Metadata, Viewport } from "next";
import { Geist_Mono, Inter } from "next/font/google";
import localFont from "next/font/local";

import "./globals.css";
import { THEME_SCRIPT } from "@/components/ThemeProvider";
import { getSiteSettings } from "@/lib/content";
import { SITE_URL } from "@/lib/site";

const sans = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  style: ["normal"],
  display: "swap",
});

/**
 * Inter's italic, split into its own family solely so it can opt out of
 * preloading.
 *
 * Inter ships a real italic and next/font requests only "normal" by default, so
 * PostBody blockquotes were rendering a mechanically sheared roman with no
 * redrawn a/e/f/g. Asking for both styles in one call fixed that and created a
 * second problem: `style: ["normal", "italic"]` preloads both together, with no
 * per-style flag, so 51.6 KB of italic sat on the critical path of the home
 * page, /about, /contact and every track page — none of which render a single
 * italic character. Blockquotes exist only inside posts.
 *
 * Splitting it is the only way to keep the real italic and stop preloading it.
 * The cost is that the blockquote must now name this variable explicitly:
 * --font-inter no longer contains an italic face, and globals.css sets
 * font-synthesis-style: none, so nothing would slant it.
 */
const sansItalic = Inter({
  variable: "--font-inter-italic",
  subsets: ["latin"],
  style: ["italic"],
  display: "swap",
  preload: false,
});

/**
 * The display face, used for the opening line and nothing else.
 *
 * Humane — the reference — is not on Google Fonts. Big Shoulders is the
 * nearest thing that is: the same tall, flat, geometric condensed caps, drawn
 * for Detroit signage. It carries a variable weight axis AND an optical-size
 * axis, and opsz is the one that matters here — at its display end the
 * letterforms tighten and the terminals flatten, which is most of what makes a
 * face like this work when it is set enormous.
 *
 * SELF-HOSTED THROUGH next/font/local RATHER THAN next/font/google, and that
 * is not a style preference — it is the fix for a warning that fired on every
 * single render:
 *
 *   Failed to find font override values for font `Big Shoulders`
 *
 * next/font/google builds a metric-matched fallback face to hold this
 * headline's box before the real file arrives, and it looks those metrics up
 * in a table keyed by FAMILY NAME. Google consolidated `Big Shoulders
 * Display` and `Big Shoulders Text` into one `Big Shoulders` family with an
 * opsz axis. Next's two tables disagree about that: the loadable-font data
 * has only the new names, the metrics table has only the old ones. So there
 * is no Big Shoulders you can load that Next also has metrics for, and the
 * lookup threw every time.
 *
 * `adjustFontFallback: false` is the documented way to silence it and it does
 * not work under Turbopack — the flag never reaches the loader, which has a
 * single call site gated on exactly that value. Verified against a clean
 * production build.
 *
 * next/font/local does not use the table at all: it reads the metrics out of
 * the file with fontkit. So the warning cannot fire, and the fallback we get
 * is measured from this exact file rather than approximated from a family
 * that no longer exists. Self-hosting also drops a third-party CDN from the
 * critical path.
 *
 * The file is the latin subset Google serves for the variable family, both
 * axes intact — opsz 10..72 and wght 100..900. Refresh it from
 * fonts.googleapis.com/css2?family=Big+Shoulders:opsz,wght@10..72,100..900
 * if it ever needs updating; it is OFL, so self-hosting is allowed.
 */
const display = localFont({
  src: "./fonts/big-shoulders-latin.woff2",
  variable: "--font-display",
  // The variable file's own range. Declaring it is what lets the CSS ask for
  // any weight in between instead of snapping to one instance.
  weight: "100 900",
  style: "normal",
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
  // Labels, figures and the clock — incidental text that arrives after the
  // page reads, never the thing being read. It has no business on the critical
  // path with the two faces that set the actual words.
  preload: false,
});

/**
 * Title, description and social cards come from the CMS, so editing the tagline
 * in the Studio changes what search engines and link previews show.
 */
export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const title = `${settings.name} — ${settings.roles.join(", ")}`;

  return {
    metadataBase: new URL(SITE_URL),
    title: { default: title, template: `%s — ${settings.name}` },
    description: settings.tagline,
    keywords: [...settings.roles, settings.name, "Portfolio", "Kathmandu"],
    authors: [{ name: settings.name }],
    creator: settings.name,
    // Everything declared here is INHERITED by every route, so each key is a
    // claim made on pages nobody was thinking about when they wrote it. That is
    // what went wrong below.
    openGraph: {
      type: "website",
      locale: "en_US",
      // "./" resolves against the current pathname, so each route reports its
      // own address. A literal SITE_URL here meant every inner page told a
      // scraper it WAS the home page — so pasting /development into LinkedIn or
      // WhatsApp previewed the front door instead.
      url: "./",
      siteName: settings.name,
      // No title, no description, no images, and all three omissions are load
      // bearing. Next backfills title and description from each page's own
      // resolved metadata, so declaring them here only overwrites the specific
      // with the generic. And declaring `images` suppresses the file-convention
      // card for this segment, which is why the home page shipped without an
      // image content hash and why the per-project cards were being ignored.
    },
    twitter: {
      // The rest auto-fills from the resolved openGraph above, per-page,
      // including each project's own generated card.
      card: "summary_large_image",
    },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
    },
    // Paste the token from Search Console -> Add property -> HTML tag. There
    // are no DNS TXT records and no analytics tag on this domain, so the meta
    // tag is the fastest verification route available.
    // verification: { google: "PASTE_TOKEN_HERE" },

    // NO `alternates` here, deliberately. A canonical on the root layout is
    // inherited by every route that does not set its own, so /studio and every
    // mistyped URL served a 200 asserting it was canonically the home page —
    // next to a `noindex` telling the crawler to ignore it. Two directives in
    // direct contradiction on one response. Each page now names its own.
  };
}

export const viewport: Viewport = {
  // Matches the two --bg values, so the browser chrome agrees with the page.
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#efece4" },
    { media: "(prefers-color-scheme: dark)", color: "#020207" },
  ],
};

/**
 * The document, and nothing else.
 *
 * The header, footer, providers and motion layer used to live here, which put
 * them around /studio too — see components/SiteChrome.tsx for why that had to
 * stop. They now sit in the (site) route group; this layout holds only what
 * every route needs regardless, fonts and the pre-paint theme script included.
 */
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    // data-scroll-behavior tells Next the smooth scrolling in globals.css is
    // deliberate, so it can suppress it during route transitions instead of
    // warning. Without it every navigation animates the scroll reset.
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        {/* Must run before paint: sets the theme and arms the reveal styles. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className={`${sans.variable} ${sansItalic.variable} ${display.variable} ${geistMono.variable}`}>
        {children}
      </body>
    </html>
  );
}
