import { readFile as readBytes, stat } from "node:fs/promises";
import path from "node:path";

import sharp from "sharp";

import type { ImageInput } from "./input";
import type { ContentImage } from "./types";

/**
 * Turns an image from `content/` (a path in `public/`) into what the pages
 * render: its real width and height, so every frame reserves the right shape
 * before the picture arrives, and a tiny blurred preview to show while it
 * loads. Both are read from the file itself, so whoever writes the content
 * never measures anything.
 *
 * Files are read into memory and handed to sharp as bytes, with sharp's own
 * cache off. Given a path, sharp keeps the file open in its cache, and on
 * Windows an open file cannot be replaced: swapping a picture while
 * `npm run dev` was running failed with "UNKNOWN: unknown error, open".
 */
sharp.cache(false);

const cache = new Map<string, Promise<{ width?: number; height?: number; lqip?: string }>>();

function publicFile(src: string) {
    return path.join(process.cwd(), "public", decodeURIComponent(src.replace(/^\/+/, "")));
}

async function readFile(src: string) {
    const file = publicFile(src);
    // Keyed on the file's modified time too, so a picture replaced under the
    // same name is measured again instead of keeping the old size and blur.
    let key = src;
    try {
        key = `${src}@${(await stat(file)).mtimeMs}`;
    } catch {
        // Missing file: fall through, and the read below reports it.
    }
    let pending = cache.get(key);
    if (!pending) {
        pending = (async () => {
            try {
                const bytes = await readBytes(file);
                const { width, height, orientation } = await sharp(bytes).metadata();
                // A phone photo can be stored sideways with a flag saying so.
                const turned = orientation !== undefined && orientation >= 5;
                const preview = await sharp(bytes).rotate().resize(16, 16, { fit: "inside" }).jpeg({ quality: 60 }).toBuffer();
                return {
                    width: turned ? height : width,
                    height: turned ? width : height,
                    lqip: `data:image/jpeg;base64,${preview.toString("base64")}`,
                };
            } catch (error) {
                console.warn(`[content] could not read image ${src}:`, (error as Error).message);
                return {};
            }
        })();
        cache.set(key, pending);
    }
    return pending;
}

export async function toContentImage(
    input: ImageInput | undefined,
    fallbackAlt = "",
): Promise<ContentImage | undefined> {
    if (!input?.src) return undefined;
    const local = input.src.startsWith("/");
    const read = local ? await readFile(input.src) : {};
    return {
        url: input.src,
        alt: input.alt || fallbackAlt,
        caption: input.caption,
        stage: input.stage,
        focus: input.focus,
        width: input.width ?? read.width,
        height: input.height ?? read.height,
        lqip: read.lqip,
    };
}

export async function toContentImages(inputs: ImageInput[] | undefined, altBase: string): Promise<ContentImage[]> {
    const images = await Promise.all((inputs ?? []).map((input, i) => toContentImage(input, `${altBase} ${i + 1}`)));
    return images.filter((image): image is ContentImage => Boolean(image));
}

/**
 * A picture from `public/`, cropped to exactly `width` x `height` around its
 * focus point, as a JPEG data URL. For the social-card renderer, which wants a
 * ready-made image rather than layout.
 */
export async function cropToDataUrl(
    src: string,
    width: number,
    height: number,
    focus: { x: number; y: number },
): Promise<string | null> {
    try {
        const upright = await sharp(await readBytes(publicFile(src))).rotate().toBuffer({ resolveWithObject: true });
        const { width: w0, height: h0 } = upright.info;
        // Scale so the picture covers the card, then cut the card out of it
        // centred on the focus, kept inside the picture's edges.
        const scale = Math.max(width / w0, height / h0);
        const w = Math.round(w0 * scale);
        const h = Math.round(h0 * scale);
        const left = Math.min(Math.max(Math.round(focus.x * w - width / 2), 0), w - width);
        const top = Math.min(Math.max(Math.round(focus.y * h - height / 2), 0), h - height);
        const jpeg = await sharp(upright.data)
            .resize(w, h)
            .extract({ left, top, width, height })
            .jpeg({ quality: 86 })
            .toBuffer();
        return `data:image/jpeg;base64,${jpeg.toString("base64")}`;
    } catch (error) {
        console.warn(`[content] could not crop ${src}:`, (error as Error).message);
        return null;
    }
}
