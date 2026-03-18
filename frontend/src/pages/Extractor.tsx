// Brain Half Extractor Page
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileUpload } from '../components/FileUpload';
import { DataDisplay } from '../components/DataDisplay';
import { Loader2, AlertCircle } from 'lucide-react';
import { Helmet } from 'react-helmet-async';

import { API_URL } from '../config';

export const Extractor: React.FC = () => {
    const [data, setData] = useState<any[]>([]);
    const [isUploading, setIsUploading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const resultsRef = useRef<HTMLDivElement>(null);

    // Auto-scroll to results when data arrives
    useEffect(() => {
        if (data.length > 0 && !isUploading) {
            setTimeout(() => {
                resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 100);
        }
    }, [data.length, isUploading]);

    const handleFilesSelected = async (files: File[], schema?: string, isMerge?: boolean, ocrEngine?: string) => {
        if (files.length === 0) return;

        setIsUploading(true);
        setError(null);
        const formData = new FormData();
        files.forEach(file => {
            formData.append('files', file);
        });

        if (schema && schema.trim()) {
            formData.append('schema', schema);
        }

        if (ocrEngine) {
            formData.append('ocr_engine', ocrEngine);
        }

        try {
            const response = await fetch(`${API_URL}/upload`, {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) {
                throw new Error(`Upload failed: ${response.statusText}`);
            }

            const result = await response.json();
            const newData = Array.isArray(result) ? result : [result];

            if (isMerge) {
                setData(prev => [...prev, ...newData]);
            } else {
                setData(newData);
            }
        } catch (err: any) {
            console.error(err);
            setError("Failed to process files. Please try again.");
        } finally {
            setIsUploading(false);
        }
    };

    const handleRefine = async (item: any, index: number, instructions: string) => {
        setIsUploading(true);
        setError(null);
        try {
            const response = await fetch(`${API_URL}/refine`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    current_data: item.fields,
                    raw_text: item.raw_text,
                    instructions: instructions
                }),
            });

            if (!response.ok) throw new Error("Refinement failed");
            const result = await response.json();
            
            const updatedData = [...data];
            updatedData[index] = { ...updatedData[index], fields: result.fields, summary: result.summary };
            setData(updatedData);
        } catch (err) {
            setError("Could not refine data. Please try again.");
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#F3F4F4] text-slate-900 selection:bg-emerald-100 selection:text-emerald-900 font-sans">
            <Helmet>
                <title>Brain Half | AI Document Extractor</title>
                <meta name="description" content="Extract structured data from PDFs, images, and invoices instantly using Brain Half's AI-powered OCR technology." />
                <link rel="canonical" href="https://brainhalf.com/extractor" />
            </Helmet>

            {/* Background Effects */}
            <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-100/30 rounded-full blur-[120px] animate-pulse" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-100/30 rounded-full blur-[120px]" />
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] mix-blend-overlay" />
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
            </div>

            <div className="relative z-10 container mx-auto px-4 pt-16 pb-24">
                {/* Hero Section */}
                <div className="text-center mb-16 max-w-4xl mx-auto">

                    <motion.h1 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="text-4xl md:text-7xl font-black text-slate-900 tracking-tight mb-8 leading-[1.1]"
                    >
                        Intelligent <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 via-teal-500 to-blue-600">Data Extraction</span>
                    </motion.h1>

                    <motion.p 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="text-lg md:text-xl text-slate-500 max-w-2xl mx-auto leading-relaxed font-medium"
                    >
                        Instantly transform complex documents into structured assets. Upload profiles, invoices, or forms and eliminate manual data entry.
                    </motion.p>
                </div>

                {/* Upload Area */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3 }}
                >
                    <FileUpload onFilesSelected={handleFilesSelected} isUploading={isUploading} />
                </motion.div>

                {/* Status / Error */}
                <AnimatePresence>
                    {isUploading && (
                        <motion.div 
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="flex flex-col items-center justify-center gap-6 py-16"
                        >
                            <div className="relative">
                                <div className="absolute inset-0 bg-emerald-500/20 blur-3xl rounded-full scale-110" />
                                <div className="relative w-16 h-16 rounded-2xl bg-[#F3F4F4] border border-slate-100 shadow-xl flex items-center justify-center">
                                    <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
                                </div>
                            </div>
                            <div className="flex flex-col items-center gap-2">
                                <span className="text-emerald-700 font-black tracking-[0.25em] uppercase text-[10px]">
                                    Engine Status: Active
                                </span>
                                <span className="text-slate-400 font-bold text-xs">
                                    Parsing document geometry and text structures...
                                </span>
                            </div>
                        </motion.div>
                    )}

                    {error && (
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="max-w-2xl mx-auto mt-8 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-600 flex items-center gap-4 shadow-sm"
                        >
                            <AlertCircle className="w-6 h-6 shrink-0" />
                            <p className="font-medium text-sm">{error}</p>
                        </motion.div>
                    )}
                </AnimatePresence>

                {data.length > 0 && (
                    <motion.div
                        ref={resultsRef}
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-16 scroll-mt-24"
                    >
                        <DataDisplay 
                            data={data} 
                            onRefine={handleRefine} 
                            isRefining={isUploading} 
                        />
                    </motion.div>
                )}
            </div>
        </div>
    );
}

