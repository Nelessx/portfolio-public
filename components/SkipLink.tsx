/**
 * Keyboard users land on this first and can jump past the navigation.
 *
 * Off-screen until focused rather than `display: none`, which would take it out
 * of the tab order and defeat the point.
 */
export default function SkipLink() {
    return (
        <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-fg focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-bg"
        >
            Skip to content
        </a>
    );
}
