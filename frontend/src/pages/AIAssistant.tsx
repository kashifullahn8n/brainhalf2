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
import axios from '../lib/axios';
import { useAuth } from '../context/AuthContext';
import { AuthPromptModal } from '../components/AuthPromptModal';
import { cn } from '../lib/utils';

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
      const res = await axios.get(`chat/threads`);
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
        const res = await axios.get(`chat/threads/${activeThreadId}/messages`);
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
      await axios.post(`cv/save`,
        { content: cvData, filename: `${cvData.personalInfo.firstName || 'My'} CV` }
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
      const res = await axios.post<ChatResponse>(`chat`,
        { messages: [{ role: 'user', content: text }], thread_id: activeThreadId }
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
        const res = await axios.post(`chat/threads`, { title: 'New Chat' });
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
      await axios.delete(`chat/threads/${id}`);
      loadThreads();
      if (activeThreadId === id) startNewChat();
    } catch { /* silent */ }
  };

  const isRTL = (t: string) => /[\u0600-\u06FF]/.test(t);

  return (
    <div className="flex-1 flex bg-slate-50 h-full overflow-hidden relative text-slate-800 font-sans">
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
            className="absolute inset-y-0 left-0 w-[300px] z-[60] bg-white/60 backdrop-blur-2xl border-r border-white/20 flex flex-col shadow-2xl"
          >
            <div className="p-8 border-b border-slate-100 flex items-center justify-between">
               <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Memory Archive</span>
               <button onClick={() => setSidebarOpen(false)} className="p-2.5 text-slate-400 hover:text-slate-900 bg-white shadow-sm border border-slate-100 transition-colors rounded-xl"><PanelLeftClose size={18} /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-2 scrollbar-none">
               {!isAuthenticated ? (
                 <div className="flex flex-col items-center justify-center h-full text-center px-6">
                   <div className="w-16 h-16 bg-white rounded-[1.5rem] flex items-center justify-center mb-6 shadow-xl shadow-slate-200/50 border border-slate-50">
                     <Lock size={24} className="text-slate-300" />
                   </div>
                   <h3 className="text-base font-black text-slate-900 mb-2">Vault Locked</h3>
                   <p className="text-xs text-slate-400 font-bold leading-relaxed tracking-tight">Your conversation history is secured. Sign in to persistent your chat data.</p>
                 </div>
               ) : history.length === 0 ? (
                 <div className="flex flex-col items-center justify-center h-full text-center px-4">
                   <MessageSquare size={24} className="text-slate-300 mb-3" />
                   <p className="text-sm font-bold text-slate-400">Zero threads started</p>
                 </div>
               ) : (
                 history.map(chat => (
                   <div key={chat.id} className="group relative">
                     <button
                       onClick={() => setActiveThreadId(chat.id)}
                       className={`w-full text-left px-5 py-4 rounded-2xl text-[13px] transition-all pr-12 font-bold ${activeThreadId === chat.id ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' : 'text-slate-600 hover:bg-white hover:shadow-sm'}`}
                     >
                       <span className="truncate block">{chat.title}</span>
                     </button>
                     <button
                       onClick={(e) => deleteThread(chat.id, e)}
                       className={`absolute right-2 top-1/2 -translate-y-1/2 p-2 opacity-0 group-hover:opacity-100 transition-all rounded-lg ${activeThreadId === chat.id ? 'text-white/60 hover:text-white' : 'text-slate-300 hover:text-red-500 hover:bg-red-50'}`}
                     >
                       <Trash2 size={14} />
                     </button>
                   </div>
                 ))
               )}
            </div>
            <div className="p-6 border-t border-slate-100 bg-white/20">
               <button onClick={startNewChat} className="w-full py-4.5 bg-slate-900 text-white rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-xl shadow-slate-900/20 hover:bg-black transition-all flex items-center justify-center gap-2 active:scale-95">
                 <Plus size={16} /> NEW THREAD
               </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* ════ Main Panel ════ */}
      <div className="flex-1 flex flex-col min-w-0 bg-transparent relative">

        {/* Background Blobs */}
        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
          <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-emerald-100/20 rounded-full blur-[120px]" />
          <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-100/20 rounded-full blur-[120px]" />
          <div className="absolute inset-0" style={{ backgroundImage: `radial-gradient(circle at 1px 1px, rgba(15,23,42,0.02) 1px, transparent 0)`, backgroundSize: '32px 32px' }} />
        </div>

        {/* Header */}
        <header className="h-[72px] sm:h-[80px] px-4 sm:px-8 border-b border-slate-200/40 bg-white/60 backdrop-blur-md flex items-center justify-between shrink-0 z-20">
           <div className="flex items-center gap-5">
              <button
                onClick={() => setSidebarOpen(p => !p)}
                className="p-3 text-slate-500 hover:text-slate-900 bg-white border border-slate-200 hover:border-slate-300 rounded-2xl transition-all shadow-sm active:scale-90"
              >
                 <PanelLeftOpen size={20} />
              </button>
              <div className="flex flex-col">
                 <h2 className="text-base font-black text-slate-900 leading-none flex items-center gap-2">
                    Career Intelligence
                 </h2>
                 <div className="flex items-center gap-2 mt-1.5">
                   <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                   {!isAuthenticated ? (
                     <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                       {remainingFree} tokens remaining
                     </p>
                   ) : (
                     <p className="text-[10px] text-emerald-600 font-black uppercase tracking-widest">Vault Synchronized</p>
                   )}
                 </div>
              </div>
           </div>
        </header>

        {/* Messaging Viewport */}
        <div ref={viewportRef} className="flex-1 overflow-y-auto px-4 sm:px-8 py-8 sm:py-12 scrollbar-none z-10 relative">
           <div className="max-w-[800px] mx-auto w-full">
              {messages.length === 0 && !isLoadingThread ? (
                <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4 w-full">
                   <motion.div
                     initial={{ scale: 0.9, opacity: 0 }}
                     animate={{ scale: 1, opacity: 1 }}
                     transition={{ duration: 0.5, type: 'spring' }}
                     className="w-24 h-24 bg-white rounded-[2rem] bg-white/40 backdrop-blur-xl flex items-center justify-center mb-8 shadow-2xl shadow-emerald-500/5 border border-white/40 relative"
                   >
                      <Sparkles size={40} className="text-emerald-500" />
                      <div className="absolute -inset-2 rounded-[2.2rem] border border-emerald-500/10 animate-[spin_12s_linear_infinite]" />
                   </motion.div>

                   <h3 className="text-4xl font-black text-slate-900 mb-4 tracking-tight leading-tight">Level Up Your <br /><span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500">Career Narrative</span></h3>
                   <p className="text-lg text-slate-500 mb-12 max-w-lg font-medium leading-relaxed">Your professional AI strategist. Tailor resumes, quantify achievements, and master every application.</p>

                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-3xl">
                      {QUICK_PROMPTS.map((p, i) => (
                        <motion.button
                          key={i}
                          initial={{ opacity: 0, y: 15 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.1 * i }}
                          onClick={() => handleSend(p.label)}
                          className="flex flex-col gap-4 p-6 bg-white/40 backdrop-blur-xl border border-white/20 hover:border-emerald-300 hover:shadow-2xl hover:shadow-emerald-500/5 rounded-[2rem] text-sm font-bold text-slate-700 hover:text-slate-900 transition-all text-left group"
                        >
                           <div className={`p-3 rounded-2xl block w-fit ${p.bg} ${p.color} transition-colors shadow-sm`}>{p.icon}</div>
                           <span className="leading-tight">{p.label}</span>
                        </motion.button>
                      ))}
                   </div>

                   {/* Free usage indicator */}
                   {!isAuthenticated && (
                     <div className="mt-14 flex flex-col items-center gap-3">
                       <div className="flex gap-2">
                         {Array.from({ length: FREE_MESSAGE_LIMIT }).map((_, i) => (
                           <div key={i} className={`w-10 h-2 rounded-full transition-all duration-500 ${i < guestCount ? 'bg-slate-200' : 'bg-gradient-to-r from-emerald-400 to-teal-400 shadow-lg shadow-emerald-500/20'}`} />
                         ))}
                       </div>
                       <span className="text-[10px] font-black text-slate-400 mt-1 uppercase tracking-[0.2em]">
                         {remainingFree} of {FREE_MESSAGE_LIMIT} interactions remaining
                       </span>
                     </div>
                   )}
                </div>
              ) : (
                <div className="space-y-10 pb-8 w-full">
                    {messages.map((msg, i) => (
                      <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} w-full`}>
                         <div className={`
                            max-w-[85%] md:max-w-[78%] px-6 py-5 sm:px-8 sm:py-7 shadow-2xl
                            ${msg.role === 'user'
                               ? 'bg-slate-900 text-white rounded-[2.5rem] rounded-tr-md shadow-slate-900/10'
                               : 'bg-white/60 backdrop-blur-xl text-slate-800 rounded-[2.5rem] rounded-tl-md border border-white/40 shadow-emerald-500/5'
                            }`
                         }>
                            <div dir={isRTL(msg.content) ? 'rtl' : 'ltr'} className={`prose prose-sm max-w-none prose-p:leading-relaxed prose-p:my-2 prose-strong:text-current font-medium ${msg.role === 'user' ? 'text-white' : 'text-slate-700'}`}>
                               <ReactMarkdown remarkPlugins={[remarkGfm]}>{formatAIContent(msg.content)}</ReactMarkdown>
                            </div>
                         </div>
                      </motion.div>
                   ))}
                   {isLoading && (
                      <div className="flex justify-start">
                         <div className="bg-white/60 backdrop-blur-xl border border-white/40 shadow-2xl shadow-emerald-500/5 px-8 py-6 rounded-[2.5rem] rounded-tl-md flex items-center gap-2.5">
                            <motion.div animate={{ scale: [1, 1.3, 1], opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1.2 }} className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-lg shadow-emerald-500/50" />
                            <motion.div animate={{ scale: [1, 1.3, 1], opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1.2, delay: 0.2 }} className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-lg shadow-emerald-500/50" />
                            <motion.div animate={{ scale: [1, 1.3, 1], opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1.2, delay: 0.4 }} className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-lg shadow-emerald-500/50" />
                         </div>
                      </div>
                   )}

                   {/* Limit reached banner */}
                   {isLimitReached && !isLoading && (
                     <motion.div
                       initial={{ opacity: 0, scale: 0.98 }}
                       animate={{ opacity: 1, scale: 1 }}
                       className="mx-auto w-full max-w-[90%] bg-white/40 backdrop-blur-2xl rounded-[2.5rem] p-10 md:p-12 text-center shadow-2xl shadow-emerald-500/5 border border-white/40 relative overflow-hidden"
                     >
                       <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-emerald-400 via-teal-400 to-blue-400" />
                       <div className="w-20 h-20 bg-white rounded-[1.8rem] flex items-center justify-center mx-auto mb-8 shadow-xl shadow-slate-200/50 border border-slate-50">
                          <Lock size={32} className="text-slate-400" />
                       </div>
                       <h4 className="text-slate-900 font-black text-2xl mb-3 tracking-tight">Interaction Limit Reached</h4>
                       <p className="text-slate-500 text-base font-bold mb-10 max-w-sm mx-auto leading-relaxed">You've reached your free daily session limit. Create your professional account to unlock unlimited power and save history.</p>
                       <button
                         onClick={() => setShowAuthModal(true)}
                         className="px-10 py-5 bg-slate-900 hover:bg-black text-white text-[11px] font-black uppercase tracking-widest rounded-2xl transition-all shadow-2xl shadow-slate-900/20 active:scale-[0.98]"
                       >
                         Upgrade My Experience
                       </button>
                     </motion.div>
                   )}

                   <div ref={messagesEndRef} className="h-10" />
                </div>
              )}
           </div>
        </div>

        {/* Input Dock */}
        <div className="p-6 sm:p-10 shrink-0 bg-transparent z-20 relative">
           <div className="max-w-[800px] mx-auto relative pointer-events-auto">
              {isLimitReached ? (
                <div
                  onClick={() => setShowAuthModal(true)}
                  className="w-full bg-white/80 backdrop-blur-2xl border border-white/40 rounded-[2.5rem] p-4 flex items-center gap-4 cursor-pointer shadow-2xl shadow-slate-200/40 hover:border-emerald-300 transition-all"
                >
                  <div className="flex-1 px-6 py-4 text-base font-bold text-slate-400 flex items-center gap-4">
                    <Lock size={20} className="text-slate-300" />
                    Sign in to continue your career journey...
                  </div>
                  <div className="w-14 h-14 rounded-full flex items-center justify-center bg-slate-100 text-slate-400">
                    <Send size={20} />
                  </div>
                </div>
              ) : (
                <div className="relative isolate group">
                  <div className="absolute -inset-4 bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-blue-500/10 rounded-[3rem] blur-2xl opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-all duration-1000 -z-10" />
                  <div className="w-full bg-white/40 backdrop-blur-2xl border border-white/30 rounded-[2.5rem] p-3 sm:p-4 flex items-end gap-4 shadow-2xl shadow-emerald-500/5 focus-within:shadow-emerald-500/10 focus-within:border-emerald-200 transition-all overflow-hidden">
                     <textarea
                       ref={textareaRef} value={input}
                       onChange={e => setInput(e.target.value)}
                       onKeyDown={e => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSend())}
                       placeholder="Message your career partner..."
                       className="flex-1 bg-transparent border-none focus:ring-0 text-base font-bold py-4 px-6 resize-none min-h-[56px] max-h-[220px] text-slate-800 placeholder-slate-400 outline-none scrollbar-thin leading-relaxed"
                       rows={1}
                     />
                      <button onClick={() => handleSend()} disabled={!input.trim() || isLoading} className={cn(
                       "w-14 h-14 sm:w-16 sm:h-16 rounded-3xl flex items-center justify-center transition-all duration-300 shrink-0",
                       !input.trim() || isLoading
                        ? 'text-slate-300 bg-white/20 border border-white/20'
                        : 'bg-slate-900 text-white hover:bg-black active:scale-90 shadow-2xl shadow-slate-900/20'
                     )}>
                        {isLoading ? <Loader2 size={24} className="animate-spin" /> : <Send size={24} className="ml-1" />}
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