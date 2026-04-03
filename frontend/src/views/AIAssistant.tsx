"use client";
import React, { useState, useEffect, useRef, useCallback, Suspense } from "react";
import dynamic from "next/dynamic";
import { motion, AnimatePresence } from "framer-motion";
import {
   Send,
   Bot,
   Loader2,
   Plus,
   Trash2,
   Sparkles,
   PanelLeftClose,
   PanelLeftOpen,
   Zap,
   Shield,
   PenTool,
   Target,
   Copy,
   Check as CheckIcon,
   AlertCircle,
   MessageSquare,
   ChevronRight,
   BrainCircuit
} from "lucide-react";
import SEO from "../components/SEO";
import useCVStore, { CVStore } from "../store/useCVStore";
import axios from "../lib/axios";
import { useAuth } from "../context/AuthContext";
import { cn } from "../lib/utils";

// Lazy load heavy components
const ReactMarkdown = dynamic(() => import("react-markdown"), { ssr: false });
const remarkGfm = dynamic(() => import("remark-gfm"), { ssr: false });
const AuthPromptModal = dynamic(
   () => import("../components/AuthPromptModal").then((mod) => mod.AuthPromptModal),
   { ssr: false }
);

interface Message {
   role: "user" | "assistant" | "system";
   content: string;
   id?: string;
}

interface ChatResponse {
   role: string;
   content: string;
   cv_update: Record<string, any> | null;
   download: string | null;
   thread_id?: string;
}

const FREE_MESSAGE_LIMIT = 5;
const STORAGE_KEY = "bh_usage_ai_chat";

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
         className="mt-3 flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-900 transition-colors"
      >
         {copied ? <CheckIcon size={12} className="text-emerald-500" /> : <Copy size={12} />}
         {copied ? "COPIED" : "COPY CODE"}
      </button>
   );
};

