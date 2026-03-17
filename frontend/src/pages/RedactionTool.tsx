import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Shield,
    ShieldCheck,
    ShieldAlert,
    FileText,
    Download,
    Loader2,
    Trash2,
    CheckCircle2,
    Mail,
    Phone,
    CreditCard,
    Hash,
    Calendar,
    Globe,
    Upload,
    X,
    Eye,
    Search,
    SlidersHorizontal,
} from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { API_URL } from '../config';
import { useDropzone } from 'react-dropzone';

interface RedactionCategory {
    id: string;
    name: string;
    icon: React.ReactNode;
    color: string;
    bg: string;
}

const CATEGORIES: RedactionCategory[] = [
    { id: 'EMAIL', name: 'Email Addresses', icon: <Mail size={14} />, color: 'text-blue-600', bg: 'bg-blue-50' },
    { id: 'PHONE', name: 'Phone Numbers', icon: <Phone size={14} />, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { id: 'SSN', name: 'SSN / IDs', icon: <Hash size={14} />, color: 'text-rose-600', bg: 'bg-rose-50' },
    { id: 'CREDIT_CARD', name: 'Credit Cards', icon: <CreditCard size={14} />, color: 'text-amber-600', bg: 'bg-amber-50' },
    { id: 'DATE_OF_BIRTH', name: 'Dates of Birth', icon: <Calendar size={14} />, color: 'text-purple-600', bg: 'bg-purple-50' },
    { id: 'IP_ADDRESS', name: 'IP Addresses', icon: <Globe size={14} />, color: 'text-cyan-600', bg: 'bg-cyan-50' },
];

interface FileState {
    id: string;
    file: File;
    status: 'idle' | 'processing' | 'completed' | 'error';
    redactedUrl: string | null;
    error: string | null;
}

export const RedactionTool: React.FC = () => {
    const [files, setFiles] = useState<FileState[]>([]);
    const [activeCategories, setActiveCategories] = useState<string[]>(['EMAIL', 'PHONE', 'SSN']);
    const [previewFile, setPreviewFile] = useState<FileState | null>(null);
    const [isGlobalProcessing, setIsGlobalProcessing] = useState(false);
    const [filterOpen, setFilterOpen] = useState(false);

    const onDrop = useCallback((acceptedFiles: File[]) => {
        const newFiles = acceptedFiles
            .filter(file => file.type === 'application/pdf')
            .map(file => ({
                id: Math.random().toString(36).substring(7),
                file,
                status: 'idle' as const,
                redactedUrl: null,
                error: null
            }));
        setFiles(prev => [...prev, ...newFiles]);
    }, []);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: { 'application/pdf': ['.pdf'] }
    });

    const toggleCategory = (id: string) => {
        setActiveCategories(prev =>
            prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
        );
    };

    const removeFile = (id: string) => {
        setFiles(prev => prev.filter(f => f.id !== id));
        if (previewFile?.id === id) setPreviewFile(null);
    };

    const redactFile = async (fileState: FileState) => {
        if (fileState.status === 'processing') return;
        setFiles(prev => prev.map(f => f.id === fileState.id ? { ...f, status: 'processing', error: null } : f));
        const formData = new FormData();
        formData.append('file', fileState.file);
        formData.append('categories', activeCategories.join(','));
        try {
            const response = await fetch(`${API_URL}/api/redact`, { method: 'POST', body: formData });
            const contentType = response.headers.get("content-type");
            if (!response.ok) {
                if (contentType?.includes("application/json")) {
                    const errData = await response.json();
                    throw new Error(errData.detail || 'Redaction failed');
                } else {
                    throw new Error(`Server returned ${response.status}: ${response.statusText}.`);
                }
            }
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            setFiles(prev => prev.map(f => f.id === fileState.id ? { ...f, status: 'completed', redactedUrl: url } : f));
        } catch (err: any) {
            setFiles(prev => prev.map(f => f.id === fileState.id ? { ...f, status: 'error', error: err.message || 'Error occurred' } : f));
        }
    };

    const redactAll = async () => {
        setIsGlobalProcessing(true);
        const idleFiles = files.filter(f => f.status === 'idle' || f.status === 'error');
        for (const f of idleFiles) await redactFile(f);
        setIsGlobalProcessing(false);
    };

    const downloadFile = (fileState: FileState) => {
        if (!fileState.redactedUrl) return;
        const link = document.createElement('a');
        link.href = fileState.redactedUrl;
        link.setAttribute('download', fileState.file.name.replace('.pdf', '_redacted.pdf'));
        document.body.appendChild(link);
        link.click();
        link.parentNode?.removeChild(link);
    };

    const activeCat = CATEGORIES.filter(c => activeCategories.includes(c.id));

    return (
        <div className="min-h-screen bg-[#f4f6f9] text-slate-900">
            <Helmet>
                <title>Smart PDF Redactor | Brain Half</title>
                <meta name="description" content="Securely redact sensitive information from PDF documents." />
            </Helmet>

            {/* ── Sticky Header ── */}
            <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 bg-emerald-600 rounded-xl flex items-center justify-center shrink-0">
                            <ShieldCheck className="w-4 h-4 text-white" />
                        </div>
                        <span className="font-black text-slate-900 text-base sm:text-lg truncate">
                            PDF <span className="text-emerald-600">Redactor</span>
                        </span>
                    </div>

                    <div className="flex items-center gap-2">
                        <span className="hidden sm:flex items-center gap-1.5 text-xs font-semibold text-slate-500 bg-slate-100 px-3 py-1.5 rounded-full">
                            <Search size={11} />
                            {activeCategories.length} active scans
                        </span>
                        {/* Mobile filter button */}
                        <button
                            onClick={() => setFilterOpen(v => !v)}
                            className="lg:hidden flex items-center gap-1.5 px-3 py-2 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold rounded-xl"
                        >
                            <SlidersHorizontal size={14} />
                            Filters
                            <span className="w-4 h-4 bg-emerald-600 text-white text-[10px] rounded-full flex items-center justify-center font-black">
                                {activeCategories.length}
                            </span>
                        </button>
                    </div>
                </div>
            </header>

            {/* ── Mobile Filter Bottom Sheet ── */}
            <AnimatePresence>
                {filterOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                            onClick={() => setFilterOpen(false)}
                            className="fixed inset-0 bg-slate-900/30 z-40 lg:hidden"
                        />
                        <motion.div
                            initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
                            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
                            className="fixed bottom-0 inset-x-0 z-50 lg:hidden bg-white rounded-t-3xl p-5 shadow-2xl"
                        >
                            <div className="w-10 h-1 bg-slate-200 rounded-full mx-auto mb-5" />
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest">Scan Criteria</h3>
                                <button onClick={() => setFilterOpen(false)} className="p-1 rounded-lg text-slate-400 hover:bg-slate-100">
                                    <X size={16} />
                                </button>
                            </div>
                            <div className="grid grid-cols-2 gap-2 mb-4">
                                {CATEGORIES.map(cat => {
                                    const active = activeCategories.includes(cat.id);
                                    return (
                                        <button
                                            key={cat.id}
                                            onClick={() => toggleCategory(cat.id)}
                                            className={`flex items-center gap-2 px-3 py-3 rounded-2xl border text-left transition-all ${active ? `${cat.bg} ${cat.color} border-transparent` : 'bg-white border-slate-200 text-slate-400'}`}
                                        >
                                            <span className={`shrink-0 ${active ? cat.color : 'text-slate-300'}`}>{cat.icon}</span>
                                            <span className="text-xs font-bold leading-tight flex-1">{cat.name}</span>
                                            {active && <CheckCircle2 size={12} className="shrink-0" />}
                                        </button>
                                    );
                                })}
                            </div>
                            <button
                                onClick={() => setFilterOpen(false)}
                                className="w-full py-3 bg-emerald-600 text-white font-bold text-sm rounded-2xl hover:bg-emerald-700 transition-all"
                            >
                                Apply — {activeCategories.length} selected
                            </button>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            <main className="max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-start">

                    {/* ── Desktop Sidebar ── */}
                    <aside className="hidden lg:block lg:col-span-3 sticky top-20 space-y-4">
                        <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-200">
                            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-1.5">
                                <Search size={12} /> Scan Criteria
                            </h3>
                            <div className="space-y-1.5">
                                {CATEGORIES.map(cat => {
                                    const active = activeCategories.includes(cat.id);
                                    return (
                                        <button
                                            key={cat.id}
                                            onClick={() => toggleCategory(cat.id)}
                                            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl border transition-all ${active ? `${cat.bg} ${cat.color} border-transparent` : 'bg-white border-slate-100 text-slate-400 hover:border-slate-200'}`}
                                        >
                                            <span className={`shrink-0 ${active ? cat.color : 'text-slate-300'}`}>{cat.icon}</span>
                                            <span className="flex-1 text-xs font-bold text-left truncate">{cat.name}</span>
                                            {active && <CheckCircle2 size={13} className="shrink-0" />}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="bg-slate-900 rounded-3xl p-5 text-white">
                            <Shield className="w-5 h-5 text-emerald-400 mb-3" />
                            <h4 className="font-bold text-sm mb-1.5">Zero Storage Policy</h4>
                            <p className="text-xs text-slate-400 leading-relaxed">
                                Files are never stored. Bytes are overwritten and discarded immediately after processing.
                            </p>
                        </div>
                    </aside>

                    {/* ── Main Content ── */}
                    <div className="lg:col-span-9 space-y-4">

                        {/* Active filter chips on mobile */}
                        {activeCat.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 lg:hidden">
                                {activeCat.map(cat => (
                                    <span key={cat.id} className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold ${cat.bg} ${cat.color}`}>
                                        {cat.icon}{cat.name}
                                    </span>
                                ))}
                            </div>
                        )}

                        {/* Dropzone */}
                        <div
                            {...getRootProps()}
                            className={`bg-white border-2 border-dashed rounded-3xl p-8 sm:p-12 text-center cursor-pointer transition-all ${isDragActive ? 'border-emerald-400 bg-emerald-50/40' : 'border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/20'}`}
                        >
                            <input {...getInputProps()} />
                            <div className="flex flex-col items-center gap-3 max-w-xs mx-auto">
                                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all ${isDragActive ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-400'}`}>
                                    <Upload size={26} />
                                </div>
                                <div>
                                    <p className="font-bold text-slate-800">Upload PDF Documents</p>
                                    <p className="text-slate-400 text-sm mt-0.5">Drag & drop or tap to select</p>
                                </div>
                                <span className="text-[10px] text-slate-300 font-semibold uppercase tracking-widest">PDF files only</span>
                            </div>
                        </div>

                        {/* File Queue */}
                        {files.length > 0 && (
                            <div className="space-y-3">
                                {/* Queue header */}
                                <div className="flex items-center justify-between px-1">
                                    <span className="text-xs font-black text-slate-400 uppercase tracking-wider">
                                        Queue ({files.length})
                                    </span>
                                    <div className="flex items-center gap-1.5">
                                        <button
                                            onClick={() => setFiles([])}
                                            className="px-3 py-1.5 text-[11px] font-bold text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                                        >
                                            Clear all
                                        </button>
                                        <button
                                            onClick={redactAll}
                                            disabled={isGlobalProcessing || files.every(f => f.status === 'completed')}
                                            className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                                        >
                                            {isGlobalProcessing
                                                ? <Loader2 size={11} className="animate-spin" />
                                                : <ShieldCheck size={11} />}
                                            Process All
                                        </button>
                                    </div>
                                </div>

                                {/* File cards */}
                                <AnimatePresence>
                                    {files.map(f => (
                                        <motion.div
                                            key={f.id}
                                            initial={{ opacity: 0, y: 8 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, x: -16 }}
                                            className="bg-white border border-slate-200 rounded-2xl p-3 sm:p-4 shadow-sm"
                                        >
                                            <div className="flex items-center gap-3">
                                                {/* Status icon */}
                                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${f.status === 'completed' ? 'bg-emerald-50' : f.status === 'error' ? 'bg-red-50' : 'bg-slate-50'}`}>
                                                    {f.status === 'completed' && <ShieldCheck size={18} className="text-emerald-500" />}
                                                    {f.status === 'error' && <ShieldAlert size={18} className="text-red-400" />}
                                                    {f.status === 'processing' && <Loader2 size={18} className="text-emerald-500 animate-spin" />}
                                                    {f.status === 'idle' && <FileText size={18} className="text-slate-400" />}
                                                </div>

                                                {/* File info */}
                                                <div className="flex-1 min-w-0">
                                                    <p className="font-bold text-slate-900 text-sm truncate">{f.file.name}</p>
                                                    <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                                                        <span className="text-[11px] text-slate-400">{(f.file.size / 1024 / 1024).toFixed(2)} MB</span>
                                                        {f.status === 'idle' && <span className="text-[11px] text-slate-400">Ready</span>}
                                                        {f.status === 'processing' && <span className="text-[11px] font-semibold text-emerald-600">Sanitizing…</span>}
                                                        {f.status === 'completed' && <span className="text-[11px] font-semibold text-emerald-600">✓ Redacted</span>}
                                                        {f.status === 'error' && <span className="text-[11px] font-semibold text-red-500 truncate max-w-[140px] sm:max-w-none">✕ {f.error}</span>}
                                                    </div>
                                                </div>

                                                {/* Actions — ALWAYS visible, sized for tap targets */}
                                                <div className="flex items-center gap-1 shrink-0">
                                                    <button
                                                        onClick={() => setPreviewFile(f)}
                                                        className="w-9 h-9 flex items-center justify-center rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-all"
                                                        title="Preview"
                                                    >
                                                        <Eye size={16} />
                                                    </button>

                                                    {f.status === 'completed' ? (
                                                        <button
                                                            onClick={() => downloadFile(f)}
                                                            className="w-9 h-9 flex items-center justify-center rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 transition-all"
                                                            title="Download"
                                                        >
                                                            <Download size={16} />
                                                        </button>
                                                    ) : (
                                                        <button
                                                            onClick={() => redactFile(f)}
                                                            disabled={f.status === 'processing'}
                                                            className="w-9 h-9 flex items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 hover:bg-emerald-100 disabled:opacity-40 transition-all"
                                                            title="Redact"
                                                        >
                                                            <ShieldAlert size={16} />
                                                        </button>
                                                    )}

                                                    <button
                                                        onClick={() => removeFile(f.id)}
                                                        className="w-9 h-9 flex items-center justify-center rounded-xl hover:bg-red-50 text-slate-300 hover:text-red-400 transition-all"
                                                        title="Remove"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </div>
                                        </motion.div>
                                    ))}
                                </AnimatePresence>
                            </div>
                        )}
                    </div>
                </div>
            </main>

            {/* ── PDF Preview Modal ── */}
            <AnimatePresence>
                {previewFile && (
                    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-6">
                        <motion.div
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                            onClick={() => setPreviewFile(null)}
                            className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 40 }}
                            className="relative bg-white w-full sm:max-w-4xl h-[90vh] sm:h-[88vh] rounded-t-3xl sm:rounded-3xl flex flex-col overflow-hidden shadow-2xl"
                        >
                            {/* Modal header */}
                            <div className="flex items-center gap-3 px-4 sm:px-6 py-4 border-b border-slate-100 shrink-0">
                                <div className="w-9 h-9 bg-emerald-50 rounded-xl flex items-center justify-center shrink-0">
                                    <FileText size={15} className="text-emerald-600" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="font-bold text-slate-900 text-sm truncate">{previewFile.file.name}</p>
                                    <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
                                        {previewFile.redactedUrl ? 'Sanitized Version' : 'Original Document'}
                                    </p>
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                    {previewFile.status === 'completed' && (
                                        <button
                                            onClick={() => downloadFile(previewFile)}
                                            className="flex items-center gap-1.5 px-3 py-2 bg-emerald-600 text-white text-xs font-bold rounded-xl hover:bg-emerald-700 transition-all"
                                        >
                                            <Download size={13} />
                                            <span className="hidden xs:inline">Download</span>
                                        </button>
                                    )}
                                    <button
                                        onClick={() => setPreviewFile(null)}
                                        className="w-9 h-9 flex items-center justify-center rounded-xl bg-slate-100 text-slate-500 hover:bg-slate-200 transition-all"
                                    >
                                        <X size={16} />
                                    </button>
                                </div>
                            </div>

                            {/* PDF frame */}
                            <div className="flex-1 bg-slate-100 p-3 sm:p-4 overflow-hidden">
                                <iframe
                                    src={previewFile.redactedUrl ?? URL.createObjectURL(previewFile.file)}
                                    className="w-full h-full rounded-2xl border border-slate-200 bg-white"
                                    title="PDF Preview"
                                />
                            </div>

                            {/* Modal footer */}
                            <div className="px-4 sm:px-6 py-3 border-t border-slate-100 flex items-center gap-2 shrink-0">
                                <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider ${previewFile.status === 'completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                                    {previewFile.status === 'completed' ? 'Redacted' : 'Original'}
                                </span>
                                {previewFile.status !== 'completed' && (
                                    <button
                                        onClick={() => { redactFile(previewFile); setPreviewFile(null); }}
                                        className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-xl hover:bg-emerald-100 transition-all"
                                    >
                                        <ShieldAlert size={12} /> Redact Now
                                    </button>
                                )}
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default RedactionTool;