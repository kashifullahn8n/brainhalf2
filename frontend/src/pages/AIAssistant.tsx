import React, { useState, useEffect, useRef, useCallback, useLayoutEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Send, Bot, Loader2, Plus, Trash2, 
  Sparkles, PanelLeftClose, PanelLeftOpen,
  Zap, Shield, PenTool, Lock, MessageSquare,
  Wand2, Target
} from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import useCVStore, { CVStore } from '../store/useCVStore';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { API_URL } from '../config';
import { AuthPromptModal } from '../components/AuthPromptModal';

/* ─────────────────────────────────────────────
   TYPES & CONSTANTS
───────────────────────────────────────────── */
interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

interface ChatResponse {
  role: string;
  content: string;
  cv_update: Record<string, any> | null;
  download: string | null;
}

const FREE_MESSAGE_LIMIT = 5;
const STORAGE_KEY = 'bh_usage_ai_chat';

const QUICK_PROMPTS = [
  { label: 'Optimize my summary to sound more executive', icon: <PenTool size={16} />, color: 'text-blue-500', bg: 'bg-blue-500/10' },
  { label: 'Tailor my experience for a Tech lead role', icon: <Target size={16} />, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
  { label: 'Scan my CV for ATS keywords', icon: <Shield size={16} />, color: 'text-violet-500', bg: 'bg-violet-500/10' },
  { label: 'Polish bullet points with action verbs', icon: <Zap size={16} />, color: 'text-amber-500', bg: 'bg-amber-500/10' },
];

/* ─────────────────────────────────────────────
   FREE USAGE TRACKER
───────────────────────────────────────────── */
const getGuestMessageCount = (): number => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return 0;
    const data = JSON.parse(stored);
    const today = new Date().toDateString();
    if (data.date !== today) {
      localStorage.removeItem(STORAGE_KEY);
      return 0;
    }
    return data.count || 0;
  } catch {
    return 0;
  }
};

const incrementGuestCount = (): number => {
  const count = getGuestMessageCount() + 1;
  const today = new Date().toDateString();
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ count, date: today }));
  return count;
};

