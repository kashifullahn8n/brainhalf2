// Brain Half Extractor Page
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileUpload } from '../components/FileUpload';
import { DataDisplay } from '../components/DataDisplay';
import { Loader2, AlertCircle } from 'lucide-react';
import SEO from '../components/SEO';
import FAQ from '../components/FAQ';
import { API_URL } from '../config';
import { useAuth } from '../context/AuthContext';
import { AuthPromptModal } from '../components/AuthPromptModal';

const FREE_EXTRACT_LIMIT = 2;

export const Extractor: React.FC = () => {
    const { isAuthenticated } = useAuth();
    const [data, setData] = useState<any[]>([]);
    const [isUploading, setIsUploading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const resultsRef = useRef<HTMLDivElement>(null);
    const [extractCount, setExtractCount] = useState(0);
    const [showAuthModal, setShowAuthModal] = useState(false);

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

        // Check free limit for guests
        if (!isAuthenticated) {
            const totalAfter = extractCount + files.length;
            if (totalAfter > FREE_EXTRACT_LIMIT) {
                setShowAuthModal(true);
                return;
            }
            setExtractCount(totalAfter);
        }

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
            a: "No. Brain Half processes your documents in secure, ephemeral memory. Once the extraction is complete or you leave the page, the data is discarded unless you choose to save it to your Library."
        },
        {
            q: "Can I define a custom schema for extraction?",
            a: "Yes! You can specify a custom JSON schema or list of field names before uploading, and the AI will extract data into exactly those fields instead of auto-detecting the structure."
        },
        {
            q: "Can I extract data from scanned or handwritten documents?",
            a: "Yes — our multi-engine OCR system can handle scanned PDFs and images. Handwritten text accuracy may vary depending on legibility, but printed text achieves near-perfect results."
        },
        {
            q: "How do I refine extracted data?",
            a: "After extraction, click the 'Refine' button on any result card and type natural language instructions like 'split the address into street and city' or 'rename amount to total_price'. The AI will restructure the data accordingly."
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

            <AuthPromptModal
                isOpen={showAuthModal}
                onClose={() => setShowAuthModal(false)}
                title="Free Limit Reached"
                description={`You can extract from ${FREE_EXTRACT_LIMIT} files for free. Sign in to extract unlimited documents.`}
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


