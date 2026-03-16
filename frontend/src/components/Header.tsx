import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutTemplate, FileText, LogOut, Menu, X, Library, Bot, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Header: React.FC = () => {
    const { user, logout, isAuthenticated } = useAuth();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const closeMobile = () => setMobileMenuOpen(false);

    const navLinkClass = ({ isActive }: { isActive: boolean }) =>
        `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${isActive
            ? 'text-emerald-400 bg-emerald-500/10'
            : 'text-slate-400 hover:text-white hover:bg-slate-800'
        }`;

    const navItems = [
        { to: '/ai-assistant', icon: <Bot className="w-4 h-4" />, label: 'AI Assistant' },
        { to: '/cv-builder', icon: <FileText className="w-4 h-4" />, label: 'CV Builder' },
        { to: '/extractor', icon: <LayoutTemplate className="w-4 h-4" />, label: 'Extractor' },
        { to: '/pdf-merger', icon: <Library className="w-4 h-4" />, label: 'PDF Merger' },
        { to: '/redaction-tool', icon: <Shield className="w-4 h-4" />, label: 'Redactor' },
    ];

    return (
        <header className="sticky top-0 z-50 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 relative">
            <div className="max-w-screen-2xl mx-auto px-4 sm:px-6">
                <div className="h-14 flex items-center justify-between">

                    {/* ── Logo ── */}
                    <NavLink
                        to="/"
                        className="flex items-center gap-2.5 shrink-0"
                        onClick={closeMobile}
                    >
                        <img
                            src="/logo.png"
                            alt="Brain Half"
                            className="w-9 h-9 object-contain bg-white rounded-xl p-1 shadow-sm"
                        />
                        <span className="text-lg font-bold tracking-tight text-white">
                            Brain Half
                        </span>
                    </NavLink>

                    {/* ── Desktop Nav ── */}
                    <nav className="hidden md:flex items-center gap-0.5">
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
                                <span className="text-sm text-slate-500 max-w-[160px] truncate">
                                    {user?.email}
                                </span>
                                <button
                                    onClick={logout}
                                    className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-400 bg-slate-800 border border-slate-700 rounded-lg hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/30 transition-all"
                                >
                                    <LogOut className="w-4 h-4" />
                                    Logout
                                </button>
                            </>
                        ) : (
                            <>
                                <NavLink
                                    to="/login"
                                    className="px-4 py-2 text-sm font-medium text-slate-400 hover:text-white transition-colors"
                                >
                                    Log in
                                </NavLink>
                                <NavLink
                                    to="/signup"
                                    className="px-4 py-2 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition-all shadow-sm shadow-emerald-500/20"
                                >
                                    Sign Up
                                </NavLink>
                            </>
                        )}
                    </div>

                    {/* ── Mobile Hamburger ── */}
                    <button
                        onClick={() => setMobileMenuOpen(prev => !prev)}
                        className="md:hidden p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                        aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
                        aria-expanded={mobileMenuOpen}
                    >
                        {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                    </button>
                </div>
            </div>

            {/* ── Mobile Menu — floating card dropdown ── */}
            {mobileMenuOpen && (
                <>
                    {/* Backdrop */}
                    <div
                        className="md:hidden fixed inset-0 top-14 z-40 bg-black/40 backdrop-blur-sm"
                        onClick={closeMobile}
                    />

                    {/* Floating card */}
                    <div className="md:hidden absolute left-3 right-3 top-[calc(100%+8px)] z-50 bg-slate-800/95 backdrop-blur-md rounded-2xl border border-slate-700/60 shadow-2xl shadow-black/40 overflow-hidden">

                        {/* Nav grid — 2 columns, last odd item spans full width */}
                        <nav className="p-3 grid grid-cols-2 gap-2">
                            {navItems.map((item, index) => (
                                <NavLink
                                    key={item.to}
                                    to={item.to}
                                    onClick={closeMobile}
                                    className={({ isActive }) =>
                                        `flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${navItems.length % 2 !== 0 && index === navItems.length - 1
                                            ? 'col-span-2'
                                            : ''
                                        } ${isActive
                                            ? 'bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30'
                                            : 'text-slate-300 hover:bg-slate-700/70 hover:text-white'
                                        }`
                                    }
                                >
                                    {React.cloneElement(item.icon, { className: 'w-4 h-4 shrink-0' })}
                                    <span>{item.label}</span>
                                </NavLink>
                            ))}
                        </nav>

                        {/* Divider */}
                        <div className="mx-3 h-px bg-slate-700/50" />

                        {/* Auth row */}
                        <div className="p-3">
                            {isAuthenticated ? (
                                <div className="flex items-center justify-between gap-3 px-1">
                                    <span className="text-xs text-slate-500 truncate flex-1 min-w-0">
                                        {user?.email}
                                    </span>
                                    <button
                                        onClick={() => { logout(); closeMobile(); }}
                                        className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-red-400 bg-red-500/10 rounded-xl hover:bg-red-500/20 transition-colors shrink-0"
                                    >
                                        <LogOut className="w-3.5 h-3.5" />
                                        Logout
                                    </button>
                                </div>
                            ) : (
                                <div className="flex gap-2">
                                    <NavLink
                                        to="/login"
                                        onClick={closeMobile}
                                        className="flex-1 text-center py-2.5 text-sm font-medium text-slate-300 bg-slate-700/60 rounded-xl hover:bg-slate-700 transition-colors"
                                    >
                                        Log in
                                    </NavLink>
                                    <NavLink
                                        to="/signup"
                                        onClick={closeMobile}
                                        className="flex-1 text-center py-2.5 text-sm font-medium text-white bg-emerald-600 rounded-xl hover:bg-emerald-700 transition-all shadow-sm shadow-emerald-500/20"
                                    >
                                        Sign Up
                                    </NavLink>
                                </div>
                            )}
                        </div>
                    </div>
                </>
            )}
        </header>
    );
};