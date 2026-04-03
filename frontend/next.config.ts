import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  
  // Performance Optimizations
  cacheComponents: true,
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production',
  },
  
  // Image Optimization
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
    formats: ['image/webp', 'image/avif'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 60 * 60 * 24 * 30, // 30 days
  },
  
  experimental: {
    optimizeCss: true,
    optimizePackageImports: [
      'framer-motion',
      'lucide-react',
      'pdf-lib',
      'jspdf',
      'html2canvas',
    ],
  },
  
  // Output Configuration
  output: 'standalone',
  
  // Compression
  compress: true,
  
  // Headers for security and performance
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on'
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload'
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff'
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY'
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block'
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin'
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()'
          }
        ],
      },
      {
        source: '/_next/static/(.*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable'
          }
        ]
      },
      {
        source: '/(.*).(jpg|jpeg|png|gif|ico|webp|avif|svg)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable'
          }
        ]
      }
    ];
  },
  
  // Redirects for SEO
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

  // Security: Dev Origins for HMR
  // Added to fix "Blocked cross-origin request" warning
  async rewrites() {
    return [];
  },
  
  // Note: allowedDevOrigins is a relatively new experimental or specific config option in some Next versions.
  // We'll add it to the top level.
  // @ts-ignore - Some versions might not have this in their types yet
  allowedDevOrigins: ['192.168.8.103', 'localhost:3000'],
};

export default nextConfig;
