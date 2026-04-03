import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
    return {
        rules: [
            {
                userAgent: '*',
                allow: '/',
                disallow: [
                    '/admin/',
                    '/profile/',
                    '/dashboard/',
                    '/api/',
                    '/password-reset/',
                ],
            },
        ],
        sitemap: 'https://brainhalf.com/sitemap.xml',
    };
}
