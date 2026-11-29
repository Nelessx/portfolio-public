/**
 * Canonical origin for the deployed site — no trailing slash.
 *
 * Every absolute URL the app emits (metadata base, canonical link, Open Graph,
 * JSON-LD, robots.txt, sitemap.xml) derives from this one value, so a domain
 * change is a one-line edit.
 */
export const SITE_URL = 'https://nileshkarn.com.np';

/** The same origin without its scheme, for display in UI and OG artwork. */
export const SITE_DOMAIN = SITE_URL.replace(/^https?:\/\//, '');
