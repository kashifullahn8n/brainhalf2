import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutTemplate, FileText, Menu, X, Library, Bot, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { cn } from '../lib/utils';

export const Header: React.FC = () => {
    const { user, isAuthenticated } = useAuth();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const closeMobile = () => setMobileMenuOpen(false);

    const navLinkClass = ({ isActive }: { isActive: boolean }) =>
        cn(
            "flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold transition-all duration-200",
            isActive
                ? "text-emerald-600 bg-emerald-500/10"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
        );

    const navItems = [
        { to: '/ai-assistant', icon: <Bot className="w-4 h-4" />, label: 'AI Assistant' },
        { to: '/cv-builder', icon: <FileText className="w-4 h-4" />, label: 'CV Builder' },
        { to: '/extractor', icon: <LayoutTemplate className="w-4 h-4" />, label: 'Extractor' },
        { to: '/pdf-merger', icon: <Library className="w-4 h-4" />, label: 'PDF Merger' },
        { to: '/redaction-tool', icon: <Shield className="w-4 h-4" />, label: 'Redactor' },
    ];

    return (
        <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200 transition-colors duration-300">
            <div className="max-w-screen-2xl mx-auto px-4 sm:px-6">
                <div className="h-16 flex items-center justify-between">

                    {/* ── Logo ── */}
                    <NavLink
                        to="/"
                        className="flex items-center gap-2.5 shrink-0 group"
                        onClick={closeMobile}
                    >
                        <div className="relative">
                            <div className="absolute -inset-1 bg-gradient-to-tr from-emerald-500 to-teal-400 rounded-xl blur opacity-20 group-hover:opacity-40 transition-opacity" />
                            <img
                                src="/logo.png"
                                alt="Brain Half"
                                className="relative w-10 h-10 object-contain bg-white rounded-xl p-1.5 shadow-sm border border-slate-100"
                            />
                        </div>
                        <span className="text-xl font-black tracking-tight text-slate-900">
                            Brain Half
                        </span>
                    </NavLink>

                    {/* ── Desktop Nav ── */}
                    <nav className="hidden lg:flex items-center gap-1">
                        {navItems.map(item => (
                            <NavLink key={item.to} to={item.to} className={navLinkClass}>
                                {item.icon}
                                {item.label}
                            </NavLink>
                        ))}
                    </nav>

                    {/* ── Desktop Auth ── */}
                    <div className="hidden md:flex items-center gap-3 shrink-0">
                        {isAuthenticated ? (
                            <>
                                <NavLink to="/dashboard" className={navLinkClass}>
                                    <Library className="w-4 h-4" />
                                    Dashboard
                                </NavLink>
                                <div className="w-px h-6 mx-1 bg-slate-200" />
                                <span className="hidden xl:inline text-xs font-bold uppercase tracking-widest text-slate-400">
                                    {user?.email?.split('@')[0]}
                                </span>
                            </>
                        ) : (
                            <>
                                <NavLink
                                    to="/login"
                                    className="px-5 py-2.5 text-sm font-bold text-slate-600 hover:text-slate-900 transition-colors"
                                >
                                    Login
                                </NavLink>
                                <NavLink
                                    to="/signup"
                                    className="px-6 py-2.5 text-sm font-bold text-white bg-emerald-600 rounded-xl hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-500/20 active:scale-95"
                                >
                                    Sign Up
                                </NavLink>
                            </>
                        )}
                    </div>

                    {/* ── Mobile Hamburger ── */}
                    <button
                        onClick={() => setMobileMenuOpen(prev => !prev)}
                        className="md:hidden p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                        aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
                    >
                        {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                    </button>
                </div>
            </div>

            {/* ── Mobile Menu ── */}
            {mobileMenuOpen && (
                <div className="md:hidden absolute top-16 left-0 right-0 border-b p-4 space-y-2 z-50 shadow-2xl animate-in fade-in slide-in-from-top-4 duration-300 bg-white border-slate-100">
                    {navItems.map(item => (
                        <NavLink key={item.to} to={item.to} className={navLinkClass} onClick={closeMobile}>
                            {item.icon}
                            {item.label}
                        </NavLink>
                    ))}
                    <div className="pt-4 mt-2 border-t border-slate-100">
                        {isAuthenticated ? (
                            <div className="space-y-2">
                                <NavLink to="/dashboard" className={navLinkClass} onClick={closeMobile}>
                                    <Library className="w-4 h-4" />
                                    Dashboard
                                </NavLink>
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 gap-3 pb-2">
                                <NavLink to="/login" className="flex items-center justify-center py-3 text-sm font-bold rounded-xl border text-slate-600 border-slate-200 hover:text-slate-900" onClick={closeMobile}>Login</NavLink>
                                <NavLink to="/signup" className="flex items-center justify-center py-3 text-sm font-bold bg-emerald-600 text-white rounded-xl shadow-lg shadow-emerald-500/20" onClick={closeMobile}>Sign Up</NavLink>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </header>
    );
};