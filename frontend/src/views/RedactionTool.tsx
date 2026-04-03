"use client";
import React, { useState, useCallback, Suspense } from 'react';
import dynamic from 'next/dynamic';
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
    X,
    Eye,
    ChevronDown,
    AlertCircle,
    Lock
} from 'lucide-react';
import SEO from '../components/SEO';
import { API_URL } from '../config';
import { useDropzone } from 'react-dropzone';
import { cn } from '../lib/utils';
import { useAuth } from '../context/AuthContext';

// Lazy load heavy components
const FAQ = dynamic(() => import('../components/FAQ'), { ssr: false, loading: () => <div className="py-10 flex justify-center"><Loader2 className="animate-spin text-slate-200" /></div> });
const AuthPromptModal = dynamic(() => import('../components/AuthPromptModal').then(mod => mod.AuthPromptModal), { ssr: false });

const FREE_FILE_LIMIT = 2;

interface RedactionCategory {
    id: string;
    name: string;
    icon: React.ReactNode;
}

const CATEGORIES: RedactionCategory[] = [
    { id: 'EMAIL', name: 'Emails', icon: <Mail size={14} /> },
    { id: 'PHONE', name: 'Phone #', icon: <Phone size={14} /> },
    { id: 'SSN', name: 'SSN / IDs', icon: <Hash size={14} /> },
    { id: 'CREDIT_CARD', name: 'Cards', icon: <CreditCard size={14} /> },
    { id: 'DATE_OF_BIRTH', name: 'DOB', icon: <Calendar size={14} /> },
    { id: 'IP_ADDRESS', name: 'IP Addr', icon: <Globe size={14} /> },
];

interface FileState {
    id: string;
    file: File;
    status: 'idle' | 'processing' | 'completed' | 'error';
    redactedUrl: string | null;
    error: string | null;
}

