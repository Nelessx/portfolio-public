/**
 * A small Markdown reader for notes and case studies.
 *
 * It turns Markdown into the block format the renderer (`PostBody`) and the
 * note helpers (`lib/notes.ts`) already understand, so nothing downstream had
 * to change when the content moved out of a CMS and into files.
 *
 * What it reads, which is everything the site styles:
 *
 *   ## Section heading        (listed in the note's "On this page")
 *   ### Subheading            #### Small heading
 *   > A quote
 *   - bullet  /  1. numbered  (one level)
 *   ```ts  ...code...  ```    (fenced code, highlighted)
 *   ![alt text](/images/x.jpg "Optional caption")   on its own line
 *   **bold**, *italic*, `code`, [link](https://...)
 *
 * Anything else is a paragraph. Paragraphs are separated by a blank line.
 */

import type { ImageInput } from "./input";

export interface Span {
    _type: "span";
    _key: string;
    text: string;
    marks: string[];
}

export interface TextBlock {
    _type: "block";
    _key: string;
    style: "normal" | "h2" | "h3" | "h4" | "blockquote";
    listItem?: "bullet" | "number";
    level?: number;
    children: Span[];
    markDefs: { _type: "link"; _key: string; href: string }[];
}

export interface CodeBlockValue {
    _type: "codeBlock";
    _key: string;
    code: string;
    language?: string;
}

export interface ImageBlock extends ImageInput {
    _type: "richImage";
    _key: string;
}

export type Block = TextBlock | CodeBlockValue | ImageBlock;

/** `**bold**`, `*em*` / `_em_`, `` `code` `` and `[text](href)`, in one pass. */
const INLINE = /(\*\*([^*]+)\*\*)|(`([^`]+)`)|(\[([^\]]+)\]\(([^)\s]+)\))|(\*([^*]+)\*)|(\b_([^_]+)_\b)/g;

function inline(text: string, key: string): Pick<TextBlock, "children" | "markDefs"> {
    const children: Span[] = [];
    const markDefs: TextBlock["markDefs"] = [];
    let last = 0;
    const push = (value: string, marks: string[]) => {
        if (value) children.push({ _type: "span", _key: `${key}s${children.length}`, text: value, marks });
    };

    for (const match of text.matchAll(INLINE)) {
        push(text.slice(last, match.index), []);
        if (match[1]) push(match[2], ["strong"]);
        else if (match[3]) push(match[4], ["code"]);
        else if (match[5]) {
            const markKey = `${key}l${markDefs.length}`;
            markDefs.push({ _type: "link", _key: markKey, href: match[7] });
            push(match[6], [markKey]);
        } else if (match[8]) push(match[9], ["em"]);
        else if (match[10]) push(match[11], ["em"]);
        last = match.index + match[0].length;
    }
    push(text.slice(last), []);
    if (children.length === 0) push(" ", []);
    return { children, markDefs };
}

const IMAGE_LINE = /^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)$/;

export function markdownToBlocks(markdown: string): Block[] {
    const lines = markdown.replace(/\r\n?/g, "\n").split("\n");
    const blocks: Block[] = [];
    const key = () => `b${blocks.length}`;
    let paragraph: string[] = [];

    const flush = () => {
        if (paragraph.length === 0) return;
        const k = key();
        blocks.push({ _type: "block", _key: k, style: "normal", ...inline(paragraph.join(" "), k) });
        paragraph = [];
    };

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const trimmed = line.trim();

        const fence = trimmed.match(/^```\s*([\w+-]*)\s*$/);
        if (fence) {
            flush();
            const code: string[] = [];
            i++;
            while (i < lines.length && !lines[i].trim().startsWith("```")) code.push(lines[i++]);
            blocks.push({ _type: "codeBlock", _key: key(), code: code.join("\n"), language: fence[1] || undefined });
            continue;
        }

        if (!trimmed) {
            flush();
            continue;
        }

        const heading = trimmed.match(/^(#{1,4})\s+(.*)$/);
        if (heading) {
            flush();
            const level = heading[1].length;
            const style = level <= 2 ? "h2" : level === 3 ? "h3" : "h4";
            const k = key();
            blocks.push({ _type: "block", _key: k, style, ...inline(heading[2], k) });
            continue;
        }

        const image = trimmed.match(IMAGE_LINE);
        if (image) {
            flush();
            blocks.push({ _type: "richImage", _key: key(), src: image[2], alt: image[1] || undefined, caption: image[3] || undefined });
            continue;
        }

        const item = trimmed.match(/^([-*+]|\d+[.)])\s+(.*)$/);
        if (item) {
            flush();
            const k = key();
            blocks.push({
                _type: "block",
                _key: k,
                style: "normal",
                listItem: /^\d/.test(item[1]) ? "number" : "bullet",
                level: 1,
                ...inline(item[2], k),
            });
            continue;
        }

        if (trimmed.startsWith(">")) {
            flush();
            const quote = [trimmed.replace(/^>\s?/, "")];
            while (i + 1 < lines.length && lines[i + 1].trim().startsWith(">")) {
                quote.push(lines[++i].trim().replace(/^>\s?/, ""));
            }
            const k = key();
            blocks.push({ _type: "block", _key: k, style: "blockquote", ...inline(quote.join(" "), k) });
            continue;
        }

        paragraph.push(trimmed);
    }
    flush();
    return blocks;
}

/**
 * The `---` block at the top of a note: `key: value` lines. Values may be
 * quoted strings, `true`/`false`, or a list in brackets: `tags: [CSS, Next.js]`.
 */
export function parseFrontmatter(source: string): { data: Record<string, unknown>; body: string } {
    const text = source.replace(/^﻿/, "").replace(/\r\n?/g, "\n");
    const match = text.match(/^---\n([\s\S]*?)\n---\n?/);
    if (!match) return { data: {}, body: text };

    const data: Record<string, unknown> = {};
    for (const line of match[1].split("\n")) {
        const pair = line.match(/^([A-Za-z_][\w-]*)\s*:\s*(.*)$/);
        if (!pair) continue;
        data[pair[1]] = parseValue(pair[2].trim());
    }
    return { data, body: text.slice(match[0].length) };
}

function parseValue(raw: string): unknown {
    if (raw === "true") return true;
    if (raw === "false") return false;
    if (raw.startsWith("[") && raw.endsWith("]")) {
        return raw
            .slice(1, -1)
            .split(",")
            .map((part) => unquote(part.trim()))
            .filter(Boolean);
    }
    return unquote(raw);
}

function unquote(value: string): string {
    if (value.length >= 2 && value[0] === value[value.length - 1] && (value[0] === '"' || value[0] === "'")) {
        return value[0] === '"' ? JSON.parse(value) : value.slice(1, -1);
    }
    return value;
}
