"use client";
import React, { useState, useCallback, Suspense } from 'react';
import dynamic from 'next/dynamic';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Brain, Upload, FileText, Loader2, Copy, Check,
    MessageSquare, Languages, Send, Sparkles,
    ShieldCheck, Lock, CheckCircle2,
    Users, Calendar, DollarSign, ClipboardList, Tag, X,
    ChevronDown
} from 'lucide-react';
import SEO from '../components/SEO';
import { useDropzone } from 'react-dropzone';
import { cn } from '../lib/utils';
import { useAuth } from '../context/AuthContext';
import { API_URL } from '../config';

const FAQ = dynamic(() => import('../components/FAQ'), { ssr: false, loading: () => <div className="py-10 flex justify-center"><Loader2 className="animate-spin text-slate-200" /></div> });
const AuthPromptModal = dynamic(() => import('../components/AuthPromptModal').then(mod => mod.AuthPromptModal), { ssr: false });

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

    const [qaMessages, setQaMessages] = useState<QAMessage[]>([]);
    const [qaInput, setQaInput] = useState('');
    const [isAsking, setIsAsking] = useState(false);
    const [targetLang, setTargetLang] = useState('Spanish');
    const [translatedText, setTranslatedText] = useState('');
    const [isTranslating, setIsTranslating] = useState(false);
    const [copiedField, setCopiedField] = useState<string | null>(null);

    const copyToClipboard = (text: string, field: string) => {
        navigator.clipboard.writeText(text);
        setCopiedField(field);
        setTimeout(() => setCopiedField(null), 2000);
    };

    const onDrop = useCallback((acceptedFiles: File[]) => {
        if (acceptedFiles.length === 0) return;
        if (!isAuthenticated) {
            if (processCount >= FREE_LIMIT) { setShowAuthModal(true); return; }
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
            const res = await fetch(`${API_URL}/api/ai-doc/analyze`, { method: 'POST', body: formData });
            if (!res.ok) {
                const err = await res.json().catch(() => ({ detail: 'Analysis failed' }));
                throw new Error(err.detail || `Server error ${res.status}`);
            }
            const data = await res.json();
            setAnalysis(data.analysis);
            setRawText(data.raw_text || '');
            setActiveTab('summary');
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : 'Failed to analyze document';
            setError(message);
        }
        finally { setIsAnalyzing(false); }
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
        } finally { setIsAsking(false); }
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
        } catch { setTranslatedText('Translation failed. Please try again.'); }
        finally { setIsTranslating(false); }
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

    const faqs = [
        { q: "What file types does AI Document Intelligence support?", a: "We support PDF, images (JPG, PNG, WebP), DOCX (Word), and plain text files." },
        { q: "How does the AI analysis work?", a: "We extract text using advanced OCR, then analyze it with multi-tier AI (Llama 3.3, Gemini)." },
        { q: "Is my document data stored on your servers?", a: "No. Your document is processed in real-time ephemeral memory and never stored." }
    ];

    const toneColorMap: Record<string, string> = {
        formal: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        neutral: 'bg-slate-50 text-slate-700 border-slate-200',
        informal: 'bg-teal-50 text-teal-700 border-teal-200',
        positive: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        negative: 'bg-red-50 text-red-700 border-red-200',
        mixed: 'bg-slate-50 text-slate-700 border-slate-200',
        high: 'bg-red-50 text-red-700 border-red-200',
        medium: 'bg-teal-50 text-teal-700 border-teal-200',
        low: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    };

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 selection:bg-emerald-100 selection:text-emerald-900 overflow-x-hidden relative">
            <SEO structuredData={{
                "@context": "https://schema.org",
                "@type": "FAQPage",
                mainEntity: faqs.map(f => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } }))
            }} />

            {/* Background */}
            <div className="fixed inset-0 z-0 pointer-events-none opacity-40">
                <div className="absolute inset-0" style={{
                    backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(15,23,42,0.025) 1px, transparent 0)',
                    backgroundSize: '32px 32px',
                }} />
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-100/20 rounded-full blur-[120px]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[35%] h-[35%] bg-teal-100/20 rounded-full blur-[120px]" />
            </div>

            <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 pt-24 sm:pt-32 pb-24">
                <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
                    <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight mb-4">
                        AI Document <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 via-teal-500 to-emerald-500">Intelligence</span>
                    </h1>
                    <p className="text-lg sm:text-xl text-slate-500 font-medium max-w-lg mx-auto leading-relaxed">
                        Summarize, ask AI & translate any document instantly.
                    </p>
                </motion.div>

                {/* Trust Badges */}
                {!analysis && !isAnalyzing && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }} className="flex flex-wrap items-center justify-center gap-3 mb-6">
                        {[
                            { icon: <Lock size={12} />, text: "Ephemeral Processing" },
                            { icon: <ShieldCheck size={12} />, text: "Zero Storage" },
                            { icon: <CheckCircle2 size={12} />, text: "Multi-Format" },
                        ].map((badge, i) => (
                            <span key={i} className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-400 bg-white/80 border border-slate-100 rounded-full px-3 py-1.5">
                                {badge.icon} {badge.text}
                            </span>
                        ))}
                    </motion.div>
                )}

                {!analysis && !isAnalyzing && !error && (
                    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                        <div {...getRootProps()} className={cn(
                            "group relative bg-white/40 backdrop-blur-2xl rounded-3xl border-2 border-dashed transition-all duration-300 cursor-pointer p-12 text-center",
                            isDragActive ? "border-emerald-500 bg-emerald-50/70 shadow-lg shadow-emerald-100/50" : "border-slate-200 hover:border-emerald-400 hover:shadow-md"
                        )}>
                            <input {...getInputProps()} />
                            <div className="flex flex-col items-center gap-3">
                                <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 flex items-center justify-center group-hover:scale-105 transition-transform">
                                    <Brain className="w-7 h-7 text-emerald-600" />
                                </div>
                                <h3 className="text-xl font-bold text-slate-800">Drop document or tap to browse</h3>
                                <p className="text-sm text-slate-400">PDF, Images, DOCX, and Text</p>
                            </div>
                        </div>
                    </motion.div>
                )}

                {error && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center">
                        <p className="text-red-600 font-bold mb-3">{error}</p>
                        <button onClick={resetAll} className="px-4 py-2 text-sm font-bold bg-white border border-red-200 rounded-xl hover:bg-red-50 transition-colors">Try Again</button>
                    </motion.div>
                )}

                {isAnalyzing && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white/60 backdrop-blur-xl rounded-3xl p-12 text-center border border-slate-100">
                        <Loader2 className="w-8 h-8 text-emerald-600 animate-spin mx-auto mb-4" />
                        <h3 className="text-xl font-black text-slate-800 mb-2 tracking-tight">AI is Reading...</h3>
                        <p className="text-sm text-slate-400 font-bold uppercase tracking-widest animate-pulse">Extracting Intelligence</p>
                    </motion.div>
                )}

                {analysis && (
                    <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="space-y-4">
                        <div className="flex items-center justify-between bg-white/70 backdrop-blur-xl rounded-2xl border border-slate-100 p-4">
                           <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center shrink-0"><FileText size={18} className="text-emerald-600" /></div>
                              <p className="font-bold text-sm text-slate-800 truncate max-w-[200px]">{file?.name}</p>
                           </div>
                           <button onClick={resetAll} className="px-3 py-2 text-xs font-black text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all">NEW SCAN</button>
                        </div>

                        <div className="flex gap-1 bg-white/60 rounded-xl border border-slate-100 p-1">
                            {TABS.map(tab => (
                                <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={cn(
                                    "flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-black transition-all",
                                    activeTab === tab.id ? "bg-slate-900 text-white shadow-sm" : "text-slate-400 hover:text-slate-600 hover:bg-slate-50"
                                )}>{tab.icon} {tab.label}</button>
                            ))}
                        </div>

                        <div className="bg-white/70 backdrop-blur-xl rounded-2xl border border-slate-100 overflow-hidden shadow-sm">
                            {activeTab === 'summary' && (
                                <div className="p-6">
                                    <div className="flex items-center justify-between mb-4">
                                        <h3 className="font-black text-slate-800 flex items-center gap-2 tracking-tight"><Sparkles size={16} className="text-emerald-500" /> AI Summary</h3>
                                        <button onClick={() => copyToClipboard(analysis.summary, 'summary')} className="p-2 rounded-lg hover:bg-slate-50 transition-colors text-slate-400 hover:text-slate-600">
                                            {copiedField === 'summary' ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                                        </button>
                                    </div>
                                    <div className="prose prose-sm max-w-none text-slate-600 leading-relaxed font-medium">{analysis.summary}</div>
                                    {analysis.tone && (
                                        <div className="mt-6 flex flex-wrap gap-2">
                                            {Object.entries(analysis.tone).map(([key, value]) => (
                                                <span key={key} className={cn("px-3 py-1.5 rounded-lg text-xs font-bold border capitalize", toneColorMap[value?.toLowerCase()] || 'bg-slate-50 text-slate-600 border-slate-200')}>
                                                    {key.replace('_', ' ')}: {value}
                                                </span>
                                            ))}
                                            <span className="px-3 py-1.5 rounded-lg text-xs font-bold border bg-slate-50 text-slate-600 border-slate-200">{analysis.word_count} words</span>
                                        </div>
                                    )}
                                </div>
                            )}
                            {activeTab === 'insights' && analysis.insights && (
                                <div className="p-6 space-y-4">
                                    {[
                                        { label: 'Key Entities', items: analysis.insights.key_entities, icon: <Users size={14} /> },
                                        { label: 'Dates', items: analysis.insights.dates, icon: <Calendar size={14} /> },
                                        { label: 'Amounts', items: analysis.insights.amounts, icon: <DollarSign size={14} /> },
                                        { label: 'Action Items', items: analysis.insights.action_items, icon: <ClipboardList size={14} /> },
                                        { label: 'Important Clauses', items: analysis.insights.important_clauses, icon: <Tag size={14} /> },
                                    ].filter(g => g.items && g.items.length > 0).map(group => (
                                        <div key={group.label}>
                                            <h4 className="text-xs font-black text-slate-500 uppercase tracking-widest flex items-center gap-1.5 mb-2">{group.icon} {group.label}</h4>
                                            <div className="flex flex-wrap gap-2">
                                                {group.items.map((item, i) => (
                                                    <span key={i} className="px-3 py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-lg text-xs font-bold">{item}</span>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                            {activeTab === 'qa' && (
                                <div className="flex flex-col h-[400px]">
                                    <div className="flex-1 overflow-y-auto p-5 space-y-3">
                                        {qaMessages.length === 0 && (
                                            <div className="text-center text-slate-400 text-sm font-medium py-12">Ask anything about your document</div>
                                        )}
                                        {qaMessages.map((msg, i) => (
                                            <div key={i} className={cn("flex", msg.role === 'user' ? 'justify-end' : 'justify-start')}>
                                                <div className={cn(
                                                    "max-w-[85%] px-4 py-3 rounded-2xl text-sm font-bold shadow-sm",
                                                    msg.role === 'user' ? "bg-slate-900 text-white rounded-br-sm" : "bg-emerald-50 text-slate-700 border border-emerald-100 rounded-bl-sm"
                                                )}>{msg.content}</div>
                                            </div>
                                        ))}
                                        {isAsking && (
                                            <div className="flex justify-start">
                                                <div className="px-4 py-3 rounded-2xl bg-emerald-50 border border-emerald-100 rounded-bl-sm">
                                                    <Loader2 size={16} className="animate-spin text-emerald-600" />
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                    <div className="border-t border-slate-100 p-3 flex gap-2">
                                        <input value={qaInput} onChange={(e) => setQaInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && askQuestion()} placeholder="Ask about document..." className="flex-1 px-4 py-3 rounded-xl bg-slate-50 border border-slate-100 text-sm font-bold focus:outline-none focus:border-emerald-300 transition-colors" />
                                        <button onClick={askQuestion} disabled={!qaInput.trim() || isAsking} className="px-4 py-3 bg-slate-900 text-white rounded-xl active:scale-95 transition-all disabled:opacity-50"><Send size={16} /></button>
                                    </div>
                                </div>
                            )}
                            {activeTab === 'translate' && (
                                <div className="p-6">
                                    <div className="flex items-center gap-3 mb-6">
                                       <select value={targetLang} onChange={(e) => setTargetLang(e.target.value)} className="flex-1 px-4 py-3 rounded-xl bg-slate-50 border border-slate-100 text-sm font-black text-slate-700 outline-none focus:border-emerald-300 transition-colors">
                                           {['Spanish', 'French', 'German', 'Arabic', 'Urdu', 'Hindi', 'Chinese'].map(l => <option key={l} value={l}>{l}</option>)}
                                       </select>
                                       <button onClick={translateDoc} disabled={isTranslating} className="px-5 py-3 bg-slate-900 text-white rounded-xl font-black text-xs hover:bg-slate-800 transition-all flex items-center gap-2 disabled:opacity-50">
                                           {isTranslating ? <Loader2 size={16} className="animate-spin" /> : <Languages size={16} />} Translate
                                       </button>
                                    </div>
                                    {translatedText && (
                                        <div className="relative">
                                            <button onClick={() => copyToClipboard(translatedText, 'translation')} className="absolute top-3 right-3 p-2 rounded-lg hover:bg-white transition-colors text-slate-400 hover:text-slate-600">
                                                {copiedField === 'translation' ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                                            </button>
                                            <div className="bg-slate-50 rounded-xl border border-slate-100 p-5 text-sm text-slate-700 leading-relaxed font-medium pr-12">{translatedText}</div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}

                <Suspense fallback={null}><FAQ items={faqs} subtitle="Common questions about AI Document Intelligence." /></Suspense>
            </div>
            <AuthPromptModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} title="Free Limit Reached" description={`Guests can analyze ${FREE_LIMIT} documents. Sign in for unlimited access.`} />
        </div>
    );
};

export default AIDocIntelligence;
