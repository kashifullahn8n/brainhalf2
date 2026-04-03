"use client";
import React, { useState, useCallback, Suspense } from 'react';
import dynamic from 'next/dynamic';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    FileText, 
    Trash2, 
    ArrowUp, 
    ArrowDown, 
    Download, 
    Loader2, 
    AlertCircle, 
    ShieldCheck, 
    X, 
    Eye, 
    CheckCircle2,
    Lock,
    Upload
} from 'lucide-react';
import SEO from '../components/SEO';
import { cn } from '../lib/utils';
import { useAuth } from '../context/AuthContext';

// Lazy load heavy components
const FAQ = dynamic(() => import('../components/FAQ'), { ssr: false, loading: () => <div className="py-10 flex justify-center"><Loader2 className="animate-spin text-slate-200" /></div> });
const AuthPromptModal = dynamic(() => import('../components/AuthPromptModal').then(mod => mod.AuthPromptModal), { ssr: false });
const PDFDocument = dynamic(() => import('pdf-lib').then(mod => mod.PDFDocument), { ssr: false });

const FREE_FILE_LIMIT = 2;

interface PDFFile {
    file: File;
    id: string;
    url: string;
}

const PDFMerger: React.FC = () => {
    const { isAuthenticated } = useAuth();
    const [files, setFiles] = useState<PDFFile[]>([]);
    const [isMerging, setIsMerging] = useState(false);
    const [mergeProgress, setMergeProgress] = useState(0);
    const [error, setError] = useState<string | null>(null);
    const [previewFile, setPreviewFile] = useState<PDFFile | null>(null);
    const [showAuthModal, setShowAuthModal] = useState(false);
    const [processCount, setProcessCount] = useState(0);

    const onDrop = useCallback((acceptedFiles: File[]) => {
        const newFiles = acceptedFiles
            .filter(file => file.type === 'application/pdf')
            .map(file => ({
                file,
                id: Math.random().toString(36).substring(7),
                url: URL.createObjectURL(file)
            }));

        if (newFiles.length === 0) return;

        if (!isAuthenticated) {
            const totalAfter = processCount + newFiles.length;
            if (totalAfter > FREE_FILE_LIMIT) { setShowAuthModal(true); return; }
            setProcessCount(totalAfter);
        }

        setFiles(prev => [...prev, ...newFiles]);
        setError(null);
    }, [isAuthenticated, processCount]);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: { 'application/pdf': ['.pdf'] }
    });

    const removeFile = (id: string) => {
        setFiles(prev => prev.filter(f => f.id !== id));
        if (previewFile?.id === id) setPreviewFile(null);
    };

    const moveFile = (index: number, direction: 'up' | 'down') => {
        const newIndex = direction === 'up' ? index - 1 : index + 1;
        if (newIndex < 0 || newIndex >= files.length) return;
        const newFiles = [...files];
        [newFiles[index], newFiles[newIndex]] = [newFiles[newIndex], newFiles[index]];
        setFiles(newFiles);
    };

    const mergePDFs = async () => {
        if (files.length < 2) {
            setError('Add 2+ PDFs to merge');
            return;
        }

        setIsMerging(true);
        setError(null);
        setMergeProgress(10);

        try {
            const { PDFDocument } = await import('pdf-lib');
            const mergedPdf = await PDFDocument.create();
            for (let i = 0; i < files.length; i++) {
                const pdfFile = files[i];
                const arrayBuffer = await pdfFile.file.arrayBuffer();
                const pdf = await PDFDocument.load(arrayBuffer);
                const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
                copiedPages.forEach((page) => mergedPdf.addPage(page));
                setMergeProgress(Math.round(10 + (i + 1) / files.length * 80));
            }

            const mergedPdfBytes = await mergedPdf.save();
            const blob = new Blob([new Uint8Array(mergedPdfBytes)], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `merged_${files[0].file.name}`;
            link.click();
            URL.revokeObjectURL(url);
            setMergeProgress(100);
            setTimeout(() => setMergeProgress(0), 2000);
        } catch (err) {
            setError('Failed to merge PDFs. One file may be too large or protected.');
            setMergeProgress(0);
        } finally { setIsMerging(false); }
    };

    const faqs = [
        { q: "Is there a limit to how many PDFs I can merge?", a: "No hard limit, but browser memory determines the capacity for large files." },
        { q: "Does the merging happen on your servers?", a: "No. The entire merge process runs locally and privately in your browser." }
    ];

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 selection:bg-emerald-100 selection:text-emerald-900 overflow-x-hidden relative">
            <SEO title="Secure PDF Merger" description="Combine multiple PDF documents into a single professional file instantly." canonical="/pdf-merger" />

            <div className="fixed inset-0 z-0 pointer-events-none opacity-40">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-100/20 rounded-full blur-[120px]" />
            </div>

            <div className="relative z-10 w-full max-w-2xl mx-auto px-4 sm:px-6 pt-24 sm:pt-32 pb-24">
                <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
                    <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-2">
                        PDF <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500">Merger</span>
                    </h1>
                    <p className="text-base text-slate-400 font-medium italic">Combine multiple PDFs instantly — fast, free & private.</p>
                </motion.div>

                <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                    <div {...getRootProps()} className={cn("group relative bg-slate-200/40 backdrop-blur-xl rounded-2xl border-2 border-dashed transition-all duration-300 cursor-pointer p-10 text-center", isDragActive ? "border-emerald-500 bg-emerald-50/70" : "border-slate-200 hover:border-emerald-400")}>
                        <input {...getInputProps()} />
                        <div className="flex flex-col items-center gap-3">
                            <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center transition-transform group-hover:scale-105"><Upload className="text-emerald-500 w-6 h-6" /></div>
                            <h3 className="text-lg font-bold text-slate-800">Drop PDFs here or tap to browse</h3>
                        </div>
                    </div>
                </motion.div>

                <AnimatePresence>
                    {files.length > 0 && (
                        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mt-6 space-y-3">
                            <div className="flex items-center justify-between px-1">
                                <span className="text-xs font-black text-slate-400 uppercase tracking-widest">{files.length} ITEMS ADDED</span>
                                <button onClick={() => setFiles([])} className="text-xs font-black text-red-400 uppercase tracking-widest hover:text-red-500">CLEAR ALL</button>
                            </div>

                            <div className="space-y-2">
                                {files.map((file, index) => (
                                    <div key={file.id} className="bg-white/70 backdrop-blur-md rounded-2xl p-4 flex items-center gap-3 border border-slate-100/80 shadow-sm transition-all group">
                                        <div className="w-8 h-8 bg-slate-100 text-slate-500 rounded-lg flex items-center justify-center font-black text-xs shrink-0">{index + 1}</div>
                                        <div className="flex-1 min-w-0">
                                            <p className="font-bold text-slate-800 text-sm truncate">{file.file.name}</p>
                                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{(file.file.size / 1024 / 1024).toFixed(1)} MB</p>
                                        </div>
                                        <div className="flex items-center gap-1 shrink-0">
                                            <button onClick={() => moveFile(index, 'up')} disabled={index === 0} className="p-1.5 rounded-lg text-slate-300 hover:text-slate-600 disabled:opacity-20"><ArrowUp size={16} /></button>
                                            <button onClick={() => moveFile(index, 'down')} disabled={index === files.length - 1} className="p-1.5 rounded-lg text-slate-300 hover:text-slate-600 disabled:opacity-20"><ArrowDown size={16} /></button>
                                            <button onClick={() => removeFile(file.id)} className="p-1.5 rounded-lg text-slate-300 hover:text-red-500"><X size={16} /></button>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="pt-4">
                                {isMerging && <div className="w-full h-1 bg-slate-100 rounded-full mb-4 overflow-hidden"><motion.div className="h-full bg-emerald-500" initial={{ width: 0 }} animate={{ width: `${mergeProgress}%` }} /></div>}
                                <button onClick={mergePDFs} disabled={isMerging || files.length < 2} className={cn("w-full py-5 rounded-2xl font-black text-lg transition-all active:scale-[0.98] flex items-center justify-center gap-3 shadow-xl shadow-slate-200", isMerging || files.length < 2 ? "bg-slate-100 text-slate-400" : "bg-slate-900 text-white hover:bg-slate-800")}>
                                    {isMerging ? <Loader2 size={20} className="animate-spin" /> : <Download size={20} />}
                                    {isMerging ? `MERGING... ${mergeProgress}%` : `MERGE & DOWNLOAD`}
                                </button>
                                {error && <div className="mt-3 text-red-500 text-xs font-black text-center uppercase tracking-widest">{error}</div>}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                <Suspense fallback={null}><FAQ items={faqs} /></Suspense>
            </div>
            <AuthPromptModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} title="Free Limit Reached" description="Sign in to merge more than 2 PDFs. It's free and always private." />
        </div>
    );
};

export default PDFMerger;
