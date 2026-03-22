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
    X,
    Eye,
    ChevronDown,
    AlertCircle,
    Lock
} from 'lucide-react';
import SEO from '../components/SEO';
import FAQ from '../components/FAQ';
import { API_URL } from '../config';
import { useDropzone } from 'react-dropzone';
import { cn } from '../lib/utils';
import { useAuth } from '../context/AuthContext';
import { AuthPromptModal } from '../components/AuthPromptModal';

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

        // Check free limit for guests
        if (!isAuthenticated) {
            const totalAfter = files.length + newFiles.length;
            if (totalAfter > FREE_FILE_LIMIT) {
                const allowed = Math.max(0, FREE_FILE_LIMIT - files.length);
                if (allowed > 0) {
                    setFiles(prev => [...prev, ...newFiles.slice(0, allowed)]);
                }
                setShowAuthModal(true);
                return;
            }
        }

        setFiles(prev => [...prev, ...newFiles]);
    }, [isAuthenticated, files.length]);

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
            const response = await fetch(`${API_URL}/redact`, { method: 'POST', body: formData });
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

    const completedCount = files.filter(f => f.status === 'completed').length;
    const hasUnprocessed = files.some(f => f.status === 'idle' || f.status === 'error');

    const faqs = [
        {
            q: "How does the AI redact my data?",
            a: "Our AI model identifies sensitive patterns (emails, SSNs, credit cards) and places permanent black rectangles over them, ensuring the underlying text is physically removed from the document."
        },
        {
            q: "Is my original file safe?",
            a: "Absolutely. We process the redaction on a copy of your document. Your original file remains untouched on your device, and the redacted version is generated in real-time."
        },
        {
            q: "Can I choose what information to hide?",
            a: "Yes! You can toggle specific categories like phone numbers or addresses using the 'What to redact' chips before processing your files."
        },
        {
            q: "Is the redaction truly permanent?",
            a: "Yes. Unlike simple visual overlaps or annotations, Brain Half physically removes the text from the PDF's internal structure. The underlying data is destroyed, not just hidden."
        },
        {
            q: "Can I redact multiple files at once?",
            a: "Yes — upload as many PDFs as you need and click 'Redact All'. Each file will be processed sequentially with the same category settings."
        },
        {
            q: "What if the AI misses something?",
            a: "Our AI has high accuracy for standard formats, but complex or unusual layouts may occasionally miss entries. Always review the redacted output before sharing sensitive documents."
        }
    ];

    const structuredData = {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": faqs.map(f => ({
            "@type": "Question",
            "name": f.q,
            "acceptedAnswer": {
                "@type": "Answer",
                "text": f.a
            }
        }))
    };

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 selection:bg-emerald-100 selection:text-emerald-900 overflow-x-hidden">
            <SEO
                title="AI PDF Redactor: Securely Remove Sensitive Data"
                description="Permanently remove emails, phone numbers, SSNs, and other sensitive information from your PDF documents. AI-powered, secure, and free."
                canonical="/redaction-tool"
                structuredData={structuredData}
            />

            {/* Background */}
            <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
                <div className="absolute inset-0" style={{
                    backgroundImage: `radial-gradient(circle at 1px 1px, rgba(15,23,42,0.025) 1px, transparent 0)`,
                    backgroundSize: '32px 32px',
                }} />
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-100/20 rounded-full blur-[120px]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[35%] h-[35%] bg-blue-100/20 rounded-full blur-[120px]" />
            </div>

            <div className="relative z-10 w-full max-w-2xl mx-auto px-4 sm:px-6 pt-6 sm:pt-10 pb-24">
                {/* Header */}
                <motion.div 
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-6 sm:mb-8"
                >
                    <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-2">
                        PDF <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500">Redactor</span>
                    </h1>
                    <p className="text-base sm:text-lg text-slate-400 font-medium max-w-md mx-auto">
                        Remove sensitive info like emails, phone numbers & IDs from your PDFs.
                    </p>
                </motion.div>

                <AuthPromptModal
                    isOpen={showAuthModal}
                    onClose={() => setShowAuthModal(false)}
                    title="Free Limit Reached"
                    description={`You can redact ${FREE_FILE_LIMIT} files for free. Sign in to redact unlimited documents.`}
                />

                {/* Category Toggle */}
                <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.05 }}
                    className="mb-4 sm:mb-6"
                >
                    <button
                        onClick={() => setShowCategories(!showCategories)}
                        className="flex items-center gap-2 text-sm font-bold text-slate-500 mb-3 hover:text-slate-700 transition-colors"
                    >
                        <Shield size={14} className="text-emerald-500" />
                        What to redact ({activeCategories.length} selected)
                        <ChevronDown size={14} className={cn("transition-transform", showCategories && "rotate-180")} />
                    </button>
                    
                    <AnimatePresence>
                        {showCategories && (
                            <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                className="overflow-hidden"
                            >
                                <div className="flex flex-wrap gap-2 pb-2">
                                    {CATEGORIES.map(cat => {
                                        const active = activeCategories.includes(cat.id);
                                        return (
                                            <button
                                                key={cat.id}
                                                onClick={() => toggleCategory(cat.id)}
                                                className={cn(
                                                    "inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold transition-all duration-200 border",
                                                    active 
                                                        ? "bg-emerald-50 border-emerald-200 text-emerald-700 shadow-sm" 
                                                        : "bg-white/60 backdrop-blur-md border-slate-100/80 text-slate-400 hover:border-slate-300 hover:text-slate-600"
                                                )}
                                            >
                                                {cat.icon}
                                                {cat.name}
                                                {active && <CheckCircle2 size={12} />}
                                            </button>
                                        );
                                    })}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Selected preview when collapsed */}
                    {!showCategories && (
                        <div className="flex flex-wrap gap-1.5">
                            {CATEGORIES.filter(c => activeCategories.includes(c.id)).map(cat => (
                                <span key={cat.id} className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-semibold bg-emerald-50 text-emerald-600 border border-emerald-100">
                                    {cat.icon}
                                    {cat.name}
                                </span>
                            ))}
                        </div>
                    )}
                </motion.div>

                {/* Upload Zone */}
                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                >
                    <div 
                        {...getRootProps()} 
                        className={cn(
                            "group relative bg-slate-200/40 backdrop-blur-xl rounded-2xl sm:rounded-3xl border-2 border-dashed transition-all duration-300 cursor-pointer overflow-hidden backdrop-saturate-150",
                            files.length > 0 ? "p-6 sm:p-8" : "p-8 sm:p-12",
                            isDragActive 
                                ? "border-emerald-500 bg-emerald-50/70 shadow-lg shadow-emerald-100/50" 
                                : "border-slate-200/80 hover:border-emerald-400 hover:shadow-md"
                        )}
                    >
                        <input {...getInputProps()} />
                        
                        <div className="flex flex-col items-center text-center gap-3">
                            <div className={cn(
                                "rounded-2xl bg-emerald-50 flex items-center justify-center transition-all duration-300 group-hover:scale-105",
                                files.length > 0 ? "w-12 h-12" : "w-16 h-16"
                            )}>
                                <Shield className={cn(
                                    "text-emerald-500 transition-colors duration-300",
                                    files.length > 0 ? "w-5 h-5" : "w-7 h-7"
                                )} />
                            </div>
                            <div>
                                <p className={cn(
                                    "font-bold text-slate-800",
                                    files.length > 0 ? "text-base" : "text-xl"
                                )}>
                                    {isDragActive ? "Drop files here" : files.length > 0 ? "Add more PDFs" : "Drop PDFs here or tap to browse"}
                                </p>
                                {files.length === 0 && (
                                    <p className="text-sm text-slate-400 mt-1">We'll detect and hide sensitive data automatically</p>
                                )}
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Trust Badges */}
                {files.length === 0 && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.2 }}
                        className="flex flex-wrap items-center justify-center gap-3 mt-4"
                    >
                        {[
                            { icon: <Lock size={12} />, text: "Encrypted" },
                            { icon: <ShieldCheck size={12} />, text: "AI-powered" },
                            { icon: <CheckCircle2 size={12} />, text: "No storage" },
                        ].map((badge, i) => (
                            <span key={i} className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-400 bg-white/80 border border-slate-100 rounded-full px-3 py-1.5">
                                {badge.icon}
                                {badge.text}
                            </span>
                        ))}
                    </motion.div>
                )}

                {/* File Queue */}
                <AnimatePresence>
                    {files.length > 0 && (
                        <motion.div 
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="mt-4 sm:mt-6 space-y-2.5"
                        >
                            {/* Queue Header */}
                            <div className="flex items-center justify-between px-1">
                                <span className="text-sm font-bold text-slate-500">
                                    {completedCount}/{files.length} processed
                                </span>
                                <button 
                                    onClick={() => setFiles([])}
                                    className="text-xs font-semibold text-slate-400 hover:text-red-500 transition-colors flex items-center gap-1"
                                >
                                    <Trash2 size={12} />
                                    Clear all
                                </button>
                            </div>

                            {/* File Items */}
                            <div className="space-y-2">
                                {files.map((f) => (
                                    <motion.div
                                        key={f.id}
                                        layout
                                        initial={{ opacity: 0, x: -12 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, scale: 0.95 }}
                                        className={cn(
                                            "bg-white/60 backdrop-blur-md rounded-xl sm:rounded-2xl p-3 sm:p-4 flex items-center gap-3 border shadow-sm transition-all",
                                            f.status === 'completed' ? "border-emerald-100" :
                                            f.status === 'error' ? "border-red-100" :
                                            f.status === 'processing' ? "border-blue-100" : "border-slate-100/80"
                                        )}
                                    >
                                        {/* Status Icon */}
                                        <div className={cn(
                                            "w-8 h-8 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold",
                                            f.status === 'completed' ? "bg-emerald-50 text-emerald-500" :
                                            f.status === 'error' ? "bg-red-50 text-red-500" :
                                            f.status === 'processing' ? "bg-blue-50 text-blue-500" : "bg-slate-50 text-slate-400"
                                        )}>
                                            {f.status === 'completed' ? <CheckCircle2 size={16} /> : 
                                             f.status === 'processing' ? <Loader2 size={16} className="animate-spin" /> : 
                                             f.status === 'error' ? <AlertCircle size={16} /> :
                                             <FileText size={16} />}
                                        </div>

                                        {/* File Info */}
                                        <div className="flex-1 min-w-0">
                                            <p className="font-semibold text-slate-800 text-base truncate">{f.file.name}</p>
                                            <p className="text-xs font-medium mt-0.5">
                                                {f.status === 'completed' ? (
                                                    <span className="text-emerald-500">✓ Redacted</span>
                                                ) : f.status === 'error' ? (
                                                    <span className="text-red-400">{f.error || 'Failed'}</span>
                                                ) : f.status === 'processing' ? (
                                                    <span className="text-blue-400">Processing...</span>
                                                ) : (
                                                    <span className="text-slate-400">{(f.file.size / 1024 / 1024).toFixed(1)} MB</span>
                                                )}
                                            </p>
                                        </div>

                                        {/* Actions */}
                                        <div className="flex items-center gap-1 shrink-0">
                                            {f.status === 'completed' ? (
                                                <button 
                                                    onClick={() => downloadFile(f)}
                                                    className="p-2 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition-all"
                                                    aria-label="Download redacted file"
                                                >
                                                    <Download size={16} />
                                                </button>
                                            ) : (
                                                <button 
                                                    onClick={() => redactFile(f)}
                                                    disabled={f.status === 'processing'}
                                                    className="p-2 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100 disabled:opacity-40 transition-all"
                                                    aria-label="Redact file"
                                                >
                                                    {f.status === 'processing' ? <Loader2 size={16} className="animate-spin" /> : <ShieldAlert size={16} />}
                                                </button>
                                            )}
                                            <button 
                                                onClick={() => setPreviewFile(f)}
                                                className="p-2 rounded-lg text-slate-300 hover:text-slate-600 hover:bg-slate-50 transition-all"
                                                aria-label="Preview"
                                            >
                                                <Eye size={16} />
                                            </button>
                                            <button 
                                                onClick={() => removeFile(f.id)}
                                                className="p-2 rounded-lg text-slate-300 hover:text-red-500 hover:bg-red-50 transition-all"
                                                aria-label="Remove"
                                            >
                                                <X size={16} />
                                            </button>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>

                            {/* Action Button */}
                            <div className="pt-3 sm:pt-4">
                                <button
                                    onClick={redactAll}
                                    disabled={isGlobalProcessing || !hasUnprocessed}
                                    className={cn(
                                        "w-full py-4 sm:py-5 rounded-xl sm:rounded-2xl font-bold text-lg sm:text-xl transition-all active:scale-[0.98] flex items-center justify-center gap-3",
                                        isGlobalProcessing || !hasUnprocessed
                                            ? "bg-slate-100 text-slate-400 cursor-not-allowed" 
                                            : "bg-slate-900 text-white hover:bg-slate-800 shadow-lg shadow-slate-200/60"
                                    )}
                                >
                                    {isGlobalProcessing ? (
                                        <>
                                            <Loader2 size={20} className="animate-spin" />
                                            Processing...
                                        </>
                                    ) : !hasUnprocessed ? (
                                        <>
                                            <CheckCircle2 size={20} />
                                            All files redacted
                                        </>
                                    ) : (
                                        <>
                                            <ShieldCheck size={20} />
                                            Redact {files.filter(f => f.status === 'idle' || f.status === 'error').length} file{files.filter(f => f.status === 'idle' || f.status === 'error').length !== 1 ? 's' : ''}
                                        </>
                                    )}
                                </button>

                                <p className="text-center text-[11px] text-slate-400 font-medium mt-3">
                                    🔒 Your documents are processed securely — no data stored
                                </p>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            <FAQ
                items={faqs}
                subtitle="Common questions about our AI redaction tool."
            />

            {/* Preview Modal */}
            <AnimatePresence>
                {previewFile && (
                    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center">
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setPreviewFile(null)}
                            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ opacity: 0, y: 60 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 60 }}
                            className="relative w-full sm:w-[95%] sm:max-w-4xl h-[85vh] sm:h-[80vh] bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden"
                        >
                            {/* Modal Header */}
                            <div className="flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 border-b border-slate-100 bg-white shrink-0">
                                <div className="flex items-center gap-3 min-w-0">
                                    <FileText size={18} className="text-emerald-500 shrink-0" />
                                    <div className="min-w-0">
                                        <p className="font-bold text-sm text-slate-800 truncate">{previewFile.file.name}</p>
                                        <p className="text-[11px] text-slate-400">
                                            {previewFile.status === 'completed' ? '✓ Redacted version' : 'Original document'}
                                        </p>
                                    </div>
                                </div>
                                <button 
                                    onClick={() => setPreviewFile(null)}
                                    className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-all shrink-0"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            {/* PDF Viewer */}
                            <div className="flex-1 bg-slate-50">
                                <iframe
                                    src={previewFile.redactedUrl ?? URL.createObjectURL(previewFile.file)}
                                    className="w-full h-full border-none"
                                    title="PDF Inspector"
                                />
                            </div>

                            {/* Modal Footer */}
                            <div className="flex gap-2 p-3 sm:p-4 border-t border-slate-100 bg-white shrink-0">
                                {previewFile.status === 'completed' ? (
                                    <button
                                        onClick={() => downloadFile(previewFile)}
                                        className="flex-1 py-3 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition-all flex items-center justify-center gap-2 text-sm"
                                    >
                                        <Download size={16} />
                                        Download Redacted
                                    </button>
                                ) : (
                                    <button
                                        onClick={() => { redactFile(previewFile); setPreviewFile(null); }}
                                        className="flex-1 py-3 bg-emerald-600 text-white font-bold rounded-xl hover:bg-emerald-700 transition-all flex items-center justify-center gap-2 text-sm"
                                    >
                                        <ShieldAlert size={16} />
                                        Redact This File
                                    </button>
                                )}
                                <button
                                    onClick={() => setPreviewFile(null)}
                                    className="px-5 py-3 bg-slate-100 text-slate-600 font-bold rounded-xl hover:bg-slate-200 transition-all text-sm"
                                >
                                    Close
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default RedactionTool;