export const AIChatSidebar: React.FC = () => {
   const { isAuthenticated } = useAuth();
   const cvData = useCVStore((s: CVStore) => s.cvData);
   const setCVData = useCVStore((s: CVStore) => s.setCVData);
   const aiPrompt = useCVStore((s: CVStore) => s.aiPrompt);
   const setAIPrompt = useCVStore((s: CVStore) => s.setAIPrompt);

   const [messages, setMessages] = useState<Message[]>([]);
   const [activeThreadId, setActiveThreadId] = useState<string>("");
   const [input, setInput] = useState("");
   const [isLoading, setIsLoading] = useState(false);
   const [sidebarOpen, setSidebarOpen] = useState(false);
   const [history, setHistory] = useState<Array<{ id: string; title: string }>>([]);
   const [showAuthModal, setShowAuthModal] = useState(false);
   const [guestCount, setGuestCount] = useState(0);
   const [newChatWarning, setNewChatWarning] = useState(false);
   const [isLoadingHistory, setIsLoadingHistory] = useState(false);

   const messagesEndRef = useRef<HTMLDivElement>(null);
   const textareaRef = useRef<HTMLTextAreaElement>(null);

   const getGuestCount = useCallback((): number => {
      if (typeof window === "undefined") return 0;
      try {
         const stored = localStorage.getItem(STORAGE_KEY);
         if (!stored) return 0;
         const data = JSON.parse(stored);
         if (data.date !== new Date().toDateString()) {
            localStorage.removeItem(STORAGE_KEY);
            return 0;
         }
         return data.count || 0;
      } catch { return 0; }
   }, []);

   const incrementGuestCount = useCallback((): number => {
      if (typeof window === "undefined") return 0;
      const count = getGuestCount() + 1;
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ count, date: new Date().toDateString() }));
      return count;
   }, [getGuestCount]);

   const loadHistory = useCallback(async () => {
      if (!isAuthenticated) return;
      setIsLoadingHistory(true);
      try {
         const res = await axios.get("ai-chat/threads");
         setHistory(res.data || []);
      } catch (e) {
         console.error("History fail", e);
      } finally {
         setIsLoadingHistory(false);
      }
   }, [isAuthenticated]);

   const loadThread = async (id: string) => {
      if (isLoading) return;
      setActiveThreadId(id);
      setIsLoading(true);
      try {
         const res = await axios.get(`ai-chat/thread/${id}`);
         setMessages(res.data || []);
         setSidebarOpen(false);
      } catch (e) {
         console.error("Thread fail", e);
      } finally {
         setIsLoading(false);
      }
   };

   const deleteThread = async (id: string, e: React.MouseEvent) => {
      e.stopPropagation();
      try {
         await axios.delete(`ai-chat/thread/${id}`);
         if (activeThreadId === id) {
            setMessages([]);
            setActiveThreadId("");
         }
         loadHistory();
      } catch (e) { console.error("Del fail", e); }
   };

   const startNewChat = () => {
      setMessages([]);
      setActiveThreadId("");
      setNewChatWarning(false);
      setInput("");
   };

   const handleSendMessage = useCallback(
      async (manualInput?: string) => {
         const textToSend = manualInput || input;
         if (!textToSend.trim() || isLoading) return;

         if (!isAuthenticated && guestCount >= FREE_MESSAGE_LIMIT) {
            setShowAuthModal(true);
            return;
         }

         const userMessage: Message = { role: "user", content: textToSend };
         setMessages((prev) => [...prev, userMessage]);
         if (!manualInput) setInput("");
         setIsLoading(true);

         try {
            const res = await axios.post("ai-chat/message", {
               thread_id: activeThreadId || null,
               message: textToSend,
               cv_context: cvData,
            });

            const data: ChatResponse = res.data;
            if (data.cv_update) setCVData(data.cv_update);
            setMessages((prev) => [...prev, { role: "assistant", content: data.content }]);
            if (data.thread_id && !activeThreadId) {
               setActiveThreadId(data.thread_id);
               loadHistory();
            }
            if (!isAuthenticated) setGuestCount(incrementGuestCount());
         } catch (err: any) {
            const errorMsg = err.response?.data?.detail || "AI had a small hiccup. Please try again.";
            setMessages((prev) => [...prev, { role: "system", content: errorMsg }]);
         } finally {
            setIsLoading(false);
         }
      },
      [activeThreadId, cvData, guestCount, input, isAuthenticated, isLoading, incrementGuestCount, loadHistory, setCVData]
   );

   useEffect(() => {
      if (aiPrompt) {
         handleSendMessage(aiPrompt);
         setAIPrompt(null);
      }
   }, [aiPrompt, handleSendMessage, setAIPrompt]);

   useEffect(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
   }, [messages]);

   useEffect(() => { setGuestCount(getGuestCount()); }, [getGuestCount]);
   useEffect(() => { loadHistory(); }, [loadHistory]);

   const QUICK_PROMPTS = [
      { label: "Optimize my summary for executive roles", icon: PenTool, accent: "border-emerald-300 text-emerald-600 bg-emerald-50" },
      { label: "Tailor experience for Tech Lead position", icon: Target, accent: "border-blue-300 text-blue-600 bg-blue-50" },
      { label: "ATS Keyword Scan & Gap Analysis", icon: Shield, accent: "border-violet-300 text-violet-600 bg-violet-50" },
      { label: "Review & Polish with Action Verbs", icon: Zap, accent: "border-amber-300 text-amber-600 bg-amber-50" },
   ];

   return (
      <div className="flex-1 flex flex-col h-full bg-slate-50 relative overflow-hidden font-sans">
         <SEO title="AI Career Assistant" description="Talk to our personal AI assistant for professional growth." canonical="/ai-career-strategist" />

         {/* Sidebar History Overlay */}
         <AnimatePresence>
            {sidebarOpen && (
               <>
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSidebarOpen(false)} className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm z-[60]" />
                  <motion.div initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }} className="absolute inset-y-0 left-0 w-80 bg-white border-r border-slate-100 z-[70] shadow-2xl flex flex-col">
                     <div className="p-6 border-b border-slate-50 flex items-center justify-between">
                        <div>
                           <h3 className="font-black text-slate-900 text-sm uppercase tracking-widest leading-none">History</h3>
                           <p className="text-[10px] font-bold text-slate-400 mt-1 italic uppercase tracking-widest">Saved Strategy Sessions</p>
                        </div>
                        <button onClick={() => setSidebarOpen(false)} className="p-2 rounded-xl hover:bg-slate-50 text-slate-400 transition-colors"><PanelLeftClose size={18} /></button>
                     </div>
                     <div className="flex-1 overflow-y-auto p-4 space-y-2">
                        <button onClick={() => { startNewChat(); setSidebarOpen(false); }} className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl border-2 border-dashed border-slate-100 text-slate-500 hover:border-emerald-400 hover:text-emerald-700 transition-all font-black text-[11px] uppercase tracking-widest mb-4 group ring-emerald-500/10 hover:ring-8">
                           <div className="w-8 h-8 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-emerald-50 group-hover:text-emerald-600 transition-colors"><Plus size={16} /></div>
                           NEW SESSION
                        </button>
                        {isLoadingHistory ? (
                           <div className="flex flex-col items-center justify-center h-40 gap-4 opacity-30"><Loader2 className="animate-spin" size={24} /><span className="text-[10px] font-black uppercase tracking-widest">Syncing with cloud</span></div>
                        ) : history.length === 0 ? (
                           <div className="text-center py-10 px-4"><MessageSquare size={32} className="mx-auto text-slate-200 mb-3" /><p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest leading-relaxed">No history found.<br/>Start a session to save.</p></div>
                        ) : history.map(t => (
                           <button key={t.id} onClick={() => loadThread(t.id)} className={cn("w-full group flex items-center justify-between gap-3 px-4 py-3 rounded-2xl text-left transition-all relative border-2", activeThreadId === t.id ? "bg-slate-900 border-slate-900 text-white shadow-xl" : "bg-white border-transparent hover:border-slate-100 text-slate-700 shadow-sm")}>
                              <span className="truncate text-[12px] font-bold flex-1 pr-6">{t.title || "Untitled Session"}</span>
                              <Trash2 onClick={(e) => deleteThread(t.id, e)} size={14} className={cn("absolute right-4 transition-all opacity-0 group-hover:opacity-100", activeThreadId === t.id ? "text-slate-400 hover:text-white" : "text-slate-300 hover:text-red-500")} />
                           </button>
                        ))}
                     </div>
                     <div className="p-6 border-t border-slate-50 bg-slate-50/50">
                        <div className="flex items-center gap-3 bg-white p-3 rounded-2xl border border-slate-100 shadow-sm">
                           <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600"><Shield size={14} /></div>
                           <div className="flex-1"><p className="text-[10px] font-black text-slate-900 leading-none">Privacy Lock</p><p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mt-1">E2E ENCRYPTED</p></div>
                        </div>
                     </div>
                  </motion.div>
               </>
            )}
         </AnimatePresence>

         {/* Clean Header */}
         <div className="flex items-center justify-between bg-white border-b border-slate-200 px-6 py-4 z-40 shrink-0 sticky top-0 shadow-sm">
            <div className="flex items-center gap-4">
               <button onClick={() => setSidebarOpen(true)} className="p-2 -ml-2 rounded-xl text-slate-400 hover:text-slate-900 transition-all border border-transparent active:scale-95"><PanelLeftOpen size={20} /></button>
               <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-[14px] bg-slate-900 text-white shadow-lg shadow-slate-200">
                     {isLoading ? <Loader2 size={18} className="animate-spin text-emerald-400" /> : <Sparkles size={18} className="text-emerald-400" />}
                  </div>
                  <div>
                     <h2 className="text-[14px] font-black text-slate-900 tracking-tight leading-none uppercase tracking-widest">Career Strategist</h2>
                     <p className="text-[9px] font-bold text-emerald-600 mt-1.5 uppercase tracking-widest">Neural Engine Ready</p>
                  </div>
               </div>
            </div>

            <div className="flex items-center gap-3">
               {!isAuthenticated && (
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-100 hidden sm:block">
                     {FREE_MESSAGE_LIMIT - guestCount} LEFT
                  </span>
               )}
               <button onClick={() => setNewChatWarning(true)} className="p-2.5 rounded-xl text-slate-300 hover:text-red-500 hover:bg-red-50 transition-all" title="Clear Chat"><Trash2 size={20} /></button>
            </div>
         </div>

         {/* Minimalist Empty State */}
         <div className="flex-1 overflow-y-auto px-8 py-12 space-y-12 scroll-smooth">
            {messages.length === 0 && (
               <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="max-w-md mx-auto text-center pt-20">
                  <div className="w-20 h-20 rounded-[32px] bg-slate-900 flex items-center justify-center text-emerald-400 mx-auto mb-10 shadow-2xl shadow-emerald-500/10 border border-slate-800 relative group">
                     <div className="absolute inset-0 rounded-[32px] bg-emerald-400/20 animate-ping group-hover:block" />
                     <Bot size={40} className="relative z-10" />
                  </div>
                  <h2 className="text-[32px] font-black text-slate-900 tracking-tighter leading-none mb-4">
                     What shall we <span className="text-emerald-600 italic">build</span> today?
                  </h2>
                  <p className="text-[14px] text-slate-400 font-bold uppercase tracking-[0.3em] opacity-80 leading-7 max-w-[280px] mx-auto">
                     Your professional narrative, refined by intelligence.
                  </p>
               </motion.div>
            )}

            {messages.map((msg, i) => (
               <motion.div key={i} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className={cn("flex", msg.role === "user" ? "justify-end" : "justify-start")}>
                  <div className={cn("max-w-[82%] relative group", msg.role === "user" ? "flex flex-col items-end" : "flex gap-4")}>
                     {msg.role !== "user" && (
                        <div className="w-9 h-9 rounded-xl bg-slate-900 flex items-center justify-center text-white shrink-0 shadow-lg shadow-slate-200 mt-1">
                           {msg.role === "assistant" ? <Sparkles size={16} className="text-emerald-400" /> : <AlertCircle size={16} className="text-red-400" />}
                        </div>
                     )}
                     <div className={cn("px-6 py-4 rounded-[22px] text-[14px] leading-relaxed font-medium transition-all shadow-sm border", msg.role === "user" ? "bg-slate-900 text-white rounded-tr-none shadow-md border-slate-900" : msg.role === "assistant" ? "bg-white text-slate-700 border-slate-100 rounded-tl-none" : "bg-red-50 text-red-600 border-red-100 italic")}>
                        <Suspense fallback={<div className="flex items-center gap-2 text-slate-400"><Loader2 size={12} className="animate-spin" />Syncing content...</div>}>
                           <div className="prose prose-sm max-w-none text-inherit prose-p:leading-relaxed prose-pre:bg-slate-900 prose-pre:border prose-pre:border-slate-800 prose-headings:text-slate-900 prose-a:text-emerald-600 prose-strong:text-inherit">
                              <ReactMarkdown remarkPlugins={[remarkGfm as any]}>{msg.content}</ReactMarkdown>
                           </div>
                        </Suspense>
                        {msg.role === "assistant" && <CopyButton text={msg.content} />}
                     </div>
                  </div>
               </motion.div>
            ))}

            {isLoading && (
               <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start gap-4">
                  <div className="w-9 h-9 rounded-xl bg-slate-900 flex items-center justify-center shadow-lg shadow-slate-200">
                     <Loader2 size={16} className="animate-spin text-emerald-400" />
                  </div>
                  <div className="bg-white border border-slate-100 rounded-[22px] rounded-tl-none px-6 py-4 shadow-sm flex items-center gap-3">
                     <div className="flex gap-1.5">
                        <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
                        <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
                        <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce" />
                     </div>
                     <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Synthesizing</span>
                  </div>
               </motion.div>
            )}
            <div ref={messagesEndRef} className="h-2" />
         </div>

         {/* Creative Minimalist Input Area */}
         <div className="p-6 bg-white border-t border-slate-100 shrink-0 relative">
            <div className="max-w-3xl mx-auto flex flex-col gap-4">
               {/* Magic Shortcuts (Minimalist) */}
               <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-1">
                  {QUICK_PROMPTS.map((p) => (
                     <button
                        key={p.label}
                        onClick={() => handleSendMessage(p.label)}
                        className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-white border border-slate-100 shadow-sm hover:border-emerald-200 hover:shadow-md transition-all active:scale-95 group shrink-0"
                     >
                        <p.icon size={13} className="text-emerald-500 group-hover:rotate-12 transition-transform" />
                        <span className="text-[11px] font-black tracking-widest text-slate-900 uppercase">
                           {p.label.split(' ').slice(0, 2).join(' ')}
                        </span>
                     </button>
                  ))}
               </div>

               <div className="relative group">
                  <textarea
                     ref={textareaRef}
                     value={input}
                     onChange={(e) => setInput(e.target.value)}
                     onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && (e.preventDefault(), handleSendMessage())}
                     placeholder="How shall we refine your story?"
                     rows={1}
                     className="w-full pl-6 pr-14 py-5 bg-slate-50 border-2 border-slate-100 rounded-[28px] text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-emerald-500/20 focus:ring-8 focus:ring-emerald-500/5 transition-all shadow-inner"
                  />
                  <button
                     onClick={() => handleSendMessage()}
                     disabled={!input.trim() || isLoading}
                     className="absolute right-2 top-2 bottom-2 w-12 bg-slate-900 text-white rounded-[20px] flex items-center justify-center hover:bg-emerald-600 transition-all active:scale-90 disabled:opacity-20 disabled:grayscale shadow-lg shadow-slate-200"
                  >
                     {isLoading ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} />}
                  </button>
               </div>
            </div>
         </div>

         {/* Modals & Warnings */}
         <AuthPromptModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} title="Intelligence Limit Reached" description={`Guests can run ${FREE_MESSAGE_LIMIT} strategy sessions per day. Sign in to unlock full cloud history and infinite AI CV updates.`} />

         <AnimatePresence>
            {newChatWarning && (
               <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/10 backdrop-blur-md">
                  <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }} className="bg-white rounded-[32px] p-8 shadow-2xl border border-slate-100 w-full max-w-sm text-center">
                     <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center text-red-500 mx-auto mb-6"><Trash2 size={28} /></div>
                     <h4 className="text-xl font-black text-slate-900 tracking-tight leading-none uppercase tracking-widest">Wipe Session?</h4>
                     <p className="mt-4 text-sm text-slate-500 font-medium leading-relaxed">This will permanently clear the current neural context. Your main CV data is safe.</p>
                     <div className="flex flex-col gap-3 mt-8">
                        <button onClick={startNewChat} className="w-full py-4 bg-red-500 text-white rounded-2xl font-black text-[13px] uppercase tracking-widest hover:bg-red-600 transition-all shadow-lg shadow-red-200 active:scale-95">Purge Session</button>
                        <button onClick={() => setNewChatWarning(false)} className="w-full py-4 bg-slate-100 text-slate-600 rounded-2xl font-black text-[11px] uppercase tracking-widest hover:bg-slate-200 transition-all">Keep Session</button>
                     </div>
                  </motion.div>
               </div>
            )}
         </AnimatePresence>
      </div>
   );
};