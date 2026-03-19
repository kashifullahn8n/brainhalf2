import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Header } from './Header';
import { Footer } from './Footer';
import { cn } from '../lib/utils';

export const Layout: React.FC = () => {
    const location = useLocation();
    const isCVBuilder = location.pathname === '/cv-builder';
    const isCVBuilderEdit = location.pathname === '/cv-builder/edit';
    const isAIAssistant = location.pathname === '/ai-assistant';
    const isLanding = location.pathname === '/';
    const isLoginOrSignup = location.pathname === '/login' || location.pathname === '/register';
    const isAuthPage = isLoginOrSignup || location.pathname.includes('/password-forgot') || location.pathname.includes('/password-reset');
    
    // Pages that take up the full viewport height and hide footer
    const isFullViewport = isCVBuilderEdit || isAIAssistant;
    
    // Pages that use the legacy dark slate theme (Landing + non-light full viewport tools)
    const isDarkTheme = (isFullViewport && !isAIAssistant) || isLanding;

    return (
        <div className={cn(
            "min-h-screen selection:bg-emerald-100 selection:text-emerald-900 font-sans flex flex-col",
            isDarkTheme
                ? "bg-slate-950 text-white"
                : "bg-[#F3F4F4] text-slate-900"
        )}>

            {!isDarkTheme && (
                <div className="fixed inset-0 z-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-100/50 via-white to-white pointer-events-none" />
            )}

            <div className="relative z-10 flex flex-col flex-1">
                <Header />
                <main className={cn(
                    "w-full flex flex-col flex-1",
                    isAuthPage
                        ? ""
                        : isFullViewport || isLanding
                            ? ""
                            : isCVBuilder
                                ? "mx-auto px-4 sm:px-6 lg:px-8 overflow-hidden py-6"
                                : "mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl py-10"

                )}>
                    <Outlet />
                </main>
                {!isFullViewport && <Footer />}
            </div>
        </div>
    );
}
