"use client";
import React from "react";

interface SEOProps {
  /** Optional structured data (JSON-LD) to inject into the page */
  structuredData?: object;
}

/**
 * Lightweight SEO component for injecting JSON-LD structured data.
 * Page titles, descriptions, canonical URLs, and OG tags are handled
 * by Next.js Metadata API in each page.tsx file.
 */
const SEO: React.FC<SEOProps> = ({ structuredData }) => {
  if (!structuredData) return null;

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
    />
  );
};

export default SEO;
