import SiteChrome from "@/components/SiteChrome";

/**
 * The site proper. Parenthesised, so the group never appears in a URL — every
 * route below still lives at the path it always did.
 *
 * Its sibling /studio deliberately sits outside this group and renders with
 * nothing around it; see the note in components/SiteChrome.tsx.
 */
export default function SiteLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <SiteChrome>{children}</SiteChrome>;
}
