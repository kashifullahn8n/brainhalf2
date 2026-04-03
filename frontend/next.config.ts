import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  cacheComponents: true,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'brainhalf.com',
      },
      {
        protocol: 'https',
        hostname: 'api.brainhalf.com',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
      },
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com', // Google avatars
      },
    ],
  },
  // Stable defaults for Next.js 15
  
  // Keep original SEO keyword routes mapping to real pages
  async redirects() {
    return [
      {
        source: '/extract-data-from-pdf-ai',
        destination: '/extractor',
        permanent: true,
      },
      {
        source: '/merge-pdf-online-free',
        destination: '/pdf-merger',
        permanent: true,
      },
      {
        source: '/convert-docx-to-pdf-fast',
        destination: '/document-to-pdf',
        permanent: true,
      },
      {
        source: '/ai-document-intelligence',
        destination: '/ai-doc-intelligence',
        permanent: true,
      },
      {
        source: '/blog',
        destination: '/blogs',
        permanent: true,
      },
      {
        source: '/ai-assistant',
        destination: '/cv-builder',
        permanent: true,
      }
    ];
  },
};

export default nextConfig;
