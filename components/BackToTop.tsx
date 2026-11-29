"use client";

import { ArrowUp } from "lucide-react";

/** Scrolls to the top and moves focus to the page heading, so a keyboard user
 *  lands where the eye does instead of back at the end of a long page. */
export default function BackToTop({
  targetId,
  label = "Back to top",
}: {
  targetId: string;
  label?: string;
}) {
  return (
    // py-3 -my-3: a finger-sized hit area without moving anything.
    <button
      type="button"
      onClick={() => {
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
        document.getElementById(targetId)?.focus({ preventScroll: true });
      }}
      className="label -my-3 inline-flex cursor-pointer items-center gap-1.5 py-3 transition-colors hover:text-fg focus-visible:text-fg"
    >
      {label}
      <ArrowUp size={13} aria-hidden />
    </button>
  );
}
