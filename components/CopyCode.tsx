"use client";

import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";

/**
 * The Copy control on a code sample. Says what happened, in place, for two
 * seconds — "Copied", or "Copy failed" where the browser refuses the
 * clipboard (an insecure context, or a denied permission).
 */
export default function CopyCode({ code }: { code: string }) {
    const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

    useEffect(() => {
        if (state === "idle") return;
        const timer = window.setTimeout(() => setState("idle"), 2000);
        return () => window.clearTimeout(timer);
    }, [state]);

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(code);
            setState("copied");
        } catch {
            setState("failed");
        }
    };

    return (
        <button type="button" className="code-copy" onClick={copy} data-state={state}>
            {state === "copied" ? (
                <Check size={13} strokeWidth={2} aria-hidden="true" />
            ) : (
                <Copy size={13} strokeWidth={1.75} aria-hidden="true" />
            )}
            <span aria-live="polite">
                {state === "copied" ? "Copied" : state === "failed" ? "Copy failed" : "Copy"}
            </span>
        </button>
    );
}
