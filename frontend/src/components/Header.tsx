import React, { useState, useEffect, useCallback } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    LayoutTemplate, FileText, Menu, X, Library,
    Shield, User as UserIcon, LogOut, Sparkles,
    ChevronDown, Home, Briefcase, Brain
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { cn } from '../lib/utils';
import { API_URL } from '../config';

// Map routes to their lazy imports for prefetching on hover
const prefetchRoute = (to: string) => {
    const routeMap: Record<string, () => Promise<any>> = {
        '/cv-builder': () => import('../pages/CVBuilder/Root'),
        '/extractor': () => import('../pages/Extractor'),
        '/pdf-merger': () => import('../pages/PDFMerger'),
        '/document-to-pdf': () => import('../pages/DocToPDF'),
        '/redaction-tool': () => import('../pages/RedactionTool'),
        '/ai-document-intelligence': () => import('../pages/AIDocIntelligence'),
        '/blogs': () => import('../pages/Blog/BlogList'),
        '/login': () => import('../pages/Login'),
        '/register': () => import('../pages/Signup')
    };
    
    const prefetchFn = routeMap[to];
    if (prefetchFn) {
        prefetchFn().catch(() => {}); // silently fail if network error
    }
};

export const Header: React.FC = () => {
    const { user, isAuthenticated, logout } = useAuth();
    const navigate = useNavigate();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 10);
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Close mobile menu on route change
    useEffect(() => {
        setMobileMenuOpen(false);
    }, []);

    // Lock body scroll when mobile menu is open
    useEffect(() => {
        document.body.style.overflow = mobileMenuOpen ? 'hidden' : '';
        return () => { document.body.style.overflow = ''; };
    }, [mobileMenuOpen]);

    const closeMobile = useCallback(() => setMobileMenuOpen(false), []);

    const navLinkClass = ({ isActive }: { isActive: boolean }) =>
        cn(
            "relative flex items-center gap-2 px-3.5 py-2 text-[13px] font-semibold transition-all duration-200 rounded-xl",
            isActive
                ? "text-emerald-700 bg-emerald-50/80 shadow-sm shadow-emerald-500/5"
                : "text-slate-500 hover:text-slate-800 hover:bg-white/60 hover:backdrop-blur-sm"
        );

    const navItems = [
        { to: '/cv-builder/edit', icon: <Sparkles className="w-3.5 h-3.5" />, label: 'AI Assistant' },
        { to: '/cv-builder', icon: <FileText className="w-3.5 h-3.5" />, label: 'CV Builder' },
        { to: '/extractor', icon: <LayoutTemplate className="w-3.5 h-3.5" />, label: 'Extractor' },
        { to: '/pdf-merger', icon: <Library className="w-3.5 h-3.5" />, label: 'PDF Merger' },
        { to: '/document-to-pdf', icon: <FileText className="w-3.5 h-3.5" />, label: 'Doc to PDF' },
        { to: '/redaction-tool', icon: <Shield className="w-3.5 h-3.5" />, label: 'Redactor' },
        { to: '/ai-document-intelligence', icon: <Brain className="w-3.5 h-3.5" />, label: 'AI Docs' },
        { to: '/blogs', icon: <Sparkles className="w-3.5 h-3.5" />, label: 'Blog' },
    ];

    return (
        <header
            className={cn(
                "sticky top-0 z-50 transition-all duration-300",
                scrolled
                    ? "bg-white/80 backdrop-blur-xl border-b border-slate-200/50 shadow-sm"
                    : "bg-white/60 backdrop-blur-md border-b border-transparent"
            )}
        >
            <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="h-16 flex items-center justify-between gap-6">

                    {/* Logo */}
                    <NavLink
                        to="/"
                        className="flex items-center gap-2.5 shrink-0 group"
                        onClick={closeMobile}
                    >
                        <img
                            src="/logo.png"
                            alt="Brain Half Logo"
                            width={40}
                            height={40}
                            className="w-10 h-10 object-contain transition-transform duration-300 group-hover:scale-105"
                        />
                        <span className="text-xl font-extrabold tracking-tight text-slate-900">
                            Brain Half
                        </span>
                    </NavLink>

                    {/* Desktop Nav */}
                    <nav className="hidden lg:flex items-center gap-1 flex-1 justify-center">
                        {navItems.map(item => (
                            <NavLink 
                                key={item.to} 
                                to={item.to} 
                                className={navLinkClass}
                                onMouseEnter={() => prefetchRoute(item.to)}
                                onFocus={() => prefetchRoute(item.to)}
                            >
                                <span className="opacity-60">{item.icon}</span>
                                {item.label}
                            </NavLink>
                        ))}
                    </nav>

                    {/* Desktop Auth */}
                    <div className="hidden md:flex items-center gap-3 shrink-0">
                        {isAuthenticated ? (
                            <div className="relative">
                                <button
                                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                                    className="flex items-center gap-2.5 pl-1.5 pr-3 py-1.5 rounded-xl hover:bg-slate-100/60 transition-colors focus:outline-none"
                                >
                                    <div className="relative">
                                        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center text-xs font-bold overflow-hidden">
                                            {user?.avatar_url ? (
                                                <img
                                                    src={user.avatar_url.startsWith('http') ? user.avatar_url : `${API_URL}${user.avatar_url}`}
                                                    alt="User"
                                                    loading="lazy"
                                                    decoding="async"
                                                    className="w-full h-full object-cover"
                                                />
                                            ) : (
                                                user?.first_name?.[0]?.toUpperCase() || user?.email?.[0].toUpperCase()
                                            )}
                                        </div>
                                        <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-400 border-2 border-white rounded-full" />
                                    </div>
                                    <span className="text-sm font-semibold text-slate-700 hidden xl:block max-w-[120px] truncate">
                                        {user?.first_name || user?.email?.split('@')[0]}
                                    </span>
                                    <ChevronDown size={14} className={cn("text-slate-400 transition-transform", userMenuOpen && "rotate-180")} />
                                </button>

                                <AnimatePresence>
                                    {userMenuOpen && (
                                        <>
                                            <div
                                                className="fixed inset-0 z-40"
                                                onClick={() => setUserMenuOpen(false)}
                                            />
                                            <motion.div
                                                initial={{ opacity: 0, scale: 0.95, y: 8 }}
                                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                                exit={{ opacity: 0, scale: 0.95, y: 8 }}
                                                transition={{ duration: 0.15 }}
                                                className="absolute right-0 mt-2 w-52 bg-white border border-slate-200/80 rounded-2xl shadow-xl shadow-slate-200/50 p-1.5 z-50"
                                            >
                                                <div className="px-3 py-2 mb-1">
                                                    <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Account</p>
                                                    <p className="text-xs font-medium text-slate-700 truncate mt-0.5">{user?.email}</p>
                                                </div>

                                                <div className="h-px bg-slate-100 mx-1 my-1" />

                                                <button
                                                    onClick={() => { setUserMenuOpen(false); navigate('/dashboard'); }}
                                                    className="w-full flex items-center gap-2.5 px-3 py-2.5 text-[13px] font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-xl transition-colors"
                                                >
                                                    <Home size={14} className="text-slate-400" />
                                                    Dashboard
                                                </button>

                                                <button
                                                    onClick={() => { setUserMenuOpen(false); navigate('/profile'); }}
                                                    className="w-full flex items-center gap-2.5 px-3 py-2.5 text-[13px] font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-xl transition-colors"
                                                >
                                                    <UserIcon size={14} className="text-slate-400" />
                                                    Profile
                                                </button>

                                                {user?.is_admin && (
                                                    <button
                                                        onClick={() => { setUserMenuOpen(false); navigate('/admin/blog-editor'); }}
                                                        className="w-full flex items-center gap-2.5 px-3 py-2.5 text-[13px] font-medium text-emerald-600 hover:bg-emerald-50 rounded-xl transition-colors"
                                                    >
                                                        <Sparkles size={14} />
                                                        Admin Console
                                                    </button>
                                                )}

                                                <div className="h-px bg-slate-100 mx-1 my-1" />

                                                <button
                                                    onClick={() => { logout(); setUserMenuOpen(false); navigate('/'); }}
                                                    className="w-full flex items-center gap-2.5 px-3 py-2.5 text-[13px] font-medium text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                                                >
                                                    <LogOut size={14} />
                                                    Sign Out
                                                </button>
                                            </motion.div>
                                        </>
                                    )}
                                </AnimatePresence>
                            </div>
                        ) : (
                            <div className="flex items-center gap-4">
                                <NavLink
                                    to="/login"
                                    onMouseEnter={() => prefetchRoute('/login')}
                                    className="px-4 py-2 text-sm font-semibold text-slate-600 hover:text-slate-900 rounded-xl hover:bg-slate-100/60 transition-colors"
                                >
                                    Log in
                                </NavLink>
                                <NavLink
                                    to="/register"
                                    onMouseEnter={() => prefetchRoute('/register')}
                                    className="px-5 py-2.5 text-sm font-semibold text-white bg-slate-900 rounded-xl hover:bg-slate-800 transition-all shadow-sm active:scale-[0.97]"
                                >
                                    Get Started
                                </NavLink>
                            </div>
                        )}
                    </div>

                    {/* Mobile Hamburger */}
                    <button
                        onClick={() => setMobileMenuOpen(prev => !prev)}
                        className="md:hidden p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                        aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
                    >
                        {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                    </button>
                </div>
            </div>

            {/* Mobile Menu */}
            <AnimatePresence>
                {mobileMenuOpen && (
                    <>
                        {/* Backdrop */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 md:hidden"
                            onClick={closeMobile}
                        />

                        {/* Panel */}
                        <motion.div
                            initial={{ opacity: 0, y: -8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{ duration: 0.2 }}
                            className="md:hidden absolute top-[64px] left-3 right-3 bg-white border border-slate-200/60 p-4 z-50 rounded-2xl shadow-2xl shadow-slate-300/30 max-h-[calc(100vh-80px)] overflow-y-auto"
                        >
                            <div className="space-y-1">
                                {navItems.map(item => (
                                    <NavLink key={item.to} to={item.to} className={navLinkClass} onClick={closeMobile}>
                                        <span className="p-1.5 rounded-lg bg-slate-50">{item.icon}</span>
                                        {item.label}
                                    </NavLink>
                                ))}
                            </div>

                            <div className="h-px bg-slate-100 my-3" />

                            {isAuthenticated ? (
                                <div className="space-y-2">
                                    <button
                                        onClick={() => { closeMobile(); navigate('/dashboard'); }}
                                        className="w-full flex items-center gap-3 px-3.5 py-3 text-sm font-semibold text-slate-600 bg-slate-50 rounded-xl"
                                    >
                                        <Home size={16} className="text-emerald-500" />
                                        Dashboard
                                    </button>

                                    <button
                                        onClick={() => { closeMobile(); navigate('/profile'); }}
                                        className="w-full flex items-center gap-3 px-3.5 py-3 text-sm font-semibold text-slate-600 bg-slate-50 rounded-xl"
                                    >
                                        <UserIcon size={16} className="text-blue-500" />
                                        Profile
                                    </button>

                                    <button
                                        onClick={() => { logout(); closeMobile(); navigate('/'); }}
                                        className="w-full flex items-center justify-center gap-2 py-3 text-sm font-bold text-white bg-slate-900 rounded-xl mt-2 active:scale-[0.97] transition-transform"
                                    >
                                        <LogOut size={16} />
                                        Sign Out
                                    </button>
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    <NavLink to="/login" className="block text-center py-3 text-sm font-semibold rounded-xl border border-slate-200 text-slate-700 bg-white" onClick={closeMobile}>
                                        Log in
                                    </NavLink>
                                    <NavLink to="/register" className="block text-center py-3 text-sm font-bold bg-slate-900 text-white rounded-xl shadow-sm" onClick={closeMobile}>
                                        Get Started Free
                                    </NavLink>
                                </div>
                            )}
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </header>
    );
};
