"use client";

import React from "react";
import Script from "next/script";

interface SEOProps {
  /** @deprecated Use Next.js Metadata API in page.tsx instead */
  title?: string;
  /** @deprecated Use Next.js Metadata API in page.tsx instead */
  description?: string;
  /** @deprecated Use Next.js Metadata API in page.tsx instead */
  canonical?: string;
  /** @deprecated Use Next.js Metadata API in page.tsx instead */
  ogImage?: string;
  /** @deprecated Use Next.js Metadata API in page.tsx instead */
  ogType?: string;
  /** @deprecated Use Next.js Metadata API in page.tsx instead */
  twitterHandle?: string;
  /** @deprecated Use Next.js Metadata API in page.tsx instead */
  preloads?: { href: string; as: string; type?: string; fetchPriority?: 'high' | 'low' | 'auto' }[];
  structuredData?: object;
}

/**
 * Lightweight JSON-LD structured data injector.
 *
 * Page-level <title> and <meta> tags should be set via Next.js Metadata API
 * exports in each page.tsx (server component). This component is only for
 * injecting structured data (JSON-LD) on client-rendered pages.
 */
const SEO: React.FC<SEOProps> = ({ structuredData }) => {
  const siteUrl = "https://brainhalf.com";

  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${siteUrl}/#organization`,
    name: "Brainhalf",
    url: siteUrl,
    logo: {
      "@type": "ImageObject",
      url: `${siteUrl}/logo-new.jpg`,
      width: "512",
      height: "512",
    },
    sameAs: [
      "https://x.com/kashifullah919",
      "https://www.linkedin.com/company/brainhalf/",
    ],
  };

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl}/#website`,
    url: siteUrl,
    name: "Brainhalf",
    publisher: { "@id": `${siteUrl}/#organization` },
    potentialAction: {
      "@type": "SearchAction",
      target: `${siteUrl}/blogs?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };

  const schemas = [organizationSchema, websiteSchema];
  if (structuredData) schemas.push(structuredData as any);

  return (
    <>
      {schemas.map((schema, i) => (
        <Script
          key={i}
          id={`structured-data-${i}`}
          type="application/ld+json"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}
    </>
  );
};

export default SEO;
