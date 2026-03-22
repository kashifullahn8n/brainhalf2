import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { PDFDocument } from 'pdf-lib';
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
import FAQ from '../components/FAQ';
import { useAuth } from '../context/AuthContext';
import { AuthPromptModal } from '../components/AuthPromptModal';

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

    const onDrop = useCallback((acceptedFiles: File[]) => {
        const newFiles = acceptedFiles
            .filter(file => file.type === 'application/pdf')
            .map(file => ({
                file,
                id: Math.random().toString(36).substring(7),
                url: URL.createObjectURL(file)
            }));
        
        // Check free limit for guests
        if (!isAuthenticated) {
            const totalAfter = files.length + newFiles.length;
            if (totalAfter > FREE_FILE_LIMIT) {
                // Allow up to the limit, prompt for the rest
                const allowed = Math.max(0, FREE_FILE_LIMIT - files.length);
                if (allowed > 0) {
                    setFiles(prev => [...prev, ...newFiles.slice(0, allowed)]);
                }
                setShowAuthModal(true);
                setError(null);
                return;
            }
        }

        setFiles(prev => [...prev, ...newFiles]);
        setError(null);
    }, [isAuthenticated, files.length]);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: { 'application/pdf': ['.pdf'] }
    });

    const removeFile = (id: string) => {
        const fileToRemove = files.find(f => f.id === id);
        if (fileToRemove) {
            URL.revokeObjectURL(fileToRemove.url);
        }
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

    const clearAll = () => {
        files.forEach(f => URL.revokeObjectURL(f.url));
        setFiles([]);
        setError(null);
        setMergeProgress(0);
    };

    const mergePDFs = async () => {
        if (files.length < 2) {
            setError('Please add at least two PDF files to merge.');
            return;
        }

        setIsMerging(true);
        setError(null);
        setMergeProgress(10);

        try {
            const mergedPdf = await PDFDocument.create();
            
            for (let i = 0; i < files.length; i++) {
                const pdfFile = files[i];
                const arrayBuffer = await pdfFile.file.arrayBuffer();
                const pdf = await PDFDocument.load(arrayBuffer);
                const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
                copiedPages.forEach((page) => mergedPdf.addPage(page));
                
                setMergeProgress(Math.round(10 + (i + 1) / files.length * 80));
            }

            const firstFileName = files[0].file.name.replace(/\.[^/.]+$/, "");
            const outputFileName = `${firstFileName}_merged.pdf`;

            setMergeProgress(95);
            const mergedPdfBytes = await mergedPdf.save();
            const blob = new Blob([new Uint8Array(mergedPdfBytes)], { type: 'application/pdf' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = outputFileName;

            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
            setMergeProgress(100);
            
            setTimeout(() => setMergeProgress(0), 3000);
        } catch (err) {
            console.error('Merge failed:', err);
            setError('Failed to merge PDFs. One of the files might be corrupted or password-protected.');
            setMergeProgress(0);
        } finally {
            setIsMerging(false);
        }
    };

    const faqs = [
        {
            q: "Is there a limit to how many PDFs I can merge?",
            a: "There is no hard limit on the number of files. However, merging very large sets of documents depends on your device's available memory since the process happens locally in your browser."
        },
        {
            q: "Can I reorder files before merging?",
            a: "Yes! Once you upload your PDFs, use the up and down arrows on each file card to arrange them in the exact sequence you want."
        },
        {
            q: "Are password-protected PDFs supported?",
            a: "Currently, we only support unprotected PDFs. Please ensure your files are unlocked before attempting to merge them."
        },
        {
            q: "Does the merging happen on your servers?",
            a: "No. The entire merge process runs locally in your browser using WebAssembly. Your files never leave your device, ensuring complete privacy."
        },
        {
            q: "Will the merged PDF preserve bookmarks and links?",
            a: "The merger preserves page content, fonts, and images perfectly. Bookmarks and internal hyperlinks from original files may not carry over in all cases."
        },
        {
            q: "What's the maximum file size I can merge?",
            a: "There's no fixed limit, but files over 100 MB each may cause slowdowns on devices with limited memory. For very large files, consider splitting them first."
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
                title="Secure PDF Merger"
                description="Combine multiple PDF documents into a single professional file instantly. Secure, browser-based merging for free."
                canonical="/pdf-merger"
                structuredData={structuredData}
            />

            <AuthPromptModal
                isOpen={showAuthModal}
                onClose={() => setShowAuthModal(false)}
                title="Free Limit Reached"
                description={`Merging more than ${FREE_FILE_LIMIT} PDFs requires a free account. Sign in to unlock unlimited merging.`}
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
                        PDF <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500">Merger</span>
                    </h1>
                    <p className="text-base sm:text-lg text-slate-400 font-medium max-w-md mx-auto">
                        Combine multiple PDFs into one file — fast, free & private.
                    </p>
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
                                <Upload className={cn(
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
                                    <p className="text-sm text-slate-400 mt-1">Accepts .pdf files only</p>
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
                            { icon: <Lock size={12} />, text: "Private" },
                            { icon: <ShieldCheck size={12} />, text: "No upload" },
                            { icon: <CheckCircle2 size={12} />, text: "Browser-only" },
                        ].map((badge, i) => (
                            <span key={i} className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-400 bg-white/80 border border-slate-100 rounded-full px-3 py-1.5">
                                {badge.icon}
                                {badge.text}
                            </span>
                        ))}
                    </motion.div>
                )}

                {/* File List */}
                <AnimatePresence>
                    {files.length > 0 && (
                        <motion.div 
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="mt-4 sm:mt-6 space-y-2.5"
                        >
                            {/* Header */}
                            <div className="flex items-center justify-between px-1">
                                <span className="text-xs font-bold text-slate-500">
                                    {files.length} file{files.length !== 1 ? 's' : ''} added
                                </span>
                                <button 
                                    onClick={clearAll}
                                    className="text-xs font-semibold text-slate-400 hover:text-red-500 transition-colors flex items-center gap-1"
                                >
                                    <Trash2 size={12} />
                                    Clear all
                                </button>
                            </div>

                            {/* Files */}
                            <div className="space-y-2">
                                {files.map((file, index) => (
                                    <motion.div
                                        key={file.id}
                                        layout
                                        initial={{ opacity: 0, x: -12 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, scale: 0.95 }}
                                        className="bg-white/60 backdrop-blur-md rounded-xl sm:rounded-2xl p-3 sm:p-4 flex items-center gap-3 border border-slate-100/80 shadow-sm hover:shadow-md transition-all group"
                                    >
                                        {/* Order number */}
                                        <div className="w-7 h-7 sm:w-8 sm:h-8 bg-slate-100 text-slate-500 rounded-lg flex items-center justify-center font-bold text-xs shrink-0">
                                            {index + 1}
                                        </div>

                                        {/* File info */}
                                        <div className="flex-1 min-w-0">
                                            <p className="font-semibold text-slate-800 text-base truncate">{file.file.name}</p>
                                            <p className="text-xs text-slate-400 font-medium">{(file.file.size / 1024 / 1024).toFixed(1)} MB</p>
                                        </div>

                                        {/* Actions */}
                                        <div className="flex items-center gap-1 shrink-0">
                                            <button 
                                                onClick={() => moveFile(index, 'up')}
                                                disabled={index === 0}
                                                className="p-1.5 sm:p-2 rounded-lg text-slate-300 hover:text-slate-600 hover:bg-slate-50 disabled:opacity-20 transition-all"
                                                aria-label="Move up"
                                            >
                                                <ArrowUp size={16} />
                                            </button>
                                            <button 
                                                onClick={() => moveFile(index, 'down')}
                                                disabled={index === files.length - 1}
                                                className="p-1.5 sm:p-2 rounded-lg text-slate-300 hover:text-slate-600 hover:bg-slate-50 disabled:opacity-20 transition-all"
                                                aria-label="Move down"
                                            >
                                                <ArrowDown size={16} />
                                            </button>
                                            <button 
                                                onClick={() => setPreviewFile(file)}
                                                className="p-1.5 sm:p-2 rounded-lg text-slate-300 hover:text-emerald-500 hover:bg-emerald-50 transition-all"
                                                aria-label="Preview"
                                            >
                                                <Eye size={16} />
                                            </button>
                                            <button 
                                                onClick={() => removeFile(file.id)}
                                                className="p-1.5 sm:p-2 rounded-lg text-slate-300 hover:text-red-500 hover:bg-red-50 transition-all"
                                                aria-label="Remove"
                                            >
                                                <X size={16} />
                                            </button>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>

                            {/* Merge Button */}
                            <div className="pt-3 sm:pt-4">
                                {/* Progress bar */}
                                {isMerging && (
                                    <div className="w-full h-1.5 bg-slate-100 rounded-full mb-3 overflow-hidden">
                                        <motion.div 
                                            className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full"
                                            initial={{ width: 0 }}
                                            animate={{ width: `${mergeProgress}%` }}
                                            transition={{ ease: "easeOut" }}
                                        />
                                    </div>
                                )}

                                <button
                                    onClick={mergePDFs}
                                    disabled={isMerging || files.length < 2}
                                    className={cn(
                                        "w-full py-4 sm:py-5 rounded-xl sm:rounded-2xl font-bold text-lg sm:text-xl transition-all active:scale-[0.98] flex items-center justify-center gap-3",
                                        isMerging || files.length < 2
                                            ? "bg-slate-100 text-slate-400 cursor-not-allowed" 
                                            : "bg-slate-900 text-white hover:bg-slate-800 shadow-lg shadow-slate-200/60"
                                    )}
                                >
                                    {isMerging ? (
                                        <>
                                            <Loader2 size={20} className="animate-spin" />
                                            Merging... {mergeProgress}%
                                        </>
                                    ) : (
                                        <>
                                            <Download size={20} />
                                            {files.length < 2 ? "Add at least 2 PDFs" : `Merge ${files.length} files & Download`}
                                        </>
                                    )}
                                </button>

                                {error && (
                                    <motion.div 
                                        initial={{ opacity: 0, y: 4 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="mt-3 px-4 py-3 bg-red-50 text-red-600 text-xs font-medium rounded-xl border border-red-100 flex items-center gap-2"
                                    >
                                        <AlertCircle size={14} />
                                        {error}
                                    </motion.div>
                                )}

                                <p className="text-center text-[11px] text-slate-400 font-medium mt-3">
                                    🔒 Files stay on your device — nothing is uploaded
                                </p>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            <FAQ
                items={faqs}
                subtitle="Common questions about our secure PDF merger tool."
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
                                        <p className="text-[11px] text-slate-400">{(previewFile.file.size / 1024 / 1024).toFixed(2)} MB</p>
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
                                    src={previewFile.url}
                                    className="w-full h-full border-none"
                                    title="PDF Preview"
                                />
                            </div>

                            {/* Modal Footer */}
                            <div className="flex gap-2 p-3 sm:p-4 border-t border-slate-100 bg-white shrink-0">
                                <button
                                    onClick={() => {
                                        const link = document.createElement('a');
                                        link.href = previewFile.url;
                                        link.download = previewFile.file.name;
                                        link.click();
                                    }}
                                    className="flex-1 py-3 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition-all flex items-center justify-center gap-2 text-sm"
                                >
                                    <Download size={16} />
                                    Download
                                </button>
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

export default PDFMerger;
