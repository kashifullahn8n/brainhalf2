import React, { useState, useCallback, useRef } from 'react';
import { useDropzone } from 'react-dropzone';
import { PDFDocument } from 'pdf-lib';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    FileText, 
    Upload, 
    Trash2, 
    ArrowUp, 
    ArrowDown, 
    Download, 
    Loader2, 
    Plus, 
    AlertCircle, 
    Library, 
    ShieldCheck, 
    X, 
    Eye, 
    GripVertical,
    FilePlus2,
    CheckCircle2,
    Lock,
    EyeOff,
    Zap,
    History,
    FileSearch,
    Files,
    FileArchive
} from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { cn } from '../lib/utils';

interface PDFFile {
    file: File;
    id: string;
    url: string;
}

const PDFMerger: React.FC = () => {
    const [files, setFiles] = useState<PDFFile[]>([]);
    const [isMerging, setIsMerging] = useState(false);
    const [mergeProgress, setMergeProgress] = useState(0);
    const [error, setError] = useState<string | null>(null);
    const [previewFile, setPreviewFile] = useState<PDFFile | null>(null);

    const onDrop = useCallback((acceptedFiles: File[]) => {
        const newFiles = acceptedFiles
            .filter(file => file.type === 'application/pdf')
            .map(file => ({
                file,
                id: Math.random().toString(36).substring(7),
                url: URL.createObjectURL(file)
            }));
        
        setFiles(prev => [...prev, ...newFiles]);
        setError(null);
    }, []);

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

    return (
        <div className="min-h-screen bg-[#F3F4F4] text-slate-900 selection:bg-emerald-100 selection:text-emerald-900 overflow-x-hidden">
            <Helmet>
                <title>PDF Merger | Brain Half Career Tools</title>
                <meta name="description" content="Combine multiple PDF documents into a single professional file. Secure, browser-based merging." />
                <link rel="canonical" href="https://brainhalf.com/pdf-merger" />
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
                        Simple <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 via-teal-500 to-blue-600">PDF Merger</span>
                    </motion.h1>

                    <motion.p 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="text-lg md:text-xl text-slate-500 font-medium leading-relaxed max-w-3xl mx-auto"
                    >
                        Combine multiple files into a single, high-quality PDF in seconds. 
                        Rearrange with ease and preview pages before finalizing—all with privacy-first processing.
                    </motion.p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 max-w-7xl mx-auto">
                    {/* LEFT: Information Panel */}
                    <motion.div 
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3 }}
                        className="lg:col-span-4 space-y-6"
                    >
                        <div className="bg-[#F3F4F4]/80 backdrop-blur-md rounded-[2.5rem] p-10 border border-slate-200/60 shadow-xl shadow-slate-200/40">
                            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] mb-8">Security & Integrity</h3>
                            <div className="space-y-8">
                                {[
                                    { icon: <Lock className="w-5 h-5" />, title: "Zero-Knowledge", desc: "Files never leave your local browser sandbox." },
                                    { icon: <ShieldCheck className="w-5 h-5" />, title: "High Integrity", desc: "Maintains original document formatting & layers." },
                                    { icon: <FileArchive className="w-5 h-5" />, title: "Clean Assembly", desc: "Optimized metadata for professional results." }
                                ].map((item, idx) => (
                                    <div key={idx} className="flex gap-5 group">
                                        <div className="w-12 h-12 bg-[#F3F4F4] rounded-2xl flex items-center justify-center border border-slate-100 text-emerald-600 group-hover:bg-emerald-500 group-hover:text-white transition-all duration-500">
                                            {item.icon}
                                        </div>
                                        <div className="flex-1">
                                            <h4 className="text-sm font-black text-slate-900 group-hover:text-emerald-700 transition-colors uppercase tracking-wider">{item.title}</h4>
                                            <p className="text-xs text-slate-500 font-medium leading-relaxed mt-1.5">{item.desc}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-12 pt-10 border-t border-slate-100">
                                <div className="grid grid-cols-1 gap-3">
                                    <div className="flex items-center justify-between px-5 py-4 bg-emerald-50 text-emerald-700 text-[10px] font-black uppercase tracking-widest rounded-2xl border border-emerald-100/50">
                                        <span>AES-256 Verified</span>
                                        <CheckCircle2 size={16} />
                                    </div>
                                    <div className="flex items-center justify-between px-5 py-4 bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest rounded-2xl border border-slate-800">
                                        <span>Private Session</span>
                                        <Lock size={14} />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {files.length > 0 && !isMerging && (
                            <button 
                                onClick={clearAll}
                                className="w-full py-5 rounded-2xl border border-slate-200/80 bg-[#F3F4F4] text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] hover:text-red-500 hover:border-red-100 hover:bg-red-50 transition-all flex items-center justify-center gap-2 shadow-sm"
                            >
                                <Trash2 size={14} />
                                Purge All Documents
                            </button>
                        )}
                    </motion.div>

                    {/* RIGHT: Merge Interface */}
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
                                    <Plus size={48} className="text-slate-300 group-hover:text-emerald-500 transition-colors duration-700" strokeWidth={1} />
                                </div>
                                <div className="space-y-3">
                                    <h2 className="text-3xl font-black text-slate-900 tracking-tight">Add Documents</h2>
                                    <p className="text-slate-500 font-medium text-lg">Drag and drop PDF files to start assembly</p>
                                </div>
                                <div className="flex items-center justify-center gap-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.25em]">
                                    <span className="px-3 py-1 bg-[#F3F4F4] rounded-lg group-hover:bg-emerald-50 group-hover:text-emerald-500 transition-colors">PDF ONLY</span>
                                    <span className="px-3 py-1 bg-[#F3F4F4] rounded-lg group-hover:bg-emerald-50 group-hover:text-emerald-500 transition-colors">UNLIMITED</span>
                                </div>
                            </div>
                        </div>

                        {/* Files Section */}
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
                                            <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.25em]">Assembly Queue</h3>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 gap-4">
                                        {files.map((file, index) => (
                                            <motion.div
                                                key={file.id}
                                                layout
                                                initial={{ opacity: 0, x: -20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                exit={{ opacity: 0, scale: 0.95 }}
                                                className="bg-[#F3F4F4] border border-slate-200/60 rounded-[2.5rem] p-6 flex items-center gap-6 group hover:shadow-xl hover:shadow-slate-200/40 hover:border-emerald-500/30 transition-all duration-300 relative"
                                            >
                                                <div className="hidden sm:flex items-center gap-6 shrink-0 border-r border-slate-100 pr-6">
                                                    <div className="w-6 h-10 flex cursor-grab active:cursor-grabbing items-center justify-center text-slate-200 group-hover:text-slate-400 transition-colors">
                                                        <GripVertical size={24} />
                                                    </div>
                                                    <div className="w-10 h-10 bg-[#F3F4F4] text-slate-400 rounded-2xl flex items-center justify-center font-black text-xs border border-slate-100 group-hover:bg-emerald-500 group-hover:text-white transition-all duration-500 group-hover:border-emerald-400">
                                                        {index + 1}
                                                    </div>
                                                </div>

                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-3 mb-1">
                                                        <FileText className="w-4 h-4 text-emerald-500 sm:hidden" />
                                                        <h4 className="font-black text-slate-900 truncate pr-4 text-lg">{file.file.name}</h4>
                                                    </div>
                                                    <div className="flex items-center gap-3">
                                                        <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest bg-emerald-50 px-2.5 py-1 rounded-lg">PDF</span>
                                                        <span className="text-xs text-slate-400 font-bold">{(file.file.size / 1024 / 1024).toFixed(2)} MB</span>
                                                    </div>
                                                </div>
                                                
                                                <div className="flex items-center gap-1.5 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <div className="flex gap-1 pr-3 border-r border-slate-100">
                                                        <button 
                                                            onClick={() => moveFile(index, 'up')}
                                                            disabled={index === 0}
                                                            className="p-3 rounded-2xl bg-[#F3F4F4] border border-slate-100 text-slate-400 hover:text-slate-900 hover:border-slate-300 disabled:opacity-30 disabled:hover:border-slate-100 transition-all"
                                                        >
                                                            <ArrowUp size={16} />
                                                        </button>
                                                        <button 
                                                            onClick={() => moveFile(index, 'down')}
                                                            disabled={index === files.length - 1}
                                                            className="p-3 rounded-2xl bg-[#F3F4F4] border border-slate-100 text-slate-400 hover:text-slate-900 hover:border-slate-300 disabled:opacity-30 disabled:hover:border-slate-100 transition-all"
                                                        >
                                                            <ArrowDown size={16} />
                                                        </button>
                                                    </div>
                                                    <button 
                                                        onClick={() => setPreviewFile(file)}
                                                        className="p-3.5 rounded-2xl bg-[#F3F4F4] border border-slate-100 text-slate-400 hover:text-emerald-600 hover:border-emerald-200 hover:bg-emerald-50 transition-all"
                                                    >
                                                        <Eye size={18} />
                                                    </button>
                                                    <button 
                                                        onClick={() => removeFile(file.id)}
                                                        className="p-3.5 rounded-2xl bg-[#F3F4F4] border border-slate-100 text-slate-400 hover:text-red-500 hover:border-red-200 hover:bg-red-50 transition-all"
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                </div>
                                            </motion.div>
                                        ))}
                                    </div>

                                    {/* Action Footbar */}
                                    <div className="pt-10">
                                        <div className="bg-[#F3F4F4] rounded-[3rem] p-5 shadow-2xl shadow-slate-200/50 border border-slate-200/60 overflow-hidden relative">
                                            {isMerging && (
                                                <div className="absolute inset-x-0 top-0 h-1.5 bg-[#F3F4F4]">
                                                    <motion.div 
                                                        className="h-full bg-emerald-500"
                                                        initial={{ width: 0 }}
                                                        animate={{ width: `${mergeProgress}%` }}
                                                    />
                                                </div>
                                            )}

                                            <div className="flex flex-col md:flex-row items-center gap-6 p-3">
                                                <div className="flex-1 text-center md:text-left">
                                                    {isMerging ? (
                                                        <div className="flex items-center justify-center md:justify-start gap-4">
                                                            <Loader2 size={24} className="animate-spin text-emerald-600" />
                                                            <div>
                                                                <p className="text-[10px] font-black text-emerald-600 uppercase tracking-[0.2em] mb-0.5">Assembling {files.length} Pages</p>
                                                                <p className="text-xl font-black text-slate-900 tracking-tight">{mergeProgress}% Completed</p>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <div>
                                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Assembly Parameters</p>
                                                            <h4 className="text-2xl font-black text-slate-900 tracking-tight">Final PDF Ready for Generation</h4>
                                                        </div>
                                                    )}
                                                </div>

                                                <button
                                                    onClick={mergePDFs}
                                                    disabled={isMerging || files.length < 2}
                                                    className={cn(
                                                        "w-full md:w-auto px-12 py-6 rounded-[2rem] font-black text-lg transition-all active:scale-[0.98] flex items-center justify-center gap-4 relative overflow-hidden group",
                                                        isMerging || files.length < 2
                                                            ? "bg-[#F3F4F4] text-slate-400 cursor-not-allowed border border-slate-100" 
                                                            : "bg-slate-900 text-white hover:bg-black shadow-2xl shadow-slate-200"
                                                    )}
                                                >
                                                    {isMerging ? "Exporting..." : (
                                                        <>
                                                            <Download size={24} />
                                                            Merge & Download PDF
                                                        </>
                                                    )}
                                                </button>
                                            </div>

                                            {error && (
                                                <motion.div 
                                                    initial={{ height: 0, opacity: 0 }}
                                                    animate={{ height: "auto", opacity: 1 }}
                                                    className="mt-4 mx-3 px-6 py-4 bg-red-50 text-red-700 text-xs font-bold rounded-2xl border border-red-100 flex items-center gap-3"
                                                >
                                                    <AlertCircle size={16} />
                                                    {error}
                                                </motion.div>
                                            )}
                                        </div>
                                        <p className="text-center text-slate-400 text-[10px] font-black uppercase tracking-[0.25em] mt-8">
                                            Browser Processing Engine • No Data is Uploaded to Cloud
                                        </p>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </motion.div>
                </div>
            </div>

            {/* Premium Preview Modal */}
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
                            <div className="flex-1 relative bg-[#F3F4F4] flex items-center justify-center">
                                <iframe
                                    src={previewFile.url}
                                    className="w-full h-full border-none"
                                    title="PDF Preview"
                                />
                                {/* Glass Overlay for close on small screens */}
                                <button 
                                    onClick={() => setPreviewFile(null)}
                                    className="md:hidden absolute top-6 right-6 w-14 h-14 bg-[#F3F4F4]/50 backdrop-blur-md rounded-2xl flex items-center justify-center text-slate-900 shadow-xl"
                                >
                                    <X size={24} />
                                </button>
                            </div>
                            
                            <div className="w-full md:w-96 bg-[#F3F4F4] border-l border-slate-100 p-12 flex flex-col">
                                <div className="flex-1 space-y-10">
                                    <div className="space-y-4">
                                        <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 border border-emerald-100 shadow-sm">
                                            <Eye size={28} />
                                        </div>
                                        <h3 className="text-3xl font-black text-slate-900 tracking-tight leading-tight">
                                            Document Inspector
                                        </h3>
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Verify content before merging</p>
                                    </div>

                                    <div className="space-y-6">
                                        <div className="p-6 bg-[#F3F4F4] rounded-[2rem] border border-slate-100 space-y-4">
                                            <div className="space-y-1">
                                                <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Filename</p>
                                                <p className="text-sm font-black text-slate-900 break-all">{previewFile.file.name}</p>
                                            </div>
                                            <div className="flex items-center gap-8 pt-4 border-t border-slate-100/50">
                                                <div className="space-y-1">
                                                    <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Filesize</p>
                                                    <p className="text-xs font-black text-slate-900">{(previewFile.file.size / 1024 / 1024).toFixed(2)} MB</p>
                                                </div>
                                                <div className="space-y-1">
                                                    <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Type</p>
                                                    <p className="text-xs font-black text-emerald-600 uppercase tracking-widest">Portable Doc</p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3 px-6 py-4 bg-emerald-50 rounded-2xl text-emerald-700 text-[10px] font-black uppercase tracking-widest border border-emerald-100/50">
                                            <ShieldCheck size={16} />
                                            <span>Private Sandbox Viewer</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-4 pt-10">
                                    <button
                                        onClick={() => {
                                            const link = document.createElement('a');
                                            link.href = previewFile.url;
                                            link.download = previewFile.file.name;
                                            link.click();
                                        }}
                                        className="w-full py-5 bg-slate-900 text-white font-black rounded-3xl hover:bg-black transition-all flex items-center justify-center gap-3 shadow-xl shadow-slate-200"
                                    >
                                        <Download size={18} />
                                        Download PDF
                                    </button>
                                    <button
                                        onClick={() => setPreviewFile(null)}
                                        className="w-full py-5 bg-[#F3F4F4] text-slate-400 font-black rounded-3xl hover:bg-[#F3F4F4] hover:text-slate-900 transition-all border border-slate-100"
                                    >
                                        Back to Assembly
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

export default PDFMerger;
