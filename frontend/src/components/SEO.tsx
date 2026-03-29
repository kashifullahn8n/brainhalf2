import React from 'react';
import { Helmet } from 'react-helmet-async';

interface SEOProps {
    title?: string;
    description?: string;
    canonical?: string;
    ogImage?: string;
    ogType?: string;
    twitterHandle?: string;
    structuredData?: object;
}

const SEO: React.FC<SEOProps> = ({
    title,
    description,
    canonical,
    ogImage,
    ogType = 'website',
    twitterHandle = '@brainhalf',
    structuredData
}) => {
    const siteName = 'Brainhalf';
    const fullTitle = title ? `${title} | ${siteName}` : `Brainhalf | ATS-Optimized CV Builder & AI Career Suite (Free)`;
    const defaultDescription = 'Elite, free AI-powered career productivity suite. Build ATS-optimized CVs, extract data with AI OCR, and manage your professional documents securely.';
    const metaDescription = description || defaultDescription;
    const siteUrl = 'https://brainhalf.com';
    const fullCanonical = canonical ? `${siteUrl}${canonical}` : siteUrl;
    const defaultOgImage = `${siteUrl}/og-image.png`;
    const finalOgImage = ogImage || defaultOgImage;

    return (
        <Helmet>
            {/* Standard metadata */}
            <title>{fullTitle}</title>
            <meta name="description" content={metaDescription} />
            <link rel="canonical" href={fullCanonical} />

            {/* Open Graph */}
            <meta property="og:site_name" content={siteName} />
            <meta property="og:title" content={fullTitle} />
            <meta property="og:description" content={metaDescription} />
            <meta property="og:type" content={ogType} />
            <meta property="og:url" content={fullCanonical} />
            <meta property="og:image" content={finalOgImage} />

            {/* Twitter Card */}
            <meta name="twitter:card" content="summary_large_image" />
            <meta name="twitter:site" content={twitterHandle} />
            <meta name="twitter:title" content={fullTitle} />
            <meta name="twitter:description" content={metaDescription} />
            <meta name="twitter:image" content={finalOgImage} />

            {/* Structured Data */}
            {structuredData && (
                <script type="application/ld+json">
                    {JSON.stringify(structuredData)}
                </script>
            )}
        </Helmet>
    );
};

export default SEO;
