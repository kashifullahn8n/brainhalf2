"use client";
import Link from 'next/link';
import Image from 'next/image';
import React, { useState, useEffect, useRef } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useTransition } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Menu, X, Sparkles, User as UserIcon, LogOut, ChevronDown, ChevronRight, LayoutDashboard, Brain, FileText, LayoutTemplate, Shield, Library, FileOutput
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { cn } from '../lib/utils';
import { API_URL } from '../config';


import { useLanguage, LANGUAGES, Locale } from '../i18n/LanguageContext';

const NAV_LINKS = [
    { labelKey: 'header.home', href: '/' },
    { labelKey: 'header.about', href: '/about' },
    { labelKey: 'header.blog', href: '/blogs' },
];

const TOOLS = [
    { 
        // AI Career Strategist + AI CV Builder are one product.
        label: 'AI CV Builder', 
        description: 'ATS-optimized templates plus AI rewrite and coaching.',
        href: '/cv-builder', 
        icon: FileText,
        badge: 'Popular'
    },
    { 
        label: 'AI Doc Intelligence', 
        description: 'Chat with your documents and extract deep insights.',
        href: '/ai-doc-intelligence', 
        icon: Brain,
        badge: 'New'
    },
    { 
        label: 'Data Extractor', 
        description: 'Advanced AI OCR for structured data extraction.',
        href: '/extractor', 
        icon: LayoutTemplate 
    },
    { 
        label: 'PDF Merger', 
        description: 'Merge unlimited PDFs in seconds.',
        href: '/pdf-merger', 
        icon: Library,
    },
    { 
        label: 'Doc to PDF', 
        description: 'Convert DOCX to PDF without formatting loss.',
        href: '/document-to-pdf', 
        icon: FileOutput,
    },
    { 
        label: 'PII Redactor', 
        description: 'Remove sensitive info with pixel-level redaction.',
        href: '/redaction-tool', 
        icon: Shield,
    },
];

