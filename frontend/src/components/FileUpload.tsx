"use client";
import React, { useCallback, useState, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, File, X, Code, Check, Settings2, ChevronDown, Loader2, Plus } from 'lucide-react';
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
    const [showAdvanced, setShowAdvanced] = useState(false);

    const dataTypes = [
        { id: 'string', name: 'Text' },
        { id: 'number', name: 'Number' },
        { id: 'date', name: 'Date' },
        { id: 'currency', name: 'Currency' },
        { id: 'email', name: 'Email' },
        { id: 'boolean', name: 'Boolean' }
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
        <div className="w-full space-y-4">
            {/* Dropzone */}
            <div
                {...getRootProps()}
                className={cn(
                    "relative border-2 border-dashed rounded-2xl sm:rounded-3xl transition-all duration-300 cursor-pointer flex flex-col items-center justify-center gap-3 group overflow-hidden bg-slate-200/40 backdrop-blur-xl",
                    selectedFiles.length > 0 ? "p-6 sm:p-8" : "p-8 sm:p-12",
                    isDragActive
                        ? "border-emerald-500 bg-emerald-50/70 shadow-lg shadow-emerald-100/50"
                        : "border-slate-200/80 hover:border-emerald-400 hover:shadow-md"
                )}
            >
                <input {...getInputProps()} />

                <div className={cn(
                    "rounded-2xl bg-emerald-50 flex items-center justify-center transition-all duration-300 group-hover:scale-105",
                    selectedFiles.length > 0 ? "w-12 h-12" : "w-16 h-16"
                )}>
                    <UploadCloud className={cn(
                        "text-emerald-500 transition-colors duration-300",
                        selectedFiles.length > 0 ? "w-5 h-5" : "w-7 h-7"
                    )} />
                </div>
                
                <div className="text-center">
                    <p className={cn(
                        "font-bold text-slate-800",
                        selectedFiles.length > 0 ? "text-base" : "text-xl"
                    )}>
                        {isDragActive ? "Drop documents" : selectedFiles.length > 0 ? "Add more files" : "Drop files here or tap to browse"}
                    </p>
                    {selectedFiles.length === 0 && (
                        <div className="mt-2 flex items-center justify-center gap-2">
                            {['PDF', 'JPG', 'PNG'].map(ext => (
                                <span key={ext} className="px-2 py-0.5 text-xs font-semibold bg-slate-50 text-slate-400 rounded-md border border-slate-100">
                                    {ext}
                                </span>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Selected Files & Config */}
            <AnimatePresence>
                {selectedFiles.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 8 }}
                        className="bg-slate-200/60 backdrop-blur-xl rounded-2xl sm:rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden"
                    >
                        {/* File List */}
                        <div className="p-4 sm:p-5">
                            <div className="flex items-center justify-between mb-3">
                                <span className="text-sm font-bold text-slate-500">
                                    {selectedFiles.length} file{selectedFiles.length !== 1 ? 's' : ''} selected
                                </span>
                                <button 
                                    onClick={() => setSelectedFiles([])} 
                                    className="text-xs font-semibold text-slate-400 hover:text-red-500 transition-colors"
                                >
                                    Clear all
                                </button>
                            </div>
                            <div className="space-y-1.5 max-h-36 overflow-y-auto">
                                {selectedFiles.map((file, idx) => (
                                    <div key={idx} className="flex items-center gap-3 p-2.5 bg-slate-50 rounded-xl group">
                                        <File className="w-4 h-4 text-emerald-500 shrink-0" />
                                        <span className="text-base text-slate-700 font-medium truncate flex-1">{file.name}</span>
                                        <button
                                            onClick={() => removeFile(idx)}
                                            className="p-1 text-slate-300 hover:text-red-500 rounded-lg transition-all shrink-0"
                                        >
                                            <X className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Advanced Settings Toggle */}
                        <div className="border-t border-slate-50">
                            <button
                                onClick={() => setShowAdvanced(!showAdvanced)}
                                className="w-full flex items-center justify-between px-4 sm:px-5 py-3 text-xs font-bold text-slate-400 hover:text-slate-600 transition-colors"
                            >
                                <span className="flex items-center gap-1.5">
                                    <Settings2 size={14} />
                                    Advanced Options
                                </span>
                                <ChevronDown size={14} className={cn("transition-transform", showAdvanced && "rotate-180")} />
                            </button>

                            <AnimatePresence>
                                {showAdvanced && (
                                    <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: 'auto', opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        className="overflow-hidden"
                                    >
                                        <div className="px-4 sm:px-5 pb-4 sm:pb-5 space-y-4">
                                            {/* OCR Engine + Merge in one row */}
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                {/* OCR Engine */}
                                                <div className="space-y-1.5">
                                                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">OCR Engine</label>
                                                    <div className="relative">
                                                        <select
                                                            value={ocrEngine}
                                                            onChange={(e) => setOcrEngine(e.target.value)}
                                                            disabled={enginesLoading}
                                                            className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-100 rounded-xl text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-300 transition-all appearance-none cursor-pointer pr-8 font-medium"
                                                        >
                                                            {availableEngines.map(engine => (
                                                                <option key={engine.id} value={engine.id}>
                                                                    {engine.name}
                                                                </option>
                                                            ))}
                                                        </select>
                                                        <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                                                    </div>
                                                </div>

                                                {/* Merge Toggle */}
                                                <div className="space-y-1.5">
                                                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Session Mode</label>
                                                    <button
                                                        onClick={() => setIsMerge(!isMerge)}
                                                        className={cn(
                                                            "w-full flex items-center justify-between p-2.5 rounded-xl border transition-all duration-200 text-sm",
                                                            isMerge 
                                                                ? "bg-emerald-50 border-emerald-200 text-emerald-600" 
                                                                : "bg-slate-50 border-slate-100 text-slate-500"
                                                        )}
                                                    >
                                                        <span className="font-medium text-xs">Merge Results</span>
                                                        <div className={cn(
                                                            "w-8 h-4 rounded-full relative transition-colors duration-200",
                                                            isMerge ? "bg-emerald-500" : "bg-slate-200"
                                                        )}>
                                                            <div className={cn(
                                                                "absolute top-0.5 w-3 h-3 rounded-full bg-white transition-all duration-200 shadow-sm",
                                                                isMerge ? "left-4" : "left-0.5"
                                                            )} />
                                                        </div>
                                                    </button>
                                                </div>
                                            </div>

                                            {/* Schema Builder */}
                                            <div className="space-y-2">
                                                <div className="flex items-center justify-between">
                                                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                                                        <Code size={12} />
                                                        Extraction Schema
                                                    </label>
                                                    <button 
                                                        onClick={addSchemaField}
                                                        className="text-[11px] font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-0.5 transition-colors"
                                                    >
                                                        <Plus size={12} />
                                                        Add
                                                    </button>
                                                </div>

                                                <div className="space-y-2">
                                                    {schemaFields.map((field, idx) => (
                                                        <div key={idx} className="flex items-center gap-2">
                                                            <input
                                                                type="text"
                                                                value={field.name}
                                                                onChange={(e) => updateSchemaField(idx, { name: e.target.value })}
                                                                placeholder="Field name"
                                                                className="flex-1 px-3 py-2.5 text-sm bg-slate-50 border border-slate-100 rounded-xl text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-300 transition-all font-medium placeholder:text-slate-300"
                                                            />
                                                            <div className="relative w-28 shrink-0">
                                                                <select
                                                                    value={field.type}
                                                                    onChange={(e) => updateSchemaField(idx, { type: e.target.value })}
                                                                    className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-100 rounded-xl text-slate-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-300 transition-all appearance-none cursor-pointer pr-7 font-medium"
                                                                >
                                                                    {dataTypes.map(type => (
                                                                        <option key={type.id} value={type.id}>
                                                                            {type.name}
                                                                        </option>
                                                                    ))}
                                                                </select>
                                                                <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                                                            </div>
                                                            {schemaFields.length > 1 && (
                                                                <button
                                                                    onClick={() => removeSchemaField(idx)}
                                                                    className="p-2 text-slate-300 hover:text-red-500 transition-colors shrink-0"
                                                                >
                                                                    <X className="w-3.5 h-3.5" />
                                                                </button>
                                                            )}
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* Process Button */}
                        <div className="p-4 sm:p-5 pt-0">
                            <button
                                onClick={handleProcess}
                                disabled={isUploading || selectedFiles.length === 0}
                                className="w-full py-4 bg-slate-900 hover:bg-slate-800 text-white rounded-xl sm:rounded-2xl font-bold text-lg sm:text-xl transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-slate-200/60 flex items-center justify-center gap-3"
                            >
                                {isUploading 
                                    ? <><Loader2 className="w-5 h-5 animate-spin" /> Processing...</> 
                                    : `Extract ${selectedFiles.length} file${selectedFiles.length !== 1 ? 's' : ''}`
                                }
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
