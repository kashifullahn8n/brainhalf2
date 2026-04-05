import { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
    const baseUrl = 'https://brainhalf.com';
    const lastModified = new Date();

    const staticRoutes = [
        '',
        '/about',
        '/ai-career-strategist',
        '/ai-doc-intelligence',
        '/blogs',
        '/contact-us',
        '/cv-builder',
        '/disclaimer',
        '/document-to-pdf',
        '/extractor',
        '/faq',
        '/login',
        '/pdf-merger',
        '/register',
        '/privacy',
        '/redaction-tool',
        '/terms',
    ];

    return staticRoutes.map((route) => ({
        url: `${baseUrl}${route}`,
        lastModified,
        changeFrequency: 'weekly' as const,
        priority: route === '' ? 1 : 0.8,
    }));
}
