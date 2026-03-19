import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Send, User, Bot, Loader2, Plus, MessageSquare, Trash2, 
  Sparkles, ChevronRight, RotateCcw, PanelLeftClose, PanelLeftOpen,
  Zap, Shield, Cpu, PenTool
} from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import useCVStore, { CVStore } from '../store/useCVStore';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { API_URL } from '../config';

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

const QUICK_PROMPTS = [
  { label: 'Optimize my summary', icon: <PenTool size={14} /> },
  { label: 'Add my experience', icon: <Plus size={14} /> },
  { label: 'Check for ATS', icon: <Shield size={14} /> },
  { label: 'Polish CV', icon: <Zap size={14} /> },
];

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

  const viewportRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const cvData = useCVStore((s: CVStore) => s.cvData);
  const setCVData = useCVStore((s: CVStore) => s.setCVData);
  const clearData = useCVStore((s: CVStore) => s.clearData);

  const formatAIContent = (text: string) => text.split('DOWNLOAD_PATH:')[0].trim();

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

  useEffect(() => { loadThreads(); }, [loadThreads]);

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

  /* ── Auto-Scroll Logic ── */
  const scrollToBottom = useCallback((instant = false) => {
    if (!viewportRef.current) return;
    const { scrollHeight, clientHeight } = viewportRef.current;
    viewportRef.current.scrollTo({
      top: scrollHeight - clientHeight,
      behavior: instant ? 'auto' : 'smooth'
    });
  }, []);

  useEffect(() => {
    scrollToBottom();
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
      
      // Refresh history on first message to show title
      if (messages.length === 0) loadThreads();
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: '⚠️ Problem connecting with Brain Half AI.' }]);
    } finally {
      setIsLoading(false);
    }
  }, [input, isLoading, activeThreadId, isAuthenticated, setCVData, messages.length, loadThreads]);

  /* ── New Chat Logic (Persistent) ── */
  const startNewChat = async () => {
     if (!isAuthenticated) {
        setActiveThreadId(Math.random().toString(36).substr(2, 9));
        setMessages([]);
        clearData();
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
    <div className="flex-1 flex bg-[#F3F4F4] h-full overflow-hidden relative text-slate-800 font-sans">
      <Helmet><title>AI Assistant | Brain Half</title></Helmet>

      {/* ════ Sidebar History ════ */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.aside
            initial={{ x: -260 }} animate={{ x: 0 }} exit={{ x: -260 }}
            className="absolute inset-y-0 left-0 w-[260px] z-[60] bg-white border-r border-slate-200 flex flex-col shadow-xl"
          >
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
               <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Conversations</span>
               <button onClick={() => setSidebarOpen(false)} className="p-2 text-slate-400 hover:text-slate-900"><PanelLeftClose size={18} /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-1">
               {history.map(chat => (
                  <div key={chat.id} className="group relative flex items-center">
                    <button
                      onClick={() => setActiveThreadId(chat.id)}
                      className={`flex-1 text-left px-3 py-3 rounded-xl text-xs transition-colors pr-10 ${activeThreadId === chat.id ? 'bg-slate-100 font-bold' : 'text-slate-500 hover:bg-slate-50'}`}
                    >
                      <span className="truncate block">{chat.title}</span>
                    </button>
                    <button
                      onClick={(e) => deleteThread(chat.id, e)}
                      className="absolute right-3 p-1 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
               ))}
            </div>
            <div className="p-4 border-t border-slate-100">
               <button onClick={startNewChat} className="w-full py-3 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest">New Chat</button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* ════ Main Chat ════ */}
      <div className="flex-1 flex flex-col min-w-0 bg-[#F3F4F4]">
        
        {/* Header (80px Stability) */}
        <header className="h-[80px] px-6 border-b border-slate-200/60 bg-[#F3F4F4] flex items-center justify-between shrink-0 z-10">
           <div className="flex items-center gap-4">
              <button onClick={() => setSidebarOpen(p => !p)} className="p-2 text-slate-400 hover:text-emerald-600">
                 <PanelLeftOpen size={20} />
              </button>
              <div className="flex flex-col">
                 <h2 className="text-sm font-black text-slate-900 leading-none">AI Career Partner</h2>
                 <p className="text-[10px] text-slate-400 mt-1 uppercase font-bold tracking-widest">Active session</p>
              </div>
           </div>
           <div className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center">
              <img src="/logo.webp" alt="AI" width={24} height={24} className="w-6 h-6 object-contain" />
           </div>
        </header>

        {/* Viewport for messages */}
        <div ref={viewportRef} className="flex-1 overflow-y-auto px-6 py-6 scrollbar-thin">
           <div className="max-w-3xl mx-auto space-y-6 pb-6">
              {messages.length === 0 && !isLoadingThread ? (
                <div className="flex flex-col items-center justify-center min-h-[50vh] text-center">
                   <h3 className="text-xl font-black text-slate-900 mb-2">How can I help you today?</h3>
                   <p className="text-sm text-slate-400 mb-8 max-w-sm">Type anything below or choose a starting point to begin crafting your future.</p>
                   <div className="flex flex-wrap justify-center gap-2">
                      {QUICK_PROMPTS.map((p, i) => (
                        <button key={i} onClick={() => handleSend(p.label)} className="px-5 py-3 bg-white border border-slate-200 hover:border-emerald-500 hover:text-emerald-600 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all shadow-sm">{p.label}</button>
                      ))}
                   </div>
                </div>
              ) : (
                <>
                   {messages.map((msg, i) => (
                      <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                         <div className={`max-w-[85%] px-5 py-3.5 rounded-2xl text-[13px] leading-relaxed ${msg.role === 'user' ? 'bg-slate-900 text-white rounded-tr-none shadow-lg' : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none shadow-sm'}`}>
                            <div dir={isRTL(msg.content) ? 'rtl' : 'ltr'} className="prose prose-sm max-w-none prose-p:my-0 prose-strong:text-current font-medium">
                               <ReactMarkdown remarkPlugins={[remarkGfm]}>{formatAIContent(msg.content)}</ReactMarkdown>
                            </div>
                         </div>
                      </div>
                   ))}
                   {isLoading && (
                      <div className="flex justify-start">
                         <div className="bg-white border border-slate-200 px-5 py-3.5 rounded-2xl rounded-tl-none flex items-center gap-1.5 shadow-sm">
                            <motion.div animate={{ opacity: [0.3, 1, 0.3], scale: [0.95, 1.05, 0.95] }} transition={{ repeat: Infinity, duration: 1 }} className="w-2 h-2 rounded-full bg-emerald-500" />
                            <motion.div animate={{ opacity: [0.3, 1, 0.3], scale: [0.95, 1.05, 0.95] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="w-2 h-2 rounded-full bg-emerald-500" />
                            <motion.div animate={{ opacity: [0.3, 1, 0.3], scale: [0.95, 1.05, 0.95] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="w-2 h-2 rounded-full bg-emerald-500" />
                         </div>
                      </div>
                   )}
                </>
              )}
              <div ref={messagesEndRef} />
           </div>
        </div>

        {/* Input area */}
        <div className="px-6 py-6 bg-[#F3F4F4]/80 backdrop-blur-md">
           <div className="max-w-3xl mx-auto">
              <div className="relative bg-white border border-slate-200 rounded-2xl p-2.5 flex items-end gap-3 shadow-[0_4px_12px_rgba(0,0,0,0.03)] focus-within:ring-2 focus-within:ring-emerald-500/10 focus-within:border-emerald-500/50 transition-all">
                 <textarea
                   ref={textareaRef} value={input}
                   onChange={e => setInput(e.target.value)}
                   onKeyDown={e => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSend())}
                   placeholder="Message AI Partner..."
                   className="flex-1 bg-transparent border-none focus:ring-0 text-sm py-2 px-2 resize-none min-h-[44px] max-h-[140px] text-slate-900 placeholder-slate-400 font-medium"
                   rows={1}
                 />
                 <button onClick={() => handleSend()} disabled={!input.trim() || isLoading} className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all ${!input.trim() || isLoading ? 'text-slate-200' : 'bg-slate-900 text-white hover:bg-black active:scale-95 shadow-md shadow-slate-200'}`}>
                    {isLoading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                 </button>
              </div>
           </div>
        </div>

      </div>
    </div>
  );
};