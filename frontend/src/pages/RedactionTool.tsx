import React, { useState, useCallback, useEffect } from 'react';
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
    Lock,
    EyeOff,
    Mail,
    Phone,
    CreditCard,
    Hash,
    Calendar,
    Globe,
    Upload,
    X,
    Eye,
    ChevronRight,
    Search
} from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { API_URL } from '../config';
import { useDropzone } from 'react-dropzone';

interface RedactionCategory {
    id: string;
    name: string;
    description: string;
    icon: React.ReactNode;
    color: string;
}

const CATEGORIES: RedactionCategory[] = [
    { id: 'EMAIL', name: 'Email Addresses', description: 'Remove all email strings.', icon: <Mail size={15} />, color: 'text-blue-500' },
    { id: 'PHONE', name: 'Phone Numbers', description: 'Scrub all telephone formats.', icon: <Phone size={15} />, color: 'text-emerald-500' },
    { id: 'SSN', name: 'SSN / IDs', description: 'Wipe social security numbers.', icon: <Hash size={15} />, color: 'text-rose-500' },
    { id: 'CREDIT_CARD', name: 'Credit Cards', description: 'Destroy financial card sequences.', icon: <CreditCard size={15} />, color: 'text-amber-500' },
    { id: 'DATE_OF_BIRTH', name: 'Dates of Birth', description: 'Remove chronological data points.', icon: <Calendar size={15} />, color: 'text-purple-500' },
    { id: 'IP_ADDRESS', name: 'IP Addresses', description: 'Scrub network location identifiers.', icon: <Globe size={15} />, color: 'text-cyan-500' },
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
            const response = await fetch(`${API_URL}/api/redact`, {
                method: 'POST',
                body: formData,
            });

            const contentType = response.headers.get("content-type");
            if (!response.ok) {
                if (contentType && contentType.includes("application/json")) {
                    const errData = await response.json();
                    throw new Error(errData.detail || 'Redaction failed');
                } else {
                    // This happens if Nginx returns an HTML error page (like 405 or 404)
                    throw new Error(`Server returned ${response.status}: ${response.statusText}. Please check Nginx configuration for POST /api/redact proxying.`);
                }
            }

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);

            setFiles(prev => prev.map(f => f.id === fileState.id ? {
                ...f,
                status: 'completed',
                redactedUrl: url
            } : f));
        } catch (err: any) {
            setFiles(prev => prev.map(f => f.id === fileState.id ? {
                ...f,
                status: 'error',
                error: err.message || 'Error occurred'
            } : f));
        }
    };

    const redactAll = async () => {
        setIsGlobalProcessing(true);
        const idleFiles = files.filter(f => f.status === 'idle' || f.status === 'error');
        for (const f of idleFiles) {
            await redactFile(f);
        }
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
        <div className="min-h-screen bg-[#f8fafc] text-slate-900 selection:bg-emerald-100 selection:text-emerald-900">
            <Helmet>
                <title>Smart PDF Redactor | Brain Half</title>
                <meta name="description" content="Securely and permanently redact sensitive information from multiple PDF documents." />
            </Helmet>

            {/* Header Area */}
            <div className="bg-white border-b border-slate-200 pt-10 pb-10">
                <div className="max-w-6xl mx-auto px-6">
                    <div className="flex items-center gap-2 mb-4">
                        <div className="p-2 bg-emerald-50 rounded-lg">
                            <ShieldCheck className="w-5 h-5 text-emerald-600" />
                        </div>
                        <span className="text-xs font-bold text-emerald-600 uppercase tracking-widest">Enterprise Privacy Utility</span>
                    </div>
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                        <div className="max-w-2xl">
                            <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight sm:text-5xl mb-4">
                                Smart <span className="text-emerald-600">PDF Redactor</span>
                            </h1>
                            <p className="text-lg text-slate-500 font-medium leading-relaxed">
                                Upload multiple documents to permanently sanitize PII. Our system performs deep-level data destruction, ensuring your sensitive labels remain obscured both visually and internally.
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            <main className="max-w-7xl mx-auto px-6 py-12">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

                    {/* Sidebar Configuration */}
                    <div className="lg:col-span-3 space-y-6">
                        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200">
                            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                                <Search className="w-4 h-4" />
                                SCAN CRITERIA
                            </h3>
                            <div className="space-y-2">
                                {CATEGORIES.map(cat => (
                                    <button
                                        key={cat.id}
                                        onClick={() => toggleCategory(cat.id)}
                                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all border ${activeCategories.includes(cat.id)
                                            ? 'bg-emerald-50 border-emerald-200 text-slate-900 shadow-sm'
                                            : 'bg-white border-slate-100 text-slate-400 hover:border-slate-200'
                                            }`}
                                    >
                                        <div className={`shrink-0 ${activeCategories.includes(cat.id) ? cat.color : 'text-slate-300'}`}>
                                            {cat.icon}
                                        </div>
                                        <div className="flex-1 min-w-0 text-left">
                                            <div className="text-sm font-bold truncate leading-tight">{cat.name}</div>
                                        </div>
                                        {activeCategories.includes(cat.id) && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="bg-emerald-600 rounded-3xl p-6 text-white shadow-lg shadow-emerald-200">
                            <div className="space-y-4">
                                <Shield className="w-8 h-8 opacity-50" />
                                <h4 className="font-bold text-lg">True Redaction Policy</h4>
                                <p className="text-sm text-emerald-50 font-medium leading-relaxed">
                                    Files are never stored. Upon processing, the raw text bytes are overwritten with null values before being discarded.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Main Content Area */}
                    <div className="lg:col-span-9 space-y-6">

                        {/* Dropzone */}
                        <div
                            {...getRootProps()}
                            className={`relative group bg-white border-2 border-dashed rounded-[2.5rem] p-12 text-center transition-all cursor-pointer ${isDragActive ? 'border-emerald-400 bg-emerald-50/30' : 'border-slate-200 hover:border-slate-300'
                                }`}
                        >
                            <input {...getInputProps()} />
                            <div className="max-w-sm mx-auto space-y-4">
                                <div className="w-20 h-20 bg-slate-50 rounded-[2rem] flex items-center justify-center mx-auto text-slate-400 group-hover:bg-white group-hover:scale-110 transition-all shadow-sm">
                                    <Upload size={32} />
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-slate-900">Upload PDF Documents</h2>
                                    <p className="text-slate-500 font-medium">Drag and drop or click to select multiple files</p>
                                </div>
                            </div>
                        </div>

                        {/* File List */}
                        {files.length > 0 && (
                            <div className="space-y-4">
                                <div className="flex items-center justify-between px-2">
                                    <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider">Queue ({files.length})</h3>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => setFiles([])}
                                            className="text-xs font-bold text-slate-400 hover:text-red-500 uppercase transition-colors"
                                        >
                                            Clear All
                                        </button>
                                        <button
                                            onClick={redactAll}
                                            disabled={isGlobalProcessing || files.every(f => f.status === 'completed')}
                                            className="text-xs font-bold text-emerald-600 hover:text-emerald-700 uppercase flex items-center gap-1 disabled:opacity-50"
                                        >
                                            Process All <ChevronRight size={14} />
                                        </button>
                                    </div>
                                </div>

                                <div className="grid gap-3">
                                    <AnimatePresence>
                                        {files.map(f => (
                                            <motion.div
                                                key={f.id}
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, x: -20 }}
                                                className="bg-white border border-slate-200 rounded-3xl p-4 flex items-center gap-4 group hover:shadow-md hover:border-slate-300 transition-all"
                                            >
                                                <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center shrink-0">
                                                    <FileText className="w-6 h-6 text-slate-400" />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2">
                                                        <span className="font-bold text-slate-900 truncate">{f.file.name}</span>
                                                        <span className="text-xs text-slate-400 font-medium">{(f.file.size / 1024 / 1024).toFixed(2)} MB</span>
                                                    </div>
                                                    <div className="flex items-center gap-3 mt-1">
                                                        {f.status === 'idle' && <span className="text-[10px] font-bold text-slate-400 uppercase">Ready</span>}
                                                        {f.status === 'processing' && (
                                                            <div className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-500 uppercase">
                                                                <Loader2 size={10} className="animate-spin" />
                                                                Sanitizing...
                                                            </div>
                                                        )}
                                                        {f.status === 'completed' && (
                                                            <div className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-600 uppercase">
                                                                <ShieldCheck size={10} />
                                                                Redacted
                                                            </div>
                                                        )}
                                                        {f.status === 'error' && <span className="text-[10px] font-bold text-red-500 uppercase">Error: {f.error}</span>}
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button
                                                        onClick={() => setPreviewFile(f)}
                                                        className="p-2.5 rounded-xl hover:bg-slate-100 text-slate-500 transition-all"
                                                        title="Preview PDF"
                                                    >
                                                        <Eye size={18} />
                                                    </button>
                                                    {f.status === 'completed' ? (
                                                        <button
                                                            onClick={() => downloadFile(f)}
                                                            className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition-all"
                                                            title="Download Redacted"
                                                        >
                                                            <Download size={18} />
                                                        </button>
                                                    ) : (
                                                        <button
                                                            onClick={() => redactFile(f)}
                                                            disabled={f.status === 'processing'}
                                                            className="p-2.5 rounded-xl hover:bg-emerald-50 text-emerald-500 transition-all"
                                                            title="Redact Now"
                                                        >
                                                            <ShieldAlert size={18} />
                                                        </button>
                                                    )}
                                                    <button
                                                        onClick={() => removeFile(f.id)}
                                                        className="p-2.5 rounded-xl hover:bg-red-50 text-red-400 transition-all"
                                                        title="Remove from list"
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                </div>
                                            </motion.div>
                                        ))}
                                    </AnimatePresence>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </main>

            {/* PDF Preview Modal */}
            <AnimatePresence>
                {previewFile && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-10">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setPreviewFile(null)}
                            className="absolute inset-0 bg-slate-900/40 backdrop-blur-md"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="bg-white w-full max-w-5xl h-full max-h-[90vh] rounded-[2.5rem] shadow-2xl relative flex flex-col overflow-hidden border border-white/20"
                        >
                            <div className="flex items-center justify-between px-8 py-6 border-b border-slate-100">
                                <div>
                                    <h3 className="text-xl font-bold font-slate-900 flex items-center gap-3">
                                        <FileText className="text-emerald-500" />
                                        {previewFile.file.name}
                                    </h3>
                                    <p className="text-xs text-slate-400 font-medium uppercase tracking-widest mt-1">
                                        {previewFile.redactedUrl ? 'Sanitized Version' : 'Original Document'}
                                    </p>
                                </div>
                                <button
                                    onClick={() => setPreviewFile(null)}
                                    className="w-12 h-12 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            <div className="flex-1 bg-slate-50 p-6 flex items-center justify-center">
                                <iframe
                                    src={previewFile.redactedUrl ? previewFile.redactedUrl : URL.createObjectURL(previewFile.file)}
                                    className="w-full h-full rounded-2xl border border-slate-200 bg-white"
                                    title="PDF Preview"
                                />
                            </div>

                            <div className="px-8 py-6 border-t border-slate-100 flex items-center justify-between bg-slate-50/50">
                                <div className="flex items-center gap-3">
                                    <div className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider ${previewFile.status === 'completed' ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'
                                        }`}>
                                        {previewFile.status === 'completed' ? 'Redacted' : 'Pre-Redaction View'}
                                    </div>
                                </div>
                                {previewFile.status === 'completed' && (
                                    <button
                                        onClick={() => downloadFile(previewFile)}
                                        className="flex items-center gap-2 px-6 py-2.5 bg-emerald-600 text-white font-bold rounded-xl hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-200"
                                    >
                                        <Download size={16} />
                                        Download Secure PDF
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