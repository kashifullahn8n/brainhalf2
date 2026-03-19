import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Send, User, Bot, Loader2, FilePlus,
  X, Plus, MessageSquare, Trash2,
  Sparkles, ChevronRight, RotateCcw,
  PanelLeftClose, PanelLeftOpen, Zap, Shield, Cpu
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
  { label: 'Build CV from scratch', icon: <Plus size={14} />, color: 'emerald' },
  { label: 'Improve my summary', icon: <Sparkles size={14} />, color: 'blue' },
  { label: 'ATS optimization', icon: <Shield size={14} />, color: 'teal' },
  { label: 'Review my experience', icon: <ChevronRight size={14} />, color: 'indigo' },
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

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const cvData = useCVStore((s: CVStore) => s.cvData);
  const setCVData = useCVStore((s: CVStore) => s.setCVData);
  const clearData = useCVStore((s: CVStore) => s.clearData);

  const formatAIContent = (text: string) => text.split('DOWNLOAD_PATH:')[0].trim();

  const loadThreads = useCallback(async () => {
    if (!isAuthenticated) { setHistory([]); return; }
    try {
      const res = await axios.get(`${API_URL}/chat/threads`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      setHistory(res.data.threads.map((t: any) => ({ id: t.id, title: t.title })));
    } catch { /* silent */ }
  }, [isAuthenticated]);

  useEffect(() => { loadThreads(); }, [loadThreads]);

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

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (!textareaRef.current) return;
    textareaRef.current.style.height = 'auto';
    textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 140) + 'px';
  }, [input]);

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
    } catch (err: any) {
      setMessages(prev => [...prev, { role: 'assistant', content: '⚠️ Error connecting to Brain Half AI. Please try again.' }]);
    } finally {
      setIsLoading(false);
    }
  }, [input, isLoading, activeThreadId, isAuthenticated, setCVData]);

  const startNewChat = async () => {
     const newId = Math.random().toString(36).substr(2, 9);
     setActiveThreadId(newId);
     setMessages([]);
     clearData();
     if (isAuthenticated) loadThreads();
  };

  /* ── Detect RTL ── */
  const isRTL = (t: string) => /[\u0600-\u06FF]/.test(t);

  return (
    <div className="flex-1 flex bg-[#F3F4F4] h-full overflow-hidden relative text-slate-900 font-sans">
      <Helmet><title>AI Assistant | Brain Half</title></Helmet>

      {/* ════ Sidebar History ════ */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.aside
            initial={{ x: -280, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -280, opacity: 0 }}
            className="absolute inset-y-0 left-0 w-[280px] z-[60] bg-white/95 backdrop-blur-2xl border-r border-slate-200/60 shadow-2xl flex flex-col"
          >
            <div className="p-5 border-b border-slate-100 flex items-center justify-between shrink-0">
               <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Library</span>
               <button onClick={() => setSidebarOpen(false)} className="p-2 hover:bg-slate-50 rounded-xl text-slate-400">
                  <PanelLeftClose size={18} />
               </button>
            </div>
            
            <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
               {history.map(chat => (
                  <button
                    key={chat.id}
                    onClick={() => setActiveThreadId(chat.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-left transition-all ${activeThreadId === chat.id ? 'bg-emerald-50 text-emerald-700 font-bold' : 'text-slate-500 hover:bg-slate-50'}`}
                  >
                    <MessageSquare size={14} className={activeThreadId === chat.id ? 'text-emerald-500' : 'text-slate-300'} />
                    <span className="text-xs truncate">{chat.title}</span>
                  </button>
               ))}
            </div>

            <div className="p-4 border-t border-slate-100">
               <button onClick={startNewChat} className="w-full py-4 bg-slate-900 hover:bg-black text-white rounded-2xl text-[11px] font-black uppercase tracking-widest flex items-center justify-center gap-2 shadow-xl shadow-slate-200">
                  <Plus size={16} /> New Chat
               </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* ════ Main Panel ════ */}
      <div className="flex-1 flex flex-col min-w-0 bg-[#F3F4F4] relative">
        
        {/* Header - Fixed 80px to match main layout and prevent CLS */}
        <header className="h-[80px] px-6 border-b border-slate-200/60 bg-white/50 backdrop-blur-xl flex items-center justify-between shrink-0 z-50">
           <div className="flex items-center gap-4">
              <button onClick={() => setSidebarOpen(p => !p)} className="p-2.5 bg-white border border-slate-200 rounded-xl text-slate-400 hover:text-emerald-600 transition-all hover:shadow-md">
                 <PanelLeftOpen size={20} />
              </button>
              <div className="flex items-center gap-3">
                 <div className="w-10 h-10 rounded-2xl bg-emerald-50 flex items-center justify-center border border-emerald-100/50">
                    <img src="/logo.webp" alt="AI" width={32} height={32} className="w-7 h-7 object-contain" />
                 </div>
                 <div>
                    <h3 className="text-sm font-black text-slate-900 leading-none flex items-center gap-1.5">
                       Brain Half AI
                       <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    </h3>
                    <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-widest">Active Partner</p>
                 </div>
              </div>
           </div>
           
           <div className="flex items-center gap-3">
              <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 border border-slate-100 rounded-lg text-[10px] font-black text-slate-400 uppercase tracking-widest">
                 <Zap size={12} className="text-emerald-500" /> Ultra Response
              </div>
           </div>
        </header>

        {/* Messaging Area */}
        <div className="flex-1 overflow-y-auto px-6 py-8 space-y-8 scrollbar-thin">
           <div className="max-w-4xl mx-auto">
              {messages.length === 0 && !isLoadingThread ? (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center justify-center min-h-[60vh] text-center">
                   <div className="w-20 h-20 bg-white rounded-3xl shadow-2xl flex items-center justify-center mb-8 rotate-3 border border-slate-100">
                      <Bot size={40} className="text-emerald-500" />
                   </div>
                   <h2 className="text-4xl font-black text-slate-900 mb-4 tracking-tighter">Your Career Accelerant.</h2>
                   <p className="text-slate-500 max-w-sm mb-12 text-sm font-medium leading-relaxed">Let's craft a CV that opens doors. Choose a starting point or ask anything below.</p>
                   
                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-lg">
                      {QUICK_PROMPTS.map((p, i) => (
                        <button key={i} onClick={() => handleSend(p.label)} className="group flex items-center gap-4 px-6 py-5 bg-white hover:bg-emerald-50 border border-slate-200 hover:border-emerald-200 rounded-[2rem] transition-all hover:shadow-xl hover:shadow-emerald-900/5">
                           <div className="w-10 h-10 rounded-2xl bg-slate-50 group-hover:bg-white flex items-center justify-center text-slate-400 group-hover:text-emerald-600 transition-all">
                              {p.icon}
                           </div>
                           <span className="text-xs font-black text-slate-700 tracking-tight">{p.label}</span>
                        </button>
                      ))}
                   </div>
                </motion.div>
              ) : (
                <div className="space-y-8 pb-10">
                   {messages.map((msg, i) => (
                      <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`flex gap-5 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                         <div className="shrink-0">
                            {msg.role === 'user' ? (
                               <div className="w-10 h-10 rounded-2xl bg-slate-900 text-white flex items-center justify-center shadow-lg"><User size={20} /></div>
                            ) : (
                               <div className="w-10 h-10 rounded-2xl bg-emerald-100 flex items-center justify-center border border-emerald-50"><img src="/logo.webp" alt="AI" width={24} height={24} className="w-6 h-6 object-contain" /></div>
                            )}
                         </div>
                         <div className={`max-w-[85%] lg:max-w-[70%] bg-white border border-slate-200/60 p-5 rounded-[2rem] shadow-sm ${msg.role === 'user' ? 'rounded-tr-none bg-emerald-600 text-white border-none shadow-emerald-900/10' : 'rounded-tl-none'}`}>
                            <div dir={isRTL(msg.content) ? 'rtl' : 'ltr'} className={`prose prose-sm max-w-none prose-p:my-1 prose-strong:text-current ${msg.role === 'user' ? 'text-white' : 'text-slate-800'}`}>
                               <ReactMarkdown remarkPlugins={[remarkGfm]}>{formatAIContent(msg.content)}</ReactMarkdown>
                            </div>
                         </div>
                      </motion.div>
                   ))}
                   {isLoading && (
                      <div className="flex gap-5">
                         <div className="w-10 h-10 rounded-2xl bg-emerald-100 flex items-center justify-center shrink-0 border border-emerald-50 font-bold"><img src="/logo.webp" alt="AI" width={24} height={24} className="w-6 h-6 object-contain" /></div>
                         <div className="bg-white border border-slate-200/60 px-6 py-4 rounded-[2rem] rounded-tl-none shadow-sm flex items-center gap-1.5">
                            {[0,1,2].map(d => (
                               <motion.div key={d} animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1, delay: d*0.2 }} className="w-2 h-2 rounded-full bg-emerald-500" />
                            ))}
                         </div>
                      </div>
                   )}
                   <div ref={messagesEndRef} />
                </div>
              )}
           </div>
        </div>

        {/* Input Area */}
        <div className="px-6 py-6 border-t border-slate-200/60 bg-white/30 backdrop-blur-md">
           <div className="max-w-4xl mx-auto">
              <div className="relative group">
                 <div className="absolute -inset-1 bg-gradient-to-r from-emerald-500/20 to-teal-500/20 rounded-3xl blur-xl opacity-0 group-focus-within:opacity-100 transition-all duration-500" />
                 <div className="relative bg-white border border-slate-200 group-focus-within:border-emerald-500/50 rounded-3xl p-3 flex items-end gap-3 shadow-xl shadow-slate-900/5 transition-all">
                    <textarea
                      ref={textareaRef}
                      value={input}
                      onChange={e => setInput(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSend())}
                      placeholder="Collaborate with Brain Half AI..."
                      className="flex-1 bg-transparent border-none focus:ring-0 text-sm font-medium py-2 px-3 resize-none min-h-[44px] max-h-[140px] text-slate-800 placeholder-slate-400"
                      rows={1}
                    />
                    <button
                      onClick={() => handleSend()}
                      disabled={!input.trim() || isLoading}
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all shadow-lg ${!input.trim() || isLoading ? 'bg-slate-50 text-slate-300' : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-900/20 active:scale-95'}`}
                    >
                      {isLoading ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} />}
                    </button>
                 </div>
              </div>
              <div className="mt-4 flex items-center justify-center gap-8">
                 <div className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest text-slate-400">
                    <RotateCcw size={10} className="text-emerald-500" /> Version 2.0
                 </div>
                 <div className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest text-slate-400">
                    <Cpu size={10} className="text-emerald-500" /> GPT-4 Enabled
                 </div>
              </div>
           </div>
        </div>

      </div>
    </div>
  );
};