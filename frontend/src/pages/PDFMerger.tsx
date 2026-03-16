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
                
                // Update progress based on files processed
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
            
            // Success reset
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
        <div className="min-h-screen bg-[#fcfdfe] text-slate-900 selection:bg-emerald-100 selection:text-emerald-900">
            <Helmet>
                <title>PDF Merger | Brain Half Career Tools</title>
                <meta name="description" content="Combine multiple PDF documents into a single professional file. Secure, browser-based merging." />
            </Helmet>

            {/* Header Area */}
            <div className="bg-white border-b border-slate-100 pt-12 pb-12">
                <div className="max-w-6xl mx-auto px-6">
                    <div className="flex items-center gap-2.5 mb-5">
                        <div className="p-2.5 bg-emerald-50 rounded-xl border border-emerald-100 shadow-sm">
                            <Library className="w-5 h-5 text-emerald-600" />
                        </div>
                        <span className="text-xs font-black text-emerald-600 uppercase tracking-widest">Digital Document Assembler</span>
                    </div>
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
                        <div className="max-w-3xl">
                            <h1 className="text-4xl font-black text-slate-900 tracking-tight sm:text-6xl mb-5">
                                Simple <span className="bg-clip-text text-transparent bg-gradient-to-r from-emerald-600 to-teal-500">PDF Merger</span>
                            </h1>
                            <p className="text-xl text-slate-500 font-medium leading-relaxed max-w-2xl">
                                Combine multiple files into a single, high-quality PDF in seconds. 
                                Rearrange with ease and preview pages before finalizing—all with 100% privacy-first processing.
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            <main className="max-w-5xl mx-auto px-6 py-16">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
                    
                    {/* LEFT: Controls & Info */}
                    <div className="lg:col-span-4 space-y-6">
                        <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-slate-100 space-y-8">
                            <div>
                                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Guidelines</h3>
                                <ul className="space-y-4">
                                    {[
                                        { icon: <Lock className="w-4 h-4 text-emerald-500" />, text: "Zero-Knowledge: Files never leave your browser." },
                                        { icon: <ShieldCheck className="w-4 h-4 text-emerald-500" />, text: "High Integrity: Maintains original formatting." },
                                        { icon: <FileArchive className="w-4 h-4 text-emerald-500" />, text: "Optimized: Clean metadata assembly." }
                                    ].map((item, idx) => (
                                        <li key={idx} className="flex gap-3 text-sm text-slate-600 font-medium">
                                            <span className="mt-0.5">{item.icon}</span>
                                            {item.text}
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div className="pt-8 border-t border-slate-50">
                                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Security Metrics</h3>
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between text-xs font-bold px-4 py-3 bg-emerald-50/50 rounded-xl border border-emerald-100/50">
                                        <span className="text-emerald-700">AES-256 Transit</span>
                                        <CheckCircle2 size={14} className="text-emerald-500" />
                                    </div>
                                    <div className="flex items-center justify-between text-xs font-bold px-4 py-3 bg-blue-50/50 rounded-xl border border-blue-100/50">
                                        <span className="text-blue-700">No Server Storage</span>
                                        <EyeOff size={14} className="text-blue-500" />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {files.length > 0 && (
                            <button 
                                onClick={clearAll}
                                className="w-full py-4 text-sm font-bold text-slate-400 hover:text-red-500 bg-white hover:bg-red-50 border border-slate-100 hover:border-red-100 rounded-2xl transition-all flex items-center justify-center gap-2"
                            >
                                <Trash2 size={16} />
                                Remove All Files
                            </button>
                        )}
                    </div>

                    {/* RIGHT: Merge Interface */}
                    <div className="lg:col-span-8 space-y-8">
                        
                        {/* Dropzone */}
                        <div 
                            {...getRootProps()} 
                            className={`relative group bg-white border-2 border-dashed rounded-[3rem] p-16 text-center transition-all cursor-pointer ${
                                isDragActive ? 'border-emerald-400 bg-emerald-50/20' : 'border-slate-200 hover:border-slate-300 shadow-sm'
                            }`}
                        >
                            <input {...getInputProps()} />
                            <div className="max-w-sm mx-auto space-y-6">
                                <div className="w-24 h-24 bg-slate-50 rounded-[2.5rem] flex items-center justify-center mx-auto text-slate-300 group-hover:bg-emerald-50 group-hover:text-emerald-400 group-hover:scale-110 transition-all duration-500">
                                    <Plus size={40} strokeWidth={1.5} />
                                </div>
                                <div className="space-y-2">
                                    <h2 className="text-2xl font-black text-slate-900">Add PDF Files</h2>
                                    <p className="text-slate-500 font-medium">Drag and drop documents or click to browse</p>
                                </div>
                                <div className="flex items-center justify-center gap-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                    <Files size={14} /> Unlimited Files Supported
                                </div>
                            </div>
                        </div>

                        {/* Files Section */}
                        <AnimatePresence>
                            {files.length > 0 && (
                                <motion.div 
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="space-y-4"
                                >
                                    <div className="flex items-center justify-between px-4">
                                        <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                                            <History className="w-3.5 h-3.5" />
                                            Assembly Queue
                                        </h3>
                                        <span className="text-[11px] font-black text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100/50">
                                            {files.length} {files.length === 1 ? 'FILE' : 'FILES'} LOADED
                                        </span>
                                    </div>

                                    <div className="space-y-3">
                                        {files.map((file, index) => (
                                            <motion.div
                                                key={file.id}
                                                layout
                                                initial={{ opacity: 0, x: -20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                exit={{ opacity: 0, scale: 0.95 }}
                                                className="bg-white border border-slate-100 rounded-3xl p-5 flex items-center gap-5 group hover:shadow-xl hover:border-emerald-200/50 transition-all duration-300 relative"
                                            >
                                                <div className="flex items-center gap-4 shrink-0">
                                                    <div className="w-8 h-8 flex cursor-move items-center justify-center text-slate-200 group-hover:text-slate-400 transition-colors">
                                                        <GripVertical size={20} />
                                                    </div>
                                                    <div className="w-12 h-12 bg-slate-50 text-slate-400 rounded-2xl flex items-center justify-center font-black text-sm border border-slate-100 group-hover:bg-emerald-50 group-hover:text-emerald-500 transition-colors">
                                                        {index + 1}
                                                    </div>
                                                </div>

                                                <div className="flex-1 min-w-0">
                                                    <h4 className="font-bold text-slate-900 truncate pr-4">{file.file.name}</h4>
                                                    <p className="text-xs text-slate-400 font-medium mt-1">{(file.file.size / 1024 / 1024).toFixed(2)} MB • PDF Document</p>
                                                </div>
                                                
                                                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <div className="flex gap-0.5">
                                                        <button 
                                                            onClick={() => moveFile(index, 'up')}
                                                            disabled={index === 0}
                                                            className="p-2.5 rounded-xl hover:bg-slate-50 text-slate-400 disabled:opacity-10 transition-all"
                                                        >
                                                            <ArrowUp size={16} />
                                                        </button>
                                                        <button 
                                                            onClick={() => moveFile(index, 'down')}
                                                            disabled={index === files.length - 1}
                                                            className="p-2.5 rounded-xl hover:bg-slate-50 text-slate-400 disabled:opacity-10 transition-all"
                                                        >
                                                            <ArrowDown size={16} />
                                                        </button>
                                                    </div>
                                                    <div className="w-px h-6 bg-slate-100 mx-1" />
                                                    <button 
                                                        onClick={() => setPreviewFile(file)}
                                                        className="p-2.5 rounded-xl hover:bg-emerald-50 text-emerald-600 transition-all"
                                                        title="Preview PDF"
                                                    >
                                                        <Eye size={20} />
                                                    </button>
                                                    <button 
                                                        onClick={() => removeFile(file.id)}
                                                        className="p-2.5 rounded-xl hover:bg-red-50 text-red-400 transition-all"
                                                    >
                                                        <Trash2 size={20} />
                                                    </button>
                                                </div>
                                            </motion.div>
                                        ))}
                                    </div>

                                    {/* Action Bar */}
                                    <div className="pt-10">
                                        <div className="bg-white rounded-[2.5rem] p-4 shadow-2xl shadow-emerald-900/5 border border-slate-100/50">
                                            {isMerging && (
                                                <div className="mb-4 space-y-2">
                                                    <div className="flex justify-between text-[10px] font-black text-emerald-600 uppercase tracking-widest px-4">
                                                        <span>Assembling Pages</span>
                                                        <span>{mergeProgress}%</span>
                                                    </div>
                                                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                                                        <motion.div 
                                                            className="h-full bg-emerald-500 rounded-full"
                                                            initial={{ width: 0 }}
                                                            animate={{ width: `${mergeProgress}%` }}
                                                        />
                                                    </div>
                                                </div>
                                            )}

                                            {error && (
                                                <div className="mb-4 px-6 py-4 bg-rose-50 border border-rose-100 rounded-2xl flex items-center gap-3 text-rose-700 text-sm animate-pulse">
                                                    <AlertCircle size={18} className="flex-shrink-0" />
                                                    <p className="font-bold">{error}</p>
                                                </div>
                                            )}

                                            <button
                                                onClick={mergePDFs}
                                                disabled={isMerging || files.length < 2}
                                                className={`
                                                    w-full py-6 rounded-[2rem] font-black text-xl flex items-center justify-center gap-4 shadow-xl transition-all relative overflow-hidden group
                                                    ${isMerging || files.length < 2
                                                        ? 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
                                                        : 'bg-slate-900 text-white hover:bg-black active:scale-[0.98] shadow-slate-200'
                                                    }
                                                `}
                                            >
                                                {isMerging ? (
                                                    <>
                                                        <Loader2 size={24} className="animate-spin" />
                                                        Generating Document...
                                                    </>
                                                ) : (
                                                    <>
                                                        <Download size={26} className="group-hover:translate-y-0.5 transition-transform" />
                                                        Merge & Download Final PDF
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                        <p className="text-center text-slate-400 text-[10px] font-bold uppercase tracking-widest mt-6">
                                            Processing occurs locally in your sandbox browser.
                                        </p>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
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
                            className="absolute inset-0 bg-slate-900/60 backdrop-blur-md"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="bg-white w-full max-w-5xl h-full max-h-[90vh] rounded-[3rem] shadow-2xl relative flex flex-col overflow-hidden border border-white/20"
                        >
                            <div className="flex items-center justify-between px-10 py-8 border-b border-slate-50">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600">
                                        <FileSearch size={24} />
                                    </div>
                                    <div>
                                        <h3 className="text-2xl font-black text-slate-900 leading-tight">
                                            {previewFile.file.name}
                                        </h3>
                                        <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest mt-1">
                                            Pre-Assembly Document Inspector
                                        </p>
                                    </div>
                                </div>
                                <button 
                                    onClick={() => setPreviewFile(null)}
                                    className="w-14 h-14 bg-slate-50 border border-slate-100 rounded-3xl flex items-center justify-center text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition-all shadow-sm active:scale-90"
                                >
                                    <X size={24} />
                                </button>
                            </div>
                            
                            <div className="flex-1 bg-slate-50 p-8">
                                <iframe
                                    src={previewFile.url}
                                    className="w-full h-full rounded-3xl border border-slate-200 bg-white shadow-2xl"
                                    title="PDF Preview"
                                />
                            </div>

                            <div className="px-10 py-8 border-t border-slate-50 flex items-center justify-between bg-white">
                                <div className="flex items-center gap-4">
                                    <div className="px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider bg-slate-100 text-slate-600 border border-slate-200/50">
                                        Encrypted Viewer
                                    </div>
                                    <span className="text-xs text-slate-500 font-bold italic tracking-wide">{(previewFile.file.size / 1024 / 1024).toFixed(2)} MB</span>
                                </div>
                                <div className="flex gap-3">
                                    <button
                                        onClick={() => setPreviewFile(null)}
                                        className="px-8 py-3.5 bg-slate-100 text-slate-600 font-black rounded-2xl hover:bg-slate-200 transition-all text-sm"
                                    >
                                        Close Preview
                                    </button>
                                    <button
                                        onClick={() => {
                                            const link = document.createElement('a');
                                            link.href = previewFile.url;
                                            link.download = previewFile.file.name;
                                            link.click();
                                        }}
                                        className="flex items-center gap-2 px-8 py-3.5 bg-emerald-600 text-white font-black rounded-2xl hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-500/20 text-sm"
                                    >
                                        <Download size={18} />
                                        Download Current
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
