import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import ResumeLink from "@/components/ResumeLink";
import SplitText from "@/components/SplitText";
import { Section, SectionHeader } from "@/components/Section";
import Dateline from "@/components/about/Dateline";
import RecordStrip from "@/components/about/RecordStrip";
import RouteHere from "@/components/about/RouteHere";
import StackSheet from "@/components/about/StackSheet";
import { getAbout, getEducation, getSiteSettings, getSkillGroups } from "@/lib/content";
import { jsonLdHtml, personNode, SITE_ID } from "@/lib/schema";
import { SITE_URL } from "@/lib/site";
import { hireableRoles } from "@/lib/hire";
import { availabilityPhrase } from "@/lib/text";
import { utcOffset } from "@/lib/time";

export const metadata: Metadata = {
  // `absolute` overrides the layout's "%s — Nilesh Karn" template. This is the
  // page someone lands on when they search the name and want to know who it
  // belongs to, and "About — Nilesh Karn" spent 19 of a ~60 character slot.
  title: { absolute: "About Nilesh Karn — .NET Developer in Kathmandu" },
  // Names the stack, because "full-stack developer in Kathmandu" is a phrase
  // several thousand people could have written and ".NET, ASP.NET Core, ABP" is
  // one a much smaller number could. The niche query is the winnable one.
  description:
    "Nilesh Karn is a .NET and full-stack developer in Kathmandu, Nepal. C#, ASP.NET Core, ABP Framework, React and Next.js. Background, capabilities, and the route here.",
  alternates: { canonical: "/about" },
};

