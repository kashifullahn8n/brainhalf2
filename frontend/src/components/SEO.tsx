import React from 'react';
import { Helmet } from 'react-helmet-async';

interface SEOProps {
    title?: string;
    description?: string;
    canonical?: string;
    ogImage?: string;
    ogType?: 'website' | 'article' | 'profile';
    twitterHandle?: string;
    structuredData?: object;
    preloads?: { href: string; as: string; type?: string; fetchPriority?: 'high' | 'low' | 'auto' }[];
}

const SEO: React.FC<SEOProps> = ({
    title,
    description,
    canonical,
    ogImage,
    ogType = 'website',
    twitterHandle = '@brainhalf',
    structuredData,
    preloads
}) => {
    const siteName = 'Brainhalf';
    const siteUrl = 'https://brainhalf.com';
    
    const fullTitle = title 
        ? `${title} | ${siteName}` 
        : `Brainhalf | Free ATS-Optimized CV Builder & AI Career Tools`;
    
    const defaultDescription = 'Elite, free AI-powered career productivity suite. Build ATS-optimized CVs, extract data with AI OCR, and manage your professional documents securely.';
    const metaDescription = description || defaultDescription;
    
    const fullCanonical = canonical ? `${siteUrl}${canonical}` : siteUrl;
    const defaultOgImage = `${siteUrl}/og-image.png`;
    const finalOgImage = ogImage || defaultOgImage;

    // Default Organization Schema
    const organizationSchema = {
        "@context": "https://schema.org",
        "@type": "Organization",
        "@id": `${siteUrl}/#organization`,
        "name": "Brainhalf",
        "url": siteUrl,
        "logo": {
            "@type": "ImageObject",
            "url": `${siteUrl}/logo.png`,
            "width": "512",
            "height": "512"
        },
        "sameAs": [
            "https://twitter.com/brainhalf",
            "https://linkedin.com/company/brainhalf"
        ]
    };

    // Default WebSite Schema (Search Box)
    const websiteSchema = {
        "@context": "https://schema.org",
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        "url": siteUrl,
        "name": siteName,
        "publisher": { "@id": `${siteUrl}/#organization` },
        "potentialAction": {
            "@type": "SearchAction",
            "target": `${siteUrl}/blogs?q={search_term_string}`,
            "query-input": "required name=search_term_string"
        }
    };

    return (
        <Helmet>
            {/* Standard metadata */}
            <title>{fullTitle}</title>
            <meta name="description" content={metaDescription} />
            <link rel="canonical" href={fullCanonical} />
            <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />

            {/* Internationalization (US/UK targeting) */}
            <link rel="alternate" href={fullCanonical} hrefLang="en-US" />
            <link rel="alternate" href={fullCanonical} hrefLang="en-GB" />
            <link rel="alternate" href={fullCanonical} hrefLang="x-default" />
            
            {/* Geo Tags */}
            <meta name="geo.region" content="US;UK" />
            <meta name="geo.placename" content="Global" />

            {/* Open Graph */}
            <meta property="og:site_name" content={siteName} />
            <meta property="og:title" content={fullTitle} />
            <meta property="og:description" content={metaDescription} />
            <meta property="og:type" content={ogType} />
            <meta property="og:url" content={fullCanonical} />
            <meta property="og:image" content={finalOgImage} />
            <meta property="og:image:width" content="1200" />
            <meta property="og:image:height" content="630" />
            <meta property="og:image:alt" content={fullTitle} />

            {/* Twitter Card */}
            <meta name="twitter:card" content="summary_large_image" />
            <meta name="twitter:site" content={twitterHandle} />
            <meta name="twitter:creator" content={twitterHandle} />
            <meta name="twitter:title" content={fullTitle} />
            <meta name="twitter:description" content={metaDescription} />
            <meta name="twitter:image" content={finalOgImage} />

            {/* Structured Data */}
            <script type="application/ld+json">
                {JSON.stringify(organizationSchema)}
            </script>
            <script type="application/ld+json">
                {JSON.stringify(websiteSchema)}
            </script>
            {structuredData && (
                <script type="application/ld+json">
                    {JSON.stringify(structuredData)}
                </script>
            )}

            {/* Preloads */}
            {preloads?.map((p, i) => (
                <link 
                    key={i} 
                    rel="preload" 
                    href={p.href} 
                    as={p.as} 
                    {...(p.type ? { type: p.type } : {})}
                    {...(p.fetchPriority ? { fetchPriority: p.fetchPriority } : {})} 
                />
            ))}
        </Helmet>
    );
};

export default SEO;
