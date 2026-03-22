import React, { useState, useEffect, useRef, useCallback, useLayoutEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Send, Bot, Loader2, Plus, Trash2, 
  Sparkles, PanelLeftClose, PanelLeftOpen,
  Zap, Shield, PenTool, Lock, MessageSquare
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
  { label: 'Optimize my summary', icon: <PenTool size={14} /> },
  { label: 'Add my experience', icon: <Plus size={14} /> },
  { label: 'Check for ATS', icon: <Shield size={14} /> },
  { label: 'Polish CV', icon: <Zap size={14} /> },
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
    
    // Check free limit for non-authenticated users
    if (!isAuthenticated) {
      const currentCount = getGuestMessageCount();
      if (currentCount >= FREE_MESSAGE_LIMIT) {
        setShowAuthModal(true);
        return;
      }
      const newCount = incrementGuestCount();
      setGuestCount(newCount);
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
    <div className="flex-1 flex bg-white h-full overflow-hidden relative text-slate-800 font-sans">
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
            className="absolute inset-y-0 left-0 w-[280px] z-[60] bg-white border-r border-slate-100 flex flex-col shadow-2xl"
          >
            <div className="p-6 border-b border-slate-50 flex items-center justify-between">
               <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Archive</span>
               <button onClick={() => setSidebarOpen(false)} className="p-2 text-slate-300 hover:text-slate-900 transition-colors"><PanelLeftClose size={20} /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-1 scrollbar-none">
               {!isAuthenticated ? (
                 <div className="flex flex-col items-center justify-center h-full text-center px-4">
                   <Lock size={24} className="text-slate-300 mb-3" />
                   <p className="text-sm font-semibold text-slate-400 mb-1">Sign in to save chats</p>
                   <p className="text-xs text-slate-300">Your conversation history will be saved when you create an account.</p>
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
                       className={`w-full text-left px-4 py-3.5 rounded-2xl text-[13px] transition-all pr-12 ${activeThreadId === chat.id ? 'bg-slate-50 text-slate-900 font-bold' : 'text-slate-500 hover:bg-slate-50/50 hover:text-slate-900'}`}
                     >
                       <span className="truncate block">{chat.title}</span>
                     </button>
                     <button
                       onClick={(e) => deleteThread(chat.id, e)}
                       className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all hover:bg-red-50 rounded-lg"
                     >
                       <Trash2 size={14} />
                     </button>
                   </div>
                 ))
               )}
            </div>
            <div className="p-6 border-t border-slate-50">
               <button onClick={startNewChat} className="w-full py-4 bg-slate-900 text-white rounded-2xl text-[11px] font-black uppercase tracking-widest hover:bg-black transition-all shadow-xl shadow-slate-900/10">Start New</button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* ════ Main Panel ════ */}
      <div className="flex-1 flex flex-col min-w-0 bg-white">
        
        {/* Header */}
        <header className="h-[64px] sm:h-[72px] px-4 sm:px-8 border-b border-slate-50 bg-white flex items-center justify-between shrink-0 z-10">
           <div className="flex items-center gap-4 sm:gap-6">
              <button onClick={() => setSidebarOpen(p => !p)} className="p-2.5 text-slate-400 hover:text-slate-900 bg-slate-50/50 hover:bg-slate-50 rounded-xl transition-all">
                 <PanelLeftOpen size={18} />
              </button>
              <div className="flex flex-col">
                 <h2 className="text-sm font-black text-slate-900 leading-none flex items-center gap-2">
                    AI Career Partner
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                 </h2>
                 {!isAuthenticated && (
                   <p className="text-[10px] mt-1 font-bold tracking-wide">
                     <span className="text-slate-400">{remainingFree} free message{remainingFree !== 1 ? 's' : ''} left</span>
                     {remainingFree <= 2 && <span className="text-amber-500 ml-1">· Sign in for unlimited</span>}
                   </p>
                 )}
                 {isAuthenticated && (
                   <p className="text-[10px] text-emerald-500 mt-1 font-bold tracking-wide hidden sm:block">Unlimited · Session synced</p>
                 )}
              </div>
           </div>
           <div className="w-10 h-10 rounded-2xl bg-slate-50 flex items-center justify-center border border-slate-100">
              <img src="/logo.webp" alt="AI" width={28} height={28} className="w-6 h-6 object-contain opacity-80" />
           </div>
        </header>

        {/* Messaging Viewport */}
        <div ref={viewportRef} className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 sm:py-10 scrollbar-thin">
           <div className="max-w-2xl mx-auto">
              {messages.length === 0 && !isLoadingThread ? (
                <div className="flex flex-col items-center justify-center min-h-[50vh] text-center px-4">
                   <div className="w-16 h-16 bg-slate-50 rounded-[2rem] flex items-center justify-center mb-8 border border-slate-100">
                      <Sparkles size={28} className="text-slate-900" />
                   </div>
                   <h3 className="text-2xl font-black text-slate-900 mb-3 tracking-tight">Focus on your future.</h3>
                   <p className="text-sm text-slate-400 mb-10 max-w-sm font-medium leading-relaxed">I'm here to refine your professional story. How would you like to begin?</p>
                   
                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-md">
                      {QUICK_PROMPTS.map((p, i) => (
                        <button key={i} onClick={() => handleSend(p.label)} className="flex items-center gap-4 px-5 py-4 bg-white border border-slate-100 hover:border-slate-900 hover:bg-slate-50/50 rounded-2xl text-[12px] font-bold text-slate-600 hover:text-slate-900 transition-all text-left">
                           <div className="p-2 bg-slate-50 rounded-lg">{p.icon}</div>
                           {p.label}
                        </button>
                      ))}
                   </div>

                   {/* Free usage indicator */}
                   {!isAuthenticated && (
                     <div className="mt-8 flex items-center gap-2 px-4 py-2 rounded-full bg-slate-50 border border-slate-100">
                       <div className="flex gap-1">
                         {Array.from({ length: FREE_MESSAGE_LIMIT }).map((_, i) => (
                           <div key={i} className={`w-2 h-2 rounded-full transition-colors ${i < guestCount ? 'bg-slate-300' : 'bg-emerald-400'}`} />
                         ))}
                       </div>
                       <span className="text-[11px] font-semibold text-slate-400">
                         {remainingFree} free message{remainingFree !== 1 ? 's' : ''} remaining
                       </span>
                     </div>
                   )}
                </div>
              ) : (
                <div className="space-y-8 pb-4">
                    {messages.map((msg, i) => (
                      <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                         <div className={`max-w-[90%] md:max-w-[80%] ${msg.role === 'user' ? 'bg-slate-900 text-white p-4 sm:p-5 rounded-[1.25rem] sm:rounded-[1.5rem] rounded-tr-sm shadow-xl shadow-slate-900/10' : 'bg-slate-50 p-5 sm:p-6 rounded-[1.25rem] sm:rounded-[1.5rem] rounded-tl-sm border border-slate-100'}`}>
                            <div dir={isRTL(msg.content) ? 'rtl' : 'ltr'} className={`prose prose-sm max-w-none prose-p:my-0 prose-strong:text-current font-medium leading-relaxed ${msg.role === 'user' ? 'text-white' : 'text-slate-800'}`}>
                               <ReactMarkdown remarkPlugins={[remarkGfm]}>{formatAIContent(msg.content)}</ReactMarkdown>
                            </div>
                         </div>
                      </motion.div>
                   ))}
                   {isLoading && (
                      <div className="flex justify-start">
                         <div className="bg-slate-50 border border-slate-100 px-5 py-4 rounded-[1.5rem] rounded-tl-sm flex items-center gap-1.5">
                            <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1 }} className="w-1.5 h-1.5 rounded-full bg-slate-900" />
                            <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="w-1.5 h-1.5 rounded-full bg-slate-900" />
                            <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="w-1.5 h-1.5 rounded-full bg-slate-900" />
                         </div>
                      </div>
                   )}

                   {/* Limit reached banner (inline) */}
                   {isLimitReached && !isLoading && (
                     <motion.div 
                       initial={{ opacity: 0, y: 10 }}
                       animate={{ opacity: 1, y: 0 }}
                       className="mx-auto max-w-sm bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl p-6 text-center shadow-xl"
                     >
                       <Lock size={24} className="text-emerald-400 mx-auto mb-3" />
                       <h4 className="text-white font-bold text-base mb-1">Free messages used up</h4>
                       <p className="text-slate-400 text-xs mb-4">Sign in for unlimited AI conversations and saved history.</p>
                       <button
                         onClick={() => setShowAuthModal(true)}
                         className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl transition-all text-sm active:scale-[0.98]"
                       >
                         Sign in for unlimited
                       </button>
                     </motion.div>
                   )}

                   <div ref={messagesEndRef} className="h-4" />
                </div>
              )}
           </div>
        </div>

        {/* Input Dock */}
        <div className="p-3 sm:p-6 shrink-0 bg-white border-t border-slate-50">
           <div className="max-w-2xl mx-auto relative">
              {isLimitReached ? (
                /* Locked input for guests who hit the limit */
                <div 
                  onClick={() => setShowAuthModal(true)}
                  className="relative bg-slate-50 border border-slate-100 rounded-[2rem] p-3 flex items-center gap-3 cursor-pointer hover:border-slate-200 transition-all"
                >
                  <div className="flex-1 px-4 py-3 text-sm font-medium text-slate-400 flex items-center gap-2">
                    <Lock size={14} />
                    Sign in to continue chatting...
                  </div>
                  <div className="w-12 h-12 rounded-[1.5rem] flex items-center justify-center bg-slate-200 text-slate-400">
                    <Send size={18} />
                  </div>
                </div>
              ) : (
                /* Normal input */
                <>
                  <div className="absolute -inset-1 bg-slate-900/5 rounded-[2.5rem] blur-xl opacity-0 hover:opacity-100 focus-within:opacity-100 transition-all duration-500" />
                  <div className="relative bg-[#FAFAFA] border border-slate-100 rounded-[2rem] p-3 flex items-end gap-3 transition-all focus-within:bg-white focus-within:border-slate-900 focus-within:ring-4 focus-within:ring-slate-900/5 shadow-sm">
                     <textarea
                       ref={textareaRef} value={input}
                       onChange={e => setInput(e.target.value)}
                       onKeyDown={e => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSend())}
                       placeholder="How can we evolve your CV today?"
                       className="flex-1 bg-transparent border-none focus:ring-0 text-[13px] font-medium py-3 px-4 resize-none min-h-[48px] max-h-[160px] text-slate-900 placeholder-slate-400 outline-none"
                       rows={1}
                     />
                     <button onClick={() => handleSend()} disabled={!input.trim() || isLoading} className={`w-12 h-12 rounded-[1.5rem] flex items-center justify-center transition-all ${!input.trim() || isLoading ? 'text-slate-200 bg-slate-50' : 'bg-slate-900 text-white hover:bg-black active:scale-95 shadow-lg shadow-slate-900/10'}`}>
                        {isLoading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                     </button>
                  </div>
                </>
              )}

              {/* Remaining messages indicator */}
              {!isAuthenticated && !isLimitReached && guestCount > 0 && (
                <div className="flex justify-center mt-2">
                  <span className="text-[10px] font-semibold text-slate-400">
                    {remainingFree} of {FREE_MESSAGE_LIMIT} free messages remaining
                  </span>
                </div>
              )}
           </div>
        </div>

      </div>
    </div>
  );
};