export default async function AboutPage() {
  const [settings, about, skills, education] = await Promise.all([
    getSiteSettings(),
    getAbout(),
    getSkillGroups(),
    getEducation(),
  ]);

  // The same phrase the home page closing builds, from one helper, so the two
  // can no longer drift apart. Lowercases only Capitalised words, so
  // "Full-Stack" becomes "full-stack" and ".NET" keeps its spelling.
  // Only the roles on offer: photography is shown, not sold (lib/hire.ts).
  const { article, text: rolesText } = availabilityPhrase(hireableRoles(settings.roles));

  const dateline = [settings.location, utcOffset(settings.timezone)].filter(Boolean).join(" · ");

  // The job still running, if any: a "Work" entry whose period ends "Present".
  const job = education.find((row) => row.type === "Work" && /present/i.test(row.period));

  return (
    <div className="shell pb-8 pt-10 md:pt-16">
      {/* THE PERSON IS DECLARED HERE, NOT REFERENCED, AND THAT IS THE FIX.

          This carried `mainEntity: { "@id": PERSON_ID }` — a bare reference,
          on the reasoning that the entity should be described in exactly one
          place and never drift. The reasoning is right for a graph and wrong
          across documents: the Person node with that id lives in the home
          page's @graph, this page emits a standalone object, and nothing here
          resolves the id. Google read `mainEntity` as an object with no
          `@type` and reported "Invalid object type for field 'mainEntity'" in
          Search Console on 5 September 2026. ProfilePage REQUIRES mainEntity
          to be a Person or an Organization, and a typeless reference is
          neither.

          Declaring it does not reintroduce the drift the old note feared,
          because `personNode` is the single source both pages build from and
          the `@id` is unchanged — two nodes sharing an id are one node to any
          consumer that merges them, and identical here in any case.

          `description` and `alumniOf` come from data this page already fetches
          and already shows, so nothing is marked up that a reader cannot see.
          `knowsAbout` is left to the home page, which is where the tracks that
          fill it are read.

          Still honest about what it buys: ProfilePage's only Google surface is
          Discussions and Forums, which this will never enter. It is
          correctness and a valid author target, not a rich result — but an
          invalid node is not correctness, which is why this was worth fixing
          rather than deleting. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdHtml({
            "@context": "https://schema.org",
            "@type": "ProfilePage",
            "@id": `${SITE_URL}/about#webpage`,
            url: `${SITE_URL}/about`,
            isPartOf: { "@id": SITE_ID },
            mainEntity: personNode(settings, {
              description: about.statement,
              // Schools only: an employer is not something one is an alumnus of.
              alumniOf: education.filter((row) => row.type !== "Work").map((row) => row.institution),
              worksFor: job ? { name: job.institution, url: job.url } : undefined,
            }),
          }),
        }}
      />

      {/* ---------- Masthead ----------
          Availability carries the same live dot /contact uses, and the four
          facts close the header in the slot /development gives its stack
          strip — so they are read in the first screen instead of 900px down
          behind an empty label column. */}
      <header className="pb-14 md:pb-20">
        <span data-reveal="rule" aria-hidden="true" className="rule origin-left" />
        <div
          data-reveal
          data-reveal-delay="90"
          className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 pt-4"
        >
          <span className="label-head">About</span>
          {settings.availability && (
            <span className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="status-dot h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
              />
              <span className="label">{settings.availability}</span>
            </span>
          )}
        </div>

        <h1
          data-reveal="words"
          data-reveal-delay="60"
          className="display-lg mt-10 max-w-4xl text-balance md:mt-14"
        >
          <SplitText text={about.statement} />
        </h1>

        {about.stats.length > 0 && <RecordStrip items={about.stats} />}
      </header>

      {/* ---------- Background ----------
          The page's only Section, because its margin is the only one carrying
          what a margin is for. `beat="none"` rather than `!pt-0`: that value
          exists for the section that opens on its own rule, and BEAT's own
          comment says not to reach for the !important utility to fake it. */}
      <Section
        label="Background"
        beat="none"
        aside={<Dateline settings={settings} dateline={dateline} />}
      >
        {/* Large-and-narrow, then small-and-wide: the opening paragraph rises
            to the lede tier at foreground tone, the rest stay body. The page
            has never had any pacing in its prose. */}
        <p data-reveal className="lede lede-measure text-fg">
          {about.description[0]}
        </p>
        <div className="mt-5 space-y-5">
          {about.description.slice(1).map((paragraph, i) => (
            <p
              key={i}
              data-reveal
              data-reveal-delay={String(60 + i * 60)}
              className="prose-measure text-base leading-[1.75] text-pretty text-muted"
            >
              {paragraph}
            </p>
          ))}
        </div>
      </Section>

      {/* ---------- Capabilities ----------
          Full measure and no label column at all, which abolishes the empty
          quarter rather than finding something to put in it — and puts all
          five groups in one row, so Tools stops sitting alone in the last row
          of a two-column grid. The long beat: this is the page's one real
          subject change, prose giving way to data. */}
      {skills.length > 0 && (
        <>
          <SectionHeader label="Capabilities" className="pt-28 md:pt-40" />
          <StackSheet groups={skills} />
        </>
      )}

      {/* ---------- The route here ---------- */}
      <RouteHere entries={education} />

      {/* ---------- Currently ----------
          No Section, so no sixth empty quarter beside the page's last word.
          Rule, mono strip, display type — the masthead's own figure, so the
          page opens and closes on the same shape. */}
      <section className="pt-16 pb-4 md:pt-24">
        <span data-reveal="rule" aria-hidden="true" className="rule origin-left" />
        <div
          data-reveal
          data-reveal-delay="90"
          className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 pt-[var(--space-md)]"
        >
          <h2 className="section-title">Currently</h2>
          <span className="label">{settings.location}</span>
        </div>

        <p data-reveal className="display-md mt-10 max-w-2xl text-balance text-fg md:mt-12">
          {settings.availability} as {article}{" "}
          {/* A hyphenated compound never breaks at its hyphen: "full-" / "stack". */}
          {rolesText.split(/(\S+-\S+)/).map((part, i) =>
            i % 2 ? (
              <span key={i} className="whitespace-nowrap">
                {part}
              </span>
            ) : (
              part
            ),
          )}
          .
        </p>

        {/* Two exits, not one. The résumé is already fetched for this page and
            has reached a visitor only as a 13px footer icon — on the page that
            IS a curriculum vitae. py-3 gives each a 44px target;
            bg-origin-content keeps .link's underline on the text. */}
        <div
          data-reveal
          data-reveal-delay="80"
          className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3"
        >
          <Link
            href="/contact"
            className="link inline-flex items-center gap-1.5 bg-origin-content py-3 text-base text-fg"
          >
            Get in touch
            <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
          {settings.resume && (
            <ResumeLink
              href={settings.resume}
              className="link inline-flex items-center gap-1.5 bg-origin-content py-3 text-base text-fg"
            >
              Résumé — PDF
              <ArrowUpRight size={14} aria-hidden="true" />
            </ResumeLink>
          )}
        </div>
      </section>
    </div>
  );
}
