"use client";
import React, { useState, useEffect, useRef, useCallback, Suspense } from 'react';
import dynamic from 'next/dynamic';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Send, Bot, Loader2, Plus, Trash2,
  Sparkles, PanelLeftClose, PanelLeftOpen,
  Zap, Shield, PenTool, Lock, MessageSquare,
  Target, Copy, Check as CheckIcon, AlertCircle
} from 'lucide-react';
import SEO from '../components/SEO';
import useCVStore, { CVStore } from '../store/useCVStore';
import axios from '../lib/axios';
import { useAuth } from '../context/AuthContext';
import { cn } from '../lib/utils';

// Lazy load heavy components
const ReactMarkdown = dynamic(() => import('react-markdown'), { ssr: false });
const remarkGfm = dynamic(() => import('remark-gfm'), { ssr: false });
const AuthPromptModal = dynamic(() => import('../components/AuthPromptModal').then(mod => mod.AuthPromptModal), { ssr: false });

/* ─── TYPES ─── */
interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
  id?: string;
}

interface ChatResponse {
  role: string;
  content: string;
  cv_update: Record<string, any> | null;
  download: string | null;
}

const FREE_MESSAGE_LIMIT = 5;
const STORAGE_KEY = 'bh_usage_ai_chat';

/* ─── GUEST USAGE TRACKER ─── */
const getGuestCount = (): number => {
  if (typeof window === 'undefined') return 0;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return 0;
    const data = JSON.parse(stored);
    if (data.date !== new Date().toDateString()) { localStorage.removeItem(STORAGE_KEY); return 0; }
    return data.count || 0;
  } catch { return 0; }
};

const incrementGuestCount = (): number => {
  if (typeof window === 'undefined') return 0;
  const count = getGuestCount() + 1;
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ count, date: new Date().toDateString() }));
  return count;
};

/* ─── COPY BUTTON ─── */
const CopyButton: React.FC<{ text: string }> = ({ text }) => {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button
      onClick={copy}
      className="mt-3 flex items-center gap-1.5 text-[10px] font-bold text-slate-400 hover:text-slate-600 transition-colors"
    >
      {copied ? <CheckIcon size={12} className="text-emerald-500" /> : <Copy size={12} />}
      {copied ? 'Copied' : 'Copy'}
    </button>
  );
};

