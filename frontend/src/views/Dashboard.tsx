"use client";
import Link from 'next/link';
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FileText, Bot, ChevronRight, Clock,
    Trash2, LayoutTemplate, Shield,
    Library, Plus, Loader2, Download, Wand2,
    ArrowUpRight, FileOutput, Brain
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import useCVStore from '../store/useCVStore';
import { useRouter,  } from 'next/navigation';
import SEO from '../components/SEO';
import axios from '../lib/axios';

interface SavedCV {
    id: string;
    filename: string;
    updated_at?: string;
    type?: string;
}

const QUICK_TOOLS = [
    // AI assistant is part of the AI CV Builder flow.
    { label: 'AI CV Builder',    icon: Bot,            to: '/cv-builder',         color: 'emerald', desc: 'Templates + AI rewrites' },
    { label: 'Data Extractor',   icon: LayoutTemplate, to: '/extractor',          color: 'amber',   desc: 'Extract structured data' },
    { label: 'PDF Merger',       icon: Library,        to: '/pdf-merger',         color: 'blue',    desc: 'Combine PDFs' },
    { label: 'Doc to PDF',       icon: FileOutput,     to: '/document-to-pdf',    color: 'cyan',    desc: 'Convert documents' },
    { label: 'PII Redactor',     icon: Shield,         to: '/redaction-tool',     color: 'rose',    desc: 'Protect data' },
    { label: 'Doc Intelligence', icon: Brain,          to: '/ai-doc-intelligence', color: 'violet', desc: 'Chat with documents' },
];

const COLOR_TOOL: Record<string, { icon: string; bg: string; ring: string }> = {
    emerald: { icon: 'text-emerald-600', bg: 'bg-emerald-50', ring: 'ring-emerald-100' },
    indigo:  { icon: 'text-indigo-600',  bg: 'bg-indigo-50',  ring: 'ring-indigo-100'  },
    amber:   { icon: 'text-amber-600',   bg: 'bg-amber-50',   ring: 'ring-amber-100'   },
    blue:    { icon: 'text-blue-600',    bg: 'bg-blue-50',    ring: 'ring-blue-100'    },
    rose:    { icon: 'text-rose-600',    bg: 'bg-rose-50',    ring: 'ring-rose-100'    },
    cyan:    { icon: 'text-cyan-600',    bg: 'bg-cyan-50',    ring: 'ring-cyan-100'    },
    violet:  { icon: 'text-violet-600',  bg: 'bg-violet-50',  ring: 'ring-violet-100'  },
};

const formatDate = (iso?: string) => {
    if (!iso) return 'Recently';
    const date = new Date(iso);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - date.getTime()) / 86400000);
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};

const getGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 18) return 'Good afternoon';
    return 'Good evening';
};

const fadeUp = (delay = 0) => ({
    initial: { opacity: 0, y: 14 },
    animate: { opacity: 1, y: 0 },
    transition: { delay, duration: 0.45, ease: [0.22, 1, 0.36, 1] as any },
});

