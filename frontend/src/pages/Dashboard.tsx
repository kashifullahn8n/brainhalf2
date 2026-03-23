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
import axios from '../lib/axios';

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
                const res = await axios.get(`cv/list`);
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
            await axios.delete(`cv/${id}`);
            setCvs(prev => prev.filter(c => c.id !== id));
        } catch { /* silent */ }
        finally { setDeleting(null); }
    };

    const handleEditCV = async (id: string) => {
        setLoading(true);
        try {
            const res = await axios.get(`cv/load?cv_id=${id}`);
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
            const res = await axios.get(`download?cv_id=${id}`, {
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

    const username = user?.first_name || user?.email?.split('@')[0] || 'Professional';

    /* ── render ── */
    return (
        <div className=\"min-h-screen bg-slate-50 text-slate-900 pb-24 font-sans relative overflow-hidden\">
            <SEO
                title=\"Dashboard\"
                description=\"Access and manage your saved professional documents and AI-generated CVs.\"
                canonical=\"/dashboard\"
            />

            {/* Background Blobs */}
            <div className=\"fixed inset-0 pointer-events-none z-0\">
                <motion.div
                    animate={{ y: [0, 20, 0], x: [0, 10, 0] }}
                    transition={{ duration: 15, repeat: Infinity, ease: \"linear\" }}
                    className=\"absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-emerald-100/30 rounded-full blur-[120px]\"
                />
                <motion.div
                    animate={{ y: [0, -20, 0], x: [0, -10, 0] }}
                    transition={{ duration: 18, repeat: Infinity, ease: \"linear\" }}
                    className=\"absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-100/30 rounded-full blur-[120px]\"
                />
                <div className=\"absolute inset-0\" style={{
                    backgroundImage: `radial-gradient(circle at 1px 1px, rgba(15,23,42,0.025) 1px, transparent 0)`,
                    backgroundSize: '32px 32px',
                }} />
            </div>

            {/* ── Content ── */}
            <main className=\"relative z-10 max-w-6xl mx-auto px-6 py-12 sm:py-24\">
                <div className=\"space-y-20\">
                    {/* Welcome Header */}
                    <div className=\"flex flex-col sm:flex-row sm:items-end justify-between gap-8\">
                        <div className=\"space-y-6\">
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className=\"inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-700 text-[10px] font-black uppercase tracking-widest\"
                            >
                                <Sparkles size={12} />
                                Welcome back, {username}
                            </motion.div>
                            <h1 className=\"text-5xl sm:text-7xl font-black tracking-tighter text-slate-900 leading-[0.9]\">
                                Your Professional <br />
                                <span className=\"text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500\">Library</span>
                            </h1>
                        </div>

                        <button
                            onClick={() => {
                                useCVStore.getState().clearData();
                                navigate('/cv-builder');
                            }}
                            className=\"flex items-center gap-3 px-8 py-4.5 bg-slate-900 hover:bg-black text-white text-sm font-black uppercase tracking-widest rounded-2xl transition-all shadow-2xl shadow-slate-200 active:scale-95\"
                        >
                            <Plus size={20} /> Create New CV
                        </button>
                    </div>

                    {/* Quick Tools Grid */}
                    <div className=\"grid grid-cols-2 md:grid-cols-5 gap-5\">
                        {QUICK_TOOLS.map((tool, i) => (
                            <Link
                                key={tool.label}
                                to={tool.to}
                                className=\"group p-6 bg-white/40 backdrop-blur-xl border border-white/20 rounded-[2rem] shadow-2xl shadow-slate-200/10 hover:shadow-emerald-500/10 hover:border-emerald-200 transition-all flex flex-col items-center text-center gap-4\"
                            >
                                <div className=\"w-12 h-12 rounded-2xl bg-emerald-50/50 border border-emerald-100/50 flex items-center justify-center text-emerald-600 group-hover:scale-110 transition-transform\">
                                    {tool.icon}
                                </div>
                                <span className=\"text-[10px] font-black text-slate-500 uppercase tracking-widest\">{tool.label}</span>
                            </Link>
                        ))}
                    </div>

                    {/* CV section */}
                    <div className=\"space-y-10\">
                        <div className=\"flex items-center gap-4\">
                            <div className=\"w-2 h-8 bg-emerald-500 rounded-full shadow-lg shadow-emerald-500/20\" />
                            <h2 className=\"text-sm font-black text-slate-400 uppercase tracking-[0.3em]\">Saved Resumes</h2>
                            <div className=\"flex-1 h-px bg-slate-200/50\" />
                        </div>

                        {loading ? (
                            <div className=\"grid grid-cols-1 sm:grid-cols-2 gap-8\">
                                {[1, 2, 3, 4].map(i => (
                                    <div key={i} className=\"h-48 bg-white/40 backdrop-blur-xl border border-white/20 rounded-[2.5rem] animate-pulse\" />
                                ))}
                            </div>
                        ) : cvs.length > 0 ? (
                            <div className=\"grid grid-cols-1 sm:grid-cols-2 gap-8\">
                                {cvs.map((cv, i) => (
                                    <motion.div
                                        key={cv.id}
                                        {...fadeUp(0.1 + i * 0.05)}
                                        className=\"group p-8 bg-white/40 backdrop-blur-2xl border border-white/20 hover:border-emerald-300 shadow-2xl shadow-emerald-500/5 rounded-[2.5rem] transition-all cursor-pointer relative overflow-hidden\"
                                        onClick={() => handleEditCV(cv.id)}
                                    >
                                        <div className=\"absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full -mr-16 -mt-16 blur-3xl group-hover:bg-emerald-500/10 transition-all\" />

                                        <div className=\"flex items-start gap-6\">
                                            <div className=\"w-16 h-16 rounded-[1.25rem] bg-gradient-to-br from-white to-emerald-50/50 border border-emerald-100 flex items-center justify-center shrink-0 shadow-lg shadow-emerald-500/5\">
                                                <FileText size={28} className=\"text-emerald-600\" />
                                            </div>

                                            <div className=\"flex-1 min-w-0\">
                                                <p className=\"text-xl font-black text-slate-900 truncate tracking-tight mb-3\">{cv.filename}</p>
                                                <div className=\"flex flex-wrap gap-2.5\">
                                                    <div className=\"flex items-center gap-2 px-3 py-1.5 bg-white/50 backdrop-blur-sm border border-slate-100 rounded-xl\">
                                                        <Clock size={12} className=\"text-slate-400\" />
                                                        <span className=\"text-[11px] font-bold text-slate-500 uppercase tracking-wide\">{formatDate(cv.updated_at)}</span>
                                                    </div>
                                                    {cv.type && (
                                                        <span className=\"px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-100 text-[11px] font-black text-emerald-600 uppercase tracking-widest\">
                                                            {cv.type}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        <div className=\"mt-10 pt-6 border-t border-slate-100/50 flex items-center justify-between\">
                                            <div className=\"flex items-center gap-2\">
                                                <button
                                                    onClick={e => handleDownloadCV(e, cv.id, cv.filename)}
                                                    className=\"w-11 h-11 rounded-2xl flex items-center justify-center text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 transition-all\"
                                                    title=\"Download JSON\"
                                                >
                                                    <Download size={18} />
                                                </button>
                                                <button
                                                    onClick={e => handleOptimizeCV(e, cv.id)}
                                                    className=\"w-11 h-11 rounded-2xl flex items-center justify-center text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-all\"
                                                    title=\"AI Optimize\"
                                                >
                                                    <Wand2 size={18} />
                                                </button>
                                                <button
                                                    onClick={e => { e.stopPropagation(); deleteCV(cv.id); }}
                                                    disabled={deleting === cv.id}
                                                    className=\"w-11 h-11 rounded-2xl flex items-center justify-center text-slate-300 hover:text-red-500 hover:bg-red-50 transition-all\"
                                                    title=\"Delete\"
                                                >
                                                    {deleting === cv.id ? <Loader2 size={16} className=\"animate-spin\" /> : <Trash2 size={18} />}
                                                </button>
                                            </div>

                                            <div className=\"flex items-center gap-2 text-[11px] font-black text-emerald-600 uppercase tracking-[0.2em] opacity-0 group-hover:opacity-100 transition-all translate-x-3 group-hover:translate-x-0\">
                                                Edit Resume <ChevronRight size={14} />
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        ) : (
                            <div className=\"bg-white/40 backdrop-blur-xl border-2 border-dashed border-slate-200 rounded-[3rem] p-24 text-center shadow-2xl shadow-slate-200/10\">
                                <div className=\"w-28 h-28 bg-white rounded-[2.5rem] flex items-center justify-center mx-auto mb-10 shadow-2xl shadow-slate-200/50 border border-slate-50\">
                                    <FileText size={48} className=\"text-slate-200\" />
                                </div>
                                <h3 className=\"text-3xl font-black text-slate-900 mb-4 tracking-tight\">Your library is empty</h3>
                                <p className=\"text-lg text-slate-400 mb-12 leading-relaxed max-w-md mx-auto font-medium\">
                                    Start building your professional presence using our premium AI-powered document tools.
                                </p>
                                <button
                                    onClick={() => {
                                        useCVStore.getState().clearData();
                                        navigate('/cv-builder');
                                    }}
                                    className=\"inline-flex items-center gap-3 px-12 py-5 bg-slate-900 hover:bg-black text-white text-sm font-black uppercase tracking-widest rounded-2xl transition-all shadow-2xl shadow-slate-200 active:scale-95\"
                                >
                                    <Plus size={22} /> Create your first CV
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
        </div>
    );
};

export default Dashboard;