export const Header: React.FC = () => {
    const { user, isAuthenticated, logout } = useAuth();
    const router = useRouter();
    const pathname = usePathname();
    
    const [mobileOpen, setMobileOpen] = useState(false);
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const [toolsMenuOpen, setToolsMenuOpen] = useState(false);
    const [langMenuOpen, setLangMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [scrollProgress, setScrollProgress] = useState(0);

    const { t, locale, setLocale } = useLanguage();

    // Use React 18 startTransition to fix Interaction to Next Paint (INP)
    const [, startTransition] = useTransition();

    const handleNavigate = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
        e.preventDefault();
        startTransition(() => {
            router.push(href);
        });
    };

    const handlePrefetch = (href: string) => {
        // preloadRoute(href);
    };

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 20);
            const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
            if (totalHeight > 0) {
                setScrollProgress((window.scrollY / totalHeight) * 100);
            }
        };
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        setMobileOpen(false);
        setToolsMenuOpen(false);
        setUserMenuOpen(false);
        setLangMenuOpen(false);
    }, [pathname]);

    const toolsRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (toolsRef.current && !toolsRef.current.contains(e.target as Node)) {
                setToolsMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const langRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (langRef.current && !langRef.current.contains(e.target as Node)) {
                setLangMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleLogout = () => {
        logout();
        router.push('/');
    };

    return (
        <header
            className={cn(
                "fixed top-0 inset-x-0 z-50 transition-all duration-300",
                scrolled 
                    ? "bg-white/80 backdrop-blur-3xl border-b border-slate-200/60 shadow-[0_4px_24px_rgba(0,0,0,0.04)]" 
                    : "bg-transparent"
            )}
        >
            {/* Scroll Progress Bar */}
            <motion.div 
                className="absolute top-0 left-0 h-[2px] bg-emerald-500 z-[60]"
                style={{ width: `${scrollProgress}%` }}
                transition={{ type: 'spring', damping: 20, stiffness: 100 }}
            />
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <nav className="flex items-center justify-between h-20">
                    {/* Logo */}
                    <a 
                        href="/" 
                        onClick={(e) => handleNavigate(e, '/')} 
                        className="flex items-center gap-2 font-black text-xl text-slate-900 tracking-tight group shrink-0"
                    >
                        <div className="relative">
                            <Image 
                                src="/logo-new.jpg" 
                                alt="Brainhalf Logo" 
                                width={28} 
                                height={28} 
                                priority 
                                className="w-7 h-7 object-contain rounded-lg transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6" 
                            />
                            {scrolled && (
                                <motion.div 
                                    layoutId="logo-glow"
                                    className="absolute inset-0 bg-emerald-400/20 blur-md rounded-full -z-10" 
                                />
                            )}
                        </div>
                        <span className={cn("hidden sm:block transition-colors", scrolled ? "text-slate-800" : "text-slate-900")}>
                            Brainhalf
                        </span>
                    </a>

                    {/* Desktop Links */}
                    <div className="hidden md:flex items-center gap-1.5">
                        {NAV_LINKS.map(link => {
                            const isActive = pathname === link.href;
                            return (
                                <a
                                    key={link.href}
                                    href={link.href}
                                    onClick={(e) => handleNavigate(e, link.href)}
                                    onMouseEnter={() => handlePrefetch(link.href)}
                                    onFocus={() => handlePrefetch(link.href)}
                                    className={cn(
                                        "px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all duration-300 relative group",
                                        isActive 
                                            ? "text-emerald-700 bg-emerald-50/50" 
                                            : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/50"
                                    )}
                                >
                                    {t(link.labelKey)}
                                    {isActive && (
                                        <motion.div 
                                            layoutId="nav-pill"
                                            className="absolute inset-0 bg-emerald-100/30 rounded-xl -z-10" 
                                        />
                                    )}
                                </a>
                            );
                        })}

                        {/* Tools Dropdown */}
                        <div className="relative" ref={toolsRef}>
                            <button
                                onClick={() => setToolsMenuOpen(!toolsMenuOpen)}
                                className={cn(
                                    "flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all duration-300",
                                    toolsMenuOpen ? "text-slate-900 bg-slate-100/80" : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/50"
                                )}
                            >
                                {t('header.products')} 
                                <ChevronDown size={12} className={cn("transition-transform duration-300 opacity-60", toolsMenuOpen && "rotate-180 opacity-100")} />
                            </button>

                            <AnimatePresence>
                                {toolsMenuOpen && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 15, scale: 0.98, filter: 'blur(10px)' }}
                                        animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
                                        exit={{ opacity: 0, y: 15, scale: 0.98, filter: 'blur(10px)' }}
                                        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                                        className="absolute top-full left-0 lg:-left-24 mt-4 w-[520px] bg-white/95 backdrop-blur-3xl border border-slate-200/60 rounded-[2.5rem] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.15)] p-6 z-50"
                                    >
                                        <div className="grid grid-cols-2 gap-4">
                                            {TOOLS.map((tool) => {
                                                const Icon = tool.icon;
                                                return (
                                                    <a
                                                        key={tool.label}
                                                        href={tool.href}
                                                        onClick={(e) => {
                                                            setToolsMenuOpen(false);
                                                            handleNavigate(e, tool.href);
                                                        }}
                                                        onMouseEnter={() => handlePrefetch(tool.href)}
                                                        onFocus={() => handlePrefetch(tool.href)}
                                                        className="group flex gap-4 p-4 rounded-3xl hover:bg-slate-50 transition-all duration-300 border border-transparent hover:border-slate-100"
                                                    >
                                                        <div className="w-11 h-11 shrink-0 rounded-2xl bg-white shadow-sm border border-slate-100 flex items-center justify-center text-slate-400 group-hover:text-emerald-600 group-hover:scale-110 transition-all">
                                                            <Icon size={20} />
                                                        </div>
                                                        <div className="flex-1 space-y-1">
                                                            <div className="flex items-center gap-2">
                                                                <span className="text-[13px] font-black text-slate-900 leading-none">{tool.label}</span>
                                                                {tool.badge && (
                                                                    <span className={cn(
                                                                        "px-1.5 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider",
                                                                        tool.badge === 'New' ? "bg-blue-100 text-blue-600" : "bg-emerald-100 text-emerald-600"
                                                                    )}>
                                                                        {tool.badge}
                                                                    </span>
                                                                )}
                                                            </div>
                                                            <p className="text-[11px] font-medium text-slate-500 leading-normal line-clamp-2">
                                                                {tool.description}
                                                            </p>
                                                        </div>
                                                    </a>
                                                );
                                            })}
                                        </div>
                                        </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>

                    {/* Desktop Auth / CTA / Lang */}
                    <div className="hidden md:flex items-center gap-3">
                        {/* Language Switcher */}
                        <div className="relative" ref={langRef}>
                            <button
                                onClick={() => setLangMenuOpen(!langMenuOpen)}
                                className="flex items-center justify-center w-8 h-8 text-lg hover:bg-slate-100/50 rounded-xl transition-all focus:outline-none"
                                title="Change Language"
                            >
                                {LANGUAGES.find(l => l.code === locale)?.flag || '🌍'}
                            </button>

                            <AnimatePresence>
                                {langMenuOpen && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 8, scale: 0.95 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, y: 8, scale: 0.95 }}
                                        className="absolute top-full right-0 mt-4 w-48 bg-white/95 backdrop-blur-2xl border border-white/20 rounded-2xl shadow-2xl p-1.5 z-50"
                                    >
                                        {LANGUAGES.map((lang) => (
                                            <button
                                                key={lang.code}
                                                onClick={() => {
                                                    setLocale(lang.code as Locale);
                                                    setLangMenuOpen(false);
                                                }}
                                                className={cn(
                                                    "w-full flex items-center gap-3 px-3.5 py-2.5 text-xs font-bold rounded-xl transition-all text-left",
                                                    locale === lang.code ? "bg-emerald-50 text-emerald-800" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                                                )}
                                            >
                                                <span className="text-base">{lang.flag}</span>
                                                {lang.label}
                                            </button>
                                        ))}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        <div className="h-4 w-px bg-slate-200/60 mx-1"></div>

                        {isAuthenticated ? (
                            <div className="relative">
                                <button
                                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                                    className="flex items-center gap-2.5 pl-1 pr-3 py-1 bg-white border border-slate-100 hover:border-emerald-200 rounded-full transition-all shadow-sm group"
                                >
                                    <div className="w-7 h-7 rounded-full bg-slate-900 text-white flex items-center justify-center text-[10px] font-black overflow-hidden ring-2 ring-transparent group-hover:ring-emerald-500/20 transition-all">
                                         {user?.avatar_url ? (
                                            <Image 
                                              src={user.avatar_url.startsWith('http') ? user.avatar_url : `${API_URL}${user.avatar_url}`} 
                                              alt="Avatar" 
                                              width={28} 
                                              height={28} 
                                              className="w-full h-full object-cover" 
                                            />
                                        ) : (
                                            user?.first_name?.[0]?.toUpperCase() || user?.email?.[0].toUpperCase()
                                        )}
                                    </div>
                                    <span className="text-xs font-black text-slate-700 max-w-[80px] truncate">
                                        {user?.first_name || 'Account'}
                                    </span>
                                </button>

                                <AnimatePresence>
                                    {userMenuOpen && (
                                        <>
                                            <div className="fixed inset-0 z-40" onClick={() => setUserMenuOpen(false)} />
                                            <motion.div
                                                initial={{ opacity: 0, scale: 0.95, y: 12 }}
                                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                                exit={{ opacity: 0, scale: 0.95, y: 12 }}
                                                className="absolute right-0 mt-4 w-56 bg-white/95 backdrop-blur-2xl border border-white/20 rounded-3xl shadow-2xl p-2 z-50 overflow-hidden"
                                            >
                                                <div className="px-5 py-4 mb-2 bg-slate-50/80 rounded-[1.5rem] border border-slate-100 flex items-center gap-3">
                                                    <div className="w-9 h-9 rounded-full bg-emerald-500 text-white flex items-center justify-center font-black text-sm">
                                                        {user?.avatar_url ? (
                                                            <Image 
                                                              src={user.avatar_url.startsWith('http') ? user.avatar_url : `${API_URL}${user.avatar_url}`} 
                                                              alt="Avatar" 
                                                              width={36} 
                                                              height={36} 
                                                              className="w-full h-full object-cover" 
                                                            />
                                                        ) : (
                                                            user?.first_name?.[0]?.toUpperCase() || user?.email?.[0].toUpperCase()
                                                        )}
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <p className="text-xs font-black text-slate-900 truncate">{user?.first_name || 'My Account'}</p>
                                                        <p className="text-[10px] font-bold text-slate-500 truncate">{user?.email}</p>
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-1 gap-1">
                                                    <button onMouseEnter={() => handlePrefetch('/dashboard')} onFocus={() => handlePrefetch('/dashboard')} onClick={() => router.push('/dashboard')} className="w-full flex items-center gap-3 px-4 py-3 text-xs font-black text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-2xl transition-all">
                                                        <LayoutDashboard size={14} className="opacity-40" /> {t('header.dashboard')}
                                                    </button>
                                                    
                                                    <button onMouseEnter={() => handlePrefetch('/profile')} onFocus={() => handlePrefetch('/profile')} onClick={() => router.push('/profile')} className="w-full flex items-center gap-3 px-4 py-3 text-xs font-black text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-2xl transition-all">
                                                        <UserIcon size={14} className="opacity-40" /> {t('header.profile')}
                                                    </button>

                                                    {user?.is_admin && (
                                                        <button onMouseEnter={() => handlePrefetch('/admin/blog-editor')} onFocus={() => handlePrefetch('/admin/blog-editor')} onClick={() => router.push('/admin/blog-editor')} className="w-full flex items-center gap-3 px-4 py-3 text-[11px] font-black text-emerald-600 hover:bg-emerald-50 rounded-2xl transition-all">
                                                            <Sparkles size={14} /> Admin Hub
                                                        </button>
                                                    )}

                                                    <div className="h-px bg-slate-100 mx-2 my-1.5" />

                                                    <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 text-xs font-black text-red-600 hover:bg-red-50 rounded-2xl transition-all">
                                                        <LogOut size={14} /> {t('header.logout')}
                                                    </button>
                                                </div>
                                            </motion.div>
                                        </>
                                    )}
                                </AnimatePresence>
                            </div>
                        ) : (
                            <div className="flex items-center gap-2">
                                <button 
                                    onClick={() => router.push('/login')} 
                                    className="px-4 py-1.5 text-xs font-black text-slate-600 hover:text-slate-900 transition-colors"
                                >
                                    {t('header.login')}
                                </button>
                                <button 
                                    onClick={() => router.push('/register')} 
                                    className={cn(
                                        "min-h-[38px] px-5 py-1.5 text-xs font-black rounded-xl transition-all active:scale-95 shadow-lg shadow-slate-900/10 whitespace-nowrap",
                                        scrolled 
                                            ? "bg-emerald-500 text-white hover:bg-emerald-600 shadow-emerald-500/20" 
                                            : "bg-slate-900 text-white hover:bg-black"
                                    )}
                                >
                                    {t('header.getStarted')}
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Mobile hamburger */}
                    <button
                        className={cn(
                            "md:hidden w-10 h-10 flex items-center justify-center rounded-2xl transition-all",
                            scrolled ? "bg-slate-100 text-slate-900" : "bg-white/10 text-slate-800"
                        )}
                        onClick={() => setMobileOpen(!mobileOpen)}
                    >
                        {mobileOpen ? <X size={20} /> : <Menu size={20} />}
                    </button>
                </nav>
            </div>

            {/* Mobile drawer */}
            <AnimatePresence>
                {mobileOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -20, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -20, scale: 0.98 }}
                        className="fixed inset-x-4 top-20 z-50 md:hidden overflow-hidden rounded-3xl bg-white/95 backdrop-blur-2xl shadow-2xl border border-slate-100"
                    >
                        <div className="px-5 py-8 space-y-8">
                            {/* Lang Toggle */}
                            <div className="flex items-center justify-between bg-slate-50 p-4 rounded-2xl">
                                <span className="text-[10px] font-black tracking-widest text-slate-400 uppercase">Region</span>
                                <div className="flex gap-1.5">
                                    {LANGUAGES.map((lang) => (
                                        <button
                                            key={lang.code}
                                            onClick={() => setLocale(lang.code as Locale)}
                                            className={cn(
                                                "w-9 h-9 rounded-xl flex items-center justify-center text-lg transition-all",
                                                locale === lang.code ? "bg-white shadow-sm ring-1 ring-slate-200" : "hover:bg-white/50"
                                            )}
                                        >
                                            {lang.flag}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-1">
                                {NAV_LINKS.map(l => (
                                    <a 
                                        key={l.href} 
                                        href={l.href} 
                                        onClick={(e) => handleNavigate(e, l.href)}
                                        onMouseEnter={() => handlePrefetch(l.href)}
                                        onFocus={() => handlePrefetch(l.href)}
                                        className={cn(
                                            "flex items-center gap-4 px-4 py-4 text-sm font-black rounded-2xl transition-all", 
                                            pathname === l.href ? "text-emerald-700 bg-emerald-50" : "text-slate-800 hover:bg-slate-50"
                                        )}
                                    >
                                        <ChevronRight size={14} className="opacity-20" />
                                        {t(l.labelKey)}
                                    </a>
                                ))}
                            </div>

                            {/* Tools Grid */}
                            <div className="space-y-3">
                                <p className="px-4 text-[10px] font-black tracking-widest text-slate-400 uppercase">{t('header.products')}</p>
                                <div className="grid grid-cols-2 gap-3">
                                    {TOOLS.map(t => (
                                        <button 
                                            key={t.label} 
                                            onMouseEnter={() => handlePrefetch(t.href)}
                                            onFocus={() => handlePrefetch(t.href)}
                                            onClick={(e) => handleNavigate(e as any, t.href)} 
                                            className="flex flex-col gap-3 p-5 text-left rounded-3xl bg-slate-50 border border-slate-100 active:scale-95 transition-all"
                                        >
                                            <div className="w-10 h-10 rounded-2xl bg-white flex items-center justify-center text-emerald-500 shadow-sm border border-slate-50">
                                                <t.icon size={18} />
                                            </div>
                                            <span className="text-[11px] font-black text-slate-800 leading-tight">{t.label}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* CTA */}
                            <div className="pt-4 space-y-3">
                                {isAuthenticated ? (
                                    <button onClick={handleLogout} className="w-full py-4 text-xs font-black text-red-600 bg-red-50 rounded-2xl">Sign Out</button>
                                ) : (
                                    <>
                                        <button onMouseEnter={() => handlePrefetch('/login')} onFocus={() => handlePrefetch('/login')} onClick={() => router.push('/login')} className="w-full py-4 text-xs font-black text-slate-800 bg-slate-50 border border-slate-100 rounded-2xl">Sign In</button>
                                        <button onMouseEnter={() => handlePrefetch('/register')} onFocus={() => handlePrefetch('/register')} onClick={() => router.push('/register')} className="w-full py-4 text-xs font-black text-white bg-slate-900 rounded-2xl shadow-xl">Get Started Free</button>
                                    </>
                                )}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </header>
    );
};
