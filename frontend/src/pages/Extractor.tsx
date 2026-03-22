// Brain Half Extractor Page
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileUpload } from '../components/FileUpload';
import { DataDisplay } from '../components/DataDisplay';
import { Loader2, AlertCircle, FileSearch, Sparkles } from 'lucide-react';
import SEO from '../components/SEO';
import FAQ from '../components/FAQ';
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

    const faqs = [
        {
            q: "How accurate is the AI data extraction?",
            a: "Our AI uses advanced OCR and LLM technology to achieve high accuracy (95%+) on standard documents. You can also 'refine' results with custom instructions if any field needs adjustment."
        },
        {
            q: "What file formats are supported?",
            a: "The Extractor currently supports PDF documents and image formats including PNG, JPG, and WebP."
        },
        {
            q: "Is my data stored during extraction?",
            a: "No. Brainhalf processes your documents in secure, ephemeral memory. Once the extraction is complete or you leave the page, the data is discarded unless you choose to save it to your Library."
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
        <div className="min-h-screen bg-slate-50 text-slate-900 selection:bg-emerald-100 selection:text-emerald-900 font-sans">
            <SEO
                title="AI Document Data Extractor"
                description="Extract structured data from PDFs, images, and invoices instantly using Brain Half's AI-powered OCR technology. Free, fast, and accurate."
                canonical="/extractor"
                structuredData={structuredData}
            />

            {/* Background Effects */}
            <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-100/30 rounded-full blur-[120px] animate-pulse" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-100/30 rounded-full blur-[120px]" />
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] mix-blend-overlay" />
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
            </div>

            <div className="relative z-10 w-full max-w-2xl mx-auto px-4 sm:px-6 pt-6 sm:pt-10 pb-24">
                {/* Compact Header */}
                <motion.div 
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-6 sm:mb-8"
                >
                    <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-2">
                        Data <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500">Extractor</span>
                    </h1>
                    <p className="text-base sm:text-lg text-slate-400 font-medium max-w-md mx-auto">
                        Upload a PDF or image — AI extracts structured data for you.
                    </p>
                </motion.div>

                {/* Upload Area */}
                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                >
                    <FileUpload onFilesSelected={handleFilesSelected} isUploading={isUploading} />
                </motion.div>

                {/* Processing Status */}
                <AnimatePresence>
                    {isUploading && (
                        <motion.div 
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="flex items-center gap-4 mt-6 p-4 bg-white/80 backdrop-blur-md rounded-2xl border border-emerald-100 shadow-sm"
                        >
                            <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center shrink-0">
                                <Loader2 className="w-5 h-5 text-emerald-500 animate-spin" />
                            </div>
                            <div>
                                <p className="text-base font-bold text-slate-700">Extracting data...</p>
                                <p className="text-sm text-slate-400">AI is reading and structuring your document</p>
                            </div>
                        </motion.div>
                    )}

                    {error && (
                        <motion.div 
                            initial={{ opacity: 0, y: 4 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="mt-4 p-4 rounded-xl bg-red-50 border border-red-100 text-red-600 flex items-center gap-3"
                        >
                            <AlertCircle className="w-5 h-5 shrink-0" />
                            <p className="font-medium text-base">{error}</p>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Results - Full Width */}
            {data.length > 0 && (
                <motion.div
                    ref={resultsRef}
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="scroll-mt-24 pb-24"
                >
                    <DataDisplay 
                        data={data} 
                        onRefine={handleRefine} 
                        isRefining={isUploading} 
                    />
                </motion.div>
            )}

            <FAQ
                items={faqs}
                subtitle="Common questions about our AI data extraction tool."
            />
        </div>
    );
}


