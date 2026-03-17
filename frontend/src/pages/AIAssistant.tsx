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
    <div className="flex h-[calc(100vh-56px)] bg-slate-950 overflow-hidden text-white">
      <Helmet>
        <title>AI Assistant | Brain Half</title>
        <meta name="description" content="AI-powered career assistant. Build and optimise your CV through conversation." />
      </Helmet>

      {/* ══════════════════════════════════════════
          HISTORY SIDEBAR
      ══════════════════════════════════════════ */}
      <AnimatePresence initial={false}>
        {sidebarOpen && (
          <motion.aside
            key="sidebar"
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 220, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="hidden xl:flex flex-col bg-slate-900 border-r border-slate-800 shrink-0 overflow-hidden"
          >
            {/* Sidebar header */}
            <div className="flex items-center justify-between px-4 py-4 border-b border-slate-800 shrink-0">
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
                Chat History
              </span>
              <button
                onClick={() => setSidebarOpen(false)}
                className="p-1 rounded-lg text-slate-600 hover:text-slate-300 hover:bg-slate-800 transition-all"
              >
                <PanelLeftClose size={14} />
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
                    className={`group flex items-center gap-2.5 px-3 py-2.5 rounded-lg cursor-pointer transition-all ${activeThreadId === chat.id
                        ? 'bg-emerald-500/10 text-emerald-400'
                        : 'text-slate-500 hover:bg-slate-800 hover:text-slate-300'
                      }`}
                  >
                    <MessageSquare size={12} className="shrink-0" />
                    <span className="text-[11px] font-medium truncate flex-1">{chat.title}</span>
                    <button
                      onClick={e => deleteThread(chat.id, e)}
                      className="opacity-0 group-hover:opacity-100 p-0.5 hover:text-red-400 transition-all shrink-0"
                    >
                      <Trash2 size={11} />
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* New chat button */}
            <div className="p-3 border-t border-slate-800 shrink-0">
              <button
                onClick={startNewChat}
                className="w-full flex items-center justify-center gap-2 py-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl text-xs font-semibold text-slate-300 hover:text-white transition-all"
              >
                <Plus size={13} /> New Chat
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* ══════════════════════════════════════════
          MAIN CHAT PANEL
      ══════════════════════════════════════════ */}
      <div className="flex flex-col flex-1 min-w-0 bg-slate-900 border-r border-slate-800 overflow-hidden">

        {/* Chat header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            {/* Sidebar toggle */}
            <button
              onClick={() => setSidebarOpen(p => !p)}
              className="hidden xl:flex p-2 rounded-lg text-slate-600 hover:text-slate-300 hover:bg-slate-800 transition-all"
              title="Toggle history"
            >
              {sidebarOpen
                ? <PanelLeftClose size={16} />
                : <PanelLeftOpen size={16} />
              }
            </button>

            {/* Avatar */}
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
              <img src="/logo.png" alt="Brain Half" className="w-6 h-6 object-contain" />
            </div>

            <div>
              <p className="text-sm font-bold text-white leading-none">Brain Half AI</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[10px] text-slate-500 font-medium">Online · Multilingual</span>
              </div>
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
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-5 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">

          {/* ── Empty state ── */}
          {messages.length === 0 && !isLoadingThread && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center justify-center h-full text-center px-4 pt-8 pb-4"
            >
              {/* Icon */}
              <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mb-5">
                <Bot size={28} className="text-emerald-400" />
              </div>

              <h2 className="text-2xl font-bold text-white mb-2 tracking-tight">
                How can I help you?
              </h2>
              <p className="text-sm text-slate-500 max-w-xs mb-8 leading-relaxed">
                I can build your CV, improve your summary, match ATS keywords, and more.
              </p>

              {/* Quick prompt pills */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-sm">
                {QUICK_PROMPTS.map((p, i) => (
                  <motion.button
                    key={i}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.07 }}
                    onClick={() => handleSend(p.label)}
                    className="flex items-center gap-2.5 px-4 py-3 bg-slate-800/60 hover:bg-slate-800 border border-slate-700/60 hover:border-emerald-500/30 rounded-xl text-left transition-all group"
                  >
                    <span className="text-slate-600 group-hover:text-emerald-400 transition-colors shrink-0">
                      {p.icon}
                    </span>
                    <span className="text-xs font-medium text-slate-400 group-hover:text-slate-200 transition-colors">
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

          {/* ── Message list ── */}
          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className={`flex items-end gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
            >
              {/* Avatar */}
              {msg.role !== 'system' && (
                <div className="shrink-0 mb-0.5">
                  {msg.role === 'user' ? (
                    <div className="w-8 h-8 rounded-xl bg-emerald-600 flex items-center justify-center">
                      <User size={15} color="white" />
                    </div>
                  ) : (
                    <div className="w-8 h-8 rounded-xl bg-white flex items-center justify-center p-1">
                      <img src="/logo.png" alt="AI" className="w-full h-full object-contain" />
                    </div>
                  )}
                </div>
              )}

              {/* Bubble */}
              {msg.role === 'system' ? (
                <div className="mx-auto px-4 py-1.5 bg-slate-800/50 border border-slate-700/50 rounded-full text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                  {msg.content}
                </div>
              ) : (
                <div
                  dir={isRTL(msg.content) ? 'rtl' : 'ltr'}
                  className={`max-w-[78%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${msg.role === 'user'
                      ? 'bg-emerald-600 text-white rounded-br-sm'
                      : 'bg-slate-800 border border-slate-700/50 text-slate-100 rounded-bl-sm'
                    }`}
                >
                  {msg.role === 'assistant' ? (
                    <div className="prose prose-invert prose-emerald prose-sm max-w-none prose-p:my-1.5 prose-li:my-0.5 prose-headings:text-emerald-400 prose-strong:text-white prose-a:text-emerald-400 break-words">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {msg.content.split('DOWNLOAD_PATH:')[0]}
                      </ReactMarkdown>
                    </div>
                  ) : (
                    <span>{msg.content.split('DOWNLOAD_PATH:')[0]}</span>
                  )}
                </div>
              )}
            </motion.div>
          ))}

          {/* ── Typing indicator ── */}
          {isLoading && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-end gap-3"
            >
              <div className="w-8 h-8 rounded-xl bg-white flex items-center justify-center p-1 shrink-0">
                <img src="/logo.png" alt="AI" className="w-full h-full object-contain" />
              </div>
              <div className="bg-slate-800 border border-slate-700/50 rounded-2xl rounded-bl-sm px-5 py-4">
                <div className="flex items-center gap-1.5">
                  {[0, 1, 2].map(j => (
                    <motion.div
                      key={j}
                      animate={{ y: [0, -5, 0] }}
                      transition={{ duration: 0.6, delay: j * 0.15, repeat: Infinity }}
                      className="w-1.5 h-1.5 rounded-full bg-emerald-400"
                    />
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* ── Input area ── */}
        <div className="px-4 sm:px-6 py-4 border-t border-slate-800 shrink-0">
          <div className="flex gap-3 items-end max-w-3xl mx-auto">
            <div className="flex-1 flex items-end bg-slate-800 border border-slate-700 focus-within:border-emerald-500/50 focus-within:ring-2 focus-within:ring-emerald-500/10 rounded-2xl px-4 py-2 transition-all">
              <textarea
                ref={textareaRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                dir={isRTL(input) ? 'rtl' : 'ltr'}
                onKeyDown={e => {
                  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
                }}
                placeholder="Message Brain Half AI…"
                rows={1}
                className="flex-1 bg-transparent border-none outline-none focus:ring-0 py-2 text-sm text-white placeholder-slate-500 resize-none min-h-[36px] max-h-[148px]"
              />
              <button
                onClick={() => handleSend()}
                disabled={!input.trim() || isLoading}
                className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all shrink-0 mb-0.5 ${!input.trim() || isLoading
                    ? 'bg-slate-700 text-slate-500 cursor-not-allowed'
                    : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-500/20'
                  }`}
              >
                {isLoading
                  ? <Loader2 size={15} className="animate-spin" />
                  : <Send size={15} />
                }
              </button>
            </div>
          </div>

          {/* Footer hint */}
          <p className="text-center text-[10px] text-slate-600 mt-2.5">
            Supports Arabic, Urdu, French, Spanish and more · Enter to send · Shift+Enter for new line
          </p>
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