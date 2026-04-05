import React from "react";
import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import Providers from "@/components/Providers";

const SITE_URL = "https://brainhalf.com";
const SITE_NAME = "Brainhalf";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#10b981",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Brainhalf | Free ATS-Optimized CV Builder & AI Career Tools",
    template: "%s | Brainhalf",
  },
  description:
    "Free AI-powered career suite: build ATS-optimized CVs, merge PDFs, redact sensitive data, extract document insights, and convert documents to PDF. 100% private.",
  keywords: [
    "AI CV builder",
    "ATS resume builder",
    "free CV maker",
    "PDF merger",
    "document to PDF",
    "PII redaction tool",
    "AI OCR extractor",
    "AI document intelligence",
    "career tools",
    "resume templates",
  ],
  authors: [{ name: "Brainhalf", url: SITE_URL }],
  creator: "Brainhalf",
  publisher: "Brainhalf",
  formatDetection: { telephone: false, email: false, address: false },
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: "Brainhalf | Free ATS-Optimized CV Builder & AI Career Tools",
    description:
      "Free AI-powered career suite: build ATS-optimized CVs, merge PDFs, redact data, and extract insights. 6 professional tools, 100% private.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Brainhalf - AI Career & Document Suite",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@brainhalf",
    creator: "@kashifullah919",
    title: "Brainhalf | Free ATS-Optimized CV Builder & AI Career Tools",
    description:
      "Free AI-powered career suite: build ATS-optimized CVs, merge PDFs, redact data, and extract insights.",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    "max-image-preview": "large",
    "max-snippet": -1,
    "max-video-preview": -1,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  verification: {
    // Add your verification codes here when ready
    // google: "your-google-verification-code",
    // yandex: "your-yandex-verification-code",
    // bing: "your-bing-verification-code",
  },
  icons: {
    icon: "/favicon.png",
    apple: "/favicon.png",
  },
  manifest: undefined,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans selection:bg-emerald-100 selection:text-emerald-900">
        <Providers>
          <div className="fixed inset-0 z-0 pointer-events-none">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-emerald-50/30 via-transparent to-transparent" />
          </div>
          <React.Suspense fallback={null}>
            <Header />
          </React.Suspense>
          <main className="flex-1 relative z-10">
            <React.Suspense fallback={null}>{children}</React.Suspense>
          </main>
          <React.Suspense fallback={null}>
            <Footer />
          </React.Suspense>
        </Providers>
      </body>
    </html>
  );
}