export const RedactionTool: React.FC = () => {
    const { isAuthenticated } = useAuth();
    const [files, setFiles] = useState<FileState[]>([]);
    const [activeCategories, setActiveCategories] = useState<string[]>(['EMAIL', 'PHONE', 'SSN']);
    const [previewFile, setPreviewFile] = useState<FileState | null>(null);
    const [isGlobalProcessing, setIsGlobalProcessing] = useState(false);
    const [showCategories, setShowCategories] = useState(true);
    const [showAuthModal, setShowAuthModal] = useState(false);
    const [processCount, setProcessCount] = useState(0);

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

        if (newFiles.length === 0) return;

        if (!isAuthenticated) {
            const totalAfter = processCount + newFiles.length;
            if (totalAfter > FREE_FILE_LIMIT) { setShowAuthModal(true); return; }
            setProcessCount(totalAfter);
        }
        setFiles(prev => [...prev, ...newFiles]);
    }, [isAuthenticated, processCount]);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: { 'application/pdf': ['.pdf'] }
    });

    const toggleCategory = (id: string) => {
        setActiveCategories(prev => prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]);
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
            const response = await fetch(`${API_URL}/redact`, { method: 'POST', body: formData });
            const contentType = response.headers.get("content-type");
            if (!response.ok) {
                if (contentType?.includes("application/json")) {
                    const errData = await response.json();
                    throw new Error(errData.detail || 'Redaction failed');
                } else { throw new Error(`Server error ${response.status}`); }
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

    const completedCount = files.filter(f => f.status === 'completed').length;
    const hasUnprocessed = files.some(f => f.status === 'idle' || f.status === 'error');

    const faqs = [
        { q: "How does the AI redact my data?", a: "Our AI model identifies sensitive patterns (emails, SSNs, credit cards) and places permanent black rectangles over them, ensuring the underlying text is physically removed." },
        { q: "Is the redaction truly permanent?", a: "Yes. Brain Half physically removes the text from the PDF's internal structure. The underlying data is destroyed." },
        { q: "Is my original file safe?", a: "Absolutely. We process the redaction on a copy. Your original file remains untouched on your device." }
    ];

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 selection:bg-emerald-100 selection:text-emerald-900 overflow-x-hidden relative">
            <SEO title="AI PDF Redaction" description="Permanently remove sensitive data from your PDFs with AI." canonical="/redaction-tool" />

            <div className="fixed inset-0 z-0 pointer-events-none opacity-40">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-100/20 rounded-full blur-[120px]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[35%] h-[35%] bg-blue-100/20 rounded-full blur-[120px]" />
            </div>

            <div className="relative z-10 w-full max-w-2xl mx-auto px-4 sm:px-6 pt-24 sm:pt-32 pb-24">
                <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
                    <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-2">
                        PDF <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500">Redactor</span>
                    </h1>
                    <p className="text-base text-slate-400 font-medium max-w-md mx-auto italic">Permanent, destructive redaction for total privacy.</p>
                </motion.div>

                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-6">
                    <button onClick={() => setShowCategories(!showCategories)} className="flex items-center gap-2 text-sm font-black text-slate-500 mb-3 hover:text-slate-900 transition-colors uppercase tracking-widest">
                        <Shield size={14} className="text-emerald-500" /> What to hide <ChevronDown size={14} className={cn("transition-transform", showCategories && "rotate-180")} />
                    </button>
                    <AnimatePresence>
                        {showCategories && (
                            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="flex flex-wrap gap-2 pb-2">
                                {CATEGORIES.map(cat => {
                                    const active = activeCategories.includes(cat.id);
                                    return (
                                        <button key={cat.id} onClick={() => toggleCategory(cat.id)} className={cn("inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-black transition-all border", active ? "bg-slate-900 border-slate-900 text-white shadow-lg" : "bg-white border-slate-100 text-slate-400 hover:border-slate-300")}>
                                            {cat.icon} {cat.name}
                                        </button>
                                    );
                                })}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </motion.div>

                <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                    <div {...getRootProps()} className={cn("group relative bg-slate-200/40 backdrop-blur-xl rounded-2xl border-2 border-dashed transition-all duration-300 cursor-pointer p-8 text-center", isDragActive ? "border-emerald-500 bg-emerald-50/70" : "border-slate-200 hover:border-emerald-400")}>
                        <input {...getInputProps()} />
                        <div className="flex flex-col items-center gap-3">
                            <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center group-hover:scale-105 transition-transform"><ShieldAlert className="w-5 h-5 text-emerald-500" /></div>
                            <h3 className="text-base font-bold text-slate-800">Drop PDFs here or tap to browse</h3>
                        </div>
                    </div>
                </motion.div>

                <AnimatePresence>
                    {files.length > 0 && (
                        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mt-6 space-y-3">
                            <div className="flex items-center justify-between px-1">
                                <span className="text-xs font-black text-slate-400 uppercase tracking-widest">{completedCount}/{files.length} READY</span>
                                <button onClick={() => setFiles([])} className="text-xs font-black text-red-400 hover:text-red-500 transition-colors uppercase tracking-widest">CLEAR ALL</button>
                            </div>

                            <div className="space-y-2">
                                {files.map((f) => (
                                    <div key={f.id} className="bg-white/70 backdrop-blur-md rounded-2xl p-4 flex items-center gap-3 border border-slate-100/80 shadow-sm">
                                        <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center shrink-0", f.status === 'completed' ? "bg-emerald-50 text-emerald-500" : "bg-slate-50 text-slate-400")}>
                                           {f.status === 'completed' ? <CheckCircle2 size={20} /> : f.status === 'processing' ? <Loader2 size={20} className="animate-spin" /> : <FileText size={20} />}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="font-bold text-slate-800 text-sm truncate">{f.file.name}</p>
                                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-0.5">{f.status}</p>
                                        </div>
                                        <div className="flex items-center gap-1 shrink-0">
                                            {f.status === 'completed' && <button onClick={() => downloadFile(f)} className="p-2 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition-all"><Download size={16} /></button>}
                                            <button onClick={() => removeFile(f.id)} className="p-2 rounded-lg text-slate-300 hover:text-red-500 transition-all"><X size={16} /></button>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <button onClick={redactAll} disabled={isGlobalProcessing || !hasUnprocessed} className={cn("w-full py-5 rounded-2xl font-black text-lg transition-all active:scale-[0.98] flex items-center justify-center gap-3", isGlobalProcessing || !hasUnprocessed ? "bg-slate-100 text-slate-400" : "bg-slate-900 text-white shadow-xl shadow-slate-200")}>
                                {isGlobalProcessing ? <Loader2 size={20} className="animate-spin" /> : <ShieldCheck size={20} />}
                                {isGlobalProcessing ? 'PROCESSING...' : 'REDACT ALL'}
                            </button>
                        </motion.div>
                    )}
                </AnimatePresence>

                <Suspense fallback={null}><FAQ items={faqs} /></Suspense>
            </div>
            <AuthPromptModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} title="Free Limit Reached" description={`Guests can redact ${FREE_FILE_LIMIT} files. Sign in for global access.`} />
        </div>
    );
};

export default RedactionTool;