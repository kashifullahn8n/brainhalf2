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
    Plus,
    Lock,
    Zap,
    Files,
    FileSearch,
    EyeOff
} from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { API_URL } from '../config';
import { useDropzone } from 'react-dropzone';
import { cn } from '../lib/utils';

interface RedactionCategory {
    id: string;
    name: string;
    icon: React.ReactNode;
    color: string;
    bg: string;
}

const CATEGORIES: RedactionCategory[] = [
    { id: 'EMAIL', name: 'Email Addresses', icon: <Mail size={16} />, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { id: 'PHONE', name: 'Phone Numbers', icon: <Phone size={16} />, color: 'text-blue-600', bg: 'bg-blue-50' },
    { id: 'SSN', name: 'SSN / IDs', icon: <Hash size={16} />, color: 'text-purple-600', bg: 'bg-purple-50' },
    { id: 'CREDIT_CARD', name: 'Credit Cards', icon: <CreditCard size={16} />, color: 'text-amber-600', bg: 'bg-amber-50' },
    { id: 'DATE_OF_BIRTH', name: 'Dates of Birth', icon: <Calendar size={16} />, color: 'text-rose-600', bg: 'bg-rose-50' },
    { id: 'IP_ADDRESS', name: 'IP Addresses', icon: <Globe size={16} />, color: 'text-cyan-600', bg: 'bg-cyan-50' },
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

    return (
        <div className="min-h-screen bg-[#F3F4F4] text-slate-900 selection:bg-emerald-100 selection:text-emerald-900 overflow-x-hidden">
            <Helmet>
                <title>Smart PDF Redactor | Brain Half</title>
                <meta name="description" content="Securely redact sensitive information from PDF documents." />
                <link rel="canonical" href="https://brainhalf.com/redaction-tool" />
            </Helmet>

            {/* Background Effects */}
            <div className="fixed inset-0 z-0">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-100/30 rounded-full blur-[120px] animate-pulse" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-100/30 rounded-full blur-[120px] transition-all duration-1000" />
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] mix-blend-overlay" />
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
            </div>

            <div className="relative z-10 container mx-auto px-4 pt-16 pb-32">
                {/* Hero Section */}
                <div className="text-center mb-16 max-w-4xl mx-auto">

                    <motion.h1 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="text-4xl md:text-7xl font-black text-slate-900 tracking-tight mb-8 leading-[1.1]"
                    >
                        Smart PDF <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 via-teal-500 to-blue-600">Redactor</span>
                    </motion.h1>

                    <motion.p 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="text-lg md:text-xl text-slate-500 font-medium leading-relaxed max-w-3xl mx-auto"
                    >
                        Securely scrub sensitive information from your documents using AI-driven PII detection. 
                        Zero-knowledge processing ensures your data never touches our disks.
                    </motion.p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 max-w-7xl mx-auto">
                    {/* LEFT: Scan Rules Panel */}
                    <motion.div 
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3 }}
                        className="lg:col-span-4 space-y-6"
                    >
                        <div className="bg-[#F3F4F4]/80 backdrop-blur-md rounded-[2.5rem] p-10 border border-slate-200/60 shadow-xl shadow-slate-200/40">
                            <div className="flex items-center justify-between mb-8">
                                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em]">Sanitization Rules</h3>
                                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                            </div>
                            
                            <div className="grid grid-cols-1 gap-3">
                                {CATEGORIES.map(cat => {
                                    const active = activeCategories.includes(cat.id);
                                    return (
                                        <button
                                            key={cat.id}
                                            onClick={() => toggleCategory(cat.id)}
                                            className={cn(
                                                "group flex items-center gap-4 px-5 py-4 rounded-[1.5rem] border transition-all duration-300 text-left relative overflow-hidden",
                                                active 
                                                    ? `${cat.bg} border-emerald-200/50 ${cat.color} shadow-sm` 
                                                    : "bg-[#F3F4F4] border-slate-100 text-slate-400 grayscale opacity-60 hover:grayscale-0 hover:opacity-100 hover:border-emerald-200 hover:shadow-lg hover:shadow-emerald-500/5"
                                            )}
                                        >
                                            <div className={cn(
                                                "w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300",
                                                active ? "bg-[#F3F4F4] shadow-sm" : "bg-[#F3F4F4]"
                                            )}>
                                                {cat.icon}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-black tracking-tight">{cat.name}</p>
                                            </div>
                                            {active && (
                                                <motion.div 
                                                    layoutId={`indicator-${cat.id}`}
                                                    className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" 
                                                />
                                            )}
                                        </button>
                                    );
                                })}
                            </div>

                            <div className="mt-12 pt-10 border-t border-slate-100 space-y-6">
                                <div className="p-6 bg-slate-900 rounded-[2rem] text-white overflow-hidden relative group">
                                    <div className="absolute top-[-20%] right-[-20%] w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl group-hover:bg-emerald-500/20 transition-all duration-700" />
                                    <Shield className="w-5 h-5 text-emerald-400 mb-4" />
                                    <h4 className="font-black text-sm mb-2 uppercase tracking-wide">Secure Sandbox</h4>
                                    <p className="text-xs text-slate-400 font-medium leading-relaxed">
                                        All sanitization happens in ephemeral memory. No database storage, no trail.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {files.length > 0 && !isGlobalProcessing && (
                            <button 
                                onClick={() => setFiles([])}
                                className="w-full py-5 rounded-2xl border border-slate-200/80 bg-[#F3F4F4] text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] hover:text-red-500 hover:border-red-100 hover:bg-red-50 transition-all flex items-center justify-center gap-2 shadow-sm"
                            >
                                <Trash2 size={14} />
                                Clear Processor Cache
                            </button>
                        )}
                    </motion.div>

                    {/* RIGHT: Processing Interface */}
                    <motion.div 
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.4 }}
                        className="lg:col-span-8 space-y-10"
                    >
                        {/* Dropzone */}
                        <div 
                            {...getRootProps()} 
                            className={cn(
                                "group bg-[#F3F4F4] rounded-[3.5rem] p-16 md:p-24 border-2 border-dashed transition-all duration-700 cursor-pointer overflow-hidden relative",
                                isDragActive 
                                    ? "border-emerald-500 bg-emerald-50 shadow-[0_32px_64px_-16px_rgba(16,185,129,0.1)] scale-[1.01]" 
                                    : "border-slate-200 hover:border-emerald-500/50 hover:shadow-2xl hover:shadow-slate-200/50"
                            )}
                        >
                            <div className="absolute inset-0 bg-gradient-to-tr from-emerald-50/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                            <input {...getInputProps()} />
                            
                            <div className="max-w-md mx-auto text-center space-y-8 relative z-10">
                                <div className="w-24 h-24 bg-[#F3F4F4] rounded-3xl flex items-center justify-center mx-auto border border-slate-100 shadow-sm group-hover:scale-110 group-hover:rotate-6 transition-all duration-700 group-hover:border-emerald-100 group-hover:shadow-emerald-500/10">
                                    <Shield size={48} className="text-slate-300 group-hover:text-emerald-500 transition-colors duration-700" strokeWidth={1} />
                                </div>
                                <div className="space-y-3">
                                    <h2 className="text-3xl font-black text-slate-900 tracking-tight">Load Documents</h2>
                                    <p className="text-slate-500 font-medium text-lg">Drop sensitive PDFs here for cleansing</p>
                                </div>
                                <div className="flex items-center justify-center gap-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.25em]">
                                    <span className="px-3 py-1 bg-[#F3F4F4] rounded-lg group-hover:bg-emerald-50 group-hover:text-emerald-500 transition-colors">PII SCAN</span>
                                    <span className="px-3 py-1 bg-[#F3F4F4] rounded-lg group-hover:bg-emerald-50 group-hover:text-emerald-500 transition-colors">SECURE</span>
                                </div>
                            </div>
                        </div>

                        {/* File Queue */}
                        <AnimatePresence>
                            {files.length > 0 && (
                                <motion.div 
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="space-y-6"
                                >
                                    <div className="flex items-center justify-between px-6">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 bg-slate-900 rounded-xl flex items-center justify-center text-white text-[10px] font-black">
                                                {files.length}
                                            </div>
                                            <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.25em]">Sanitization Queue</h3>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 gap-4 text-left">
                                        {files.map((f, index) => (
                                            <motion.div
                                                key={f.id}
                                                layout
                                                initial={{ opacity: 0, x: -20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                exit={{ opacity: 0, scale: 0.95 }}
                                                className="bg-[#F3F4F4] border border-slate-200/60 rounded-[2.5rem] p-6 flex items-center gap-6 group hover:shadow-xl hover:shadow-slate-200/40 transition-all duration-300 relative overflow-hidden"
                                            >
                                                {f.status === 'processing' && (
                                                    <motion.div 
                                                        className="absolute inset-0 bg-emerald-500/5 z-0"
                                                        animate={{ opacity: [0, 1, 0] }}
                                                        transition={{ duration: 2, repeat: Infinity }}
                                                    />
                                                )}
                                                
                                                <div className="hidden sm:flex border-r border-slate-100 pr-6">
                                                    <div className={cn(
                                                        "w-12 h-12 rounded-2xl flex items-center justify-center font-black text-xs border transition-all duration-500",
                                                        f.status === 'completed' ? "bg-emerald-500 text-white border-emerald-400" :
                                                        f.status === 'error' ? "bg-red-50 text-red-500 border-red-100" : "bg-[#F3F4F4] text-slate-400 border-slate-100"
                                                    )}>
                                                        {f.status === 'completed' ? <CheckCircle2 size={18} /> : 
                                                         f.status === 'processing' ? <Loader2 size={18} className="animate-spin text-emerald-500" /> : index + 1}
                                                    </div>
                                                </div>

                                                <div className="flex-1 min-w-0 relative z-10">
                                                    <div className="flex items-center gap-3 mb-1">
                                                        <FileText className="w-4 h-4 text-emerald-500 sm:hidden" />
                                                        <h4 className="font-black text-slate-900 truncate pr-4 text-lg">{f.file.name}</h4>
                                                    </div>
                                                    <div className="flex items-center gap-3">
                                                        <span className={cn(
                                                            "text-[9px] font-black uppercase tracking-[0.2em] px-2.5 py-1 rounded-lg border",
                                                            f.status === 'completed' ? "bg-emerald-50 text-emerald-700 border-emerald-100" :
                                                            f.status === 'error' ? "bg-red-50 text-red-700 border-red-100" :
                                                            f.status === 'processing' ? "bg-blue-50 text-blue-700 border-blue-100 animate-pulse" : "bg-[#F3F4F4] text-slate-400 border-slate-100"
                                                        )}>
                                                            {f.status}
                                                        </span>
                                                        <span className="text-xs text-slate-400 font-bold">{(f.file.size / 1024 / 1024).toFixed(2)} MB</span>
                                                    </div>
                                                </div>
                                                
                                                <div className="flex items-center gap-1.5 sm:opacity-0 group-hover:opacity-100 transition-opacity relative z-10 text-center">
                                                    <button 
                                                        onClick={() => setPreviewFile(f)}
                                                        className="p-3.5 rounded-2xl bg-[#F3F4F4] border border-slate-100 text-slate-400 hover:text-emerald-600 hover:border-emerald-200 hover:bg-emerald-50 transition-all shadow-sm"
                                                    >
                                                        <Eye size={18} />
                                                    </button>
                                                    
                                                    {f.status === 'completed' ? (
                                                        <button 
                                                            onClick={() => downloadFile(f)}
                                                            className="p-3.5 rounded-2xl bg-slate-900 text-white hover:bg-black transition-all shadow-xl shadow-slate-200"
                                                        >
                                                            <Download size={18} />
                                                        </button>
                                                    ) : (
                                                        <button 
                                                            onClick={() => redactFile(f)}
                                                            disabled={f.status === 'processing'}
                                                            className="p-3.5 rounded-2xl bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-30 disabled:hover:bg-emerald-600 transition-all shadow-xl shadow-emerald-200"
                                                        >
                                                            {f.status === 'processing' ? <Loader2 size={18} className="animate-spin" /> : <ShieldAlert size={18} />}
                                                        </button>
                                                    )}

                                                    <button 
                                                        onClick={() => removeFile(f.id)}
                                                        className="p-3.5 rounded-2xl bg-[#F3F4F4] border border-slate-100 text-slate-400 hover:text-red-500 hover:border-red-200 hover:bg-red-50 transition-all shadow-sm"
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                </div>
                                            </motion.div>
                                        ))}
                                    </div>

                                    {/* Global Action Bar */}
                                    <div className="pt-10">
                                        <div className="bg-[#F3F4F4] rounded-[3rem] p-5 shadow-2xl shadow-slate-200/50 border border-slate-200/60 overflow-hidden relative">
                                            <div className="flex flex-col md:flex-row items-center gap-6 p-3">
                                                <div className="flex-1 text-center md:text-left">
                                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Redaction Queue</p>
                                                    <h4 className="text-2xl font-black text-slate-900 tracking-tight">
                                                        {files.filter(f => f.status === 'completed').length} / {files.length} Cleaned
                                                    </h4>
                                                </div>

                                                <button
                                                    onClick={redactAll}
                                                    disabled={isGlobalProcessing || files.every(f => f.status === 'completed')}
                                                    className={cn(
                                                        "w-full md:w-auto px-12 py-6 rounded-[2rem] font-black text-lg transition-all active:scale-[0.98] flex items-center justify-center gap-4 relative overflow-hidden group shadow-2xl shadow-slate-200",
                                                        isGlobalProcessing || files.every(f => f.status === 'completed')
                                                            ? "bg-[#F3F4F4] text-slate-400 cursor-not-allowed border border-slate-100" 
                                                            : "bg-slate-900 text-white hover:bg-black"
                                                    )}
                                                >
                                                    {isGlobalProcessing ? <Loader2 className="animate-spin" /> : (
                                                        <>
                                                            <ShieldCheck size={24} />
                                                            Clean All Documents
                                                        </>
                                                    )}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </motion.div>
                </div>
            </div>

            {/* Premium Inspector Modal */}
            <AnimatePresence>
                {previewFile && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-12 overflow-hidden">
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setPreviewFile(null)}
                            className="absolute inset-0 bg-slate-900/80 backdrop-blur-xl"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 40 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 40 }}
                            className="bg-[#F3F4F4] w-full max-w-7xl h-full rounded-[4rem] shadow-2xl relative flex flex-col md:flex-row overflow-hidden border border-white/20"
                        >
                            <div className="flex-1 relative bg-[#F3F4F4] flex items-center justify-center overflow-hidden">
                                <iframe
                                    src={previewFile.redactedUrl ?? URL.createObjectURL(previewFile.file)}
                                    className="w-full h-full border-none"
                                    title="PDF Inspector"
                                />
                                <button 
                                    onClick={() => setPreviewFile(null)}
                                    className="md:hidden absolute top-6 right-6 w-14 h-14 bg-[#F3F4F4]/50 backdrop-blur-md rounded-2xl flex items-center justify-center text-slate-900 shadow-xl"
                                >
                                    <X size={24} />
                                </button>
                            </div>
                            
                            <div className="w-full md:w-96 bg-[#F3F4F4] border-l border-slate-100 p-12 flex flex-col items-center">
                                <div className="flex-1 space-y-10 w-full text-center md:text-left">
                                    <div className="space-y-4">
                                        <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 border border-emerald-100 shadow-sm mx-auto md:mx-0">
                                            <FileSearch size={28} />
                                        </div>
                                        <h3 className="text-3xl font-black text-slate-900 tracking-tight leading-tight">
                                            Cleanse Inspector
                                        </h3>
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{previewFile.redactedUrl ? 'Sanitized Result' : 'Original Data View'}</p>
                                    </div>

                                    <div className="space-y-6">
                                        <div className="p-6 bg-[#F3F4F4] rounded-[2rem] border border-slate-100 space-y-4 text-left">
                                            <div className="space-y-1">
                                                <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Target Path</p>
                                                <p className="text-sm font-black text-slate-900 break-all">{previewFile.file.name}</p>
                                            </div>
                                            <div className="flex items-center gap-8 pt-4 border-t border-slate-100/50">
                                                <div className="space-y-1">
                                                    <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Impacted Cat</p>
                                                    <p className="text-xs font-black text-slate-900">{activeCategories.length}</p>
                                                </div>
                                                <div className="space-y-1">
                                                    <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Session</p>
                                                    <p className="text-xs font-black text-emerald-600 uppercase tracking-widest">Encrypted</p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3 px-6 py-4 bg-emerald-50 rounded-2xl text-emerald-700 text-[10px] font-black uppercase tracking-widest border border-emerald-100/50 text-left">
                                            <EyeOff size={16} />
                                            <span>Secure PII Masking Applied</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-4 pt-10 w-full">
                                    {previewFile.status === 'completed' ? (
                                        <button
                                            onClick={() => downloadFile(previewFile)}
                                            className="w-full py-5 bg-slate-900 text-white font-black rounded-3xl hover:bg-black transition-all flex items-center justify-center gap-3 shadow-xl shadow-slate-200"
                                        >
                                            <Download size={18} />
                                            Export Sanitized PDF
                                        </button>
                                    ) : (
                                        <button
                                            onClick={() => { redactFile(previewFile); setPreviewFile(null); }}
                                            className="w-full py-5 bg-emerald-600 text-white font-black rounded-3xl hover:bg-emerald-700 transition-all flex items-center justify-center gap-3 shadow-xl"
                                        >
                                            <ShieldAlert size={18} />
                                            Redact Current
                                        </button>
                                    )}
                                    <button
                                        onClick={() => setPreviewFile(null)}
                                        className="w-full py-5 bg-[#F3F4F4] text-slate-400 font-black rounded-3xl hover:bg-[#F3F4F4] hover:text-slate-900 transition-all border border-slate-100"
                                    >
                                        Back to Vault
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default RedactionTool;