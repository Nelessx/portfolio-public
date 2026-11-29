import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";

import Enquiry from "@/components/Enquiry";
import LocalClock from "@/components/LocalClock";
import { getSiteSettings, getTracks } from "@/lib/content";
import { handleFromUrl } from "@/lib/handle";
import { RESUME_READY } from "@/lib/resume";
import { forHire } from "@/lib/hire";
import { utcOffset } from "@/lib/time";

export const metadata: Metadata = {
  title: { absolute: "Contact Nilesh Karn — .NET Developer, Kathmandu" },
  description:
    "Contact Nilesh Karn — .NET and full-stack developer in Kathmandu, Nepal. Available for work, commissions and collaboration.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const [settings, tracks] = await Promise.all([getSiteSettings(), getTracks()]);

  // Email is not listed here: it has its own band, at its own size.
  //
  // Every entry is guarded. The phone row used to call .replace() on a field
  // that can be empty, and an unpublished résumé rendered a row linking to
  // nothing; a missing field now drops its row instead.
  const channels = [
    settings.phone && {
      label: "Phone",
      value: settings.phone,
      href: `tel:${settings.phone.replace(/\s/g, "")}`,
    },
    ...settings.socials.map((social) => ({
      label: social.label,
      value: handleFromUrl(social.href),
      href: social.href,
      external: true,
    })),
    // While the résumé is being rewritten its row says so and links nowhere
    // (lib/resume.ts).
    settings.resume &&
      (RESUME_READY
        ? { label: "Résumé", value: "PDF", href: settings.resume, external: true }
        : { label: "Résumé", value: "Currently updating" }),
  ].filter(Boolean) as { label: string; value: string; href?: string; external?: boolean }[];

  // Writing is published, not commissioned, so it stays out of the offer;
  // so does a track that is shown but not for hire (lib/hire.ts), and the
  // form below stops offering it as a subject.
  const askable = tracks.filter((track) => forHire(track.slug));
  const openTo = new Intl.ListFormat("en", { type: "conjunction" }).format(
    askable.filter((track) => track.layout !== "writing").map((track) => track.title.toLowerCase()),
  );

  const dateline = [settings.location, utcOffset(settings.timezone)].filter(Boolean).join(" · ");

  return (
    <div className="shell pb-8 pt-10 md:pt-16">
      {/* ---------- The masthead line ----------
          Availability in the first hundred pixels, on every width. */}
      <header className="pb-12 lg:pb-16">
        <span data-reveal="rule" aria-hidden="true" className="rule origin-left" />
        <div
          data-reveal
          data-reveal-delay="90"
          className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 pt-4"
        >
          <span className="label-head">Contact</span>
          {settings.availability && (
            <span className="flex items-center gap-2">
              {/* `.status-dot` has existed in globals.css since the hero work —
                  with its pulse, its reduced-motion kill switch and a pause
                  hook — and had no call site until now. Its own comment says
                  the 3s period was chosen against "a clock ticking at 1s two
                  lines away", which is this page and nowhere else. */}
              <span
                aria-hidden="true"
                className="status-dot h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
              />
              <span className="label">{settings.availability}</span>
            </span>
          )}
        </div>
      </header>

      {/* EXACTLY TWO CHILDREN. The plate is pinned to row 1 explicitly rather
          than left to sparse auto-placement, so a third child added here would
          land in row 1 BESIDE the plate rather than below the letter. Add to
          the letter or to the plate; do not add a sibling.

          The split is `lg`, not `md`. At 768px a twelve-column split gives the
          form 391px and 183px inputs, which is worse than the full measure it
          replaces. */}
      <div className="grid gap-x-8 lg:grid-cols-12">
        {/* ---------- The letter ---------- */}
        <div className="min-w-0 lg:col-span-7">
          <h1 data-reveal data-reveal-delay="60" className="display-lg text-balance">
            Tell me what you&rsquo;re working on.
          </h1>
          {/* The strip above already says "Open to opportunities", so the old
              "Open to development and photography work." was the same claim
              twice on one screen. This answers the question a stranger
              actually has — does this go into a void — in the sentence the
              track pages' own ask band already uses. */}
          <p data-reveal data-reveal-delay="120" className="lede mt-6">
            {openTo ? `A job, a maybe, or a question about ${openTo}.` : "A job, a maybe, or a question."}{" "}
            It reaches me directly and I answer it myself.
          </p>

          {/* groove-t, not groove-y: every boundary in this column is drawn by
              the thing BELOW it, so the column has one hairline per boundary
              instead of two stacked.

              The Enquiry call is unchanged from what shipped before — no
              `variant`, so its `flat` default and the reasoning in its own doc
              comment stand. The only thing that changed is the column it
              stands in, which takes its controls from 1136px to 313px. */}
          <section data-reveal data-reveal-delay="210" className="groove-t mt-14 pt-12 lg:mt-16 lg:pt-14">
            <Enquiry tracks={askable.map((t) => ({ slug: t.slug, title: t.title }))} />
          </section>

          {settings.email && (
            <a
              data-reveal
              href={`mailto:${settings.email}`}
              className="mail-band group mt-14 block pt-10 lg:mt-20 lg:pt-12"
            >
              {/* "Or", because it now sits under the form and is the
                  alternative to it rather than a second heading. */}
              <span className="label">Or write to me</span>
              <span className="mt-3 flex items-center justify-between gap-6">
                <span className="mail-face">{settings.email}</span>
                <ArrowUpRight
                  size={28}
                  aria-hidden="true"
                  className="shrink-0 text-faint transition-all duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-fg group-focus-visible:translate-x-1 group-focus-visible:-translate-y-1 group-focus-visible:text-fg"
                />
              </span>
            </a>
          )}
        </div>

        {/* ---------- The plate ----------
            Who is at the other end: the hour there, the place, what he does,
            and every other way in. It stands still while the letter scrolls
            past it, so someone spending 800px on a form keeps the person they
            are writing to on screen. */}
        <aside
          aria-label="Where to find me"
          className="stick-tall mt-16 min-w-0 lg:col-span-4 lg:col-start-9 lg:row-start-1 lg:mt-0 lg:pt-1"
        >
          {/* A top boundary only once the plate is no longer beside anything.
              At lg it would be noise 60px under the masthead rule. */}
          <span data-reveal="rule" aria-hidden="true" className="rule origin-left lg:hidden" />

          {/* THE HOUR, above the place rather than under a label. LocalClock
              renders nothing on the server by design, so a label-first layout
              would leave a visitor without JS an orphaned heading over an
              empty slot. min-h reserves exactly one figure-lg line box, so
              nothing moves when the time arrives. */}
          <div data-reveal data-reveal-delay="150" className="mt-8 lg:mt-0">
            <p className="figure-lg min-h-[1.05em]">
              <LocalClock />
            </p>
            {dateline && <p className="label mt-2">{dateline}</p>}
          </div>

          {settings.tagline && (
            <div data-reveal data-reveal-delay="180" className="groove-t mt-8 pt-8">
              <p className="text-sm leading-relaxed text-muted">{settings.tagline}</p>
              {settings.roles.length > 0 && (
                <p className="mt-4 flex flex-wrap gap-x-2 gap-y-1">
                  {/* `.tag` draws its own trailing middle dot — no separator. */}
                  {settings.roles.map((role) => (
                    <span key={role} className="tag">
                      {role}
                    </span>
                  ))}
                </p>
              )}
            </div>
          )}

          {channels.length > 0 && (
            <>
              <h2 className="label-head mt-10">Elsewhere</h2>
              <ul className="groove-t mt-3">
                {channels.map((channel, i) =>
                  !channel.href ? (
                    <li key={channel.label}>
                      <div
                        data-reveal
                        data-reveal-delay={String(Math.min(240 + i * 55, 600))}
                        className="groove-b flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-4"
                      >
                        <span className="label">{channel.label}</span>
                        <span className="text-sm text-muted">{channel.value}</span>
                      </div>
                    </li>
                  ) : (
                    <li key={channel.label}>
                      <a
                        href={channel.href}
                        target={channel.external ? "_blank" : undefined}
                        rel={channel.external ? "noopener noreferrer" : undefined}
                        data-reveal
                        // An explicit delay, and no stagger root on the <ul>:
                        // this list is one column at every width, so an index is
                        // meaningful here in a way it is not in a grid whose
                        // column count is a media query. Capped so a longer CMS
                        // list still finishes inside 600ms.
                        data-reveal-delay={String(Math.min(240 + i * 55, 600))}
                        className="edge-mark groove-b group flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-4"
                      >
                        <span className="label">{channel.label}</span>
                        <span className="flex items-center gap-2.5 text-sm text-fg">
                          {channel.value}
                          <ArrowUpRight
                            size={14}
                            aria-hidden="true"
                            className="text-faint transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-fg group-focus-visible:translate-x-0.5 group-focus-visible:-translate-y-0.5 group-focus-visible:text-fg"
                          />
                        </span>
                      </a>
                    </li>
                  ),
                )}
              </ul>
            </>
          )}
        </aside>
      </div>

      {/* The two columns end at different heights and the letter is the taller
          one. Opened by a rule, closed by the same rule. */}
      <span data-reveal="rule" aria-hidden="true" className="rule origin-left mt-16 lg:mt-28" />
    </div>
  );
}
