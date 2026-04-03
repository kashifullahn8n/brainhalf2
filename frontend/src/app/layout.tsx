import React from "react";
import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import Providers from "@/components/Providers";

export const metadata: Metadata = {
  title: "Brainhalf | ATS-Optimized CV Builder & AI Career Suite (Free)",
  description: "Elite, free AI-powered career productivity suite. Build ATS-optimized CVs, extract data with AI OCR, and manage your professional documents securely.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=Merriweather:ital,wght@0,300;0,400;0,700;1,300;1,400;1,700&display=swap" rel="stylesheet" />
        <style>{`:root { --font-inter: 'Inter', sans-serif; --font-merriweather: 'Merriweather', serif; }`}</style>
      </head>
      <body className="antialiased min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans selection:bg-emerald-100 selection:text-emerald-900">
        <Providers>
          <div className="fixed inset-0 z-0 pointer-events-none">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-emerald-50/30 via-transparent to-transparent" />
          </div>
          <React.Suspense fallback={null}>
            <Header />
          </React.Suspense>
          <React.Suspense fallback={null}>
            {children}
          </React.Suspense>
          <React.Suspense fallback={null}>
            <Footer />
          </React.Suspense>
        </Providers>
      </body>
    </html>
  );
}
