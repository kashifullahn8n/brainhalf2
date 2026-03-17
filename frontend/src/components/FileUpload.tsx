import React, { useCallback, useState, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, File, X, Code, Check, Settings2, ChevronDown, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../lib/utils';
import { API_URL } from '../config';

interface FileUploadProps {
    onFilesSelected: (files: File[], schema?: string, isMerge?: boolean, ocrEngine?: string) => void;
    isUploading: boolean;
}

interface OCREngine {
    id: string;
    name: string;
    description: string;
}

export function FileUpload({ onFilesSelected, isUploading }: FileUploadProps) {
    const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
    const [schemaFields, setSchemaFields] = useState<{name: string, type: string}[]>([{ name: "", type: "string" }]);
    const [isMerge, setIsMerge] = useState(true);
    const [ocrEngine, setOcrEngine] = useState("tesseract");
    const [availableEngines, setAvailableEngines] = useState<OCREngine[]>([]);
    const [enginesLoading, setEnginesLoading] = useState(true);

    const dataTypes = [
        { id: 'string', name: 'Text', icon: 'abc' },
        { id: 'number', name: 'Number', icon: '123' },
        { id: 'date', name: 'Date', icon: '📅' },
        { id: 'currency', name: 'Currency', icon: '$' },
        { id: 'email', name: 'Email', icon: '@' },
        { id: 'boolean', name: 'Boolean', icon: '✓' }
    ];

    useEffect(() => {
        async function fetchEngines() {
            try {
                const res = await fetch(`${API_URL}/ocr/engines`);
                if (res.ok) {
                    const data = await res.json();
                    setAvailableEngines(data.engines || []);
                    if (data.engines?.length > 0) {
                        setOcrEngine(data.engines[0].id);
                    }
                }
            } catch (err) {
                console.error("Failed to fetch OCR engines:", err);
                setAvailableEngines([
                    { id: "tesseract", name: "Tesseract OCR", description: "Default OCR engine." }
                ]);
            } finally {
                setEnginesLoading(false);
            }
        }
        fetchEngines();
    }, []);

    const onDrop = useCallback((acceptedFiles: File[]) => {
        setSelectedFiles(prev => [...prev, ...acceptedFiles]);
    }, []);

    const removeFile = (index: number) => {
        setSelectedFiles(prev => prev.filter((_, i) => i !== index));
    };

    const handleProcess = () => {
        // Convert schema fields to a format the backend expects (e.g., name:type, name:type)
        const schemaString = schemaFields
            .filter(f => f.name.trim())
            .map(f => `${f.name.trim()}:${f.type}`)
            .join(', ');
            
        onFilesSelected(selectedFiles, schemaString, isMerge, ocrEngine);
        setSelectedFiles([]);
        setSchemaFields([{ name: "", type: "string" }]);
    };

    const addSchemaField = () => {
        setSchemaFields(prev => [...prev, { name: "", type: "string" }]);
    };

    const removeSchemaField = (idx: number) => {
        if (schemaFields.length > 1) {
            setSchemaFields(prev => prev.filter((_, i) => i !== idx));
        }
    };

    const updateSchemaField = (idx: number, updates: Partial<{name: string, type: string}>) => {
        setSchemaFields(prev => prev.map((f, i) => i === idx ? { ...f, ...updates } : f));
    };

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'image/*': ['.jpeg', '.jpg', '.png'],
            'application/pdf': ['.pdf']
        },
        disabled: isUploading
    });

    return (
        <div className="w-full max-w-4xl mx-auto my-8 space-y-8">
            {/* Step 1: Dropzone */}
            <div
                {...getRootProps()}
                className={cn(
                    "relative border-2 border-dashed rounded-[3rem] p-12 md:p-20 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer flex flex-col items-center justify-center gap-8 group overflow-hidden bg-[#F3F4F4]/50 backdrop-blur-sm shadow-sm",
                    isDragActive
                        ? "border-emerald-500 bg-emerald-50 shadow-[0_32px_64px_-12px_rgba(16,185,129,0.15)] scale-[1.01]"
                        : "border-slate-200 hover:border-emerald-500/50 hover:bg-[#F3F4F4] hover:shadow-xl hover:shadow-slate-200/50"
                )}
            >
                {/* Background Glow */}
                <div className="absolute inset-0 bg-gradient-to-tr from-emerald-50/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                
                <input {...getInputProps()} />

                <div className={cn(
                    "w-24 h-24 rounded-[2rem] bg-[#F3F4F4] border border-slate-100 shadow-sm flex items-center justify-center transition-all duration-700 group-hover:scale-110 group-hover:rotate-6 group-hover:shadow-[0_20px_40px_-12px_rgba(0,0,0,0.1)] group-hover:border-emerald-100",
                    isDragActive && "scale-110 rotate-6 border-emerald-500 shadow-[0_20px_40px_-12px_rgba(16,185,129,0.2)]"
                )}>
                    <UploadCloud className={cn("w-10 h-10 text-slate-300 transition-colors duration-700 group-hover:text-emerald-500", isDragActive && "text-emerald-500")} />
                </div>
                
                <div className="text-center space-y-4 relative z-10">
                    <h3 className="text-3xl font-black text-slate-900 tracking-tight group-hover:text-emerald-700 transition-colors">
                        {isDragActive ? "Drop documents" : "Extract Documents"}
                    </h3>
                    <div className="space-y-2">
                        <p className="text-slate-500 font-medium">
                            Drag and drop or click to upload PDF & images
                        </p>
                        <div className="flex items-center justify-center gap-2">
                            {['PDF', 'JPG', 'PNG'].map(ext => (
                                <span key={ext} className="px-2.5 py-1 text-[10px] font-black bg-[#F3F4F4] text-slate-400 rounded-lg group-hover:bg-emerald-50 group-hover:text-emerald-500 transition-colors">
                                    {ext}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Step 2: Preview & Configuration */}
            <AnimatePresence>
                {selectedFiles.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="bg-[#F3F4F4] p-8 md:p-10 rounded-[3rem] border border-slate-200/60 shadow-2xl shadow-slate-200/50 space-y-10 overflow-hidden relative"
                    >
                        {/* File List */}
                        <div className="space-y-4">
                            <h4 className="flex items-center justify-between">
                                <span className="text-sm font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                                    <File className="w-4 h-4 text-emerald-500" />
                                    Queue: {selectedFiles.length} item{selectedFiles.length !== 1 && 's'}
                                </span>
                                <button 
                                    onClick={() => setSelectedFiles([])} 
                                    className="text-[10px] font-black text-slate-400 hover:text-red-500 uppercase tracking-[0.2em] transition-colors"
                                >
                                    Clear All
                                </button>
                            </h4>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                                {selectedFiles.map((file, idx) => (
                                    <div key={idx} className="flex items-center gap-4 p-4 bg-[#F3F4F4] rounded-2xl border border-slate-100 group hover:border-emerald-500/30 transition-all">
                                        <div className="p-2.5 bg-[#F3F4F4] rounded-xl border border-slate-200 text-emerald-500 shadow-sm">
                                            <File className="w-4 h-4" />
                                        </div>
                                        <span className="text-sm text-slate-700 font-semibold truncate flex-1">{file.name}</span>
                                        <button
                                            onClick={() => removeFile(idx)}
                                            className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                                        >
                                            <X className="w-4 h-4" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="h-px bg-[#F3F4F4]" />

                        {/* Configuration & Schema */}
                        <div className="space-y-10">
                            <div className="grid md:grid-cols-2 gap-10">
                                {/* OCR Engine Selector */}
                                <div className="space-y-4">
                                    <label className="flex items-center gap-2 text-xs font-black text-slate-500 uppercase tracking-[0.2em]">
                                        <Settings2 className="w-4 h-4 text-emerald-500" />
                                        OCR Engine
                                    </label>
                                    <div className="relative group">
                                        <select
                                            value={ocrEngine}
                                            onChange={(e) => setOcrEngine(e.target.value)}
                                            disabled={enginesLoading}
                                            className="w-full px-6 py-4.5 text-sm bg-[#F3F4F4] border border-slate-200 rounded-2xl text-slate-700 focus:outline-none focus:ring-4 focus:ring-emerald-500/5 focus:border-emerald-500/50 transition-all appearance-none cursor-pointer pr-12 group-hover:border-slate-300 font-bold"
                                        >
                                            {availableEngines.map(engine => (
                                                <option key={engine.id} value={engine.id}>
                                                    {engine.name}
                                                </option>
                                            ))}
                                        </select>
                                        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
                                    </div>
                                </div>

                                {/* Session / Merge */}
                                <div className="space-y-4">
                                    <label className="text-xs font-black text-slate-500 uppercase tracking-[0.2em]">Session Mode</label>
                                    <button
                                        onClick={() => setIsMerge(!isMerge)}
                                        className={cn(
                                            "w-full flex items-center justify-between p-4.5 rounded-2xl border transition-all duration-300",
                                            isMerge 
                                                ? "bg-emerald-50 border-emerald-200 text-emerald-600 shadow-sm" 
                                                : "bg-[#F3F4F4] border-slate-200 text-slate-500 hover:border-slate-300"
                                        )}
                                    >
                                        <div className="flex flex-col items-start gap-1">
                                            <span className="text-xs font-black uppercase tracking-wide">Merge Results</span>
                                            <span className="text-[10px] text-slate-400 font-medium lowercase">Keep all documents in one table</span>
                                        </div>
                                        <div className={cn(
                                            "w-10 h-5 rounded-full relative transition-colors duration-300 ml-4",
                                            isMerge ? "bg-emerald-500" : "bg-slate-200"
                                        )}>
                                            <div className={cn(
                                                "absolute top-1 w-3 h-3 rounded-full bg-[#F3F4F4] transition-all duration-300 shadow-sm",
                                                isMerge ? "left-6" : "left-1"
                                            )} />
                                        </div>
                                    </button>
                                </div>
                            </div>

                            {/* Schema Builder */}
                            <div className="space-y-6">
                                <div className="flex items-center justify-between">
                                    <label className="flex items-center gap-2 text-xs font-black text-slate-500 uppercase tracking-[0.2em]">
                                        <Code className="w-4 h-4 text-emerald-500" />
                                        Extraction Schema
                                    </label>
                                    <button 
                                        onClick={addSchemaField}
                                        className="text-[10px] font-black text-emerald-600 hover:text-emerald-700 uppercase tracking-[0.15em] px-3 py-1 bg-emerald-50 rounded-lg transition-colors"
                                    >
                                        + Add Field
                                    </button>
                                </div>

                                <div className="space-y-3">
                                    {schemaFields.map((field, idx) => (
                                        <div key={idx} className="flex flex-col sm:flex-row items-center gap-3">
                                            <div className="flex-1 w-full relative">
                                                <input
                                                    type="text"
                                                    value={field.name}
                                                    onChange={(e) => updateSchemaField(idx, { name: e.target.value })}
                                                    placeholder="Field Name (e.g. Invoice Number)"
                                                    className="w-full px-5 py-4 text-sm bg-[#F3F4F4] border border-slate-200 rounded-2xl text-slate-700 focus:outline-none focus:ring-4 focus:ring-emerald-500/5 focus:border-emerald-500/50 transition-all font-bold group-hover:border-slate-300 placeholder:text-slate-300"
                                                />
                                            </div>
                                            <div className="w-full sm:w-48 relative">
                                                <select
                                                    value={field.type}
                                                    onChange={(e) => updateSchemaField(idx, { type: e.target.value })}
                                                    className="w-full px-5 py-4 text-sm bg-[#F3F4F4] border border-slate-200 rounded-2xl text-slate-600 focus:outline-none focus:ring-4 focus:ring-emerald-500/5 focus:border-emerald-500/50 transition-all appearance-none cursor-pointer pr-10 font-bold"
                                                >
                                                    {dataTypes.map(type => (
                                                        <option key={type.id} value={type.id}>
                                                            {type.name}
                                                        </option>
                                                    ))}
                                                </select>
                                                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                                            </div>
                                            {schemaFields.length > 1 && (
                                                <button
                                                    onClick={() => removeSchemaField(idx)}
                                                    className="p-4 text-slate-300 hover:text-red-500 transition-colors"
                                                >
                                                    <X className="w-4 h-4" />
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Process Button */}
                        <button
                            onClick={handleProcess}
                            disabled={isUploading || selectedFiles.length === 0}
                            className="group relative w-full overflow-hidden py-6 bg-slate-900 hover:bg-black text-white rounded-3xl font-black uppercase tracking-[0.25em] shadow-2xl shadow-slate-200 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
                        >
                            <div className="relative z-10 flex items-center justify-center gap-4">
                                {isUploading 
                                    ? <><Loader2 className="w-5 h-5 animate-spin" /> Running AI...</> 
                                    : `Extract ${selectedFiles.length} item${selectedFiles.length !== 1 ? 's' : ''}`
                                }
                            </div>
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
