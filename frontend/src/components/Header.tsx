import React, { useState, useEffect, useRef } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Menu, X, Sparkles, User as UserIcon, LogOut, ChevronDown, LayoutDashboard, Brain, FileText, LayoutTemplate, Shield, Library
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
    { label: 'AI CV Builder', href: '/cv-builder', icon: FileText },
    { label: 'AI Doc Intelligence', href: '/ai-doc-intelligence', icon: Brain },
    { label: 'Data Extractor', href: '/extractor', icon: LayoutTemplate },
    { label: 'Doc to PDF', href: '/document-to-pdf', icon: FileText },
    { label: 'Redaction Tool', href: '/redaction-tool', icon: Shield },
    { label: 'PDF Merger', href: '/pdf-merger', icon: Library },
];

export const Header: React.FC = () => {
    const { user, isAuthenticated, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    
    const [mobileOpen, setMobileOpen] = useState(false);
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const [toolsMenuOpen, setToolsMenuOpen] = useState(false);
    const [langMenuOpen, setLangMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    const { t, locale, setLocale } = useLanguage();

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 10);
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        setMobileOpen(false);
        setToolsMenuOpen(false);
        setUserMenuOpen(false);
        setLangMenuOpen(false);
    }, [location.pathname]);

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
        navigate('/');
    };

    return (
        <header
            className={cn(
                "sticky top-0 z-50 transition-all duration-300",
                scrolled 
                    ? "bg-white/80 backdrop-blur-xl border-b border-slate-200/60 shadow-sm" 
                    : "bg-white/50 backdrop-blur-md border-b border-transparent"
            )}
        >
            <nav className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
                
                {/* Logo */}
                <NavLink to="/" className="flex items-center gap-2 font-black text-xl text-slate-900 tracking-tight group">
                    <img src="/logo.webp" alt="Brainhalf Logo" width={32} height={32} fetchPriority="high" loading="eager" decoding="async" className="w-8 h-8 object-contain transition-transform group-hover:scale-105" />
                    Brainhalf
                </NavLink>

                {/* Desktop Links */}
                <div className="hidden md:flex items-center gap-1">
                    {NAV_LINKS.map(link => (
                        <NavLink
                            key={link.href}
                            to={link.href}
                            className={({ isActive }) => cn(
                                "px-3.5 py-2 text-sm font-semibold rounded-xl transition-all",
                                isActive ? "text-slate-900 bg-slate-100/80" : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                            )}
                        >
                            {t(link.labelKey)}
                        </NavLink>
                    ))}

                    {/* Tools Dropdown */}
                    <div className="relative" ref={toolsRef}>
                        <button
                            onClick={() => setToolsMenuOpen(!toolsMenuOpen)}
                            className={cn(
                                "flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold rounded-xl transition-all",
                                toolsMenuOpen ? "text-slate-900 bg-slate-100/80" : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                            )}
                        >
                            {t('header.products')} <ChevronDown size={14} className={cn("transition-transform duration-200", toolsMenuOpen && "rotate-180")} />
                        </button>

                        <AnimatePresence>
                            {toolsMenuOpen && (
                                <motion.div
                                    initial={{ opacity: 0, y: 8, filter: 'blur(4px)' }}
                                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                                    exit={{ opacity: 0, y: 8, filter: 'blur(4px)' }}
                                    transition={{ duration: 0.15 }}
                                    className="absolute top-full right-0 lg:left-0 lg:-translate-x-1/4 mt-2 w-56 bg-white border border-slate-200/80 rounded-2xl shadow-xl shadow-slate-200/50 p-1.5"
                                >
                                    {TOOLS.map((tool) => {
                                        const Icon = tool.icon;
                                        return (
                                            <NavLink
                                                key={tool.label}
                                                to={tool.href}
                                                className="flex items-center gap-3 px-3 py-2.5 text-sm font-semibold text-slate-700 hover:text-emerald-700 hover:bg-emerald-50/50 rounded-xl transition-all group"
                                            >
                                                <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500 group-hover:bg-white group-hover:text-emerald-600 transition-colors shadow-sm">
                                                    <Icon size={14} />
                                                </div>
                                                {tool.label}
                                            </NavLink>
                                        );
                                    })}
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
                            className="flex items-center justify-center w-9 h-9 text-xl hover:bg-slate-100 rounded-xl transition-all border border-transparent hover:border-slate-200 shadow-sm"
                            title="Change Language"
                        >
                            {LANGUAGES.find(l => l.code === locale)?.flag || '🌍'}
                        </button>

                        <AnimatePresence>
                            {langMenuOpen && (
                                <motion.div
                                    initial={{ opacity: 0, y: 8, filter: 'blur(4px)' }}
                                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                                    exit={{ opacity: 0, y: 8, filter: 'blur(4px)' }}
                                    transition={{ duration: 0.15 }}
                                    className="absolute top-full right-0 mt-2 w-48 bg-white border border-slate-200/80 rounded-2xl shadow-xl shadow-slate-200/50 p-1.5 z-50"
                                >
                                    {LANGUAGES.map((lang) => (
                                        <button
                                            key={lang.code}
                                            onClick={() => {
                                                setLocale(lang.code as Locale);
                                                setLangMenuOpen(false);
                                            }}
                                            className={cn(
                                                "w-full flex items-center gap-3 px-3 py-2.5 text-sm font-semibold rounded-xl transition-all text-left",
                                                locale === lang.code ? "bg-slate-100 text-slate-900" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                                            )}
                                        >
                                            <span className="text-lg">{lang.flag}</span>
                                            {lang.label}
                                        </button>
                                    ))}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    <div className="h-5 w-px bg-slate-200 mx-1"></div>

                    {isAuthenticated ? (
                        <div className="relative">
                            <button
                                onClick={() => setUserMenuOpen(!userMenuOpen)}
                                className="flex items-center gap-2.5 pl-1.5 pr-3 py-1 bg-white border border-slate-200 hover:border-slate-300 rounded-full transition-all shadow-sm"
                            >
                                <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center text-xs font-bold overflow-hidden">
                                     {user?.avatar_url ? (
                                        <img src={user.avatar_url.startsWith('http') ? user.avatar_url : `${API_URL}${user.avatar_url}`} alt="Avatar" className="w-full h-full object-cover" />
                                    ) : (
                                        user?.first_name?.[0]?.toUpperCase() || user?.email?.[0].toUpperCase()
                                    )}
                                </div>
                                <span className="text-sm font-bold text-slate-700 max-w-[100px] truncate">
                                    {user?.first_name || 'Account'}
                                </span>
                                <ChevronDown size={14} className="text-slate-400" />
                            </button>

                            <AnimatePresence>
                                {userMenuOpen && (
                                    <>
                                        <div className="fixed inset-0 z-40" onClick={() => setUserMenuOpen(false)} />
                                        <motion.div
                                            initial={{ opacity: 0, scale: 0.95, y: 8 }}
                                            animate={{ opacity: 1, scale: 1, y: 0 }}
                                            exit={{ opacity: 0, scale: 0.95, y: 8 }}
                                            transition={{ duration: 0.15 }}
                                            className="absolute right-0 mt-2 w-52 bg-white border border-slate-200/80 rounded-2xl shadow-xl shadow-slate-200/50 p-1.5 z-50"
                                        >
                                            <div className="px-3 py-2.5 mb-1 bg-slate-50 rounded-xl border border-slate-100">
                                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Signed in as</p>
                                                <p className="text-xs font-semibold text-slate-700 truncate mt-0.5">{user?.email}</p>
                                            </div>

                                            <button onClick={() => { navigate('/dashboard'); }} className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-xl transition-all">
                                                <LayoutDashboard size={15} className="text-slate-400" /> Console
                                            </button>
                                            
                                            <button onClick={() => { navigate('/profile'); }} className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-xl transition-all">
                                                <UserIcon size={15} className="text-slate-400" /> Settings
                                            </button>

                                            {user?.is_admin && (
                                                <button onClick={() => navigate('/admin/blog-editor')} className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm font-bold text-emerald-600 hover:bg-emerald-50 rounded-xl transition-all mt-1">
                                                    <Sparkles size={15} /> Admin Hub
                                                </button>
                                            )}

                                            <div className="h-px bg-slate-100 mx-2 my-1.5" />

                                            <button onClick={handleLogout} className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 rounded-xl transition-all">
                                                <LogOut size={15} /> Sign Out
                                            </button>
                                        </motion.div>
                                    </>
                                )}
                            </AnimatePresence>
                        </div>
                    ) : (
                        <>
                            <button onClick={() => navigate('/login')} className="px-4 py-2 text-sm font-bold text-slate-600 hover:text-slate-900 transition-colors">
                                {t('header.login')}
                            </button>
                            <button onClick={() => navigate('/register')} className="min-h-[40px] px-5 py-2 bg-slate-900 text-white text-sm font-black rounded-xl hover:bg-emerald-600 transition-all active:scale-95 shadow-md shadow-slate-900/10 whitespace-nowrap">
                                {t('header.getStarted')}
                            </button>
                        </>
                    )}
                </div>

                {/* Mobile hamburger */}
                <button
                    className="md:hidden w-10 h-10 flex items-center justify-center rounded-xl bg-slate-50 text-slate-600 hover:bg-slate-100 transition-colors border border-slate-200/60"
                    onClick={() => setMobileOpen(!mobileOpen)}
                    aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
                >
                    {mobileOpen ? <X size={18} /> : <Menu size={18} />}
                </button>
            </nav>

            {/* Mobile drawer */}
            <AnimatePresence>
                {mobileOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="md:hidden overflow-hidden border-t border-slate-100 bg-white shadow-xl"
                    >
                        <div className="px-4 py-6 space-y-6">
                            
                            <div className="space-y-1">
                                <div className="flex items-center justify-between px-4 mb-2">
                                    <p className="text-[10px] font-black tracking-widest text-slate-400 uppercase">Menu</p>
                                    <div className="flex gap-2">
                                        {LANGUAGES.map((lang) => (
                                            <button
                                                key={lang.code}
                                                onClick={() => setLocale(lang.code as Locale)}
                                                className={cn(
                                                    "w-8 h-8 rounded-lg flex items-center justify-center text-lg transition-colors",
                                                    locale === lang.code ? "bg-slate-200" : "bg-slate-50 hover:bg-slate-100"
                                                )}
                                                title={lang.label}
                                            >
                                                {lang.flag}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                {NAV_LINKS.map(l => (
                                    <NavLink key={l.href} to={l.href} className={({isActive}) => cn("block w-full text-left px-4 py-3 text-sm font-bold rounded-xl transition-all", isActive ? "text-emerald-700 bg-emerald-50" : "text-slate-700 hover:bg-slate-50")}>
                                        {t(l.labelKey)}
                                    </NavLink>
                                ))}
                            </div>

                            {/* Tools */}
                            <div className="space-y-1">
                                <p className="px-4 text-[10px] font-black tracking-widest text-slate-400 uppercase mb-2">{t('header.products')}</p>
                                <div className="grid grid-cols-2 gap-2 px-2">
                                    {TOOLS.map(t => {
                                        const Icon = t.icon;
                                        return (
                                            <button key={t.label} onClick={() => navigate(t.href)} className="flex flex-col gap-2 p-4 text-left rounded-2xl bg-slate-50 border border-slate-100 active:bg-slate-100 transition-colors">
                                                <Icon size={16} className="text-emerald-500" />
                                                <span className="text-[12px] font-bold text-slate-800">{t.label}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Auth Actions */}
                            <div className="pt-6 border-t border-slate-100 flex flex-col gap-2">
                                {isAuthenticated ? (
                                    <>
                                        <button onClick={() => navigate('/dashboard')} className="w-full py-3 text-sm font-bold text-slate-700 bg-slate-50 border border-slate-200/60 rounded-xl hover:bg-slate-100">Console</button>
                                        <button onClick={handleLogout} className="w-full py-3 text-sm font-bold text-white bg-slate-900 rounded-xl">Sign Out</button>
                                    </>
                                ) : (
                                    <>
                                        <button onClick={() => navigate('/login')} className="w-full py-3 text-sm font-bold text-slate-700 bg-slate-50 border border-slate-200/60 rounded-xl hover:bg-slate-100">{t('header.login')}</button>
                                        <button onClick={() => navigate('/register')} className="w-full py-3 text-sm font-bold text-white bg-emerald-600 rounded-xl shadow-md">{t('header.getStarted')}</button>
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