const Dashboard: React.FC = () => {
    const { user, logout, isAuthenticated } = useAuth();
    const router = useRouter();
    const [cvs, setCvs] = useState<SavedCV[]>([]);
    const [loading, setLoading] = useState(true);
    const [deleting, setDeleting] = useState<string | null>(null);

    useEffect(() => { if (!isAuthenticated) router.push('/login'); }, [isAuthenticated, router]);

    useEffect(() => {
        if (!isAuthenticated) return;
        (async () => {
            try {
                const res = await axios.get(`cv/list`);
                setCvs(Array.isArray(res.data) ? res.data : []);
            } catch { setCvs([]); }
            finally { setLoading(false); }
        })();
    }, [isAuthenticated]);

    const deleteCV = async (id: string) => {
        setDeleting(id);
        try {
            await axios.delete(`cv/${id}`);
            setCvs(prev => prev.filter(c => c.id !== id));
        } catch { }
        finally { setDeleting(null); }
    };

    const handleEditCV = async (id: string) => {
        setLoading(true);
        try {
            const res = await axios.get(`cv/load?cv_id=${id}`);
            if (res.data.content) {
                useCVStore.getState().setCVData(res.data.content);
                useCVStore.getState().setCVId(res.data.id);
                router.push('/cv-builder/edit');
            }
        } catch (e) { console.error(e); }
        finally { setLoading(false); }
    };

    const handleDownloadCV = async (e: React.MouseEvent, id: string, filename: string) => {
        e.stopPropagation();
        try {
            const res = await axios.get(`download?cv_id=${id}`, { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([res.data]));
            const a = document.createElement('a');
            a.href = url; a.download = `${filename}.json`;
            document.body.appendChild(a); a.click(); a.remove();
        } catch { }
    };

    const username = user?.first_name || user?.email?.split('@')[0] || 'Professional';

    return (
        <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans">
            <SEO
                title="Dashboard — Brainhalf"
                description="Access and manage your saved professional documents and AI-generated CVs."
                canonical="/dashboard"
            />

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-24">
                <div className="space-y-14">

                    {/* ── Header ── */}
                    <motion.div {...fadeUp(0)} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
                        <div className="space-y-2">
                            <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">{getGreeting()}</p>
                            <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-slate-900 leading-tight">
                                {username}'s <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500">Workspace</span>
                            </h1>
                            <p className="text-slate-500 font-medium">
                                {cvs.length} saved resume{cvs.length !== 1 ? 's' : ''} · All data encrypted in transit
                            </p>
                        </div>

                        <button
                            onClick={() => { useCVStore.getState().clearData(); router.push('/cv-builder'); }}
                            className="self-start sm:self-auto inline-flex items-center gap-2.5 px-7 py-4 bg-slate-900 hover:bg-emerald-600 text-white text-sm font-black uppercase tracking-wider rounded-2xl transition-all shadow-lg shadow-slate-900/10 active:scale-95"
                        >
                            <Plus size={18} />
                            New CV
                        </button>
                    </motion.div>



                    {/* ── Quick Tools ── */}
                    <motion.div {...fadeUp(0.1)} className="space-y-5">
                        <div className="flex items-center gap-3">
                            <h2 className="text-xs font-black text-slate-400 uppercase tracking-[0.25em]">Quick Tools</h2>
                            <div className="flex-1 h-px bg-slate-200" />
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                            {QUICK_TOOLS.map((tool) => {
                                const c = COLOR_TOOL[tool.color];
                                const Icon = tool.icon;
                                return (
                                    <Link
                                        key={tool.label}
                                        href={tool.to}
                                        className="group bg-white border border-slate-100 hover:border-slate-200 rounded-[1.75rem] p-6 shadow-sm hover:shadow-md transition-all flex flex-col gap-4"
                                    >
                                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ring-1 transition-all group-hover:scale-110 ${c.bg} ${c.ring}`}>
                                            <Icon size={22} className={c.icon} />
                                        </div>
                                        <div>
                                            <p className="text-sm font-black text-slate-900">{tool.label}</p>
                                            <p className="text-xs text-slate-400 font-medium mt-0.5">{tool.desc}</p>
                                        </div>
                                    </Link>
                                );
                            })}
                        </div>
                    </motion.div>

                    {/* ── Saved CVs ── */}
                    <motion.div {...fadeUp(0.15)} className="space-y-5">
                        <div className="flex items-center gap-3">
                            <h2 className="text-xs font-black text-slate-400 uppercase tracking-[0.25em]">Saved Resumes</h2>
                            <div className="flex-1 h-px bg-slate-200" />
                            {cvs.length > 0 && (
                                <span className="px-3 py-1 bg-emerald-50 text-emerald-700 text-[11px] font-black rounded-full border border-emerald-100">
                                    {cvs.length} total
                                </span>
                            )}
                        </div>

                        {loading ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                {[1, 2, 3, 4].map(i => (
                                    <div key={i} className="h-44 bg-white rounded-3xl border border-slate-100 animate-pulse" />
                                ))}
                            </div>
                        ) : cvs.length > 0 ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                <AnimatePresence>
                                    {cvs.map((cv, i) => (
                                        <motion.div
                                            key={cv.id}
                                            layout
                                            initial={{ opacity: 0, y: 12 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, scale: 0.96 }}
                                            transition={{ delay: i * 0.04 }}
                                            className="group bg-white border border-slate-100 hover:border-emerald-200 hover:shadow-md rounded-3xl p-6 cursor-pointer transition-all"
                                            onClick={() => handleEditCV(cv.id)}
                                        >
                                            <div className="flex items-start gap-5">
                                                <div className="w-14 h-14 bg-emerald-50 ring-1 ring-emerald-100 rounded-2xl flex items-center justify-center shrink-0">
                                                    <FileText size={24} className="text-emerald-600" />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="font-black text-slate-900 text-base truncate">{cv.filename}</p>
                                                    <div className="flex items-center gap-2 mt-2 flex-wrap">
                                                        <span className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400">
                                                            <Clock size={11} /> {formatDate(cv.updated_at)}
                                                        </span>
                                                        {cv.type && (
                                                            <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-100 text-[10px] font-black text-emerald-600 uppercase tracking-wider">
                                                                {cv.type}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                                <div className="opacity-0 group-hover:opacity-100 transition-all text-emerald-500">
                                                    <ArrowUpRight size={20} />
                                                </div>
                                            </div>

                                            <div className="mt-5 pt-4 border-t border-slate-50 flex items-center justify-between">
                                                <div className="flex items-center gap-1">
                                                    <button
                                                        onClick={e => handleDownloadCV(e, cv.id, cv.filename)}
                                                        title="Download"
                                                        className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 transition-all"
                                                    >
                                                        <Download size={16} />
                                                    </button>
                                                    <button
                                                        onClick={e => { e.stopPropagation(); handleEditCV(cv.id); }}
                                                        title="AI Optimize"
                                                        className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-all"
                                                    >
                                                        <Wand2 size={16} />
                                                    </button>
                                                    <button
                                                        onClick={e => { e.stopPropagation(); deleteCV(cv.id); }}
                                                        disabled={deleting === cv.id}
                                                        title="Delete"
                                                        className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-300 hover:text-rose-500 hover:bg-rose-50 transition-all"
                                                    >
                                                        {deleting === cv.id ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={16} />}
                                                    </button>
                                                </div>
                                                <span className="text-[11px] font-black text-emerald-600 uppercase tracking-widest opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-all">
                                                    Edit <ChevronRight size={12} />
                                                </span>
                                            </div>
                                        </motion.div>
                                    ))}
                                </AnimatePresence>
                            </div>
                        ) : (
                            <div className="bg-white border-2 border-dashed border-slate-200 rounded-3xl p-16 text-center">
                                <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center mx-auto mb-6 ring-1 ring-slate-100">
                                    <FileText size={36} className="text-slate-300" />
                                </div>
                                <h3 className="text-2xl font-black text-slate-900 mb-3">No resumes yet</h3>
                                <p className="text-slate-400 font-medium mb-8 max-w-sm mx-auto">
                                    Create your first AI-powered CV in under 5 minutes. No design skills needed.
                                </p>
                                <button
                                    onClick={() => { useCVStore.getState().clearData(); router.push('/cv-builder'); }}
                                    className="inline-flex items-center gap-2.5 px-8 py-4 bg-slate-900 hover:bg-emerald-600 text-white text-sm font-black uppercase tracking-wider rounded-2xl transition-all active:scale-95"
                                >
                                    <Plus size={18} /> Create my first CV
                                </button>
                            </div>
                        )}
                    </motion.div>

                </div>
            </main>
        </div>
    );
};

export default Dashboard;
