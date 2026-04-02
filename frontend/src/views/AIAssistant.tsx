"use client";
import React, { useState, useEffect, useRef, useCallback, useLayoutEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Send, Bot, Loader2, Plus, Trash2,
  Sparkles, PanelLeftClose, PanelLeftOpen,
  Zap, Shield, PenTool, Lock, MessageSquare,
  Target, Copy, Check as CheckIcon, AlertCircle
} from 'lucide-react';
import SEO from '../components/SEO';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import useCVStore, { CVStore } from '../store/useCVStore';
import axios from '../lib/axios';
import { useAuth } from '../context/AuthContext';
import { AuthPromptModal } from '../components/AuthPromptModal';
import { cn } from '../lib/utils';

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

const QUICK_PROMPTS = [
  { label: 'Optimize my summary to sound more executive', icon: PenTool,  accent: 'border-blue-300   text-blue-600   bg-blue-50'   },
  { label: 'Tailor my experience for a Tech lead role',   icon: Target,   accent: 'border-emerald-300 text-emerald-600 bg-emerald-50' },
  { label: 'Scan my CV for ATS keywords',                 icon: Shield,   accent: 'border-violet-300  text-violet-600  bg-violet-50'  },
  { label: 'Polish bullet points with strong action verbs', icon: Zap,    accent: 'border-amber-300   text-amber-600   bg-amber-50'   },
];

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

  const formatAIContent = (text: string) => text.split('DOWNLOAD_PATH:')[0].trim();
  const remainingFree = isAuthenticated ? Infinity : Math.max(0, FREE_MESSAGE_LIMIT - guestCount);
  const isLimitReached = !isAuthenticated && guestCount >= FREE_MESSAGE_LIMIT;
  const isRTL = (t: string) => /[\u0600-\u06FF]/.test(t);

  /* ── Load Threads ── */
  const loadThreads = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const res = await axios.get(`chat/threads`);
      if (res.data.threads) setHistory(res.data.threads.map((t: any) => ({ id: t.id, title: t.title })));
    } catch { }
  }, [isAuthenticated]);

  useEffect(() => { if (isAuthenticated) loadThreads(); }, [loadThreads, isAuthenticated]);

  /* ── Load Local Storage ── */
  useEffect(() => {
    setGuestCount(getGuestCount());
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('chat_thread_id');
      if (saved) {
        setActiveThreadId(saved);
      } else {
        const newId = Math.random().toString(36).substr(2, 9);
        localStorage.setItem('chat_thread_id', newId);
        setActiveThreadId(newId);
      }
    }
  }, []);

  /* ── Load Messages ── */
  useEffect(() => {
    const load = async () => {
      if (!isAuthenticated || !activeThreadId) { setMessages([]); return; }
      setIsLoadingThread(true);
      try {
        const res = await axios.get(`chat/threads/${activeThreadId}/messages`);
        const msgs = res.data.messages || [];
        setMessages(msgs.map((m: any, i: number) => ({ id: `${i}`, role: m.role as 'user' | 'assistant', content: m.content || '' })));
      } catch { setMessages([]); }
      finally { setIsLoadingThread(false); }
    };
    load();
  }, [activeThreadId, isAuthenticated]);

  /* ── Scroll to bottom ── */
  useLayoutEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: messages.length <= 1 ? 'auto' : 'smooth', block: 'end' });
  }, [messages]);

  /* ── Auto-save CV ── */
  const saveCVToDB = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      await axios.post(`cv/save`, { content: cvData, filename: `${cvData?.personalInfo?.firstName || 'My'} CV` });
    } catch { }
  }, [cvData, isAuthenticated]);

  useEffect(() => {
    const t = setTimeout(saveCVToDB, 2000);
    return () => clearTimeout(t);
  }, [cvData, saveCVToDB]);

  /* ── Textarea resize ── */
  useEffect(() => {
    if (!textareaRef.current) return;
    textareaRef.current.style.height = 'auto';
    textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 140) + 'px';
  }, [input]);

  /* ── Send Message ── */
  const handleSend = useCallback(async (overrideText?: string) => {
    const text = (overrideText ?? input).trim();
    if (!text || isLoading) return;

    if (!isAuthenticated) {
      if (getGuestCount() >= FREE_MESSAGE_LIMIT) { setShowAuthModal(true); return; }
      setGuestCount(incrementGuestCount());
    }

    const msgId = Date.now().toString();
    setMessages(prev => [...prev, { id: msgId, role: 'user', content: text }]);
    setInput('');
    setIsLoading(true);

    try {
      const res = await axios.post<ChatResponse>(`chat`,
        { messages: [{ role: 'user', content: text }], thread_id: activeThreadId }
      );
      setMessages(prev => [...prev, { id: `${msgId}_ai`, role: 'assistant', content: res.data.content }]);
      if (res.data.cv_update) setCVData(res.data.cv_update);
      if (isAuthenticated && messages.length === 0) loadThreads();
    } catch {
      setMessages(prev => [...prev, { id: `${msgId}_err`, role: 'assistant', content: '⚠️ Could not reach the AI. Please check your connection and try again.' }]);
    } finally {
      setIsLoading(false);
    }
  }, [input, isLoading, activeThreadId, isAuthenticated, setCVData, messages.length, loadThreads]);

  /* ── New Chat ── */
  const handleNewChat = async () => {
    // Warn if CV has data
    const hasCV = cvData?.personalInfo?.firstName || cvData?.experience?.length;
    if (hasCV && !newChatWarning) {
      setNewChatWarning(true);
      return;
    }
    setNewChatWarning(false);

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
      if (activeThreadId === id) {
        setNewChatWarning(false);
        setActiveThreadId(Math.random().toString(36).substr(2, 9));
        setMessages([]);
      }
    } catch { }
  };

  return (
    <div className="flex-1 flex bg-[#f8fafc] h-full pt-20 overflow-hidden relative text-slate-800 font-sans">
      <SEO title="AI Career Strategist | Brainhalf" />

      <AuthPromptModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        title="Free Messages Used Up"
        description={`You've used all ${FREE_MESSAGE_LIMIT} free messages today. Sign in for unlimited AI conversations and saved chat history.`}
      />

      {/* ═══ Sidebar ═══ */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.aside
            initial={{ x: -300 }} animate={{ x: 0 }} exit={{ x: -300 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="absolute inset-y-0 left-0 w-[280px] z-[60] bg-white border-r border-slate-100 flex flex-col shadow-xl"
          >
            {/* Sidebar Header */}
            <div className="h-[68px] px-6 border-b border-slate-100 flex items-center justify-between shrink-0">
              <span className="text-xs font-black uppercase tracking-widest text-slate-400">Chat History</span>
              <button
                onClick={() => setSidebarOpen(false)}
                className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-all"
              >
                <PanelLeftClose size={17} />
              </button>
            </div>

            {/* Thread List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-1">
              {!isAuthenticated ? (
                <div className="flex flex-col items-center justify-center h-full text-center px-4 py-8">
                  <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center mb-4 border border-slate-100">
                    <Lock size={20} className="text-slate-300" />
                  </div>
                  <p className="text-sm font-bold text-slate-500 mb-1">History not saved</p>
                  <p className="text-xs text-slate-400 font-medium leading-relaxed">Sign in to save and access your chat history.</p>
                </div>
              ) : history.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center px-4 py-8">
                  <MessageSquare size={20} className="text-slate-200 mb-3" />
                  <p className="text-sm font-bold text-slate-400">No conversations yet</p>
                </div>
              ) : (
                history.map(chat => (
                  <div key={chat.id} className="group relative">
                    <button
                      onClick={() => { setActiveThreadId(chat.id); setSidebarOpen(false); }}
                      className={cn(
                        'w-full text-left px-4 py-3 rounded-xl text-[13px] font-bold transition-all pr-10',
                        activeThreadId === chat.id
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                          : 'text-slate-600 hover:bg-slate-50',
                      )}
                    >
                      <span className="truncate block">{chat.title}</span>
                    </button>
                    <button
                      onClick={(e) => deleteThread(chat.id, e)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 opacity-0 group-hover:opacity-100 transition-all rounded-lg text-slate-300 hover:text-red-500 hover:bg-red-50"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* New Chat */}
            <div className="p-4 border-t border-slate-100">
              {newChatWarning ? (
                <div className="mb-3 p-3 bg-amber-50 border border-amber-100 rounded-2xl text-xs font-bold text-amber-700 flex flex-col gap-2">
                  <div className="flex items-center gap-1.5"><AlertCircle size={13} /> CV data will be cleared</div>
                  <div className="flex gap-2">
                    <button onClick={handleNewChat} className="flex-1 py-1.5 bg-amber-500 text-white rounded-lg text-[11px] font-black">Confirm</button>
                    <button onClick={() => setNewChatWarning(false)} className="flex-1 py-1.5 bg-white border border-slate-200 text-slate-600 rounded-lg text-[11px] font-black">Cancel</button>
                  </div>
                </div>
              ) : null}
              <button
                onClick={handleNewChat}
                className="w-full py-3 bg-slate-900 hover:bg-black text-white rounded-xl text-[11px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 active:scale-95"
              >
                <Plus size={15} /> New Chat
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* ═══ Main Panel ═══ */}
      <div className="flex-1 flex flex-col min-w-0 relative">

        {/* Top Bar */}
        <header className="h-[68px] px-5 sm:px-8 border-b border-slate-100 bg-white flex items-center justify-between shrink-0 z-20">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(p => !p)}
              className="w-9 h-9 flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all border border-slate-200"
            >
              <PanelLeftOpen size={17} />
            </button>
            <div>
              <h2 className="text-sm font-black text-slate-900 leading-none">AI Career Strategist</h2>
              <div className="flex items-center gap-2 mt-1">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  {isAuthenticated ? 'Connected · History saved' : `${remainingFree} free messages left`}
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={handleNewChat}
            className="hidden sm:flex items-center gap-2 px-4 py-2 text-[11px] font-black text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all uppercase tracking-wider border border-slate-200"
          >
            <Plus size={13} /> New Chat
          </button>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-8 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-slate-200">
          <div className="max-w-[760px] mx-auto w-full">

            {/* Empty state */}
            {messages.length === 0 && !isLoadingThread && (
              <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4 w-full">
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.4, type: 'spring' }}
                  className="w-20 h-20 bg-white border border-slate-100 rounded-3xl flex items-center justify-center mb-7 shadow-lg"
                >
                  <Sparkles size={32} className="text-emerald-500" />
                </motion.div>

                <h3 className="text-3xl font-black text-slate-900 mb-3 tracking-tight">
                  Level Up Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500">Career Narrative</span>
                </h3>
                <p className="text-base text-slate-500 mb-10 max-w-md font-medium leading-relaxed">
                  Your professional AI strategist. Tailor resumes, quantify achievements, and master every application.
                </p>

                {/* Quick prompts */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-2xl">
                  {QUICK_PROMPTS.map((p, i) => {
                    const Icon = p.icon;
                    return (
                      <motion.button
                        key={i}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.08 * i }}
                        onClick={() => handleSend(p.label)}
                        className={cn(
                          'flex items-center gap-3 p-4 bg-white border rounded-2xl text-sm font-bold text-slate-700 hover:text-slate-900 hover:shadow-md transition-all text-left group',
                          p.accent.split(' ')[0] // border color
                        )}
                      >
                        <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center shrink-0', p.accent.split(' ').slice(1).join(' '))}>
                          <Icon size={16} />
                        </div>
                        <span className="leading-snug">{p.label}</span>
                      </motion.button>
                    );
                  })}
                </div>

                {/* Guest usage bar */}
                {!isAuthenticated && (
                  <div className="mt-10 flex flex-col items-center gap-2">
                    <div className="flex gap-1.5">
                      {Array.from({ length: FREE_MESSAGE_LIMIT }).map((_, i) => (
                        <div key={i} className={cn(
                          'w-8 h-1.5 rounded-full transition-all',
                          i < guestCount ? 'bg-slate-200' : 'bg-emerald-400'
                        )} />
                      ))}
                    </div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                      {remainingFree} of {FREE_MESSAGE_LIMIT} free messages remaining
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Thread loading */}
            {isLoadingThread && (
              <div className="flex items-center justify-center h-48">
                <Loader2 size={24} className="text-emerald-500 animate-spin" />
              </div>
            )}

            {/* Messages */}
            {messages.length > 0 && (
              <div className="space-y-6 pb-6 w-full">
                {messages.map((msg, i) => (
                  <motion.div
                    key={msg.id || i}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className={cn('flex w-full', msg.role === 'user' ? 'justify-end' : 'justify-start')}
                  >
                    {msg.role === 'assistant' && (
                      <div className="w-8 h-8 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shrink-0 mr-3 mt-1">
                        <Bot size={16} />
                      </div>
                    )}
                    <div className={cn(
                      'max-w-[82%] md:max-w-[75%]',
                      msg.role === 'user'
                        ? 'bg-slate-900 text-white px-5 py-4 rounded-2xl rounded-tr-sm shadow-md'
                        : 'bg-white border border-slate-100 text-slate-800 px-5 py-4 rounded-2xl rounded-tl-sm shadow-sm'
                    )}>
                      <div
                        dir={isRTL(msg.content) ? 'rtl' : 'ltr'}
                        className={cn(
                          'prose prose-sm max-w-none prose-p:leading-relaxed prose-p:my-1.5 font-medium',
                          msg.role === 'user' ? 'text-white prose-strong:text-white' : 'text-slate-700'
                        )}
                      >
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{formatAIContent(msg.content)}</ReactMarkdown>
                      </div>
                      {msg.role === 'assistant' && <CopyButton text={formatAIContent(msg.content)} />}
                    </div>
                  </motion.div>
                ))}

                {/* Loading indicator */}
                {isLoading && (
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
                      <Bot size={16} />
                    </div>
                    <div className="bg-white border border-slate-100 px-5 py-4 rounded-2xl rounded-tl-sm shadow-sm flex items-center gap-2">
                      <motion.span animate={{ opacity: [0.3,1,0.3] }} transition={{ repeat: Infinity, duration: 1.2, delay: 0 }} className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
                      <motion.span animate={{ opacity: [0.3,1,0.3] }} transition={{ repeat: Infinity, duration: 1.2, delay: 0.2 }} className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
                      <motion.span animate={{ opacity: [0.3,1,0.3] }} transition={{ repeat: Infinity, duration: 1.2, delay: 0.4 }} className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
                    </div>
                  </div>
                )}

                {/* Limit banner */}
                {isLimitReached && !isLoading && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white border border-slate-100 rounded-3xl p-8 text-center shadow-sm"
                  >
                    <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto mb-5 border border-slate-100">
                      <Lock size={24} className="text-slate-300" />
                    </div>
                    <h4 className="text-lg font-black text-slate-900 mb-2">Daily limit reached</h4>
                    <p className="text-sm text-slate-500 font-medium mb-6 max-w-xs mx-auto">Create a free account to unlock unlimited AI conversations and save your history.</p>
                    <button
                      onClick={() => setShowAuthModal(true)}
                      className="px-7 py-3 bg-slate-900 hover:bg-emerald-600 text-white text-sm font-black rounded-xl transition-all active:scale-95"
                    >
                      Create Free Account
                    </button>
                  </motion.div>
                )}

                <div ref={messagesEndRef} className="h-4" />
              </div>
            )}
          </div>
        </div>

        {/* Input Dock */}
        <div className="px-4 sm:px-6 pb-6 pt-4 shrink-0 bg-[#f8fafc] border-t border-slate-100 z-20">
          <div className="max-w-[760px] mx-auto">
            {isLimitReached ? (
              <div
                onClick={() => setShowAuthModal(true)}
                className="w-full bg-white border border-slate-200 rounded-2xl px-5 py-4 flex items-center gap-3 cursor-pointer hover:border-emerald-300 transition-all"
              >
                <Lock size={16} className="text-slate-300 shrink-0" />
                <span className="text-sm font-bold text-slate-400 flex-1">Sign in to continue...</span>
                <Send size={16} className="text-slate-200" />
              </div>
            ) : (
              <div className={cn(
                'w-full bg-white border rounded-2xl px-4 py-3 flex items-end gap-3 shadow-sm transition-all',
                input ? 'border-emerald-300 shadow-emerald-500/10' : 'border-slate-200 focus-within:border-slate-300'
              )}>
                <textarea
                  ref={textareaRef}
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSend())}
                  placeholder="Ask about your CV or career..."
                  className="flex-1 bg-transparent border-none focus:ring-0 text-sm font-medium py-2 px-2 resize-none min-h-[44px] max-h-[140px] text-slate-800 placeholder-slate-300 outline-none leading-relaxed"
                  rows={1}
                />
                <button
                  onClick={() => handleSend()}
                  disabled={!input.trim() || isLoading}
                  className={cn(
                    'w-10 h-10 rounded-xl flex items-center justify-center transition-all shrink-0',
                    !input.trim() || isLoading
                      ? 'text-slate-300 bg-slate-50'
                      : 'bg-slate-900 text-white hover:bg-emerald-600 active:scale-90 shadow-sm'
                  )}
                >
                  {isLoading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                </button>
              </div>
            )}
            <p className="text-[10px] text-slate-400 font-medium text-center mt-2.5">
              Press <kbd className="px-1 py-0.5 bg-slate-100 rounded text-slate-500 font-mono text-[9px]">Enter</kbd> to send · <kbd className="px-1 py-0.5 bg-slate-100 rounded text-slate-500 font-mono text-[9px]">Shift+Enter</kbd> for new line
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};