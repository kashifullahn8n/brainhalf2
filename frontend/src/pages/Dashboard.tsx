import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    FileText, Bot, LogOut, ChevronRight, Clock,
    Trash2, Sparkles, Folder, LayoutTemplate,
    Library, Shield, Settings, Plus, User, Loader2, Download, Wand2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import useCVStore from '../store/useCVStore';
import { useNavigate, Link } from 'react-router-dom';
import SEO from '../components/SEO';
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
    { label: 'AI Assistant', icon: <Bot size={15} />, to: '/cv-builder/edit' },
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
    transition: { delay, duration: 0.4, ease: [0.22, 1, 0.36, 1] as any },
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
                const res = await axios.get(`${API_URL}/cv/list`, {
                    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
                });
                if (Array.isArray(res.data)) {
                    setCvs(res.data);
                } else {
                    setCvs([]);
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

    const handleEditCV = async (id: string) => {
        setLoading(true);
        try {
            const res = await axios.get(`${API_URL}/cv/load?cv_id=${id}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
            });
            if (res.data.content) {
                useCVStore.getState().setCVData(res.data.content);
                useCVStore.getState().setCVId(res.data.id);
                navigate('/cv-builder/edit');
            }
        } catch (e) {
            console.error("Failed to load CV", e);
        } finally {
            setLoading(false);
        }
    };

    const handleDownloadCV = async (e: React.MouseEvent, id: string, filename: string) => {
        e.stopPropagation();
        try {
            const res = await axios.get(`${API_URL}/download?cv_id=${id}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
                responseType: 'blob'
            });
            const url = window.URL.createObjectURL(new Blob([res.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `${filename}.json`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (e) {
            console.error("Download failed", e);
        }
    };

    const handleOptimizeCV = (e: React.MouseEvent, id: string) => {
        e.stopPropagation();
        handleEditCV(id); 
    };

    const username = user?.email?.split('@')[0] || 'User';
    const initials = username.slice(0, 2).toUpperCase();
    const memberSince = new Date(user?.created_at || Date.now())
        .toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });

    /* ── render ── */
    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 pb-20 font-sans">
            <SEO
                title="Library"
                description="Access and manage your saved professional documents and AI-generated CVs."
                canonical="/dashboard"
            />

            {/* ── Focused Content ── */}
            <main className="max-w-4xl mx-auto px-6 py-16">
                <div className="space-y-12">
                    <div className="flex flex-col gap-2">
                        <div className="flex items-center gap-3 mb-2">
                           <div className="w-1.5 h-8 bg-emerald-500 rounded-full" />
                           <h1 className="text-3xl font-black tracking-tight text-slate-900">Saved Files</h1>
                        </div>
                        <p className="text-sm font-bold text-slate-400">Manage and access your professional document collection.</p>
                    </div>
                    
                    {/* CV section */}
                    <motion.div {...fadeUp(0.1)}>
                        <div className="flex items-center justify-between mb-8">
                            <div className="flex items-center gap-2.5">
                                <div className="w-1.5 h-6 bg-emerald-500 rounded-full" />
                                <h2 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">My Resumes</h2>
                            </div>
                            <button
                                onClick={() => {
                                    useCVStore.getState().clearData();
                                    navigate('/cv-builder');
                                }}
                                className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-black uppercase tracking-widest rounded-xl transition-all shadow-lg shadow-emerald-500/20 active:scale-95"
                            >
                                <Plus size={14} /> NEW CV
                            </button>
                        </div>

                        {loading ? (
                            /* Skeleton */
                            <div className="space-y-4">
                                {[1, 2, 3].map(i => (
                                    <div key={i} className="h-24 bg-white/50 border border-slate-100 rounded-3xl animate-pulse" />
                                ))}
                            </div>
                        ) : cvs.length > 0 ? (
                            <div className="space-y-4">
                                {cvs.map((cv, i) => (
                                    <motion.div
                                        key={cv.id}
                                        {...fadeUp(0.1 + i * 0.05)}
                                        className="group relative flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-5 bg-white/80 backdrop-blur-xl border border-slate-200/60 hover:border-emerald-300 hover:shadow-[0_20px_40px_-12px_rgba(0,0,0,0.05)] rounded-[2rem] px-4 sm:px-6 py-4 sm:py-5 transition-all cursor-pointer"
                                        onClick={() => handleEditCV(cv.id)}
                                    >
                                        <div className="flex items-center gap-4 sm:gap-5 w-full sm:w-auto">
                                            {/* Icon */}
                                            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center shrink-0 group-hover:bg-emerald-50 group-hover:border-emerald-100 transition-colors">
                                                <FileText size={20} className="text-slate-400 sm:size-24 group-hover:text-emerald-500 transition-colors" />
                                            </div>

                                            {/* Info */}
                                            <div className="flex-1 min-w-0">
                                                <p className="text-base sm:text-lg font-black text-slate-900 truncate tracking-tight">{cv.filename}</p>
                                                <div className="flex items-center gap-2 sm:gap-3 mt-1 sm:mt-1.5 flex-wrap">
                                                    <div className="flex items-center gap-1.5 px-2 py-0.5 sm:px-2.5 sm:py-1 bg-slate-50 border border-slate-100 rounded-lg">
                                                        <Clock size={10} className="text-slate-400" />
                                                        <span className="text-[9px] sm:text-[10px] font-bold text-slate-500 uppercase tracking-wide">{formatDate(cv.updated_at)}</span>
                                                    </div>
                                                    {cv.type && (
                                                        <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg bg-emerald-50 border border-emerald-100 text-[9px] sm:text-[10px] font-black text-emerald-600 uppercase tracking-widest">
                                                            {cv.type}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Actions */}
                                        <div className="flex items-center gap-2 shrink-0 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-all sm:translate-x-4 group-hover:translate-x-0 w-full sm:w-auto justify-end pt-2 sm:pt-0 border-t sm:border-0 border-slate-50 mt-1 sm:mt-0">
                                            <button
                                                onClick={e => handleDownloadCV(e, cv.id, cv.filename)}
                                                className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 transition-all border border-transparent hover:border-emerald-100"
                                                title="Quick Download (JSON)"
                                            >
                                                <Download size={18} />
                                            </button>
                                            <button
                                                onClick={e => handleOptimizeCV(e, cv.id)}
                                                className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-all border border-transparent hover:border-blue-100"
                                                title="Optimize with AI"
                                            >
                                                <Wand2 size={18} />
                                            </button>
                                            <button
                                                onClick={e => { e.stopPropagation(); deleteCV(cv.id); }}
                                                disabled={deleting === cv.id}
                                                className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-300 hover:text-red-500 hover:bg-red-50 transition-all border border-transparent hover:border-red-100"
                                                title="Delete"
                                            >
                                                {deleting === cv.id ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={18} />}
                                            </button>
                                            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-slate-50 text-slate-300 group-hover:text-emerald-500 transition-all border border-slate-100">
                                                <ChevronRight size={20} />
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        ) : (
                            /* Empty state */
                            <div className="bg-white/50 border-2 border-dashed border-slate-200 rounded-[3rem] p-16 text-center">
                                <div className="w-24 h-24 bg-white rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-slate-200/50">
                                    <FileText size={40} className="text-slate-200" />
                                </div>
                                <h3 className="text-xl font-black text-slate-900 mb-2">No documents found</h3>
                                <p className="text-sm text-slate-400 mb-10 leading-relaxed max-w-sm mx-auto font-medium">
                                    Your secure library is empty. Start building your professional presence using our AI tools.
                                </p>
                                <button
                                    onClick={() => {
                                        useCVStore.getState().clearData();
                                        navigate('/cv-builder');
                                    }}
                                    className="inline-flex items-center gap-3 px-8 py-4 bg-slate-900 hover:bg-black text-white text-sm font-black uppercase tracking-widest rounded-2xl transition-all shadow-xl shadow-slate-200 active:scale-95"
                                >
                                    <Plus size={18} /> Create your first CV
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