/* ─────────────────────────────────────────────
   MAIN COMPONENT
───────────────────────────────────────────── */
export const AIChatSidebar: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string>(() =>
    localStorage.getItem('chat_thread_id') || Math.random().toString(36).substr(2, 9)
  );
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isLoadingThread, setIsLoadingThread] = useState(false);
  const [history, setHistory] = useState<Array<{ id: string; title: string }>>([]);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [guestCount, setGuestCount] = useState(getGuestMessageCount);

  const viewportRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const cvData = useCVStore((s: CVStore) => s.cvData);
  const setCVData = useCVStore((s: CVStore) => s.setCVData);
  const clearData = useCVStore((s: CVStore) => s.clearData);

  const formatAIContent = (text: string) => text.split('DOWNLOAD_PATH:')[0].trim();

  const remainingFree = isAuthenticated ? Infinity : Math.max(0, FREE_MESSAGE_LIMIT - guestCount);
  const isLimitReached = !isAuthenticated && guestCount >= FREE_MESSAGE_LIMIT;

  /* ── Load Threads ── */
  const loadThreads = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const res = await axios.get(`${API_URL}/chat/threads`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      if (res.data.threads) {
        setHistory(res.data.threads.map((t: any) => ({ id: t.id, title: t.title })));
      }
    } catch { /* silent */ }
  }, [isAuthenticated]);

  useEffect(() => { if (isAuthenticated) loadThreads(); }, [loadThreads, isAuthenticated]);

  /* ── Load Messages ── */
  useEffect(() => {
    const load = async () => {
      if (!isAuthenticated || !activeThreadId) { setMessages([]); return; }
      setIsLoadingThread(true);
      try {
        const res = await axios.get(`${API_URL}/chat/threads/${activeThreadId}/messages`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        });
        const msgs = res.data.messages || [];
        setMessages(msgs.map((m: any) => ({ role: m.role as 'user' | 'assistant', content: m.content || '' })));
      } catch { setMessages([]); }
      finally { setIsLoadingThread(false); }
    };
    load();
  }, [activeThreadId, isAuthenticated]);

  /* ── Robust Scroll Logic ── */
  const scrollToBottom = useCallback((behavior: ScrollBehavior = 'smooth') => {
    if (messagesEndRef.current) {
        messagesEndRef.current.scrollIntoView({ behavior, block: 'end' });
    }
  }, []);

  useLayoutEffect(() => {
    scrollToBottom(messages.length <= 1 ? 'auto' : 'smooth');
  }, [messages, scrollToBottom]);

  /* ── Auto-save CV ── */
  const saveCVToDB = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      await axios.post(`${API_URL}/cv/save`,
        { content: cvData, filename: `${cvData.personalInfo.firstName || 'My'} CV` },
        { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
      );
    } catch { /* silent */ }
  }, [cvData, isAuthenticated]);

  useEffect(() => {
    const t = setTimeout(saveCVToDB, 2000);
    return () => clearTimeout(t);
  }, [cvData, saveCVToDB]);

  /* ── Textarea Auto-resize ── */
  useEffect(() => {
    if (!textareaRef.current) return;
    textareaRef.current.style.height = 'auto';
    textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 140) + 'px';
  }, [input]);

  /* ── Send Message ── */
  const handleSend = useCallback(async (overrideText?: string) => {
    const text = (overrideText ?? input).trim();
    if (!text || isLoading) return;
    
    // Check free limit for guests
    if (!isAuthenticated) {
      if (getGuestMessageCount() >= FREE_MESSAGE_LIMIT) {
        setShowAuthModal(true);
        return;
      }
      setGuestCount(incrementGuestCount());
    }

    setMessages(prev => [...prev, { role: 'user', content: text }]);
    setInput('');
    setIsLoading(true);

    try {
      const res = await axios.post<ChatResponse>(`${API_URL}/chat`,
        { messages: [{ role: 'user', content: text }], thread_id: activeThreadId },
        { headers: isAuthenticated ? { Authorization: `Bearer ${localStorage.getItem('token')}` } : {} }
      );
      setMessages(prev => [...prev, { role: 'assistant', content: res.data.content }]);
      if (res.data.cv_update) setCVData(res.data.cv_update);
      
      if (isAuthenticated && messages.length === 0) loadThreads();
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: '⚠️ Error connecting to AI. Please try again.' }]);
    } finally {
      setIsLoading(false);
    }
  }, [input, isLoading, activeThreadId, isAuthenticated, setCVData, messages.length, loadThreads]);

  /* ── New Chat Logic ── */
  const startNewChat = async () => {
     if (!isAuthenticated) {
        setActiveThreadId(Math.random().toString(36).substr(2, 9));
        setMessages([]);
        clearData();
        setSidebarOpen(false);
        return;
     }

     try {
        const res = await axios.post(`${API_URL}/chat/threads`, { title: 'New Chat' },
           { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
        );
        setActiveThreadId(res.data.thread_id);
        setMessages([]);
        clearData();
        loadThreads();
        setSidebarOpen(false);
     } catch {
        setActiveThreadId(Math.random().toString(36).substr(2, 9));
        setMessages([]);
        clearData();
     }
  };

  const deleteThread = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isAuthenticated) { setHistory(p => p.filter(h => h.id !== id)); return; }
    try {
      await axios.delete(`${API_URL}/chat/threads/${id}`,
        { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
      );
      loadThreads();
      if (activeThreadId === id) startNewChat();
    } catch { /* silent */ }
  };

  const isRTL = (t: string) => /[\u0600-\u06FF]/.test(t);

  return (
    <div className="flex-1 flex bg-[#FAFAFA] h-full overflow-hidden relative text-slate-800 font-sans">
      <Helmet><title>AI Assistant | Brain Half</title></Helmet>

      {/* Auth Prompt Modal */}
      <AuthPromptModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        title="Free Messages Used Up"
        description={`You've used all ${FREE_MESSAGE_LIMIT} free messages today. Sign in for unlimited AI conversations, saved chat history, and more.`}
      />

      {/* ════ Sidebar History ════ */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.aside
            initial={{ x: -300 }} animate={{ x: 0 }} exit={{ x: -300 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="absolute inset-y-0 left-0 w-[280px] z-[60] bg-white border-r border-slate-200/60 flex flex-col shadow-2xl"
          >
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
               <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Archive</span>
               <button onClick={() => setSidebarOpen(false)} className="p-2 text-slate-400 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 transition-colors rounded-xl"><PanelLeftClose size={18} /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-1 scrollbar-none">
               {!isAuthenticated ? (
                 <div className="flex flex-col items-center justify-center h-full text-center px-4">
                   <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center mb-4 border border-slate-100">
                     <Lock size={20} className="text-slate-300" />
                   </div>
                   <p className="text-sm font-bold text-slate-800 mb-1">Sign in to save chats</p>
                   <p className="text-xs text-slate-400 font-medium">Your conversation history will be saved when you create an account.</p>
                 </div>
               ) : history.length === 0 ? (
                 <div className="flex flex-col items-center justify-center h-full text-center px-4">
                   <MessageSquare size={24} className="text-slate-300 mb-3" />
                   <p className="text-sm font-medium text-slate-400">No conversations yet</p>
                 </div>
               ) : (
                 history.map(chat => (
                   <div key={chat.id} className="group relative">
                     <button
                       onClick={() => setActiveThreadId(chat.id)}
                       className={`w-full text-left px-4 py-3.5 rounded-xl text-[13px] transition-all pr-12 font-medium ${activeThreadId === chat.id ? 'bg-emerald-50 text-emerald-900' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}
                     >
                       <span className="truncate block">{chat.title}</span>
                     </button>
                     <button
                       onClick={(e) => deleteThread(chat.id, e)}
                       className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all hover:bg-red-50 rounded-lg"
                     >
                       <Trash2 size={14} />
                     </button>
                   </div>
                 ))
               )}
            </div>
            <div className="p-6 border-t border-slate-100 bg-slate-50">
               <button onClick={startNewChat} className="w-full py-4 bg-slate-900 text-white rounded-xl text-[12px] font-bold shadow-md hover:bg-slate-800 transition-all flex items-center justify-center gap-2">
                 <Plus size={16} /> New Chat
               </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* ════ Main Panel ════ */}
      <div className="flex-1 flex flex-col min-w-0 bg-[#FAFAFA] relative">
        
        {/* Subtle Background Elements */}
        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden mix-blend-multiply opacity-[0.03]">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-emerald-500 rounded-full blur-[100px]" />
          <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-500 rounded-full blur-[100px]" />
          <div className="absolute inset-0" style={{ backgroundImage: `radial-gradient(circle at 1px 1px, rgba(15,23,42,0.8) 1px, transparent 0)`, backgroundSize: '24px 24px' }} />
        </div>

        {/* Header */}
        <header className="h-[64px] sm:h-[72px] px-4 sm:px-6 border-b border-slate-200/50 bg-white/60 backdrop-blur-md flex items-center justify-between shrink-0 z-20">
           <div className="flex items-center gap-4">
              <button 
                onClick={() => setSidebarOpen(p => !p)} 
                className="p-2.5 text-slate-500 hover:text-slate-900 bg-white border border-slate-200/60 hover:border-slate-300 rounded-xl transition-all shadow-sm"
              >
                 <PanelLeftOpen size={18} />
              </button>
              <div className="flex flex-col">
                 <h2 className="text-sm font-extrabold text-slate-900 leading-none flex items-center gap-2">
                    AI Career Partner
                 </h2>
                 <div className="flex items-center gap-2 mt-1">
                   <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                   {!isAuthenticated ? (
                     <p className="text-[11px] font-semibold text-slate-500">
                       {remainingFree} free limit
                     </p>
                   ) : (
                     <p className="text-[11px] text-emerald-600 font-semibold">Active Session</p>
                   )}
                 </div>
              </div>
           </div>
        </header>

        {/* Messaging Viewport */}
        <div ref={viewportRef} className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 sm:py-10 scrollbar-none z-10 relative">
           <div className="max-w-[760px] mx-auto w-full">
              {messages.length === 0 && !isLoadingThread ? (
                <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4 w-full">
                   <motion.div 
                     initial={{ scale: 0.9, opacity: 0 }}
                     animate={{ scale: 1, opacity: 1 }}
                     transition={{ duration: 0.5, type: 'spring' }}
                     className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center mb-6 shadow-xl shadow-emerald-500/5 border border-emerald-100 relative"
                   >
                      <Sparkles size={32} className="text-emerald-500" />
                      <div className="absolute -inset-2 rounded-3xl border border-emerald-500/10 animate-[spin_10s_linear_infinite]" />
                   </motion.div>
                   
                   <h3 className="text-3xl font-extrabold text-slate-900 mb-3 tracking-tight">How can I help you <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500">stand out</span>?</h3>
                   <p className="text-base text-slate-500 mb-10 max-w-md font-medium leading-relaxed">I'm your dedicated AI assistant. I can help rewrite summaries, optimize bullet points, and perfectly tailor your CV.</p>
                   
                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-2xl">
                      {QUICK_PROMPTS.map((p, i) => (
                        <motion.button 
                          key={i} 
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.1 * i }}
                          onClick={() => handleSend(p.label)} 
                          className="flex flex-col gap-3 p-5 bg-white border border-slate-200/60 hover:border-emerald-200 hover:shadow-lg hover:shadow-emerald-500/5 rounded-2xl text-[13px] font-semibold text-slate-700 hover:text-slate-900 transition-all text-left group"
                        >
                           <div className={`p-2.5 rounded-xl block w-fit ${p.bg} ${p.color} transition-colors`}>{p.icon}</div>
                           <span className="leading-snug">{p.label}</span>
                        </motion.button>
                      ))}
                   </div>

                   {/* Free usage indicator */}
                   {!isAuthenticated && (
                     <div className="mt-10 flex flex-col items-center gap-2">
                       <div className="flex gap-1.5">
                         {Array.from({ length: FREE_MESSAGE_LIMIT }).map((_, i) => (
                           <div key={i} className={`w-8 h-1.5 rounded-full transition-colors ${i < guestCount ? 'bg-slate-200' : 'bg-gradient-to-r from-emerald-400 to-teal-400'}`} />
                         ))}
                       </div>
                       <span className="text-xs font-bold text-slate-400 mt-1 uppercase tracking-wider">
                         {remainingFree} of {FREE_MESSAGE_LIMIT} free messages
                       </span>
                     </div>
                   )}
                </div>
              ) : (
                <div className="space-y-8 pb-4 w-full">
                    {messages.map((msg, i) => (
                      <motion.div key={i} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} w-full`}>
                         <div className={`
                            max-w-[85%] md:max-w-[75%] px-5 py-4 sm:px-6 sm:py-5 shadow-sm
                            ${msg.role === 'user' 
                               ? 'bg-gradient-to-tr from-slate-900 to-slate-800 text-white rounded-[2rem] rounded-tr-md shadow-slate-900/10' 
                               : 'bg-white text-slate-800 rounded-[2rem] rounded-tl-md border border-slate-200/50 shadow-slate-200/20'
                            }`
                         }>
                            <div dir={isRTL(msg.content) ? 'rtl' : 'ltr'} className={`prose prose-sm max-w-none prose-p:leading-loose prose-p:my-1 prose-strong:text-current font-medium ${msg.role === 'user' ? 'text-white' : 'text-slate-700'}`}>
                               <ReactMarkdown remarkPlugins={[remarkGfm]}>{formatAIContent(msg.content)}</ReactMarkdown>
                            </div>
                         </div>
                      </motion.div>
                   ))}
                   {isLoading && (
                      <div className="flex justify-start">
                         <div className="bg-white border border-slate-200/50 shadow-sm px-6 py-5 rounded-[2rem] rounded-tl-md flex items-center gap-2">
                            <motion.div animate={{ scale: [1, 1.2, 1], opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 1.2 }} className="w-2 h-2 rounded-full bg-emerald-500" />
                            <motion.div animate={{ scale: [1, 1.2, 1], opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 1.2, delay: 0.2 }} className="w-2 h-2 rounded-full bg-emerald-500" />
                            <motion.div animate={{ scale: [1, 1.2, 1], opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 1.2, delay: 0.4 }} className="w-2 h-2 rounded-full bg-emerald-500" />
                         </div>
                      </div>
                   )}

                   {/* Limit reached banner */}
                   {isLimitReached && !isLoading && (
                     <motion.div 
                       initial={{ opacity: 0, scale: 0.95 }}
                       animate={{ opacity: 1, scale: 1 }}
                       className="mx-auto w-full max-w-[85%] bg-white rounded-3xl p-6 md:p-8 text-center shadow-2xl shadow-slate-900/5 border border-slate-200 relative overflow-hidden"
                     >
                       <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-emerald-400 to-teal-400" />
                       <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-slate-100">
                          <Lock size={28} className="text-slate-400" />
                       </div>
                       <h4 className="text-slate-900 font-extrabold text-xl mb-2 tracking-tight">Limit Reached</h4>
                       <p className="text-slate-500 text-sm font-medium mb-6 max-w-xs mx-auto">You've reached your free daily AI interactions. Claim your free account to unlock unlimited power.</p>
                       <button
                         onClick={() => setShowAuthModal(true)}
                         className="px-8 py-3.5 bg-slate-900 hover:bg-black text-white font-bold rounded-xl transition-all shadow-lg shadow-slate-900/20 active:scale-[0.98]"
                       >
                         Create Free Account
                       </button>
                     </motion.div>
                   )}

                   <div ref={messagesEndRef} className="h-6" />
                </div>
              )}
           </div>
        </div>

        {/* Input Dock */}
        <div className="p-4 sm:p-6 shrink-0 bg-transparent z-20 relative">
           <div className="max-w-[760px] mx-auto relative pointer-events-auto">
              {isLimitReached ? (
                /* Locked input */
                <div 
                  onClick={() => setShowAuthModal(true)}
                  className="w-full bg-white/80 backdrop-blur-xl border border-slate-200 rounded-[2rem] p-3 flex items-center gap-3 cursor-pointer shadow-xl shadow-slate-200/50 hover:border-emerald-300 transition-all"
                >
                  <div className="flex-1 px-5 py-3.5 text-[15px] font-semibold text-slate-400 flex items-center gap-3">
                    <Lock size={18} className="text-slate-300" />
                    Sign in to continue chatting...
                  </div>
                  <div className="w-12 h-12 rounded-full flex items-center justify-center bg-slate-100 text-slate-400">
                    <Send size={18} />
                  </div>
                </div>
              ) : (
                /* Normal input */
                <div className="relative isolate">
                  <div className="absolute -inset-2 bg-gradient-to-r from-emerald-500/10 to-teal-500/10 rounded-[2.5rem] blur-xl opacity-0 hover:opacity-100 focus-within:opacity-100 transition-all duration-700 -z-10" />
                  <div className="w-full bg-white/90 backdrop-blur-xl border border-slate-200 rounded-[2rem] p-2.5 sm:p-3 flex items-end gap-3 shadow-[0_8px_30px_rgb(0,0,0,0.04)] focus-within:shadow-[0_8px_30px_rgb(16,185,129,0.08)] focus-within:border-emerald-200 transition-all">
                     <textarea
                       ref={textareaRef} value={input}
                       onChange={e => setInput(e.target.value)}
                       onKeyDown={e => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSend())}
                       placeholder="Message AI Assistant..."
                       className="flex-1 bg-transparent border-none focus:ring-0 text-[15px] font-medium py-3 px-4 resize-none min-h-[48px] max-h-[200px] text-slate-800 placeholder-slate-400 outline-none scrollbar-thin"
                       rows={1}
                     />
                     <button onClick={() => handleSend()} disabled={!input.trim() || isLoading} className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center transition-all duration-300 ${!input.trim() || isLoading ? 'text-slate-300 bg-slate-100' : 'bg-slate-900 text-white hover:bg-black active:scale-90 shadow-lg shadow-slate-900/20'}`}>
                        {isLoading ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} className="ml-1" />}
                     </button>
                  </div>
                </div>
              )}
           </div>
        </div>

      </div>
    </div>
  );
};