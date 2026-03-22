import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { LayoutTemplate, FileText, Menu, X, Library, Bot, Shield, User as UserIcon, LogOut, Settings, ChevronDown, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { cn } from '../lib/utils';
import { API_URL } from '../config';
import { useNavigate } from 'react-router-dom';

export const Header: React.FC = () => {
    const { user, isAuthenticated, logout } = useAuth();
    const navigate = useNavigate();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [userMenuOpen, setUserMenuOpen] = useState(false);

    const closeMobile = () => setMobileMenuOpen(false);

    const navLinkClass = ({ isActive }: { isActive: boolean }) =>
        cn(
            "group relative flex items-center gap-2.5 px-4 py-2 text-sm font-bold transition-all duration-300 rounded-full",
            isActive
                ? "text-emerald-700 bg-emerald-50 shadow-sm shadow-emerald-500/5 ring-1 ring-emerald-100"
                : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
        );

    const navItems = [
        { to: '/cv-builder', icon: <FileText className="w-4 h-4" />, label: 'CV Builder' },
        { to: '/extractor', icon: <LayoutTemplate className="w-4 h-4" />, label: 'Extractor' },
        { to: '/pdf-merger', icon: <Library className="w-4 h-4" />, label: 'PDF Merger' },
        { to: '/document-to-pdf', icon: <FileText className="w-4 h-4" />, label: 'Doc to PDF' },
        { to: '/redaction-tool', icon: <Shield className="w-4 h-4" />, label: 'Redactor' },
        { to: '/blogs', icon: <Sparkles className="w-4 h-4" />, label: 'Blog' },
    ];

    return (
        <header className="sticky top-0 z-50 bg-slate-50 border-b border-slate-200/80 shadow-[0_4px_20px_-10px_rgba(0,0,0,0.03)] transition-all duration-300">
            <div className="max-w-screen-2xl mx-auto px-4 sm:px-8">
                <div className="h-20 flex items-center justify-between gap-8">

                    {/* ── Logo ── */}
                    <NavLink
                        to="/"
                        className="flex items-center gap-3 shrink-0 group py-1"
                        onClick={closeMobile}
                    >
                        <div className="relative">
                            <img
                                src="/logo.webp"
                                alt="Brainhalf - AI Career Tools"
                                width={80}
                                height={80}
                                className="relative w-20 h-20 object-contain transition-transform duration-500 hover:scale-105"
                            />
                        </div>
                        <div className="flex flex-col">
                            <span className="text-3xl font-black leading-none tracking-tight text-slate-900 bg-clip-text">
                                Brain Half
                            </span>
                        </div>
                    </NavLink>

                    {/* ── Desktop Nav ── */}
                    <nav className="hidden lg:flex items-center gap-1.5 p-1.5 bg-slate-50 rounded-full border border-slate-200/50">
                        {navItems.map(item => (
                            <NavLink key={item.to} to={item.to} className={navLinkClass}>
                                <span className="p-1.5 rounded-lg text-current opacity-70 group-hover:opacity-100 transition-opacity">
                                    {item.icon}
                                </span>
                                {item.label}
                                <motion.div
                                    layoutId="nav-glow"
                                    className="absolute inset-0 bg-emerald-50 rounded-full -z-10 opacity-0 group-hover:opacity-100 transition-opacity"
                                />
                            </NavLink>
                        ))}
                    </nav>

                    {/* ── Desktop Auth ── */}
                    <div className="hidden md:flex items-center gap-6 shrink-0">
                        {isAuthenticated ? (
                            <div className="flex items-center gap-2">
                                <div className="relative group/menu">
                                    <button 
                                        onClick={() => setUserMenuOpen(!userMenuOpen)}
                                        className="flex items-center gap-3 pl-1 group/user focus:outline-none"
                                    >
                                        <div className="flex flex-col text-right hidden sm:block">
                                            <p className="text-[11px] font-black text-slate-900 leading-none group-hover/user:text-emerald-600 transition-colors">
                                                {user?.first_name ? `${user.first_name} ${user.last_name || ''}` : user?.email?.split('@')[0]}
                                            </p>
                                        </div>
                                        <div className="relative">
                                            <div className="w-10 h-10 rounded-2xl bg-slate-900 text-white flex items-center justify-center text-sm font-black shadow-lg shadow-slate-200 overflow-hidden group-hover/user:scale-105 transition-transform border-2 border-transparent group-hover/user:border-emerald-500/20">
                                                {user?.avatar_url ? (
                                                    <img 
                                                        src={user.avatar_url.startsWith('http') ? user.avatar_url : `${API_URL}${user.avatar_url}`} 
                                                        alt="User" 
                                                        className="w-full h-full object-cover" 
                                                    />
                                                ) : (
                                                    user?.first_name?.[0]?.toUpperCase() || user?.email?.[0].toUpperCase()
                                                )}
                                            </div>
                                            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 border-2 border-[#F3F4F4] rounded-full" />
                                        </div>
                                    </button>

                                    <AnimatePresence>
                                        {userMenuOpen && (
                                            <>
                                                <div 
                                                    className="fixed inset-0 z-40" 
                                                    onClick={() => setUserMenuOpen(false)} 
                                                />
                                                <motion.div
                                                    initial={{ opacity: 0, scale: 0.95, y: 10 }}
                                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                                    exit={{ opacity: 0, scale: 0.95, y: 10 }}
                                                    className="absolute right-0 mt-4 w-56 bg-white border border-slate-200 rounded-[2rem] shadow-[0_20px_40px_-15px_rgba(0,0,0,0.1)] p-2 z-50 overflow-hidden"
                                                >
                                                    <div className="px-4 py-3 mb-2 border-b border-slate-50">
                                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Account</p>
                                                        <p className="text-xs font-bold text-slate-900 mt-1 truncate">{user?.email}</p>
                                                    </div>
                                                    
                                                    <button 
                                                        onClick={() => { setUserMenuOpen(false); navigate('/dashboard'); }}
                                                        className="w-full flex items-center gap-3 px-4 py-3 text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-xl transition-all"
                                                    >
                                                        <Library size={14} className="opacity-50" />
                                                        Dashboard
                                                    </button>
                                                    
                                                    <button 
                                                        onClick={() => { setUserMenuOpen(false); navigate('/profile'); }}
                                                        className="w-full flex items-center gap-3 px-4 py-3 text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-xl transition-all"
                                                    >
                                                        <UserIcon size={14} className="opacity-50" />
                                                        Profile Settings
                                                    </button>
                                                    
                                                    {user?.is_admin && (
                                                        <button 
                                                            onClick={() => { setUserMenuOpen(false); navigate('/admin/blog-editor'); }}
                                                            className="w-full flex items-center gap-3 px-4 py-3 text-xs font-bold text-emerald-600 hover:bg-emerald-50 rounded-xl transition-all"
                                                        >
                                                            <Sparkles size={14} className="opacity-70" />
                                                            Blog Admin
                                                        </button>
                                                    )}
                                                    
                                                    <div className="h-px bg-slate-50 my-1 mx-2" />
                                                    
                                                    <button 
                                                        onClick={() => { logout(); setUserMenuOpen(false); navigate('/'); }}
                                                        className="w-full flex items-center gap-3 px-4 py-3 text-xs font-bold text-red-500 hover:bg-red-50 rounded-xl transition-all"
                                                    >
                                                        <LogOut size={14} />
                                                        Sign Out
                                                    </button>
                                                </motion.div>
                                            </>
                                        )}
                                    </AnimatePresence>
                                </div>
                            </div>
                        ) : (
                            <div className="flex items-center gap-3">
                                <NavLink
                                    to="/login"
                                    className="px-6 py-2.5 text-sm font-bold text-slate-600 hover:text-slate-900 transition-all rounded-full hover:bg-slate-50"
                                >
                                    Log in
                                </NavLink>
                                <NavLink
                                    to="/register"
                                    className="px-8 py-3 text-sm font-bold text-white bg-slate-900 rounded-full hover:bg-black transition-all shadow-xl shadow-slate-200 hover:shadow-slate-300 active:scale-95"
                                >
                                    Try for Free
                                </NavLink>
                            </div>
                        )}
                    </div>

                    {/* ── Mobile Hamburger ── */}
                    <button
                        onClick={() => setMobileMenuOpen((prev: boolean) => !prev)}
                        className="md:hidden p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors"
                        aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
                    >
                        {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                    </button>
                </div>
            </div>

            {/* ── Mobile Menu ── */}
            <AnimatePresence>
                {mobileMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="md:hidden absolute top-[80px] left-4 right-4 bg-slate-50 border border-slate-200/80 p-6 space-y-3 z-50 rounded-[2.5rem] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.12)] overflow-hidden"
                    >
                        <div className="space-y-1">
                            {navItems.map(item => (
                                <NavLink key={item.to} to={item.to} className={navLinkClass} onClick={closeMobile}>
                                    <span className="p-2 rounded-xl bg-slate-50/50">{item.icon}</span>
                                    {item.label}
                                </NavLink>
                            ))}
                        </div>
                        <div className="pt-6 mt-3 border-t border-slate-100">
                            {isAuthenticated ? (
                                <div className="space-y-3">
                                    <button 
                                        onClick={() => { closeMobile(); navigate('/dashboard'); }}
                                        className="w-full flex items-center gap-3 px-4 py-4 text-sm font-bold text-slate-600 bg-white border border-slate-100 rounded-3xl"
                                    >
                                        <Library size={18} className="text-emerald-500" />
                                        Dashboard
                                    </button>
                                    
                                    <button 
                                        onClick={() => { closeMobile(); navigate('/profile'); }}
                                        className="w-full flex items-center gap-3 px-4 py-4 text-sm font-bold text-slate-600 bg-white border border-slate-100 rounded-3xl"
                                    >
                                        <UserIcon size={18} className="text-blue-500" />
                                        Account Settings
                                    </button>

                                    <div className="pt-2">
                                        <button 
                                            onClick={() => { logout(); closeMobile(); navigate('/'); }}
                                            className="w-full flex items-center justify-center gap-2 py-4 text-sm font-black text-white bg-slate-900 rounded-3xl active:scale-95 transition-all shadow-xl shadow-slate-200"
                                        >
                                            <LogOut size={18} />
                                            Sign Out
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 gap-3">
                                    <NavLink to="/login" className="flex items-center justify-center py-4 text-sm font-bold rounded-2xl border border-slate-200 text-slate-900 bg-slate-50" onClick={closeMobile}>Log in</NavLink>
                                    <NavLink to="/register" className="flex items-center justify-center py-4 text-sm font-bold bg-slate-900 text-white rounded-2xl shadow-xl shadow-slate-200" onClick={closeMobile}>Create Account</NavLink>
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </header>
    );
};