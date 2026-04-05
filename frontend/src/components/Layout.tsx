"use client";
import { usePathname } from "next/navigation";
import React from 'react';
import { Header } from './Header';
import { Footer } from './Footer';
import { cn } from '../lib/utils';

/**
 * Legacy Layout component. The app now uses the Next.js App Router layout
 * at src/app/layout.tsx which renders Header/Footer directly.
 * This is kept for reference but is NOT actively used.
 */
export const Layout: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
    const pathname = usePathname();

    const isCVBuilderEdit = pathname === '/cv-builder/edit';
    const isLanding = pathname === '/';
    const isAuthPage = ['/login', '/register', '/password-forgot'].includes(pathname) || pathname.startsWith('/password-reset');
    const isCVBuilder = pathname === '/cv-builder';

    const isFullViewport = isCVBuilderEdit;

    return (
        <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans selection:bg-emerald-100 selection:text-emerald-900">
            <div className="fixed inset-0 z-0 pointer-events-none">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-emerald-50/30 via-transparent to-transparent" />
            </div>

            <div className="relative z-10 flex flex-col flex-1">
                <div className="h-16">
                    <Header />
                </div>
                <main className={cn(
                    "w-full flex flex-col flex-1 min-h-[calc(100vh-4rem)] relative",
                    isAuthPage
                        ? ""
                        : isFullViewport || isLanding
                            ? ""
                            : isCVBuilder
                                ? "mx-auto px-4 sm:px-6 lg:px-8 overflow-hidden py-6"
                                : "mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl py-8"
                )}>
                    {children}
                </main>
                {!isFullViewport && <Footer />}
            </div>
        </div>
    );
}
