"use client";
import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    FileText, 
    Trash2, 
    Download, 
    Loader2, 
    ShieldCheck, 
    CheckCircle2,
    Lock,
    Upload,
    FileImage
} from 'lucide-react';
import SEO from '../components/SEO';
import FAQ from '../components/FAQ';
import { cn } from '../lib/utils';
import axios from '../lib/axios';
import { useAuth } from '../context/AuthContext';
import { AuthPromptModal } from '../components/AuthPromptModal';

const FREE_FILE_LIMIT = 2;

interface DocFile {
    file: File;
    id: string;
    url: string;
    status: 'idle' | 'converting' | 'success' | 'error';
    errorMsg?: string;
    downloadUrl?: string;
}

const DocToPDF: React.FC = () => {
    const { isAuthenticated } = useAuth();
    const [files, setFiles] = useState<DocFile[]>([]);
    const [isConverting, setIsConverting] = useState(false);
    const [showAuthModal, setShowAuthModal] = useState(false);
    const [processCount, setProcessCount] = useState(0);

    const onDrop = useCallback((acceptedFiles: File[]) => {
        const allowedTypes = [
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'application/vnd.ms-powerpoint',
            'application/vnd.openxmlformats-officedocument.presentationml.presentation'
        ];

        const newFiles = acceptedFiles
            .filter(file => allowedTypes.includes(file.type) || file.name.match(/\.(doc|docx|ppt|pptx)$/i))
            .map(file => ({
                file,
                id: Math.random().toString(36).substring(7),
                url: URL.createObjectURL(file),
                status: 'idle' as const
            }));

        if (newFiles.length === 0) return;

        if (!isAuthenticated) {
            const totalAfter = processCount + newFiles.length;
            if (totalAfter > FREE_FILE_LIMIT) {
                setShowAuthModal(true);
                return;
            }
            setProcessCount(totalAfter);
        }

        setFiles(prev => [...prev, ...newFiles]);
    }, [isAuthenticated, processCount]);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: { 
            'application/msword': ['.doc'],
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
            'application/vnd.ms-powerpoint': ['.ppt'],
            'application/vnd.openxmlformats-officedocument.presentationml.presentation': ['.pptx']
        }
    });

    const removeFile = (id: string) => {
        const fileToRemove = files.find(f => f.id === id);
        if (fileToRemove) {
            URL.revokeObjectURL(fileToRemove.url);
            if (fileToRemove.downloadUrl) URL.revokeObjectURL(fileToRemove.downloadUrl);
        }
        setFiles(prev => prev.filter(f => f.id !== id));
    };

    const clearAll = () => {
        files.forEach(f => {
            URL.revokeObjectURL(f.url);
            if (f.downloadUrl) URL.revokeObjectURL(f.downloadUrl);
        });
        setFiles([]);
    };

    const convertFiles = async () => {
        if (files.length === 0) return;
        setIsConverting(true);

        const newFiles = [...files];
        
        for (let i = 0; i < newFiles.length; i++) {
            const f = newFiles[i];
            if (f.status === 'success') continue;

            f.status = 'converting';
            setFiles([...newFiles]);

            const formData = new FormData();
            formData.append('file', f.file);

            try {
                const response = await axios.post(`convert-to-pdf`, formData, {
                    responseType: 'blob',
                    headers: { 'Content-Type': 'multipart/form-data' }
                });

                const blob = new Blob([response.data], { type: 'application/pdf' });
                f.downloadUrl = URL.createObjectURL(blob);
                f.status = 'success';
                
                const link = document.createElement('a');
                link.href = f.downloadUrl;
                link.download = f.file.name.replace(/\.[^/.]+$/, "") + ".pdf";
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);

            } catch (err: unknown) {
                console.error(`Error converting ${f.file.name}:`, err);
                f.status = 'error';
                const axiosErr = err as { response?: { data?: { detail?: string } } };
                f.errorMsg = axiosErr.response?.data?.detail || 'Failed to convert file';
            }

            setFiles([...newFiles]);
        }

        setIsConverting(false);
    };

    const getFileIcon = (name: string) => {
        if (name.toLowerCase().includes('.doc')) return <FileText className="text-emerald-600" size={24} />;
        if (name.toLowerCase().includes('.ppt')) return <FileImage className="text-teal-600" size={24} />;
        return <FileText className="text-emerald-600" size={24} />;
    };

    const pendingCount = files.filter(f => f.status === 'idle' || f.status === 'error').length;

    const faqs = [
        { q: "Will my document's formatting stay the same?", a: "Yes! Our conversion engine preserves fonts, margins, and layouts with high precision, ensuring your PDF looks exactly like your original Word or PowerPoint file." },
        { q: "What file types can I convert?", a: "We currently support Word documents (.doc, .docx) and PowerPoint presentations (.ppt, .pptx). More formats are being added soon!" },
        { q: "Is there a file size limit?", a: "We support documents up to 50MB. If your file is larger, try removing high-resolution images or splitting the document before conversion." },
        { q: "Are my files stored after conversion?", a: "No. Uploaded files are immediately processed and then permanently deleted from our servers. The converted PDF is generated in-memory and sent directly to you." },
        { q: "Can I convert multiple files at once?", a: "Yes! Drop as many Word or PowerPoint files as you need. Each one will be converted to PDF sequentially and automatically downloaded." },
        { q: "Does the converter handle complex tables and charts?", a: "Yes - our engine uses LibreOffice under the hood, which handles complex tables, charts, SmartArt, and embedded images with high fidelity." }
    ];

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 selection:bg-emerald-100 selection:text-emerald-900 overflow-x-hidden">
            <SEO structuredData={{
                "@context": "https://schema.org",
                "@type": "FAQPage",
                mainEntity: faqs.map(f => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } }))
            }} />

            <AuthPromptModal
                isOpen={showAuthModal}
                onClose={() => setShowAuthModal(false)}
                title="Free Limit Reached"
                description={`You can convert ${FREE_FILE_LIMIT} files for free. Sign in to convert unlimited documents.`}
            />

            {/* Background */}
            <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
                <div className="absolute inset-0" style={{
                    backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(15,23,42,0.025) 1px, transparent 0)',
                    backgroundSize: '32px 32px',
                }} />
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-100/20 rounded-full blur-[120px]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[35%] h-[35%] bg-teal-100/20 rounded-full blur-[120px]" />
            </div>

            <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 pt-24 sm:pt-32 pb-24">
                {/* Header */}
                <motion.div 
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-6 sm:mb-8"
                >
                    <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight mb-4">
                        Document to <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 via-teal-500 to-emerald-500">PDF</span>
                    </h1>
                    <p className="text-lg sm:text-xl text-slate-500 font-medium max-w-lg mx-auto leading-relaxed">
                        Convert Word and PowerPoint files to PDF. Fast, free & pixel-perfect.
                    </p>
                </motion.div>

                {/* Trust Badges */}
                {files.length === 0 && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.15 }}
                        className="flex flex-wrap items-center justify-center gap-3 mb-6"
                    >
                        {[
                            { icon: <Lock size={12} />, text: "Secure Upload" },
                            { icon: <ShieldCheck size={12} />, text: "Auto Delete" },
                            { icon: <CheckCircle2 size={12} />, text: "Pixel Perfect PDF" },
                        ].map((badge, i) => (
                            <span key={i} className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-400 bg-white/80 border border-slate-100 rounded-full px-3 py-1.5">
                                {badge.icon} {badge.text}
                            </span>
                        ))}
                    </motion.div>
                )}

                {/* Upload Zone */}
                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                >
                    <div 
                        {...getRootProps()} 
                        className={cn(
                            "group relative bg-white/40 backdrop-blur-2xl rounded-3xl border-2 border-dashed transition-all duration-300 cursor-pointer overflow-hidden",
                            files.length > 0 ? "p-6 sm:p-8" : "p-8 sm:p-12",
                            isDragActive 
                                ? "border-emerald-500 bg-emerald-50/70 shadow-lg shadow-emerald-100/50"
                                : "border-slate-200 hover:border-emerald-400 hover:shadow-md"
                        )}
                    >
                        <input {...getInputProps()} />
                        
                        <div className="flex flex-col items-center text-center gap-3">
                            <div className={cn(
                                "rounded-2xl bg-emerald-500/10 flex items-center justify-center transition-all duration-300 group-hover:scale-105",
                                files.length > 0 ? "w-12 h-12" : "w-16 h-16"
                            )}>
                                <Upload className={cn(
                                    "text-emerald-600 transition-colors duration-300",
                                    files.length > 0 ? "w-5 h-5" : "w-7 h-7"
                                )} />
                            </div>
                            <div>
                                <p className={cn(
                                    "font-bold text-slate-800",
                                    files.length > 0 ? "text-base" : "text-xl"
                                )}>
                                    {isDragActive ? "Drop documents here" : files.length > 0 ? "Add more documents" : "Drop DOCX or PPT here"}
                                </p>
                                {files.length === 0 && (
                                    <p className="text-sm text-slate-400 mt-1">Accepts Word (.docx, .doc) and PowerPoint (.ppt, .pptx)</p>
                                )}
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* File List */}
                <AnimatePresence>
                    {files.length > 0 && (
                        <motion.div 
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="mt-4 sm:mt-6 space-y-2.5"
                        >
                            <div className="flex items-center justify-between px-1">
                                <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                                    {files.length} document{files.length !== 1 ? 's' : ''} added
                                </span>
                                <button 
                                    onClick={clearAll}
                                    className="text-xs font-bold text-slate-400 hover:text-red-500 transition-colors flex items-center gap-1"
                                >
                                    <Trash2 size={12} /> Clear all
                                </button>
                            </div>

                            <div className="space-y-2">
                                {files.map((file) => (
                                    <motion.div
                                        key={file.id}
                                        layout
                                        initial={{ opacity: 0, x: -12 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, scale: 0.95 }}
                                        className="bg-white/70 backdrop-blur-md rounded-2xl p-3 sm:p-4 flex items-center gap-3 border border-slate-100/80 shadow-sm hover:shadow-md transition-all group"
                                    >
                                        <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center shrink-0">
                                            {getFileIcon(file.file.name)}
                                        </div>

                                        <div className="flex-1 min-w-0">
                                            <p className="font-semibold text-slate-800 text-sm sm:text-base truncate">{file.file.name}</p>
                                            <div className="flex items-center gap-2 mt-0.5">
                                                <p className="text-xs text-slate-400 font-medium">{(file.file.size / 1024 / 1024).toFixed(2)} MB</p>
                                                {file.status === 'error' && <span className="text-xs text-red-500 font-bold max-w-[150px] truncate">&bull; {file.errorMsg}</span>}
                                                {file.status === 'success' && <span className="text-xs text-emerald-600 font-bold">&bull; Converted</span>}
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-1 shrink-0">
                                            {file.status === 'converting' ? (
                                                <div className="p-2 text-emerald-500 animate-spin">
                                                    <Loader2 size={18} />
                                                </div>
                                            ) : file.status === 'success' ? (
                                                <a 
                                                    href={file.downloadUrl}
                                                    download={file.file.name.replace(/\.[^/.]+$/, "") + ".pdf"}
                                                    className="p-2 rounded-xl text-white bg-emerald-500 hover:bg-emerald-600 transition-all shadow-sm"
                                                    aria-label="Download PDF"
                                                >
                                                    <Download size={16} />
                                                </a>
                                            ) : (
                                                <button 
                                                    onClick={() => removeFile(file.id)}
                                                    className="p-2 rounded-xl text-slate-300 hover:text-red-500 hover:bg-red-50 transition-all"
                                                    aria-label="Remove"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            )}
                                        </div>
                                    </motion.div>
                                ))}
                            </div>

                            <div className="pt-3 sm:pt-4">
                                <button
                                    onClick={convertFiles}
                                    disabled={isConverting || pendingCount === 0}
                                    className={cn(
                                        "w-full py-4 sm:py-5 rounded-2xl font-black text-lg transition-all active:scale-[0.98] flex items-center justify-center gap-3 shadow-xl",
                                        isConverting || pendingCount === 0
                                            ? "bg-slate-100 text-slate-400 cursor-not-allowed" 
                                            : "bg-slate-900 text-white hover:bg-slate-800 shadow-slate-200"
                                    )}
                                >
                                    {isConverting ? (
                                        <>
                                            <Loader2 size={20} className="animate-spin" />
                                            Converting... Please wait
                                        </>
                                    ) : (
                                        <>
                                            <Download size={20} />
                                            {pendingCount === 0 ? "All files converted" : `Convert ${pendingCount} Document${pendingCount > 1 ? 's' : ''}`}
                                        </>
                                    )}
                                </button>

                                <p className="text-center text-[11px] text-slate-400 font-medium mt-3">
                                    Converted files automatically downloaded. Originals are purged immediately.
                                </p>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            <FAQ
                items={faqs}
                subtitle="Common questions about our document converter."
            />
        </div>
    );
};

export default DocToPDF;
