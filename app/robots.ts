import { MetadataRoute } from 'next';

import { SITE_URL } from '@/lib/site';

export default function robots(): MetadataRoute.Robots {
    return {
        rules: {
            userAgent: '*',
            allow: '/',
            // Nothing under /api/ is a page. It is one webhook receiver that
            // answers a signed POST, so a crawler fetching it learns nothing
            // and gets a rejection for its trouble.
            //
            // /studio is deliberately NOT here. It carries `noindex`, and a
            // crawler cannot read a noindex on a URL it has been forbidden to
            // fetch — disallowing it would preserve any indexing that already
            // happened rather than clear it. Once Search Console confirms it is
            // absent from the index, adding it here saves Googlebot rendering
            // the entire Studio bundle on every crawl.
            disallow: ['/api/'],
        },
        sitemap: `${SITE_URL}/sitemap.xml`,
    };
}
