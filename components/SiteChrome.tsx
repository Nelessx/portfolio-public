import Footer from "@/components/Footer";
import Header from "@/components/Header";
import RevealController from "@/components/RevealController";
import ScrollAnimations from "@/components/ScrollAnimations";
import ScrollProgress from "@/components/ScrollProgress";
import SettingsProvider from "@/components/SettingsProvider";
import SkipLink from "@/components/SkipLink";
import ThemeProvider from "@/components/ThemeProvider";
import { getSiteSettings, getTracks } from "@/lib/content";
import { REVEAL_BOOT } from "@/lib/reveal-boot";

/**
 * Everything that wraps a page of the site: providers, the motion layer, the
 * header and the footer.
 *
 * This lives outside the root layout on purpose. /studio mounts a full-height
 * application of its own, and when the header rendered above it the Studio's
 * bottom action bar — Publish included — was pushed past the viewport with no
 * way to scroll to it. Zooming out did not help because the Studio sizes
 * itself in viewport units, so it rescaled along with the zoom.
 *
 * So the chrome moved down into the (site) route group and the root layout
 * kept only <html>/<body>. The Studio now renders clean, and stops booting
 * GSAP, the ScrollTrigger pins and the reveal observers for a page that has no
 * use for any of them.
 *
 * It is a component rather than just the body of (site)/layout.tsx because
 * not-found.tsx sits at the root — Next unwinds to the root layout when it
 * renders, so the group's layout never runs and the 404 would arrive with no
 * header on it.
 */
export default async function SiteChrome({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [settings, tracks] = await Promise.all([getSiteSettings(), getTracks()]);

  // The portrait stays on the server. `SettingsProvider` is a client context,
  // so whatever it is handed is serialized into every page's RSC payload —
  // and the portrait is an asset URL plus a ~650-character base64 LQIP that
  // no client component reads. It exists for the structured data and the
  // share card, both rendered on the server; shipping it to the browser was
  // measured at three copies per page, on every page, for nothing.
  const clientSettings = { ...settings };
  delete clientSettings.portrait;

  return (
    <ThemeProvider>
      <SettingsProvider settings={clientSettings}>
        <SkipLink />
        <ScrollProgress />
        <RevealController />
        <ScrollAnimations />
        <Header tracks={tracks} />
        {/* tabIndex lets the skip link move focus here, not just scroll. */}
        <main id="main" tabIndex={-1} className="outline-none">
          {children}
        </main>
        <Footer />
        {/* After the content, so everything it measures has been parsed. */}
        {process.env.NODE_ENV === "production" && (
          <script dangerouslySetInnerHTML={{ __html: REVEAL_BOOT }} />
        )}
      </SettingsProvider>
    </ThemeProvider>
  );
}
