import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Send, User, Bot, Loader2, FilePlus,
  X, Plus, MessageSquare, Trash2,
  Sparkles, ChevronRight, RotateCcw,
  PanelLeftClose, PanelLeftOpen
} from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import useCVStore, { CVStore } from '../store/useCVStore';
import axios from 'axios';
import { useReactToPrint } from 'react-to-print';
import { useNavigate, useLocation } from 'react-router-dom';
import { API_URL } from '../config';
import { useAuth } from '../context/AuthContext';
import CVPreview from '../components/CVPreview';
import { AuthPromptModal } from '../components/AuthPromptModal';

/* ─────────────────────────────────────────────
   TYPES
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

/* ─────────────────────────────────────────────
   QUICK PROMPTS shown in empty state
───────────────────────────────────────────── */
const QUICK_PROMPTS = [
  { label: 'Build my CV from scratch', icon: <FilePlus size={14} /> },
  { label: 'Improve my professional summary', icon: <Sparkles size={14} /> },
  { label: 'Make my CV ATS-friendly', icon: <ChevronRight size={14} /> },
  { label: 'Review and fix my CV', icon: <RotateCcw size={14} /> },
];

/* ─────────────────────────────────────────────
   MAIN COMPONENT
───────────────────────────────────────────── */
const AIAssistant: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  /* ── state ── */
  const [previewFullscreen, setPreviewFullscreen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string>(() =>
    localStorage.getItem('chat_thread_id') || Math.random().toString(36).substr(2, 9)
  );
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [cvScale, setCvScale] = useState(0.6);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isLoadingThread, setIsLoadingThread] = useState(false);
  const [history, setHistory] = useState<Array<{ id: string; title: string }>>([]);

  /* ── refs ── */
  const componentRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  /* ── store ── */
  const cvData = useCVStore((s: CVStore) => s.cvData);
  const setCVData = useCVStore((s: CVStore) => s.setCVData);
  const clearData = useCVStore((s: CVStore) => s.clearData);
  const selectedTemplate = useCVStore(s => s.selectedTemplate);
  const setTemplate = useCVStore(s => s.setTemplate);

  /* ── load threads ── */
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

  /* ── load messages for active thread ── */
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
        const lastAI = [...msgs].reverse().find((m: any) => m.role === 'assistant');
        if (lastAI?.cv_snapshot) setCVData(lastAI.cv_snapshot);
      } catch { setMessages([]); }
      finally { setIsLoadingThread(false); }
    };
    load();
  }, [activeThreadId, isAuthenticated, setCVData]);

  /* ── auto-save CV ── */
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

  /* ── scroll to bottom ── */
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  /* ── auto-resize textarea ── */
  useEffect(() => {
    if (!textareaRef.current) return;
    textareaRef.current.style.height = 'auto';
    textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 148) + 'px';
  }, [input]);

  /* ── RTL detection ── */
  const isRTL = (t: string) =>
    /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/.test(t);

  /* ── apply CV update ── */
  const applyCVUpdate = useCallback((update: Record<string, any>) => {
    if (!update || !Object.keys(update).length) return;
    setCVData(update);
  }, [setCVData]);

  /* ── send message ── */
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
      const data = res.data;
      const display = data.content?.split('DOWNLOAD_PATH:')[0]?.trim() ?? '';
      setMessages(prev => [...prev, { role: 'assistant', content: display }]);
      if (data.cv_update) applyCVUpdate(data.cv_update);
      if (messages.length === 0) loadThreads();
    } catch (err: any) {
      const status = err.response?.status;
      const msg = status === 401 ? '⚠️ Session expired. Please log in again.'
        : status === 429 ? '⏳ Too many requests. Please wait a moment.'
          : '⚠️ Something went wrong. Please try again.';
      setMessages(prev => [...prev, { role: 'assistant', content: msg }]);
    } finally {
      setIsLoading(false);
    }
  }, [input, isLoading, activeThreadId, isAuthenticated, messages.length, applyCVUpdate, loadThreads]);

  /* ── new chat ── */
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
    } catch { /* silent */ }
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

  const handlePrint = useReactToPrint({ contentRef: componentRef, documentTitle: 'My_AI_CV' });

  const hasCVContent = cvData.personalInfo.firstName || cvData.personalInfo.lastName
    || cvData.experience.length > 0 || cvData.education.length > 0 || cvData.skills.length > 0;

  /* ================================================================
     RENDER
  ================================================================ */
  return (
    <div className="flex-1 flex flex-col lg:flex-row bg-[#F3F4F4] h-[calc(100vh-80px)] overflow-hidden text-slate-900 font-sans relative">
      <Helmet>
        <title>AI Assistant | Brain Half</title>
        <meta name="description" content="AI-powered career assistant. Build and optimise your CV through conversation." />
        <link rel="canonical" href="https://brainhalf.com/ai-assistant" />
      </Helmet>

      {/* ══════════════════════════════════════════
          HISTORY SIDEBAR
      ══════════════════════════════════════════ */}
      <AnimatePresence initial={false}>
        {sidebarOpen && (
          <motion.aside
            key="sidebar"
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 280, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'circOut' }}
            className="hidden xl:flex flex-col bg-[#F3F4F4] border-r border-slate-200 shrink-0 overflow-hidden shadow-sm"
          >
            {/* Sidebar header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 shrink-0">
              <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-slate-400">
                Recent Conversations
              </span>
              <button
                onClick={() => setSidebarOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-[#F3F4F4] transition-all"
              >
                <PanelLeftClose size={16} />
              </button>
            </div>

            {/* Thread list */}
            <div className="flex-1 overflow-y-auto py-2 px-2 space-y-0.5 scrollbar-none">
              {history.length === 0 ? (
                <div className="px-3 py-8 text-center">
                  <MessageSquare size={20} className="text-slate-700 mx-auto mb-2" />
                  <p className="text-[11px] text-slate-600">No chats yet</p>
                </div>
              ) : (
                history.map(chat => (
                    <div
                      key={chat.id}
                      onClick={() => setActiveThreadId(chat.id)}
                      className={`group flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer transition-all duration-200 ${activeThreadId === chat.id
                        ? 'bg-emerald-50 text-emerald-700 font-semibold ring-1 ring-emerald-100'
                        : 'text-slate-500 hover:bg-[#F3F4F4] hover:text-slate-900'
                        }`}
                    >
                      <MessageSquare size={14} className={activeThreadId === chat.id ? 'text-emerald-500' : 'text-slate-400'} />
                      <span className="text-xs truncate flex-1">{chat.title}</span>
                      <button
                        onClick={e => deleteThread(chat.id, e)}
                        className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-500 hover:bg-red-50 rounded-md transition-all shrink-0"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                ))
              )}
            </div>

            {/* New chat button */}
            <div className="p-4 border-t border-slate-100 shrink-0 bg-[#F3F4F4]/50 backdrop-blur-sm">
              <button
                onClick={startNewChat}
                className="w-full flex items-center justify-center gap-2 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-emerald-500/20 active:scale-[0.98]"
              >
                <Plus size={16} /> New Conversation
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* ══════════════════════════════════════════
          MAIN CHAT PANEL
      ══════════════════════════════════════════ */}
      <div className="flex flex-col flex-1 lg:flex-[0.7] min-w-0 bg-[#F3F4F4] border-r border-slate-200 overflow-hidden relative shadow-[4px_0_24px_rgba(0,0,0,0.02)]">

        {/* Chat header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-slate-100 bg-[#F3F4F4]/80 backdrop-blur-md sticky top-0 z-10 shrink-0">
          <div className="flex items-center gap-3 sm:gap-4">
            {/* Sidebar toggle */}
            <button
              onClick={() => setSidebarOpen(p => !p)}
              className="hidden xl:flex p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-[#F3F4F4] transition-all border border-transparent hover:border-slate-100"
              title="Toggle history"
            >
              {sidebarOpen
                ? <PanelLeftClose size={20} />
                : <PanelLeftOpen size={20} />
              }
            </button>

            {/* Avatar Cluster */}
            <div className="relative">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-emerald-100 flex items-center justify-center shrink-0 shadow-inner -translate-y-[2px]">
                <img src="/logo.png" alt="Brain Half" className="w-5 h-5 sm:w-7 sm:h-7 object-contain drop-shadow-sm" />
              </div>
              <div className="absolute bottom-1 -right-0.5 w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 bg-[#F3F4F4] rounded-full flex items-center justify-center shadow-sm border border-white">
                <div className="w-1.5 h-1.5 sm:w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              </div>
            </div>

            <div>
              <p className="text-xs sm:text-sm font-bold text-slate-900 leading-none flex items-center gap-1 sm:gap-1.5">
                Brain Half AI
                <span className="px-1.5 py-0.5 bg-emerald-50 text-[9px] text-emerald-600 font-black rounded text-center leading-none uppercase tracking-tighter shrink-0">
                  Plus
                </span>
              </p>
              <p className="text-[10px] sm:text-[11px] text-slate-400 font-medium mt-0.5 sm:mt-1 truncate max-w-[140px] sm:max-w-none">
                Your Career Success Partner
              </p>
            </div>
          </div>

          {/* Header actions */}
          <div className="flex items-center gap-1">
            <button
              onClick={startNewChat}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-emerald-400 hover:bg-slate-800 transition-all"
            >
              <Plus size={14} />
              <span className="hidden sm:inline">New chat</span>
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 sm:py-8 space-y-4 sm:space-y-6 scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
          <div className="max-w-4xl mx-auto space-y-6">

          {/* ── Empty state ── */}
          {messages.length === 0 && !isLoadingThread && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4"
            >
              {/* Decorative background */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-emerald-400/5 blur-[100px] rounded-full pointer-events-none" />
              
              <div className="relative group">
                <div className="absolute -inset-4 bg-emerald-500/10 rounded-[2.5rem] blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="relative w-24 h-24 rounded-[2rem] bg-[#F3F4F4] shadow-xl shadow-emerald-500/10 border border-emerald-50/50 flex items-center justify-center mb-8 mx-auto rotate-1 group-hover:rotate-0 transition-transform duration-500">
                  <Sparkles size={42} className="text-emerald-500" />
                </div>
              </div>

              <h2 className="text-3xl font-black text-slate-900 mb-3 tracking-tight">
                Unlock Your Potential
              </h2>
              <p className="text-slate-500 max-w-[280px] mx-auto mb-10 text-sm leading-relaxed font-medium">
                I'm your AI career coach. Let's create a CV that gets you hired by your dream company.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-lg relative">
                {QUICK_PROMPTS.map((p, i) => (
                  <motion.button
                    key={i}
                    whileHover={{ scale: 1.02, y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleSend(p.label)}
                    className="flex items-center gap-3.5 px-5 py-4 bg-[#F3F4F4] hover:bg-emerald-50/30 border border-slate-200 hover:border-emerald-200 rounded-2xl text-left transition-all shadow-sm shadow-slate-200/50"
                  >
                    <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0">
                      {p.icon}
                    </div>
                    <span className="text-xs font-bold text-slate-700 leading-tight">
                      {p.label}
                    </span>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}

          {/* ── Loading thread ── */}
          {isLoadingThread && (
            <div className="flex justify-center py-8">
              <Loader2 size={20} className="text-emerald-500 animate-spin" />
            </div>
          )}

          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: msg.role === 'user' ? 20 : msg.role === 'assistant' ? -20 : 0 }}
              animate={{ opacity: 1, x: 0, y: 0 }}
              className={`flex items-start gap-3.5 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
            >
              {msg.role === 'system' ? (
                <div className="mx-auto px-4 py-1 bg-[#F3F4F4] border border-slate-200 text-[10px] font-black text-slate-400 rounded-full uppercase tracking-widest">
                  {msg.content}
                </div>
              ) : (
                <>
                  {/* Avatar */}
                  <div className="shrink-0 mt-1">
                    {msg.role === 'user' ? (
                      <div className="w-9 h-9 rounded-2xl bg-slate-900 flex items-center justify-center shadow-lg shadow-slate-200">
                        <User size={18} className="text-white" />
                      </div>
                    ) : (
                      <div className="w-9 h-9 rounded-2xl bg-emerald-100 flex items-center justify-center p-1.5 shadow-sm ring-1 ring-emerald-50">
                        <img src="/logo.png" alt="AI" className="w-full h-full object-contain" />
                      </div>
                    )}
                  </div>

                  {/* Bubble */}
                  <div
                    dir={isRTL(msg.content) ? 'rtl' : 'ltr'}
                    className={`max-w-[88%] sm:max-w-[80%] lg:max-w-[75%] rounded-2xl px-4 sm:px-5 py-3 sm:py-3.5 text-sm leading-relaxed shadow-sm transition-all ${msg.role === 'user'
                      ? 'bg-emerald-600 text-white rounded-tr-none font-medium'
                      : 'bg-[#F1F5F9] border border-slate-200 text-slate-800 rounded-tl-none'
                      }`}
                  >
                    {msg.role === 'assistant' ? (
                      <div className="prose prose-slate prose-sm max-w-none prose-p:my-1 prose-li:my-0.5 prose-headings:text-slate-900 prose-strong:text-slate-900 prose-a:text-emerald-600 break-words">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                          {msg.content.split('DOWNLOAD_PATH:')[0]}
                        </ReactMarkdown>
                      </div>
                    ) : (
                      <span className="whitespace-pre-wrap">{msg.content.split('DOWNLOAD_PATH:')[0]}</span>
                    )}
                  </div>
                </>
              )}
            </motion.div>
          ))}

          {isLoading && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-start gap-3.5"
            >
              <div className="w-9 h-9 rounded-2xl bg-emerald-100 flex items-center justify-center p-1.5 shadow-sm ring-1 ring-emerald-50 shrink-0 mt-1">
                <img src="/logo.png" alt="AI" className="w-full h-full object-contain" />
              </div>
              <div className="bg-[#F1F5F9] border border-slate-200 rounded-2xl rounded-tl-none px-6 py-4 shadow-sm">
                <div className="flex items-center gap-1.5">
                  {[0, 1, 2].map(j => (
                    <motion.div
                      key={j}
                      animate={{ opacity: [0.4, 1, 0.4], scale: [0.8, 1.1, 0.8] }}
                      transition={{ duration: 1, delay: j * 0.2, repeat: Infinity }}
                      className="w-2 h-2 rounded-full bg-emerald-500"
                    />
                  ))}
                </div>
              </div>
            </motion.div>
          )}

            <div ref={messagesEndRef} />
          </div>
        </div>

        <div className="px-4 sm:px-6 py-5 border-t border-slate-200 shrink-0 bg-[#F3F4F4] shadow-[0_-10px_30px_rgba(0,0,0,0.02)]">
          <div className="max-w-4xl mx-auto flex flex-col gap-3">
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-emerald-500/10 to-teal-500/10 rounded-2xl blur-lg transition duration-500 group-focus-within:opacity-100 opacity-0" />
              <div className="relative flex items-end gap-2 bg-white border border-slate-200 focus-within:border-emerald-500 focus-within:ring-4 focus-within:ring-emerald-500/5 rounded-2xl px-3 sm:px-4 py-2.5 sm:py-3 transition-all duration-300 shadow-sm">
                <textarea
                  ref={textareaRef}
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  dir={isRTL(input) ? 'rtl' : 'ltr'}
                  onKeyDown={e => {
                    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
                  }}
                  placeholder="Type a message or ask a question..."
                  rows={1}
                  className="flex-1 bg-transparent border-none outline-none focus:ring-0 py-1.5 text-sm text-slate-800 placeholder-slate-400 font-medium resize-none min-h-[24px] max-h-[160px]"
                />
                <button
                  onClick={() => handleSend()}
                  disabled={!input.trim() || isLoading}
                  className={`w-9 h-9 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center transition-all shrink-0 shadow-lg ${!input.trim() || isLoading
                    ? 'bg-slate-50 text-slate-300 cursor-not-allowed shadow-none'
                    : 'bg-emerald-600 hover:bg-emerald-700 text-white active:scale-95 shadow-emerald-500/20'
                    }`}
                >
                  {isLoading
                    ? <Loader2 size={16} className="animate-spin" />
                    : <Send size={16} />
                  }
                </button>
              </div>
            </div>

            {/* Footer hint */}
            <div className="flex items-center justify-center gap-6">
               <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest flex items-center gap-1.5">
                  <Sparkles size={10} className="text-emerald-500" /> AI Enhanced
               </p>
               <p className="hidden sm:flex text-[10px] text-slate-400 font-black uppercase tracking-widest items-center gap-1.5">
                  <RotateCcw size={10} className="text-emerald-500" /> Real-time Sync
               </p>
               <span className="text-[10px] text-slate-300 font-bold hidden md:inline">Shift + Enter for new line</span>
            </div>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════
          RIGHT: CV PREVIEW
      ══════════════════════════════════════════ */}
      <CVPreview
        isAuthenticated={isAuthenticated}
        isLoading={isLoading}
        selectedTemplate={selectedTemplate}
        setTemplate={setTemplate}
        handleClearCV={() => clearData()}
        handleUpdateCVContent={() => handleSend('Please update my CV with professional content based on our conversation so far.')}
        saveCVToDB={saveCVToDB}
        setShowAuthModal={setShowAuthModal}
        navigate={navigate}
        cvScale={cvScale}
        setCvScale={setCvScale}
        previewFullscreen={previewFullscreen}
        setPreviewFullscreen={setPreviewFullscreen}
      />

      {/* Auth modal */}
      <AuthPromptModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
      />
    </div>
  );
};

export default AIAssistant;