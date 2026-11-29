import type { ReactNode } from "react";
import Image from "next/image";
import { PortableText, type PortableTextComponents } from "@portabletext/react";

import CodeBlock from "@/components/CodeBlock";
import type { NoteHeading } from "@/lib/notes";
import type { ContentImage } from "@/lib/content/types";

/**
 * Renders rich text — a note's body, or a case study's — written as Markdown
 * and read into blocks by lib/content/markdown.ts.
 *
 * Two dresses. `default` is the case study's, set with utility classes and
 * capped near 68 characters. `note` is the note page's reading column: bare
 * elements, styled as one system by `.note-prose` in globals.css (size,
 * leading, ink, rhythm), with an id on every section heading for the page's
 * "On this page" list.
 */

/** Only a link that leaves the site opens a new tab. A note linking to its
 *  own project page used to throw the reader into a second tab of the same
 *  site, which is a back button that no longer works. */
function LinkMark({ href, className, children }: { href?: string; className?: string; children: ReactNode }) {
    const external = Boolean(href && /^https?:\/\//i.test(href));
    return (
        <a
            href={href}
            className={className}
            {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        >
            {children}
        </a>
    );
}

function RichImage({ value }: { value: unknown }) {
    // lib/content/index.ts resolves the picture (size, blur preview) first.
    const image = (value as { image?: ContentImage }).image;
    if (!image) return null;
    // An image inside a written piece is evidence, not decoration —
    // a screenshot with a cropped-off legend proves nothing. So this
    // takes the frame from the image, like a gallery and unlike a card
    // grid, and falls back to 16/10 only when its size is unknown.
    const ratio = image.width && image.height ? `${image.width} / ${image.height}` : undefined;

    return (
        <figure className="mt-10">
            <div
                className={`well tooth relative w-full overflow-hidden rounded-lg ${ratio ? "" : "aspect-[16/10]"}`}
                style={ratio ? { aspectRatio: ratio } : undefined}
            >
                <Image
                    src={image.url}
                    alt={image.alt}
                    fill
                    sizes="(max-width: 768px) 100vw, 720px"
                    style={
                        !ratio && image.focus
                            ? {
                                  objectPosition: `${image.focus.x * 100}% ${image.focus.y * 100}%`,
                              }
                            : undefined
                    }
                    placeholder={image.lqip ? "blur" : undefined}
                    blurDataURL={image.lqip}
                    className="object-cover"
                />
            </div>
            {(image.stage || image.caption) && (
                <figcaption className="mt-2.5">
                    {image.stage && <span className="label-quiet block">{image.stage}</span>}
                    {image.caption && (
                        <span className={`caption block ${image.stage ? "mt-1" : ""}`}>
                            {image.caption}
                        </span>
                    )}
                </figcaption>
            )}
        </figure>
    );
}

const components: PortableTextComponents = {
    block: {
        normal: ({ children }) => (
            <p className="mt-5 text-base leading-[1.75] text-muted">{children}</p>
        ),
        h2: ({ children }) => (
            <h2 className="display-md mt-14 text-fg">{children}</h2>
        ),
        h3: ({ children }) => (
            <h3 className="mt-10 title-md">{children}</h3>
        ),
        // The schema no longer offers h1 or h4, so neither can be authored
        // again. These two stay because restricting the style list does not
        // rewrite documents already holding one, and an unstyled heading is
        // indistinguishable from a paragraph. h1 is deliberately rendered as an
        // h2: the page's own title is the h1, and a body cannot be allowed to
        // mint a second one whatever the stored value says.
        h1: ({ children }) => <h2 className="display-md mt-14 text-fg">{children}</h2>,
        h4: ({ children }) => <h4 className="mt-8 title-sm">{children}</h4>,
        blockquote: ({ children }) => (
            // Names the italic family explicitly. --font-inter is the roman
            // only, so that its italic can be excluded from the preload on the
            // pages with no italics in them; globals.css sets
            // font-synthesis-style: none, so without this the `italic` class
            // would have nothing to apply.
            <blockquote className="mt-8 border-l border-line-strong pl-5 font-[family-name:var(--font-inter-italic)] text-base italic leading-relaxed text-muted">
                {children}
            </blockquote>
        ),
    },
    list: {
        bullet: ({ children }) => (
            <ul className="mt-5 list-disc space-y-2 pl-5 text-base leading-relaxed text-muted marker:text-faint">
                {children}
            </ul>
        ),
        number: ({ children }) => (
            <ol className="mt-5 list-decimal space-y-2 pl-5 text-base leading-relaxed text-muted marker:text-faint">
                {children}
            </ol>
        ),
    },
    marks: {
        strong: ({ children }) => <strong className="font-medium text-fg">{children}</strong>,
        // Inline code came out as plain text — same face, same size, no
        // boundary — so a variable name read as an ordinary word. `em` and the
        // rest keep their browser defaults, which are correct; this one has
        // none worth having.
        code: ({ children }) => (
            <code className="rounded bg-raise px-1.5 py-0.5 font-mono text-[0.85em] text-fg">
                {children}
            </code>
        ),
        link: ({ children, value }) => (
            <LinkMark href={value?.href} className="link text-fg">
                {children}
            </LinkMark>
        ),
    },
    types: {
        richImage: ({ value }) => <RichImage value={value} />,
        codeBlock: ({ value }) => (
            <div className="mt-8">
                <CodeBlock code={value?.code ?? ""} language={value?.language} />
            </div>
        ),
    },
};

/**
 * The note page's dress. Elements carry no classes — `.note-prose` sets them
 * as one system — except what CSS cannot know: each section's id, and the
 * "#" beside it that copies a link to that section.
 *
 * The "#" is for pointer users and is hidden from assistive tech and the tab
 * order: inside the heading it would be read as part of the heading's name,
 * and the "On this page" list already gives keyboards every section.
 */
function noteComponents(ids: Map<string, string>): PortableTextComponents {
    const Heading = ({ children, value }: { children?: ReactNode; value: { _key?: string } }) => {
        const id = value._key ? ids.get(value._key) : undefined;
        return (
            <h2 id={id}>
                {id && (
                    <a href={`#${id}`} className="heading-anchor" aria-hidden="true" tabIndex={-1}>
                        #
                    </a>
                )}
                {children}
            </h2>
        );
    };

    return {
        block: {
            normal: ({ children }) => <p>{children}</p>,
            h2: Heading,
            h1: Heading,
            h3: ({ children }) => <h3>{children}</h3>,
            h4: ({ children }) => <h4>{children}</h4>,
            blockquote: ({ children }) => <blockquote>{children}</blockquote>,
        },
        list: {
            bullet: ({ children }) => <ul>{children}</ul>,
            number: ({ children }) => <ol>{children}</ol>,
        },
        marks: {
            strong: ({ children }) => <strong>{children}</strong>,
            code: ({ children }) => <code>{children}</code>,
            link: ({ children, value }) => <LinkMark href={value?.href}>{children}</LinkMark>,
        },
        types: {
            richImage: ({ value }) => <RichImage value={value} />,
            codeBlock: ({ value }) => <CodeBlock code={value?.code ?? ""} language={value?.language} />,
        },
    };
}

export default function PostBody({
    value,
    variant = "default",
    headings = [],
}: {
    value?: unknown[];
    variant?: "default" | "note";
    /** The note's sections (lib/notes.ts), so headings get the ids the
     *  page's "On this page" list links to. */
    headings?: NoteHeading[];
}) {
    if (!value || value.length === 0) return null;

    if (variant === "note") {
        const ids = new Map(headings.map((heading) => [heading.key, heading.id]));
        return (
            <div data-reveal className="note-prose">
                {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                <PortableText value={value as any} components={noteComponents(ids)} />
            </div>
        );
    }

    return (
        <div data-reveal className="mt-12 prose-measure md:mt-16">
            {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
            <PortableText value={value as any} components={components} />
        </div>
    );
}
