import { createElement, type ReactNode } from "react";
import { refractor } from "refractor";
import jsx from "refractor/jsx";
import tsx from "refractor/tsx";

import CopyCode from "@/components/CopyCode";

// The common set covers C#, CSS, TypeScript, JavaScript, JSON, shell, SQL and
// HTML; JSX and TSX are not in it, and the Studio's own default is "tsx".
refractor.register(jsx);
refractor.register(tsx);

/** What the label above a block says, by the language the Studio stores. */
const NAMES: Record<string, string> = {
    csharp: "C#",
    cs: "C#",
    css: "CSS",
    scss: "SCSS",
    tsx: "TSX",
    jsx: "JSX",
    typescript: "TypeScript",
    ts: "TypeScript",
    javascript: "JavaScript",
    js: "JavaScript",
    json: "JSON",
    bash: "Shell",
    sh: "Shell",
    shell: "Shell",
    sql: "SQL",
    yaml: "YAML",
    markup: "HTML",
    html: "HTML",
    xml: "XML",
};

interface HastNode {
    type: string;
    value?: string;
    tagName?: string;
    properties?: { className?: string[] };
    children?: HastNode[];
}

/** Prism's token tree as React: spans with `token keyword` and the like. */
function toReact(nodes: HastNode[]): ReactNode[] {
    return nodes.map((node, i) => {
        if (node.type === "text") return node.value ?? "";
        if (node.type !== "element") return null;
        return createElement(
            node.tagName ?? "span",
            { key: i, className: node.properties?.className?.join(" ") },
            ...toReact(node.children ?? []),
        );
    });
}

/**
 * A code sample in a note or a case study.
 *
 * Highlighted HERE, on the server, with Prism's grammars (refractor): the
 * page ships finished markup and not one byte of highlighter to the reader.
 * The colours are the site's own — keywords in the accent, strings in the
 * hero's red, comments and punctuation held back — set per theme in
 * globals.css (`.code-block .token.*`), so a sample reads as part of the page
 * rather than as a screenshot from someone's editor.
 *
 * An unknown language still renders, as plain text, rather than failing.
 */
export default function CodeBlock({ code, language }: { code: string; language?: string }) {
    const lang = language?.toLowerCase().trim() || undefined;
    const known = Boolean(lang && refractor.registered(lang));
    const content = known && lang ? toReact(refractor.highlight(code, lang).children as HastNode[]) : code;
    const name = lang ? (NAMES[lang] ?? lang.toUpperCase()) : "Code";

    return (
        <div className="code-block well tooth">
            <div className="code-head">
                <span className="code-lang">{name}</span>
                <CopyCode code={code} />
            </div>
            <pre className="code-body">
                <code>{content}</code>
            </pre>
        </div>
    );
}