/* ─── MAIN COMPONENT ─── */
export const AIChatSidebar: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string>('');
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isLoadingThread, setIsLoadingThread] = useState(false);
  const [history, setHistory] = useState<Array<{ id: string; title: string }>>([]);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [guestCount, setGuestCount] = useState(0);
  const [newChatWarning, setNewChatWarning] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const cvData = useCVStore((s: CVStore) => s.cvData);
  const setCVData = useCVStore((s: CVStore) => s.setCVData);
  const clearData = useCVStore((s: CVStore) => s.clearData);

  useEffect(() => { setGuestCount(getGuestCount()); }, []);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => { scrollToBottom(); }, [messages, scrollToBottom]);

  const loadHistory = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const res = await axios.get('ai-chat/threads');
      setHistory(res.data || []);
    } catch (e) { console.error("History fail", e); }
  }, [isAuthenticated]);

  useEffect(() => { loadHistory(); }, [loadHistory]);

  const startNewChat = () => {
    setMessages([]);
    setActiveThreadId('');
    setNewChatWarning(false);
    setInput('');
  };

  const loadThread = async (id: string) => {
    setIsLoadingThread(true);
    setActiveThreadId(id);
    try {
      const res = await axios.get(`ai-chat/thread/${id}`);
      setMessages(res.data || []);
      setSidebarOpen(false);
    } catch (e) { console.error("Thread fail", e); }
    finally { setIsLoadingThread(false); }
  };

  const aiPrompt = useCVStore((s: CVStore) => s.aiPrompt);
  const setAIPrompt = useCVStore((s: CVStore) => s.setAIPrompt);

  const handleSendMessage = useCallback(async (manualInput?: string) => {
    const textToSend = manualInput || input;
    if (!textToSend.trim() || isLoading) return;

    if (!isAuthenticated && guestCount >= FREE_MESSAGE_LIMIT) {
      setShowAuthModal(true);
      return;
    }

    const userMessage: Message = { role: 'user', content: textToSend };
    setMessages(prev => [...prev, userMessage]);
    if (!manualInput) setInput('');
    setIsLoading(true);

    try {
      const res = await axios.post(`ai-chat/message`, {
        thread_id: activeThreadId || null,
        message: textToSend,
        cv_context: cvData
      });

      const responseData: ChatResponse = res.data;
      if (responseData.cv_update) {
        setCVData(responseData.cv_update);
      }

      setMessages(prev => [...prev, { role: 'assistant', content: responseData.content }]);
      if (res.data.thread_id && !activeThreadId) {
        setActiveThreadId(res.data.thread_id);
        loadHistory();
      }
      if (!isAuthenticated) { setGuestCount(incrementGuestCount()); }
    } catch (e: any) {
      const errMsg = e.response?.data?.detail || "AI had a small hiccup. Please try again.";
      setMessages(prev => [...prev, { role: 'system', content: errMsg }]);
    } finally {
      setIsLoading(false);
    }
  }, [activeThreadId, cvData, guestCount, input, isAuthenticated, isLoading, loadHistory]);

  useEffect(() => {
    if (aiPrompt) {
      handleSendMessage(aiPrompt);
      setAIPrompt(null);
    }
  }, [aiPrompt, handleSendMessage, setAIPrompt]);

  const deleteThread = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await axios.delete(`ai-chat/thread/${id}`);
      if (activeThreadId === id) startNewChat();
      loadHistory();
    } catch (e) { console.error("Delete fail", e); }
  };

  const QUICK_PROMPTS = [
    { label: 'Optimize my summary to sound more executive', icon: PenTool,  accent: 'border-blue-300   text-blue-600   bg-blue-50'   },
    { label: 'Tailor my experience for a Tech lead role',   icon: Target,   accent: 'border-emerald-300 text-emerald-600 bg-emerald-50' },
    { label: 'Scan my CV for ATS keywords',                 icon: Shield,   accent: 'border-violet-300  text-violet-600  bg-violet-50'  },
    { label: 'Polish bullet points with strong action verbs', icon: Zap,    accent: 'border-amber-300   text-amber-600   bg-amber-50'   },
  ];

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-50 relative overflow-hidden">
      <SEO title="AI Career Assistant" description="Talk to our personal AI assistant for professional growth." canonical="/ai-career-strategist" />

      {/* Sidebar History (Desktop) */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            className="absolute inset-y-0 left-0 w-72 bg-white border-r border-slate-200 z-50 shadow-2xl flex flex-col"
          >
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
               <h3 className="font-bold text-slate-800 text-sm">Chat History</h3>
               <button onClick={() => setSidebarOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-50 text-slate-400">
                  <PanelLeftClose size={18} />
               </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              <button onClick={() => { startNewChat(); setSidebarOpen(false); }} className="w-full flex items-center gap-2 px-3 py-3 rounded-xl border border-dashed border-slate-200 text-slate-500 hover:border-emerald-300 hover:text-emerald-600 transition-all text-xs font-bold mb-4">
                 <Plus size={16} /> New Strategy Session
              </button>
              {history.map(t => (
                <button
                   key={t.id}
                   onClick={() => loadThread(t.id)}
                   className={`w-full group flex items-center justify-between gap-3 px-3 py-3 rounded-xl text-left transition-all ${activeThreadId === t.id ? 'bg-slate-900 text-white' : 'hover:bg-slate-50 text-slate-600'}`}
                >
                  <span className="truncate text-[11px] font-bold flex-1">{t.title || 'Untitled Session'}</span>
                  <Trash2 onClick={(e) => deleteThread(t.id, e)} size={14} className={`opacity-0 group-hover:opacity-100 transition-opacity ${activeThreadId === t.id ? 'text-slate-400' : 'text-slate-300 hover:text-red-500'}`} />
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="px-5 py-4 border-b border-slate-200 bg-white flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
           <button onClick={() => setSidebarOpen(true)} className="p-2 -ml-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-50 lg:hidden">
              <PanelLeftOpen size={20} />
           </button>
           <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-slate-900 flex items-center justify-center text-white">
                 <Sparkles size={18} fill="currentColor" className="text-emerald-400" />
              </div>
              <div>
                 <h2 className="text-sm font-black text-slate-900 tracking-tight">Career Strategist</h2>
                 <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{isLoading ? 'AI is thinking...' : 'System Ready'}</p>
              </div>
           </div>
        </div>
        <div className="flex items-center gap-2">
           {!isAuthenticated && (
              <span className="text-[10px] font-bold text-slate-400 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-100 uppercase tracking-wider">
                 Free: {FREE_MESSAGE_LIMIT - guestCount} {FREE_MESSAGE_LIMIT - guestCount === 1 ? 'Message' : 'Messages'}
              </span>
           )}
           <button onClick={() => setNewChatWarning(true)} className="p-2 rounded-xl text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 transition-all" title="New Chat">
              <Trash2 size={18} />
           </button>
        </div>
      </div>

      {/* Chat Space */}
      <div className="flex-1 overflow-y-auto px-5 py-8 space-y-6 scroll-smooth">
         {messages.length === 0 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="max-w-md mx-auto pt-4 text-center">
               <div className="w-16 h-16 rounded-[1.5rem] bg-emerald-50 flex items-center justify-center text-emerald-600 mx-auto mb-6">
                  <Bot size={32} />
               </div>
               <h3 className="text-2xl font-black text-slate-900 tracking-tight leading-tight px-4">
                  Transform your career with <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500">Expert Insights</span>
               </h3>
               <p className="mt-4 text-sm text-slate-500 font-medium leading-relaxed">
                  I'm your dedicated AI strategist. I can rewrite your CV, optimize for ATS, or coach you for your next interview.
               </p>
               <div className="grid grid-cols-1 gap-3 mt-10">
                  {QUICK_PROMPTS.map(p => (
                    <button
                       key={p.label}
                       onClick={() => { setInput(p.label); textareaRef.current?.focus(); }}
                       className={cn("flex items-center gap-3 p-3 rounded-2xl border-2 transition-all hover:scale-[1.02] text-left group", p.accent)}
                    >
                       <div className="w-8 h-8 rounded-lg bg-white shadow-sm flex items-center justify-center shrink-0">
                          <p.icon size={16} />
                       </div>
                       <span className="text-xs font-bold leading-snug">{p.label}</span>
                    </button>
                  ))}
               </div>
            </motion.div>
         )}

         {messages.map((msg, i) => (
            <motion.div
               key={i}
               initial={{ opacity: 0, y: 10 }}
               animate={{ opacity: 1, y: 0 }}
               className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
               <div className={cn(
                  "max-w-[85%] group",
                  msg.role === 'user' ? 'flex flex-col items-end' : 'flex gap-3'
               )}>
                  {msg.role !== 'user' && (
                     <div className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center text-white shrink-0">
                        {msg.role === 'assistant' ? <Sparkles size={14} /> : <AlertCircle size={14} />}
                     </div>
                  )}
                  <div className={cn(
                     "px-4 py-3 rounded-2xl text-sm leading-relaxed font-medium transition-shadow",
                     msg.role === 'user'
                        ? 'bg-slate-900 text-white rounded-tr-none shadow-lg shadow-slate-900/5'
                        : msg.role === 'assistant'
                           ? 'bg-white text-slate-700 border border-slate-100 rounded-tl-none shadow-sm'
                           : 'bg-red-50 text-red-600 border border-red-100 italic'
                  )}>
                    <Suspense fallback={<div>{msg.content}</div>}>
                    <div className="prose prose-sm max-w-none text-inherit prose-p:leading-relaxed prose-pre:bg-slate-900 prose-pre:border prose-pre:border-slate-800 prose-headings:text-slate-900 prose-a:text-emerald-600 prose-strong:text-slate-900">
                       <ReactMarkdown remarkPlugins={[remarkGfm as any]}>{msg.content}</ReactMarkdown>
                    </div>
                    </Suspense>
                    {msg.role === 'assistant' && <CopyButton text={msg.content} />}
                  </div>
               </div>
            </motion.div>
         ))}
         {isLoading && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start gap-3">
               <div className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center text-white shrink-0">
                  <Loader2 size={14} className="animate-spin text-emerald-400" />
               </div>
               <div className="bg-white border border-slate-100 rounded-2xl rounded-tl-none px-5 py-3 shadow-sm">
                  <div className="flex gap-1">
                     <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
                     <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
                     <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce" />
                  </div>
               </div>
            </motion.div>
         )}
         <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-5 bg-white border-t border-slate-100 shrink-0">
         <div className="max-w-2xl mx-auto relative group">
            <textarea
               ref={textareaRef}
               value={input}
               onChange={(e) => setInput(e.target.value)}
               onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSendMessage()}
               placeholder="How can I help with your career today?"
               className="w-full pl-4 pr-14 py-4 bg-slate-50 border border-slate-200 rounded-[1.5rem] text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-emerald-500/5 focus:border-emerald-300 resize-none transition-all"
               rows={1}
            />
            <button
               onClick={() => handleSendMessage()}
               disabled={!input.trim() || isLoading}
               className="absolute right-2 top-2 w-10 h-10 bg-slate-900 text-white rounded-2xl flex items-center justify-center hover:bg-slate-800 active:scale-90 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
               {isLoading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
            </button>
         </div>
         <p className="mt-3 text-center text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em] opacity-40">
            Powered by Brainhalf Intelligence 3.3
         </p>
      </div>

      <AuthPromptModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} title="Free Strategy Limit Reached" description={`Guests can send ${FREE_MESSAGE_LIMIT} messages per day. Sign in for AI resume updates and persistent history.`} />

      {/* Prompt Refresh Confirmation */}
      <AnimatePresence>
        {newChatWarning && (
          <div className="absolute inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/10 backdrop-blur-sm">
             <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="bg-white rounded-3xl p-6 shadow-2xl border border-slate-100 w-full max-w-sm">
                <h4 className="text-lg font-black text-slate-900 mb-2">Clear Current Session?</h4>
                <p className="text-sm text-slate-500 mb-6">This will reset your current conversation. Your data remains safe.</p>
                <div className="flex flex-col gap-2">
                   <button onClick={startNewChat} className="w-full py-3 bg-red-500 text-white rounded-xl font-bold text-sm hover:bg-red-600 transition-colors">Start Fresh Session</button>
                   <button onClick={() => setNewChatWarning(false)} className="w-full py-3 bg-slate-100 text-slate-600 rounded-xl font-bold text-sm hover:bg-slate-200 transition-colors">Keep Current</button>
                </div>
             </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};