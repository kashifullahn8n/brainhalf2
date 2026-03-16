import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Send, User, Bot, Download, FileText, Loader2,
  FileOutput, X, FilePlus, Layers,
  Eye, EyeOff, RotateCcw, Maximize2, Minimize2,
  Pencil, Trash2, RefreshCw, MessageSquare, History,
  Plus, History as HistoryIcon, LogIn, Save,
  ZoomIn, ZoomOut, ChevronDown
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import useCVStore, { CVStore } from '../store/useCVStore';
import Templates from './CVBuilder/Templates';
import axios from 'axios';
import { useReactToPrint } from 'react-to-print';
import { useNavigate, useLocation } from 'react-router-dom';
import { API_URL } from '../config';
import { useAuth } from '../context/AuthContext';
import CVPreview from '../components/CVPreview';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */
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

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */
const AIAssistant: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();

  // ── State ──
  const [showPreview, setShowPreview] = useState(true);
  const [previewFullscreen, setPreviewFullscreen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string>(() => {
    return localStorage.getItem('chat_thread_id') || Math.random().toString(36).substr(2, 9);
  });
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [cvScale, setCvScale] = useState(0.6);
  const [showAuthModal, setShowAuthModal] = useState(false);

  // ── History State ──
  const [history, setHistory] = useState<Array<{ id: string, title: string }>>([]);
  const [showHistory, setShowHistory] = useState(true);
  const [isLoadingThread, setIsLoadingThread] = useState(false);

  // ── Refs ──
  const componentRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // ── Store ──
  const cvData = useCVStore((s: CVStore) => s.cvData);
  const setCVData = useCVStore((s: CVStore) => s.setCVData);
  const clearData = useCVStore((s: CVStore) => s.clearData);
  const selectedTemplate = useCVStore((s) => s.selectedTemplate);
  const setTemplate = useCVStore((s) => s.setTemplate);

  // ── Load thread list from backend ──
  const loadThreads = useCallback(async () => {
    if (!isAuthenticated) {
      setHistory([]);
      return;
    }
    try {
      const response = await axios.get(`${API_URL}/chat/threads`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setHistory(response.data.threads.map((t: any) => ({
        id: t.id,
        title: t.title
      })));
    } catch (error) {
      console.error('Failed to load threads:', error);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    loadThreads();
  }, [loadThreads]);

  // ── Load message history for active thread ──
  useEffect(() => {
    const loadMessages = async () => {
      if (!isAuthenticated || !activeThreadId) {
        setMessages([]);
        return;
      }
      setIsLoadingThread(true);
      try {
        const response = await axios.get(`${API_URL}/chat/threads/${activeThreadId}/messages`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        });
        const threadMessages = response.data.messages || [];
        setMessages(threadMessages.map((m: any) => ({
          role: m.role as 'user' | 'assistant',
          content: m.content || ''
        })));

        // Load CV snapshot from last assistant message if available
        const lastAssistantMsg = [...threadMessages].reverse().find((m: any) => m.role === 'assistant');
        if (lastAssistantMsg?.cv_snapshot) {
          setCVData(lastAssistantMsg.cv_snapshot);
        }
      } catch (error) {
        console.error('Failed to load messages:', error);
        setMessages([]);
      } finally {
        setIsLoadingThread(false);
      }
    };

    loadMessages();
  }, [activeThreadId, isAuthenticated, setCVData]);

  // ── Database Sync ──
  const saveCVToDB = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      await axios.post(`${API_URL}/cv/save`, {
        content: cvData,
        filename: `${cvData.personalInfo.firstName || 'My'} CV`
      }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
    } catch (e) {
      console.error("Auto-save failed", e);
    }
  }, [cvData, isAuthenticated]);

  useEffect(() => {
    const timer = setTimeout(saveCVToDB, 2000);
    return () => clearTimeout(timer);
  }, [cvData, saveCVToDB]);

  // ── Check if CV has content ──
  const hasCVContent = cvData.personalInfo.firstName || cvData.personalInfo.lastName || cvData.experience.length > 0 || cvData.education.length > 0 || cvData.skills.length > 0;

  // ── Prevent accidental refresh ──
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (messages.length > 0 || hasCVContent) {
        const msg = "Are you sure you want to refresh? Your temporary session data might be cleared.";
        e.preventDefault();
        e.returnValue = msg;
        return msg;
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [messages, hasCVContent]);

  // ── Print ──
  const handlePrint = useReactToPrint({
    contentRef: componentRef,
    documentTitle: 'My_AI_CV',
  });

  // ── Auto-scroll ──
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  // ── Auto-resize textarea ──
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 150) + 'px';
    }
  }, [input]);

  // ── RTL detection ──
  const isRTL = (text: string) => /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/.test(text);

  // ── CV Update — simplified, store already deep-merges ──
  const applyCVUpdate = useCallback((cvUpdate: Record<string, any>) => {
    if (!cvUpdate || Object.keys(cvUpdate).length === 0) return;
    setCVData(cvUpdate);
    setShowPreview(true);
  }, [setCVData]);

  // ── Send message ──
  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;

    const userMessage: Message = { role: 'user', content: trimmed };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await axios.post<ChatResponse>(`${API_URL}/chat`, {
        messages: [{ role: 'user', content: trimmed }],
        thread_id: activeThreadId,
      }, {
        headers: isAuthenticated ? { Authorization: `Bearer ${localStorage.getItem('token')}` } : {}
      });

      const data = response.data;
      const displayContent = data.content?.split('DOWNLOAD_PATH:')[0]?.trim() ?? '';
      
      setMessages(prev => [...prev, { role: 'assistant', content: displayContent }]);

      if (data.cv_update) {
        applyCVUpdate(data.cv_update);
      }
      
      // If this was the first message in a new thread, refresh history
      if (messages.length === 0) {
        loadThreads();
      }
    } catch (error: any) {
      console.error("Chat Error:", error);
      let errorMessage = "⚠️ Something went wrong. Please try again.";
      if (error.response?.status === 401) errorMessage = "⚠️ Session expired. Please log in again.";
      else if (error.response?.status === 429) errorMessage = "⏳ Too many requests. Please wait a moment.";
      
      setMessages(prev => [...prev, { role: 'assistant', content: errorMessage }]);
    } finally {
      setIsLoading(false);
    }
  };

  // ── Reset chat / New Chat ──
  const startNewChat = async () => {
    if (!isAuthenticated) {
      const newId = Math.random().toString(36).substr(2, 9);
      setActiveThreadId(newId);
      setMessages([]);
      clearData();
      return;
    }

    try {
      const response = await axios.post(`${API_URL}/chat/threads`, { title: 'New Chat' }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setActiveThreadId(response.data.thread_id);
      setMessages([]);
      clearData();
      loadThreads();
    } catch (error) {
      console.error('Failed to create new thread:', error);
    }
  };

  const loadHistoryChat = (id: string) => {
    setActiveThreadId(id);
  };

  const deleteHistoryChat = async (id: string) => {
    if (!isAuthenticated) {
      setHistory(prev => prev.filter(h => h.id !== id));
      return;
    }

    try {
      await axios.delete(`${API_URL}/chat/threads/${id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      loadThreads();
      if (activeThreadId === id) {
        startNewChat();
      }
    } catch (error) {
      console.error('Failed to delete thread:', error);
    }
  };

  const handleClearCV = () => {
    clearData();
  };

  const handleUpdateCVContent = () => {
    const msg = 'Please update my CV with professional content based on our conversation so far.';
    setInput(msg);
    handleSend();
  };

  // ── Template options ──
  const templateOptions = [
    { name: 'Modern', value: 'modern' },
    { name: 'Professional', value: 'professional' },
    { name: 'Creative', value: 'creative' },
    { name: 'Elegant', value: 'elegant' },
    { name: 'Executive', value: 'two-column' },
  ];

  // ── Quick actions for empty state ──
  const quickActions = [
    {
      title: 'Create a CV',
      desc: 'Build a professional CV from scratch with AI guidance.',
      icon: <FilePlus size={24} />,
      gradient: 'from-emerald-500 to-teal-600',
      action: () => {
        setInput('I want to create a professional CV');
        handleSend();
      }
    }
  ];

  /* ================================================================ */
  /*  RENDER                                                           */
  /* ================================================================ */
  return (
    <div className="flex h-[calc(100vh-56px)] bg-slate-950 overflow-hidden relative">
      {/* ═══════════════════════════════════════════════════════════ */}
      {/*  LEFT: Chat Panel                                          */}
      {/* ═══════════════════════════════════════════════════════════ */}
      <div className={`flex flex-col bg-slate-900 border-r border-slate-800 transition-all duration-500 ${showPreview ? 'w-full lg:w-[520px] xl:w-[740px]' : 'w-full max-w-3xl mx-auto'
        }`}>

        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowHistory(!showHistory)}
              className="p-2 -ml-2 rounded-lg text-slate-500 hover:text-white hover:bg-slate-800 transition-all lg:hidden"
            >
              <HistoryIcon size={20} />
            </button>
            <div className="flex items-center justify-center">
              <img src="/logo.png" alt="Brain Half AI" className="w-14 h-14 object-contain bg-white rounded-2xl p-1.5 shadow-md" />
            </div>
            <div>
              <h1 className="font-bold text-white text-base tracking-tight">Brain Half</h1>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                <span className="text-[11px] text-slate-400 font-medium">Online • AI Intelligence</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={startNewChat}
              className="p-2 rounded-lg text-slate-500 hover:text-emerald-400 hover:bg-slate-800 transition-all font-medium flex items-center gap-2"
              title="New Chat"
            >
              <Plus size={20} />
              <span className="hidden sm:inline text-xs">New Chat</span>
            </button>
          </div>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* History Sidebar */}
          <AnimatePresence>
            {showHistory && (
              <motion.div
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: 200, opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                className="hidden xl:flex flex-col bg-slate-900/40 border-r border-slate-800/80 overflow-hidden shrink-0"
              >
                <div className="p-4 flex-1 overflow-y-auto space-y-2 scrollbar-none">
                  <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4 px-2">Recent Chats</div>
                  {history.map((chat) => (
                    <div
                      key={chat.id}
                      className={`group flex items-center gap-2 p-2.5 rounded-xl cursor-pointer transition-all ${activeThreadId === chat.id
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                        }`}
                      onClick={() => loadHistoryChat(chat.id)}
                    >
                      <MessageSquare size={14} className="shrink-0" />
                      <span className="text-xs font-medium truncate flex-1">{chat.title}</span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteHistoryChat(chat.id);
                        }}
                        className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-400 transition-all"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="p-4 border-t border-slate-800/50">
                  <button
                    onClick={startNewChat}
                    className="w-full flex items-center justify-center gap-2 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-xs font-semibold text-slate-300 hover:bg-slate-700 hover:text-white transition-all shadow-sm"
                  >
                    <Plus size={14} /> New Session
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Chat Interface */}
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto px-6 py-8 space-y-6 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
              {(messages.length === 0 && !isLoadingThread) ? (
                /* ── Empty State ── */
                <div className="flex flex-col items-center justify-center h-full px-4">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center mb-10"
                  >
                    <div className="w-20 h-20 bg-emerald-500/10 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-inner">
                      <Bot size={40} className="text-emerald-400" />
                    </div>
                    <h2 className="text-3xl font-bold text-white mb-3 tracking-tight">
                      Welcome to Brain Half
                    </h2>
                    <p className="text-slate-400 text-base max-w-sm font-medium">
                      Your personal AI expert for building premium, ATS-ready resumes in minutes.
                    </p>
                  </motion.div>

                  <div className="w-full max-w-md">
                    {quickActions.map((card, idx) => (
                      <motion.button
                        key={idx}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        onClick={card.action}
                        className="group w-full flex items-center gap-5 p-5 rounded-2xl bg-slate-800/50 border border-slate-700/50 hover:border-emerald-500/40 hover:bg-slate-800 transition-all text-left mb-4"
                      >
                        <div className={`w-14 h-14 bg-gradient-to-br ${card.gradient} rounded-2xl flex items-center justify-center text-white shrink-0 group-hover:scale-110 transition-transform shadow-lg`}>
                          {card.icon}
                        </div>
                        <div className="flex-1">
                          <h3 className="text-lg font-bold text-white group-hover:text-emerald-400 transition-colors uppercase tracking-wide">{card.title}</h3>
                          <p className="text-sm text-slate-500 mt-1 leading-relaxed font-medium">{card.desc}</p>
                        </div>
                      </motion.button>
                    ))}
                  </div>
                </div>
              ) : (
                /* ── Message List ── */
                <>
                  {isLoadingThread && (
                      <div className="flex justify-center py-4">
                          <Loader2 className="w-6 h-6 text-emerald-500 animate-spin" />
                      </div>
                  )}
                  {messages.map((msg, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3 }}
                      className={`flex ${msg.role === 'user' ? 'justify-end' : msg.role === 'system' ? 'justify-center' : 'justify-start'}`}
                    >
                      {msg.role === 'system' ? (
                        <div className="px-4 py-1.5 bg-slate-800/50 border border-slate-700/50 rounded-full text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                          {msg.content}
                        </div>
                      ) : (
                        <div className={`flex items-start gap-4 max-w-[92%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                          <div className="flex items-center justify-center shrink-0">
                            {msg.role === 'user' 
                              ? <div className="w-12 h-12 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shadow-md"><User size={24} /></div> 
                              : <img src="/logo.png" alt="AI" className="w-12 h-12 object-contain bg-white rounded-2xl p-1.5 shadow-md" />
                            }
                          </div>

                          <div className={`flex flex-col min-w-0 ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                            <div
                              dir={isRTL(msg.content) ? 'rtl' : 'ltr'}
                              className={`rounded-2xl text-[15px] leading-relaxed shadow-sm transition-all ${msg.role === 'user'
                                ? 'bg-emerald-600 text-white px-5 py-4 rounded-tr-sm'
                                : 'bg-slate-800 text-slate-100 px-5 py-4 rounded-tl-sm border border-slate-700/50'
                                } ${isRTL(msg.content) ? 'font-arabic text-lg' : ''}`}
                            >
                              {/* Render markdown for assistant, plain text for user */}
                              {msg.role === 'assistant' ? (
                                <div className="prose prose-invert prose-emerald max-w-none prose-p:my-2 prose-p:leading-relaxed prose-li:my-1 prose-headings:text-emerald-400 prose-strong:text-white prose-a:text-emerald-400 break-words overflow-wrap-anywhere">
                                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                    {msg.content.split('DOWNLOAD_PATH:')[0]}
                                  </ReactMarkdown>
                                </div>
                              ) : (
                                <span className="font-medium">{msg.content.split('DOWNLOAD_PATH:')[0]}</span>
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                    </motion.div>
                  ))}
                  {isLoading && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex justify-start w-full max-w-[92%]"
                    >
                      <div className="flex items-start gap-4 w-full">
                        <div className="flex items-center justify-center shrink-0">
                          <img src="/logo.png" alt="AI Icon" className="w-12 h-12 object-contain bg-white rounded-2xl p-1.5 shadow-md" />
                        </div>
                        <div className="flex flex-col gap-2 w-full bg-slate-800/50 p-4 rounded-2xl rounded-tl-sm border border-slate-700/50">
                          <div className="h-3 bg-slate-700/50 rounded-full w-[40%] animate-pulse" />
                          <div className="h-3 bg-slate-700/50 rounded-full w-[85%] animate-pulse" style={{ animationDelay: '150ms' }} />
                          <div className="h-3 bg-slate-700/50 rounded-full w-[70%] animate-pulse" style={{ animationDelay: '300ms' }} />
                        </div>
                      </div>
                    </motion.div>
                  )}
                  <div ref={messagesEndRef} />
                </>
              )}
            </div>
          </div>
        </div>

        {/* Input Area */}
        <div className="px-6 py-5 border-t border-slate-800 shrink-0 bg-slate-900/50">
          <div className="flex gap-3 items-end max-w-4xl mx-auto">
            <div className="relative flex-1 flex items-end bg-slate-800/80 border border-slate-700 focus-within:border-emerald-500/50 focus-within:ring-4 focus-within:ring-emerald-500/5 rounded-2xl p-2 transition-all group backdrop-blur-sm">
              <textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                dir={isRTL(input) ? 'rtl' : 'ltr'}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder="Ask Brain Half anything..."
                className={`flex-1 bg-transparent border-none focus:ring-0 px-4 py-3 text-base text-white placeholder-slate-500 resize-none transition-all min-h-[44px] max-h-[150px] ${isRTL(input) ? 'font-arabic text-xl' : ''}`}
                rows={1}
              />

              <button
                onClick={handleSend}
                disabled={!input.trim() || isLoading}
                className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all shrink-0 ${!input.trim() || isLoading
                  ? 'bg-slate-700/50 text-slate-500'
                  : 'bg-emerald-500 text-white hover:bg-emerald-600 shadow-xl shadow-emerald-500/30'
                  }`}
              >
                <Send size={18} />
              </button>
            </div>
          </div>
          <div className="flex justify-center mt-4">
            <span className="text-[11px] text-white/90 font-bold uppercase tracking-[0.25em] px-4 py-1.5 bg-slate-800/50 rounded-full border border-slate-700/30 shadow-sm backdrop-blur-sm">
              Multi Language Intelligence
            </span>
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════ */}
      {/*  RIGHT: CV Preview Panel (Shared Component)                 */}
      {/* ═══════════════════════════════════════════════════════════ */}
      <CVPreview
        isAuthenticated={isAuthenticated}
        isLoading={isLoading}
        selectedTemplate={selectedTemplate}
        setTemplate={setTemplate}
        handleClearCV={handleClearCV}
        handleUpdateCVContent={handleUpdateCVContent}
        saveCVToDB={saveCVToDB}
        setShowAuthModal={setShowAuthModal}
        navigate={navigate}
        cvScale={cvScale}
        setCvScale={setCvScale}
        previewFullscreen={previewFullscreen}
        setPreviewFullscreen={setPreviewFullscreen}
      />

      {/* ═══════════════════════════════════════════════════════════ */}
      {/*  AUTH MODAL: Sign In Required                               */}
      {/* ═══════════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {showAuthModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAuthModal(false)}
              className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-sm bg-slate-900 border border-slate-800 rounded-[2rem] p-8 shadow-2xl text-center"
            >
              <div className="w-16 h-16 bg-emerald-500/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <LogIn className="w-8 h-8 text-emerald-400" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">Sign In Required</h3>
              <p className="text-slate-400 mb-8 font-medium">
                Please sign in or create an account to save, export, or download your CV.
              </p>
              
              <div className="space-y-3">
                <button
                  onClick={() => navigate('/login', { state: { from: location.pathname } })}
                  className="w-full py-4 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-2xl transition-all shadow-lg shadow-emerald-500/20 active:scale-[0.98]"
                >
                  Sign In
                </button>
                <button
                  onClick={() => navigate('/signup', { state: { from: location.pathname } })}
                  className="w-full py-4 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-2xl transition-all active:scale-[0.98]"
                >
                  Create Free Account
                </button>
                <button
                  onClick={() => setShowAuthModal(false)}
                  className="w-full py-3 text-slate-500 hover:text-slate-300 font-bold transition-all text-sm"
                >
                  Maybe Later
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AIAssistant;
