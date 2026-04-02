"use client";
import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Brain, Upload, FileText, Loader2, Copy, Check,
    MessageSquare, Languages, Send, Sparkles,
    ShieldCheck, Lock, CheckCircle2, AlertCircle,
    Users, Calendar, DollarSign, ClipboardList, Tag, X,
    ChevronDown
} from 'lucide-react';
import SEO from '../components/SEO';
import FAQ from '../components/FAQ';
import { useDropzone } from 'react-dropzone';
import { cn } from '../lib/utils';
import { useAuth } from '../context/AuthContext';
import { AuthPromptModal } from '../components/AuthPromptModal';
import { API_URL } from '../config';

const FREE_LIMIT = 2;

type Tab = 'summary' | 'insights' | 'qa' | 'translate';

interface AnalysisResult {
    summary: string;
    insights: {
        key_entities: string[];
        dates: string[];
        amounts: string[];
        action_items: string[];
        important_clauses: string[];
    };
    tone: {
        formality: string;
        sentiment: string;
        document_type: string;
        urgency: string;
    };
    word_count: number;
    language: string;
}

interface QAMessage {
    role: 'user' | 'assistant';
    content: string;
}

const AIDocIntelligence: React.FC = () => {
    const { isAuthenticated } = useAuth();
    const [file, setFile] = useState<File | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
    const [rawText, setRawText] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<Tab>('summary');
    const [showAuthModal, setShowAuthModal] = useState(false);
    const [processCount, setProcessCount] = useState(0);

    // Q&A state
    const [qaMessages, setQaMessages] = useState<QAMessage[]>([]);
    const [qaInput, setQaInput] = useState('');
    const [isAsking, setIsAsking] = useState(false);

    // Translate state
    const [targetLang, setTargetLang] = useState('Spanish');
    const [translatedText, setTranslatedText] = useState('');
    const [isTranslating, setIsTranslating] = useState(false);

    // Copy state
    const [copiedField, setCopiedField] = useState<string | null>(null);

    const copyToClipboard = (text: string, field: string) => {
        navigator.clipboard.writeText(text);
        setCopiedField(field);
        setTimeout(() => setCopiedField(null), 2000);
    };

    const onDrop = useCallback((acceptedFiles: File[]) => {
        if (acceptedFiles.length === 0) return;
        if (!isAuthenticated) {
            if (processCount >= FREE_LIMIT) {
                setShowAuthModal(true);
                return;
            }
            setProcessCount(prev => prev + 1);
        }
        const f = acceptedFiles[0];
        setFile(f);
        setAnalysis(null);
        setRawText('');
        setError(null);
        setQaMessages([]);
        setTranslatedText('');
        analyzeFile(f);
    }, [isAuthenticated, processCount]);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'application/pdf': ['.pdf'],
            'image/*': ['.png', '.jpg', '.jpeg', '.webp'],
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
            'text/plain': ['.txt'],
        },
        maxFiles: 1,
    });

    const analyzeFile = async (f: File) => {
        setIsAnalyzing(true);
        setError(null);
        try {
            const formData = new FormData();
            formData.append('file', f);
            const res = await fetch(`${API_URL}/api/ai-doc/analyze`, {
                method: 'POST',
                body: formData,
            });
            if (!res.ok) {
                const err = await res.json().catch(() => ({ detail: 'Analysis failed' }));
                throw new Error(err.detail || `Server error ${res.status}`);
            }
            const data = await res.json();
            setAnalysis(data.analysis);
            setRawText(data.raw_text || '');
            setActiveTab('summary');
        } catch (err: any) {
            setError(err.message || 'Failed to analyze document');
        } finally {
            setIsAnalyzing(false);
        }
    };

    const askQuestion = async () => {
        if (!qaInput.trim() || !rawText) return;
        const question = qaInput.trim();
        setQaInput('');
        setQaMessages(prev => [...prev, { role: 'user', content: question }]);
        setIsAsking(true);
        try {
            const res = await fetch(`${API_URL}/api/ai-doc/ask`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ question, document_text: rawText }),
            });
            if (!res.ok) throw new Error('Q&A failed');
            const data = await res.json();
            setQaMessages(prev => [...prev, { role: 'assistant', content: data.answer }]);
        } catch {
            setQaMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I encountered an error. Please try again.' }]);
        } finally {
            setIsAsking(false);
        }
    };

    const translateDoc = async () => {
        if (!rawText || !targetLang) return;
        setIsTranslating(true);
        setTranslatedText('');
        try {
            const res = await fetch(`${API_URL}/api/ai-doc/translate`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text: rawText, target_language: targetLang }),
            });
            if (!res.ok) throw new Error('Translation failed');
            const data = await res.json();
            setTranslatedText(data.translated_text);
        } catch {
            setTranslatedText('Translation failed. Please try again.');
        } finally {
            setIsTranslating(false);
        }
    };

    const resetAll = () => {
        setFile(null);
        setAnalysis(null);
        setRawText('');
        setError(null);
        setQaMessages([]);
        setTranslatedText('');
        setActiveTab('summary');
    };

    const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
        { id: 'summary', label: 'Summary', icon: <Sparkles size={14} /> },
        { id: 'insights', label: 'Insights', icon: <Tag size={14} /> },
        { id: 'qa', label: 'Ask AI', icon: <MessageSquare size={14} /> },
        { id: 'translate', label: 'Translate', icon: <Languages size={14} /> },
    ];

    const LANGUAGES = ['Spanish', 'French', 'German', 'Arabic', 'Urdu', 'Hindi', 'Chinese', 'Japanese', 'Korean', 'Portuguese', 'Russian', 'Italian', 'Turkish'];

    const faqs = [
        {
            q: "What file types does AI Document Intelligence support?",
            a: "We support PDF, images (JPG, PNG, WebP), DOCX (Word), and plain text files. PDFs can be either selectable text or scanned images with OCR."
        },
        {
            q: "How does the AI analysis work?",
            a: "We extract text from your document using advanced OCR, then send it through our multi-tier AI system (powered by Llama 3.3, Gemini, and other models) to generate summaries, extract entities, and analyze tone."
        },
        {
            q: "Is my document data stored on your servers?",
            a: "No. Your document is processed in real-time ephemeral memory and is never stored. Once the analysis is complete, the raw text exists only in your browser session."
        },
        {
            q: "Can I ask follow-up questions about my document?",
            a: "Yes! The 'Ask AI' tab lets you ask unlimited natural language questions about your uploaded document. The AI answers based only on the document content."
        },
        {
            q: "How many languages can I translate into?",
            a: "We support 13+ languages including Spanish, French, German, Arabic, Urdu, Hindi, Chinese, Japanese, Korean, and more."
        },
        {
            q: "What is the maximum document size?",
            a: "We process up to ~12,000 characters of text per analysis (roughly 8-10 pages). Longer documents are analyzed on their first portion."
        }
    ];

    const structuredData = {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": faqs.map(f => ({
            "@type": "Question",
            "name": f.q,
            "acceptedAnswer": { "@type": "Answer", "text": f.a }
        }))
    };

    const toneColorMap: Record<string, string> = {
        formal: 'bg-blue-50 text-blue-700 border-blue-200',
        'semi-formal': 'bg-indigo-50 text-indigo-700 border-indigo-200',
        informal: 'bg-amber-50 text-amber-700 border-amber-200',
        positive: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        neutral: 'bg-slate-50 text-slate-700 border-slate-200',
        negative: 'bg-red-50 text-red-700 border-red-200',
        mixed: 'bg-violet-50 text-violet-700 border-violet-200',
        high: 'bg-red-50 text-red-700 border-red-200',
        medium: 'bg-amber-50 text-amber-700 border-amber-200',
        low: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        none: 'bg-slate-50 text-slate-600 border-slate-200',
    };

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 selection:bg-lime-100 selection:text-lime-900 overflow-x-hidden">
            <SEO
                title="AI Document Intelligence: Summarize, Analyze & Translate Any Document"
                description="Upload any PDF, image, or document and get instant AI summaries, key insights, interactive Q&A, and translations. Powered by multi-model AI. Free and private."
                canonical="/ai-document-intelligence"
                structuredData={structuredData}
            />

            <AuthPromptModal
                isOpen={showAuthModal}
                onClose={() => setShowAuthModal(false)}
                title="Free Limit Reached"
                description={`Guests can analyze ${FREE_LIMIT} documents. Sign in for unlimited access.`}
            />

            {/* Background */}
            <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
                <div className="absolute inset-0" style={{
                    backgroundImage: `radial-gradient(circle at 1px 1px, rgba(15,23,42,0.025) 1px, transparent 0)`,
                    backgroundSize: '32px 32px',
                }} />
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-lime-100/20 rounded-full blur-[120px]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[35%] h-[35%] bg-emerald-100/20 rounded-full blur-[120px]" />
            </div>

            <div className="relative z-10 w-full max-w-3xl mx-auto px-4 sm:px-6 pt-24 sm:pt-32 pb-24">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-6 sm:mb-8"
                >
                    <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-2">
                        AI Document{' '}
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-lime-600 to-emerald-500">
                            Intelligence
                        </span>
                    </h1>
                    <p className="text-base sm:text-lg text-slate-400 font-medium max-w-lg mx-auto">
                        Upload any document — get instant AI summaries, insights, Q&A, and translation.
                    </p>
                </motion.div>

                {/* Upload Zone (show when no analysis) */}
                {!analysis && !isAnalyzing && (
                    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                        <div
                            {...getRootProps()}
                            className={cn(
                                "group relative bg-slate-200/40 backdrop-blur-xl rounded-2xl sm:rounded-3xl border-2 border-dashed transition-all duration-300 cursor-pointer overflow-hidden backdrop-saturate-150 p-8 sm:p-12",
                                isDragActive
                                    ? "border-lime-500 bg-lime-50/70 shadow-lg shadow-lime-100/50"
                                    : "border-slate-200/80 hover:border-lime-400 hover:shadow-md"
                            )}
                        >
                            <input {...getInputProps()} />
                            <div className="flex flex-col items-center text-center gap-3">
                                <div className="w-16 h-16 rounded-2xl bg-lime-50 flex items-center justify-center transition-all duration-300 group-hover:scale-105">
                                    <Brain className="w-7 h-7 text-lime-600" />
                                </div>
                                <div>
                                    <p className="text-xl font-bold text-slate-800">
                                        {isDragActive ? 'Drop your document here' : 'Drop any document or tap to browse'}
                                    </p>
                                    <p className="text-sm text-slate-400 mt-1">
                                        Supports PDF, Images, DOCX, and Text files
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Trust Badges */}
                        <div className="flex flex-wrap items-center justify-center gap-3 mt-4">
                            {[
                                { icon: <Lock size={12} />, text: "Private" },
                                { icon: <ShieldCheck size={12} />, text: "AI-powered" },
                                { icon: <Brain size={12} />, text: "Multi-model" },
                            ].map((badge, i) => (
                                <span key={i} className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-400 bg-white/80 border border-slate-100 rounded-full px-3 py-1.5">
                                    {badge.icon}
                                    {badge.text}
                                </span>
                            ))}
                        </div>
                    </motion.div>
                )}

                {/* Loading State */}
                {isAnalyzing && (
                    <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white/60 backdrop-blur-xl rounded-2xl sm:rounded-3xl border border-slate-100/80 p-8 sm:p-12 text-center"
                    >
                        <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-lime-50 flex items-center justify-center">
                            <Loader2 className="w-7 h-7 text-lime-600 animate-spin" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-800 mb-2">Analyzing your document...</h3>
                        <p className="text-sm text-slate-400">Our AI is reading, extracting, and analyzing. This takes 5-15 seconds.</p>
                        <div className="mt-6 w-48 h-1.5 bg-slate-100 rounded-full mx-auto overflow-hidden">
                            <motion.div
                                initial={{ x: '-100%' }}
                                animate={{ x: '100%' }}
                                transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                                className="w-1/2 h-full bg-lime-500 rounded-full"
                            />
                        </div>
                    </motion.div>
                )}

                {/* Error */}
                {error && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="mt-4 bg-red-50 border border-red-100 rounded-xl p-4 flex items-center gap-3"
                    >
                        <AlertCircle size={18} className="text-red-500 shrink-0" />
                        <p className="text-sm text-red-600 font-medium">{error}</p>
                        <button onClick={resetAll} className="ml-auto text-red-400 hover:text-red-600"><X size={16} /></button>
                    </motion.div>
                )}

                {/* Results Dashboard */}
                {analysis && (
                    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                        {/* File Header */}
                        <div className="flex items-center justify-between bg-white/60 backdrop-blur-xl rounded-2xl border border-slate-100/80 p-4">
                            <div className="flex items-center gap-3 min-w-0">
                                <div className="w-10 h-10 rounded-xl bg-lime-50 flex items-center justify-center shrink-0">
                                    <FileText size={18} className="text-lime-600" />
                                </div>
                                <div className="min-w-0">
                                    <p className="font-bold text-sm text-slate-800 truncate">{file?.name}</p>
                                    <div className="flex items-center gap-2 mt-0.5">
                                        <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full border", toneColorMap[analysis.tone?.document_type?.toLowerCase()] || 'bg-slate-50 text-slate-600 border-slate-200')}>
                                            {analysis.tone?.document_type || 'Document'}
                                        </span>
                                        <span className="text-[10px] text-slate-400 font-medium">
                                            {analysis.word_count || '?'} words • {analysis.language || 'Unknown'}
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <button onClick={resetAll} className="px-3 py-2 text-xs font-bold text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all">
                                New File
                            </button>
                        </div>

                        {/* Tone Badges */}
                        <div className="flex flex-wrap gap-2">
                            {[
                                { label: 'Formality', value: analysis.tone?.formality },
                                { label: 'Sentiment', value: analysis.tone?.sentiment },
                                { label: 'Urgency', value: analysis.tone?.urgency },
                            ].map((t, i) => t.value && (
                                <span key={i} className={cn("text-[11px] font-bold px-3 py-1.5 rounded-full border capitalize", toneColorMap[t.value?.toLowerCase()] || 'bg-slate-50 text-slate-600 border-slate-200')}>
                                    {t.label}: {t.value}
                                </span>
                            ))}
                        </div>

                        {/* Tab Bar */}
                        <div className="flex gap-1 bg-white/60 backdrop-blur-xl rounded-xl border border-slate-100/80 p-1">
                            {TABS.map(tab => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={cn(
                                        "flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-bold transition-all",
                                        activeTab === tab.id
                                            ? "bg-slate-900 text-white shadow-sm"
                                            : "text-slate-400 hover:text-slate-600 hover:bg-slate-50"
                                    )}
                                >
                                    {tab.icon} {tab.label}
                                </button>
                            ))}
                        </div>

                        {/* Tab Content */}
                        <div className="bg-white/60 backdrop-blur-xl rounded-2xl border border-slate-100/80 overflow-hidden">
                            {/* Summary Tab */}
                            {activeTab === 'summary' && (
                                <div className="p-5 sm:p-6">
                                    <div className="flex items-center justify-between mb-4">
                                        <h3 className="font-bold text-slate-800 flex items-center gap-2">
                                            <Sparkles size={16} className="text-lime-500" /> AI Summary
                                        </h3>
                                        <button
                                            onClick={() => copyToClipboard(analysis.summary, 'summary')}
                                            className="p-2 rounded-lg text-slate-300 hover:text-slate-600 hover:bg-slate-50 transition-all"
                                        >
                                            {copiedField === 'summary' ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                                        </button>
                                    </div>
                                    <div className="prose prose-sm max-w-none text-slate-600 leading-relaxed whitespace-pre-wrap">
                                        {analysis.summary}
                                    </div>
                                </div>
                            )}

                            {/* Insights Tab */}
                            {activeTab === 'insights' && (
                                <div className="p-5 sm:p-6 space-y-5">
                                    {[
                                        { label: 'Key Entities', data: analysis.insights?.key_entities, icon: <Users size={14} />, color: 'emerald' },
                                        { label: 'Dates', data: analysis.insights?.dates, icon: <Calendar size={14} />, color: 'blue' },
                                        { label: 'Amounts', data: analysis.insights?.amounts, icon: <DollarSign size={14} />, color: 'amber' },
                                        { label: 'Action Items', data: analysis.insights?.action_items, icon: <ClipboardList size={14} />, color: 'rose' },
                                        { label: 'Important Clauses', data: analysis.insights?.important_clauses, icon: <Tag size={14} />, color: 'violet' },
                                    ].map((section, i) => (
                                        <div key={i}>
                                            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                                                {section.icon} {section.label}
                                            </h4>
                                            <div className="flex flex-wrap gap-2">
                                                {(section.data && section.data.length > 0) ? section.data.map((item, j) => (
                                                    <span key={j} className={cn(
                                                        "text-xs font-semibold px-3 py-1.5 rounded-lg border",
                                                        `bg-${section.color}-50 text-${section.color}-700 border-${section.color}-100`
                                                    )}>
                                                        {item}
                                                    </span>
                                                )) : (
                                                    <span className="text-xs text-slate-300 italic">None detected</span>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Q&A Tab */}
                            {activeTab === 'qa' && (
                                <div className="flex flex-col h-[400px]">
                                    <div className="flex-1 overflow-y-auto p-5 space-y-3">
                                        {qaMessages.length === 0 && (
                                            <div className="text-center py-12">
                                                <MessageSquare size={32} className="mx-auto text-slate-200 mb-3" />
                                                <p className="text-sm text-slate-400 font-medium">Ask any question about your document</p>
                                                <div className="flex flex-wrap justify-center gap-2 mt-4">
                                                    {['What is this about?', 'Key takeaways?', 'Any deadlines?'].map((q, i) => (
                                                        <button
                                                            key={i}
                                                            onClick={() => { setQaInput(q); }}
                                                            className="text-[11px] font-semibold px-3 py-1.5 rounded-full bg-lime-50 text-lime-700 border border-lime-100 hover:bg-lime-100 transition-all"
                                                        >
                                                            {q}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                        {qaMessages.map((msg, i) => (
                                            <div key={i} className={cn("flex", msg.role === 'user' ? 'justify-end' : 'justify-start')}>
                                                <div className={cn(
                                                    "max-w-[85%] px-4 py-3 rounded-2xl text-sm font-medium",
                                                    msg.role === 'user'
                                                        ? "bg-slate-900 text-white rounded-br-sm"
                                                        : "bg-lime-50 text-slate-700 border border-lime-100 rounded-bl-sm"
                                                )}>
                                                    <div className="whitespace-pre-wrap">{msg.content}</div>
                                                </div>
                                            </div>
                                        ))}
                                        {isAsking && (
                                            <div className="flex justify-start">
                                                <div className="px-4 py-3 rounded-2xl rounded-bl-sm bg-lime-50 border border-lime-100">
                                                    <Loader2 size={16} className="animate-spin text-lime-500" />
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                    <div className="border-t border-slate-100 p-3 flex gap-2">
                                        <input
                                            value={qaInput}
                                            onChange={(e) => setQaInput(e.target.value)}
                                            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && askQuestion()}
                                            placeholder="Ask about your document..."
                                            className="flex-1 px-4 py-3 rounded-xl bg-slate-50 border border-slate-100 text-sm font-medium placeholder:text-slate-300 focus:outline-none focus:border-lime-300 focus:ring-2 focus:ring-lime-100 transition-all"
                                        />
                                        <button
                                            onClick={askQuestion}
                                            disabled={!qaInput.trim() || isAsking}
                                            className="px-4 py-3 bg-slate-900 text-white rounded-xl hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                                        >
                                            <Send size={16} />
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* Translate Tab */}
                            {activeTab === 'translate' && (
                                <div className="p-5 sm:p-6">
                                    <div className="flex items-center gap-3 mb-4">
                                        <select
                                            value={targetLang}
                                            onChange={(e) => setTargetLang(e.target.value)}
                                            className="flex-1 px-4 py-3 rounded-xl bg-slate-50 border border-slate-100 text-sm font-bold text-slate-700 focus:outline-none focus:border-lime-300 focus:ring-2 focus:ring-lime-100 transition-all appearance-none cursor-pointer"
                                        >
                                            {LANGUAGES.map(lang => (
                                                <option key={lang} value={lang}>{lang}</option>
                                            ))}
                                        </select>
                                        <button
                                            onClick={translateDoc}
                                            disabled={isTranslating}
                                            className="px-5 py-3 bg-slate-900 text-white rounded-xl font-bold text-sm hover:bg-slate-800 disabled:opacity-40 transition-all flex items-center gap-2"
                                        >
                                            {isTranslating ? <Loader2 size={16} className="animate-spin" /> : <Languages size={16} />}
                                            Translate
                                        </button>
                                    </div>

                                    {translatedText ? (
                                        <div className="relative">
                                            <button
                                                onClick={() => copyToClipboard(translatedText, 'translate')}
                                                className="absolute top-3 right-3 p-2 rounded-lg bg-white/80 text-slate-300 hover:text-slate-600 transition-all z-10"
                                            >
                                                {copiedField === 'translate' ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                                            </button>
                                            <div className="bg-slate-50 rounded-xl border border-slate-100 p-4 sm:p-5 text-sm text-slate-700 leading-relaxed whitespace-pre-wrap max-h-[400px] overflow-y-auto">
                                                {translatedText}
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="text-center py-12 bg-slate-50 rounded-xl border border-slate-100">
                                            <Languages size={32} className="mx-auto text-slate-200 mb-3" />
                                            <p className="text-sm text-slate-400 font-medium">
                                                Select a language and click Translate
                                            </p>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}
            </div>

            <FAQ
                items={faqs}
                subtitle="Common questions about our AI Document Intelligence tool."
            />
        </div>
    );
};

export default AIDocIntelligence;
