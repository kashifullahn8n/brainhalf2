import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    FileText, Bot, LogOut, ChevronRight, Clock,
    Trash2, Sparkles, Folder, LayoutTemplate,
    Library, Shield, Settings, Plus, User
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import axios from 'axios';
import { API_URL } from '../config';

/* ─────────────────────────────────────────────
   TYPES
───────────────────────────────────────────── */
interface SavedCV {
    id: string;
    filename: string;
    updated_at?: string;
    type?: string;
}

/* ─────────────────────────────────────────────
   CONSTANTS
───────────────────────────────────────────── */
const QUICK_TOOLS = [
    { label: 'AI Assistant', icon: <Bot size={15} />, to: '/ai-assistant' },
    { label: 'CV Builder', icon: <FileText size={15} />, to: '/cv-builder' },
    { label: 'CV Extractor', icon: <LayoutTemplate size={15} />, to: '/extractor' },
    { label: 'PDF Merger', icon: <Library size={15} />, to: '/pdf-merger' },
    { label: 'PII Redactor', icon: <Shield size={15} />, to: '/redaction-tool' },
];

/* ─────────────────────────────────────────────
   HELPERS
───────────────────────────────────────────── */
const fadeUp = (delay = 0) => ({
    initial: { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    transition: { delay, duration: 0.4, ease: [0.22, 1, 0.36, 1] },
});

const formatDate = (iso?: string) =>
    iso
        ? new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
        : 'Recently updated';

/* ─────────────────────────────────────────────
   COMPONENT
───────────────────────────────────────────── */
const Dashboard: React.FC = () => {
    const { user, logout, isAuthenticated } = useAuth();
    const navigate = useNavigate();
    const [cvs, setCvs] = useState<SavedCV[]>([]);
    const [loading, setLoading] = useState(true);
    const [deleting, setDeleting] = useState<string | null>(null);

    /* redirect if not logged in */
    useEffect(() => {
        if (!isAuthenticated) navigate('/login');
    }, [isAuthenticated, navigate]);

    /* load CVs */
    useEffect(() => {
        if (!isAuthenticated) return;
        const load = async () => {
            try {
                const res = await axios.get(`${API_URL}/cv/load`, {
                    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
                });
                if (res.data.content) {
                    setCvs([{
                        id: 'latest',
                        filename: res.data.filename || 'My Professional CV',
                        updated_at: res.data.updated_at,
                        type: 'AI Generated',
                    }]);
                }
            } catch { setCvs([]); }
            finally { setLoading(false); }
        };
        load();
    }, [isAuthenticated]);

    const deleteCV = async (id: string) => {
        setDeleting(id);
        try {
            await axios.delete(`${API_URL}/cv/${id}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
            });
            setCvs(prev => prev.filter(c => c.id !== id));
        } catch { /* silent */ }
        finally { setDeleting(null); }
    };

    const username = user?.email?.split('@')[0] || 'User';
    const initials = username.slice(0, 2).toUpperCase();
    const memberSince = new Date(user?.created_at || Date.now())
        .toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });

    /* ── render ── */
    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 pb-20">
            <Helmet>
                <title>Dashboard | Brain Half</title>
                <meta name="description" content="Manage your CVs and access all Brain Half tools." />
            </Helmet>

            {/* ── Page header ── */}
            <div className="bg-white border-b border-slate-200">
                <div className="max-w-5xl mx-auto px-5 sm:px-6 py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">

                    <motion.div {...fadeUp(0)} className="flex items-center gap-4">
                        {/* Avatar */}
                        <div className="w-12 h-12 rounded-2xl bg-emerald-600 flex items-center justify-center text-white font-bold text-lg shrink-0">
                            {initials}
                        </div>
                        <div>
                            <h1 className="text-xl font-bold text-slate-900 leading-tight">{username}</h1>
                            <p className="text-sm text-slate-400">{user?.email}</p>
                        </div>
                    </motion.div>

                    <motion.div {...fadeUp(0.05)} className="flex items-center gap-2">
                        <Link
                            to="/ai-assistant"
                            className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl transition-all shadow-sm shadow-emerald-500/20"
                        >
                            <Bot size={14} /> AI Assistant
                        </Link>
                        <button
                            onClick={() => { logout(); navigate('/'); }}
                            className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 hover:bg-red-50 hover:border-red-200 hover:text-red-500 text-slate-500 text-xs font-semibold rounded-xl transition-all"
                        >
                            <LogOut size={14} /> Log out
                        </button>
                    </motion.div>
                </div>
            </div>

            {/* ── Main content ── */}
            <main className="max-w-5xl mx-auto px-5 sm:px-6 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                    {/* ══ LEFT — CVs + AI banner ══ */}
                    <div className="lg:col-span-2 space-y-6">

                        {/* CV section */}
                        <motion.div {...fadeUp(0.1)}>
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-2">
                                    <Folder size={16} className="text-emerald-600" />
                                    <h2 className="text-sm font-bold text-slate-700 uppercase tracking-widest">My Resumes</h2>
                                </div>
                                <Link
                                    to="/cv-builder"
                                    className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600 hover:text-emerald-700 transition-colors"
                                >
                                    <Plus size={13} /> New CV
                                </Link>
                            </div>

                            {loading ? (
                                /* Skeleton */
                                <div className="space-y-3">
                                    {[1, 2].map(i => (
                                        <div key={i} className="h-20 bg-slate-200/60 rounded-xl animate-pulse" />
                                    ))}
                                </div>
                            ) : cvs.length > 0 ? (
                                <div className="space-y-3">
                                    {cvs.map((cv, i) => (
                                        <motion.div
                                            key={cv.id}
                                            {...fadeUp(0.1 + i * 0.06)}
                                            className="group flex items-center gap-4 bg-white border border-slate-200 hover:border-emerald-300 hover:shadow-sm rounded-xl px-4 py-3.5 transition-all cursor-pointer"
                                            onClick={() => navigate('/cv-builder/edit')}
                                        >
                                            {/* Icon */}
                                            <div className="w-10 h-10 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center shrink-0">
                                                <FileText size={17} className="text-emerald-600" />
                                            </div>

                                            {/* Info */}
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-semibold text-slate-900 truncate">{cv.filename}</p>
                                                <div className="flex items-center gap-1.5 mt-0.5">
                                                    <Clock size={10} className="text-slate-400" />
                                                    <span className="text-[11px] text-slate-400">{formatDate(cv.updated_at)}</span>
                                                    {cv.type && (
                                                        <span className="ml-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-100 text-[10px] font-bold text-emerald-600 uppercase tracking-wide">
                                                            {cv.type}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Actions */}
                                            <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button
                                                    onClick={e => { e.stopPropagation(); deleteCV(cv.id); }}
                                                    disabled={deleting === cv.id}
                                                    className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-red-50 transition-all"
                                                    title="Delete"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                                <ChevronRight size={14} className="text-slate-300 group-hover:text-slate-500 group-hover:translate-x-0.5 transition-all" />
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            ) : (
                                /* Empty state */
                                <div className="bg-white border border-dashed border-slate-300 rounded-xl p-10 text-center">
                                    <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                                        <FileText size={20} className="text-slate-400" />
                                    </div>
                                    <h3 className="text-sm font-bold text-slate-700 mb-1">No resumes yet</h3>
                                    <p className="text-xs text-slate-400 mb-6 leading-relaxed max-w-xs mx-auto">
                                        Build your first ATS-friendly resume using our AI Assistant or CV Builder.
                                    </p>
                                    <Link
                                        to="/cv-builder"
                                        className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl transition-all shadow-sm shadow-emerald-500/20"
                                    >
                                        <Plus size={13} /> Create CV
                                    </Link>
                                </div>
                            )}
                        </motion.div>

                        {/* AI suggestion banner */}
                        <motion.div
                            {...fadeUp(0.2)}
                            className="flex items-start gap-4 bg-emerald-50 border border-emerald-100 rounded-xl p-5"
                        >
                            <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white shrink-0 shadow-sm shadow-emerald-500/20">
                                <Sparkles size={18} />
                            </div>
                            <div>
                                <h3 className="text-sm font-bold text-slate-800 mb-1">Improve your CV with AI</h3>
                                <p className="text-xs text-slate-500 leading-relaxed mb-3">
                                    Our AI can make your professional summary more impactful, match ATS keywords, and suggest skill improvements.
                                </p>
                                <button
                                    onClick={() => navigate('/ai-assistant')}
                                    className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-800 transition-colors"
                                >
                                    Launch AI Assistant <ChevronRight size={13} />
                                </button>
                            </div>
                        </motion.div>
                    </div>

                    {/* ══ RIGHT — Quick tools + Account ══ */}
                    <div className="space-y-5">

                        {/* Quick tools */}
                        <motion.div {...fadeUp(0.15)}>
                            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 px-1">
                                Quick Tools
                            </h3>
                            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100">
                                {QUICK_TOOLS.map(tool => (
                                    <Link
                                        key={tool.label}
                                        to={tool.to}
                                        className="flex items-center justify-between px-4 py-3 hover:bg-slate-50 transition-colors group"
                                    >
                                        <div className="flex items-center gap-3">
                                            <span className="text-slate-400 group-hover:text-emerald-600 transition-colors">
                                                {tool.icon}
                                            </span>
                                            <span className="text-sm font-medium text-slate-700 group-hover:text-slate-900 transition-colors">
                                                {tool.label}
                                            </span>
                                        </div>
                                        <ChevronRight size={13} className="text-slate-300 group-hover:text-slate-500 group-hover:translate-x-0.5 transition-all" />
                                    </Link>
                                ))}
                            </div>
                        </motion.div>

                        {/* Account info */}
                        <motion.div {...fadeUp(0.2)}>
                            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 px-1 flex items-center gap-1.5">
                                <Settings size={11} /> Account
                            </h3>
                            <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
                                <div className="flex justify-between items-center">
                                    <span className="text-xs text-slate-400 font-medium">Plan</span>
                                    <span className="text-xs font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full">
                                        Free
                                    </span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-xs text-slate-400 font-medium">Member since</span>
                                    <span className="text-xs text-slate-600 font-medium">{memberSince}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-xs text-slate-400 font-medium">CVs saved</span>
                                    <span className="text-xs text-slate-600 font-medium">{loading ? '—' : cvs.length}</span>
                                </div>

                                <div className="pt-2 border-t border-slate-100">
                                    <button
                                        onClick={() => { logout(); navigate('/'); }}
                                        className="w-full flex items-center justify-center gap-2 py-2.5 bg-red-50 hover:bg-red-100 border border-red-100 text-red-500 text-xs font-semibold rounded-lg transition-all"
                                    >
                                        <LogOut size={13} /> Log out
                                    </button>
                                </div>
                            </div>
                        </motion.div>

                    </div>
                </div>
            </main>
        </div>
    );
};

export default Dashboard;
