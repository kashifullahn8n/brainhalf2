import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import SEO from '../components/SEO';
import FAQ from '../components/FAQ';
import {
  Bot, FileText, LayoutTemplate, Library,
  Shield, ArrowRight, Zap, Lock, Star, Check, Sparkles,
  Users, CreditCard, ChevronRight, MessageSquare, Briefcase,
  ShieldCheck, CheckCircle2, Award, Terminal, ZapOff, Fingerprint, Search, Brain
} from 'lucide-react';
import { cn } from '../lib/utils';
import { analytics } from '../lib/analytics';

/* ─── tool data ─── */
const TOOLS = [
  {
    icon: Bot,
    title: 'AI Assistant',
    desc: 'Chat your way to a perfect CV with real-time AI guidance and suggestions.',
    path: '/cv-builder/edit',
    color: 'emerald',
    gradient: 'from-emerald-500 to-teal-600',
    size: 'large', // bento hint
  },
  {
    icon: FileText,
    title: 'CV Builder',
    desc: '8+ ATS-optimized templates. Customize and export to PDF instantly.',
    path: '/cv-builder',
    color: 'blue',
    gradient: 'from-blue-500 to-indigo-600',
    size: 'medium',
  },
  {
    icon: LayoutTemplate,
    title: 'Data Extractor',
    desc: 'Parse any PDF or image into structured, editable data with AI-powered OCR.',
    path: '/extractor',
    color: 'violet',
    gradient: 'from-violet-500 to-purple-600',
  },
  {
    icon: Library,
    title: 'PDF Merger',
    desc: 'Combine multiple PDFs into one clean, organized document effortlessly.',
    path: '/pdf-merger',
    color: 'orange',
    gradient: 'from-orange-500 to-amber-600',
  },
  {
    icon: Shield,
    title: 'PII Redactor',
    desc: 'Permanently erase hidden sensitive data (like metadata, hidden text, and author tags) so it can never be recovered.',
    path: '/redaction-tool',
    color: 'rose',
    gradient: 'from-rose-500 to-red-600',
  },
  {
    icon: Search,
    title: 'Doc to PDF',
    desc: 'Convert Word, PowerPoint and other documents to professional PDFs.',
    path: '/document-to-pdf',
    color: 'cyan',
    gradient: 'from-cyan-500 to-blue-600',
  },
  {
    icon: Brain,
    title: 'AI Doc Intelligence',
    desc: 'Upload any document — get instant AI summaries, insights, Q&A, and translation.',
    path: '/ai-document-intelligence',
    color: 'lime',
    gradient: 'from-lime-500 to-emerald-600',
  },
];

const COLOR_MAP: Record<string, { bg: string; text: string; border: string; hoverBorder: string; iconBg: string }> = {
  emerald: { bg: 'bg-emerald-50/50', text: 'text-emerald-600', border: 'border-emerald-100', hoverBorder: 'hover:border-emerald-200', iconBg: 'bg-emerald-500/10' },
  blue: { bg: 'bg-blue-50/50', text: 'text-blue-600', border: 'border-blue-100', hoverBorder: 'hover:border-blue-200', iconBg: 'bg-blue-500/10' },
  violet: { bg: 'bg-violet-50/50', text: 'text-violet-600', border: 'border-violet-100', hoverBorder: 'hover:border-violet-200', iconBg: 'bg-violet-500/10' },
  orange: { bg: 'bg-orange-50/50', text: 'text-orange-600', border: 'border-orange-100', hoverBorder: 'hover:border-orange-200', iconBg: 'bg-orange-500/10' },
  rose: { bg: 'bg-rose-50/50', text: 'text-rose-600', border: 'border-rose-100', hoverBorder: 'hover:border-rose-200', iconBg: 'bg-rose-500/10' },
  cyan: { bg: 'bg-cyan-50/50', text: 'text-cyan-600', border: 'border-cyan-100', hoverBorder: 'hover:border-cyan-200', iconBg: 'bg-cyan-500/10' },
  lime: { bg: 'bg-lime-50/50', text: 'text-lime-600', border: 'border-lime-100', hoverBorder: 'hover:border-lime-200', iconBg: 'bg-lime-500/10' },
};

/* ─── animated counter ─── */
const Counter: React.FC<{ to: number; suffix?: string; duration?: number }> = ({
  to, suffix = '', duration = 1800,
}) => {
  const [val, setVal] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const runAnimation = () => {
      started.current = true;
      const start = performance.now();
      const tick = (now: number) => {
        const p = Math.min((now - start) / duration, 1);
        const ease = 1 - Math.pow(1 - p, 3);
        setVal(Math.round(ease * to));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };

    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !started.current) runAnimation();
    });
    if (ref.current) obs.observe(ref.current);

    // Fallback: guarantee counters show correct values even if
    // IntersectionObserver never fires (mobile, prerendering, etc.)
    const fallback = setTimeout(() => {
      if (!started.current) runAnimation();
    }, 3000);

    return () => { obs.disconnect(); clearTimeout(fallback); };
  }, [to, duration]);

  return <span ref={ref}>{val}{suffix}</span>;
};

/* ─── animation helpers ─── */
const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] as any },
});

/* ─── kinetic text ─── */
const KineticHeading: React.FC<{ text: string; className?: string }> = ({ text, className }) => {
  const words = text.split(' ');
  return (
    <h1 className={cn("overflow-hidden", className)}>
      {words.map((word, i) => (
        <motion.span
          key={i}
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 + i * 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="inline-block mr-4 last:mr-0"
        >
          {word === "Career" ? (
            <span className="gradient-text">{word}</span>
          ) : word}
        </motion.span>
      ))}
    </h1>
  );
};

/* ─── hero rotating labels ─── */
const HERO_LABELS = ['AI-Powered', 'ATS-Ready', 'Privacy-First'];

/* ─── main ─── */
const Landing: React.FC = () => {
  const navigate = useNavigate();
  const [heroLabelIdx, setHeroLabelIdx] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setHeroLabelIdx(i => (i + 1) % HERO_LABELS.length), 3000);
    return () => clearInterval(id);
  }, []);
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"]
  });

  const y1 = useTransform(scrollYProgress, [0, 1], [0, 200]);
  const y2 = useTransform(scrollYProgress, [0, 1], [0, -150]);
  const rotate = useTransform(scrollYProgress, [0, 1], [0, 10]);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);

  const faqs = [
    {
      q: "Is Brain Half really free?",
      a: "Yes! Brain Half offers a generous free tier for all core features. Guests can process up to 2 documents per tool. Creating a free account unlocks unlimited processing for most tools and allows you to save your CV drafts."
    },
    {
      q: "Is my data secure?",
      a: "Absolutely. We use industry-standard encryption and privacy-first practices. Your documents are processed securely in ephemeral memory and are never stored on our servers unless you explicitly choose to save a CV draft to your account."
    },
    {
      q: "How does the AI CV builder work?",
      a: "Our AI analyzes your input to suggest impactful bullet points, optimize for ATS (Applicant Tracking Systems), and ensure professional formatting. It uses advanced LLMs to help you articulate your achievements with precision."
    },
    {
      q: "What is the benefit of signing up?",
      a: "Registered users get unlimited access to the PDF Merger, Redactor, and Converter. You can also save multiple CV drafts, access your chat history with the AI Assistant, and view career analytics in your personal dashboard."
    },
    {
      q: "Can I use Brain Half on mobile?",
      a: "Yes, Brain Half is fully responsive and optimized for all devices. You can build your CV or redact a document directly from your smartphone or tablet."
    },
    {
      q: "How accurate is the Data Extractor?",
      a: "Our AI-powered OCR achieves 95%+ accuracy on standard invoices and documents. You can also provide a custom schema to ensure the data is structured exactly how you need it."
    }
  ];

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqs.map(f => ({
      "@type": "Question",
      "name": f.q,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": f.a
      }
    }))
  };

  return (
    <div className="min-h-screen text-slate-900 bg-slate-50 selection:bg-emerald-100 selection:text-emerald-900 overflow-x-hidden">
      <SEO
        title="AI Career Productivity Suite"
        description="Brain Half is an AI-powered platform for career success. Build ATS-ready resumes, redact sensitive PDF data, and extract document insights instantly. Premium tools, free."
        structuredData={structuredData}
      />

      {/* Modern Background */}
      <div className="fixed inset-0 pointer-events-none z-0 mesh-gradient" />
      <div className="fixed inset-0 pointer-events-none z-0 opacity-[0.03]" style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3Base-filter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
      }} />

      <div className="relative z-10">
        {/* ═══ HERO ═══ */}
        <section ref={heroRef} className="relative min-h-[90vh] flex items-center justify-center px-6 overflow-hidden pt-20">
          <div className="max-w-7xl mx-auto w-full grid lg:grid-cols-2 gap-12 items-center">
            <div className="relative z-20 text-center lg:text-left">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-50/80 backdrop-blur-md border border-emerald-100/50 mb-8"
              >
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[10px] font-black text-emerald-700 uppercase tracking-[0.2em]">Next-Gen Career Intelligence</span>
              </motion.div>

              <KineticHeading
                text="Master Your Career Path"
                className="text-6xl sm:text-7xl md:text-8xl font-black leading-[0.9] tracking-tighter mb-8 text-slate-900"
              />

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="text-xl text-slate-500 font-medium max-w-xl mx-auto lg:mx-0 leading-relaxed mb-12 text-balance"
              >
                The professional suite that transforms your career. Build high-impact CVs,
                extract document insights, and secure your identity with elite AI tools.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
                className="flex flex-wrap items-center justify-center lg:justify-start gap-5"
              >
                <button
                  onClick={() => navigate('/cv-builder/edit')}
                  className="group relative px-10 py-5 bg-slate-900 text-white font-black rounded-2xl shadow-2xl shadow-slate-200 hover:bg-black transition-all active:scale-[0.95] overflow-hidden"
                >
                  <div className="relative z-10 flex items-center gap-3">
                    Start Building Free
                    <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                  </div>
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-emerald-500 to-teal-500 opacity-0 group-hover:opacity-100 transition-opacity"
                  />
                </button>
                <button
                  onClick={() => navigate('/cv-builder')}
                  className="px-10 py-5 bg-white/40 backdrop-blur-xl border border-slate-200 text-slate-900 font-black rounded-2xl hover:bg-white hover:border-slate-300 transition-all active:scale-[0.95]"
                >
                  Explore Templates
                </button>
              </motion.div>

                <div className="flex justify-center lg:justify-start items-center gap-4 mb-8">
                  <div className="flex -space-x-3">
                    {[1, 2, 3, 4].map((i) => (
                      <div key={i} className="w-10 h-10 rounded-full border-2 border-white bg-slate-200 overflow-hidden">
                        <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${i}&backgroundColor=e2e8f0`} alt="User avatar" />
                      </div>
                    ))}
                    <div className="w-10 h-10 rounded-full border-2 border-white bg-emerald-100 flex items-center justify-center text-emerald-700 text-xs font-black">
                      5k+
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center gap-1 text-amber-500">
                      {[1, 2, 3, 4, 5].map((i) => <Star key={i} size={14} fill="currentColor" />)}
                    </div>
                    <div className="text-[11px] font-bold text-slate-500 mt-1 uppercase tracking-widest">
                      Trusted by Professionals
                    </div>
                  </div>
                </div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.2 }}
                className="mt-8 flex items-center justify-center lg:justify-start gap-8 opacity-40 grayscale"
              >
                <div className="flex items-center gap-2 font-black text-[10px] uppercase tracking-widest text-slate-400">
                   <ShieldCheck size={16} /> Enterprise Secured
                </div>
                <div className="flex items-center gap-2 font-black text-[10px] uppercase tracking-widest text-slate-400">
                   <Fingerprint size={16} /> Privacy Certified
                </div>
              </motion.div>
            </div>

            {/* Kinetic Hero Visual */}
            <motion.div
              style={{ y: y2, rotate, opacity }}
              className="relative hidden lg:block"
            >
              <div className="relative w-full aspect-square">
                {/* 3D Glass Layer 1 */}
                <motion.div
                  animate={{
                    y: [0, -20, 0],
                    rotateY: [-5, 5, -5]
                  }}
                  transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute top-[10%] left-[10%] w-[80%] h-[80%] bento-card p-10 flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-600">
                      <FileText size={28} />
                    </div>
                    <div className="px-4 py-2 rounded-xl bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      <AnimatePresence mode="wait">
                        <motion.span
                          key={HERO_LABELS[heroLabelIdx]}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                          transition={{ duration: 0.3 }}
                        >
                          {HERO_LABELS[heroLabelIdx]}
                        </motion.span>
                      </AnimatePresence>
                    </div>
                  </div>
                  <div className="space-y-6">
                    <div className="h-4 w-full bg-slate-100/50 rounded-full" />
                    <div className="h-4 w-[85%] bg-slate-100/50 rounded-full" />
                    <div className="h-4 w-[90%] bg-slate-100/50 rounded-full" />
                    <div className="flex gap-3">
                      <div className="h-8 w-24 bg-emerald-500/20 rounded-lg" />
                      <div className="h-8 w-32 bg-blue-500/20 rounded-lg" />
                    </div>
                  </div>
                </motion.div>

                {/* AI Pulse Node */}
                <motion.div
                  animate={{ scale: [1, 1.1, 1], opacity: [0.5, 0.8, 0.5] }}
                  transition={{ duration: 4, repeat: Infinity }}
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-emerald-400/20 rounded-full blur-[80px]"
                />

                {/* Floating Micro-Card */}
                <motion.div
                  animate={{ y: [0, 40, 0], x: [0, 20, 0] }}
                  transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                  className="absolute bottom-[15%] right-[5%] w-[45%] h-[35%] bg-white/60 backdrop-blur-3xl rounded-3xl border border-white shadow-2xl p-6 z-30"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center text-white">
                      <Zap size={16} />
                    </div>
                    <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Career Score</span>
                  </div>
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-slate-400">ATS Match</span>
                      <span className="text-[10px] font-black text-emerald-600">94%</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: '94%' }}
                        transition={{ duration: 2, delay: 2, ease: 'easeOut' }}
                        className="h-full bg-gradient-to-r from-emerald-400 to-emerald-600 rounded-full"
                      />
                    </div>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* ═══ BENTO TOOLS GRID ═══ */}
        <section className="px-6 py-32 max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-20">
            <div>
              <motion.div {...fadeUp(0)} className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest mb-6">
                 Professional Toolkit
              </motion.div>
              <motion.h2 {...fadeUp(0.1)} className="text-4xl sm:text-6xl font-black text-slate-900 tracking-tighter">
                Supercharge Your <br />
                <span className="text-emerald-600">Workflow.</span>
              </motion.h2>
            </div>
            <motion.p {...fadeUp(0.2)} className="text-lg text-slate-500 font-medium max-w-md">
              A curated suite of high-performance tools designed to automate the heavy lifting of career management.
            </motion.p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-6 gap-6 auto-rows-[280px]">
            {TOOLS.map((tool, i) => {
              const Icon = tool.icon;
              const colors = COLOR_MAP[tool.color];
              const isLarge = tool.size === 'large';
              const isMedium = tool.size === 'medium';

              return (
                <motion.div
                  key={tool.title}
                  {...fadeUp(i * 0.1)}
                  onClick={() => navigate(tool.path)}
                  className={cn(
                    "bento-card group p-10 cursor-pointer flex flex-col justify-between",
                    isLarge ? "md:col-span-2 md:row-span-2 lg:col-span-3 lg:row-span-2" : "",
                    isMedium ? "md:col-span-2 lg:col-span-3" : "md:col-span-2 lg:col-span-2"
                  )}
                  onMouseMove={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    e.currentTarget.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
                    e.currentTarget.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
                  }}
                >
                  <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-br from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                  <div className="relative z-10">
                    <div className={cn(
                      "w-16 h-16 rounded-[1.5rem] flex items-center justify-center mb-8 transition-all duration-500 group-hover:scale-110 group-hover:rotate-6",
                      colors.iconBg,
                      colors.text
                    )}>
                      <Icon size={isLarge ? 32 : 28} />
                    </div>
                    <h3 className={cn(
                      "font-black text-slate-900 tracking-tighter mb-4",
                      isLarge ? "text-4xl" : "text-2xl"
                    )}>
                      {tool.title}
                    </h3>
                    <p className={cn(
                      "font-medium text-slate-500 leading-relaxed",
                      isLarge ? "text-lg max-w-xs" : "text-sm"
                    )}>
                      {tool.desc}
                    </p>
                  </div>

                  <div className={cn(
                    "mt-8 flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] transition-all",
                    colors.text
                  )}>
                    Open {tool.title} <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* ═══ KINETIC PREVIEW ═══ */}
        <section className="px-6 py-32 bg-slate-900 relative overflow-hidden">
          <div className="absolute inset-0 mesh-gradient opacity-20" />
          <div className="max-w-7xl mx-auto relative z-10">
            <div className="grid lg:grid-cols-2 gap-20 items-center">
              <div>
                <motion.div {...fadeUp(0)} className="w-16 h-16 rounded-3xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 mb-8 border border-emerald-500/20">
                  <Bot size={32} />
                </motion.div>
                <motion.h2 {...fadeUp(0.1)} className="text-4xl sm:text-6xl font-black text-white tracking-tighter mb-8">
                  Conversational <br />
                  <span className="gradient-text">Excellence.</span>
                </motion.h2>
                <motion.p {...fadeUp(0.2)} className="text-xl text-slate-400 font-medium leading-relaxed mb-12 text-balance">
                  Stop wrestling with formatting. Our AI assistant acts as your personal career strategist,
                  turning your experience into a compelling professional narrative.
                </motion.p>

                <div className="grid sm:grid-cols-2 gap-8">
                  {[
                    { icon: <Zap className="text-emerald-400" />, t: "Instant Refinement", d: "Turn basic bullet points into high-impact achievements." },
                    { icon: <ShieldCheck className="text-blue-400" />, t: "ATS-Proofed", d: "Automatically optimize your content for modern recruitment software." },
                  ].map((f, i) => (
                    <motion.div key={i} {...fadeUp(0.3 + i * 0.1)} className="space-y-3">
                      <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center">
                        {f.icon}
                      </div>
                      <h4 className="text-white font-black text-sm uppercase tracking-widest">{f.t}</h4>
                      <p className="text-xs text-slate-500 leading-relaxed font-medium">{f.d}</p>
                    </motion.div>
                  ))}
                </div>
              </div>

              <motion.div
                {...fadeUp(0.4)}
                className="relative"
              >
                <div className="absolute -inset-4 bg-emerald-500/20 blur-[100px] rounded-full" />
                <div className="relative bg-slate-800/40 backdrop-blur-3xl border border-white/10 rounded-[3rem] overflow-hidden shadow-3xl">
                  {/* Header */}
                  <div className="px-8 py-5 bg-white/5 border-b border-white/10 flex items-center justify-between">
                    <div className="flex gap-2">
                      <div className="w-3 h-3 rounded-full bg-red-500/50" />
                      <div className="w-3 h-3 rounded-full bg-amber-500/50" />
                      <div className="w-3 h-3 rounded-full bg-emerald-500/50" />
                    </div>
                    <div className="px-3 py-1 rounded-lg bg-white/5 text-[9px] font-black text-slate-500 uppercase tracking-widest font-mono">
                      Brainhalf Assistant
                    </div>
                  </div>

                  {/* Chat Content */}
                  <div className="p-10 space-y-8">
                    <div className="flex justify-end">
                      <motion.div
                        initial={{ opacity: 0, scale: 0.9, x: 20 }}
                        whileInView={{ opacity: 1, scale: 1, x: 0 }}
                        className="bg-emerald-500 text-white p-5 rounded-3xl rounded-tr-none text-sm font-bold shadow-2xl shadow-emerald-500/20 max-w-[80%]"
                      >
                        How can I make my sales manager role sound more impressive?
                      </motion.div>
                    </div>

                    <div className="flex justify-start">
                      <motion.div
                        initial={{ opacity: 0, scale: 0.9, x: -20 }}
                        whileInView={{ opacity: 1, scale: 1, x: 0 }}
                        transition={{ delay: 1 }}
                        className="bg-white/10 border border-white/5 text-slate-300 p-6 rounded-3xl rounded-tl-none text-sm font-medium max-w-[90%]"
                      >
                        <div className="flex items-center gap-2 text-emerald-400 font-black text-[10px] uppercase tracking-widest mb-4">
                          <Sparkles size={12} /> AI Suggestion
                        </div>
                        <p className="mb-4 text-slate-400">Instead of "Managed sales team", let's use:</p>
                        <div className="p-4 bg-black/30 rounded-2xl border border-white/5 font-bold italic text-white leading-relaxed">
                          "Orchestrated a cross-functional sales squad of 12, driving a 34% surge in annual recurring revenue and smashing quarterly targets by $2.1M."
                        </div>
                      </motion.div>
                    </div>

                    <div className="flex justify-end">
                      <motion.div
                        initial={{ opacity: 0, scale: 0.9, x: 20 }}
                        whileInView={{ opacity: 1, scale: 1, x: 0 }}
                        transition={{ delay: 2 }}
                        className="bg-emerald-500 text-white px-6 py-3 rounded-full text-xs font-black uppercase tracking-widest shadow-xl shadow-emerald-500/20"
                      >
                        Update My CV
                      </motion.div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* ═══ PREMIUM PLANS ═══ */}
        <section className="px-6 py-32 max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <motion.div {...fadeUp(0)} className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-black uppercase tracking-widest mb-6 border border-emerald-100">
               No Hidden Fees
            </motion.div>
            <motion.h2 {...fadeUp(0.1)} className="text-4xl sm:text-6xl font-black text-slate-900 tracking-tighter mb-6">
              Elite Access. <span className="text-emerald-600">Zero Cost.</span>
            </motion.h2>
            <motion.p {...fadeUp(0.2)} className="text-lg text-slate-500 font-medium max-w-xl mx-auto">
              We're building the future of career productivity. Experience the full power of our suite during our early access phase.
            </motion.p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                tier: 'Guest',
                price: '$0',
                period: 'Always Free',
                desc: 'Quick tools for immediate needs.',
                features: ['Process 2 files per tool', 'Access all 8 templates', 'No account required', 'Secure browser processing'],
                cta: 'Start Now',
                popular: false
              },
              {
                tier: 'Professional',
                price: '$0',
                period: 'Early Access',
                desc: 'Full access for career builders.',
                features: ['Unlimited tool usage', 'Save & edit CV drafts', 'Full AI Assistant access', 'CV Library storage', 'Priority processing'],
                cta: 'Sign Up Free',
                popular: true
              },
              {
                tier: 'Enterprise',
                price: 'Custom',
                period: '',
                desc: 'Scalable document workflows.',
                features: ['Bulk data extraction', 'Custom schema building', 'Team collaboration', 'API Access', 'Dedicated support'],
                cta: 'Contact Sales',
                popular: false
              }
            ].map((plan, i) => (
              <motion.div
                key={plan.tier}
                {...fadeUp(i * 0.1)}
                className={cn(
                  "p-12 bento-card relative flex flex-col group transition-all duration-500",
                  plan.popular ? "border-emerald-200 shadow-emerald-500/10 md:scale-105 z-10 bg-white" : "shadow-slate-200/20"
                )}
              >
                {plan.popular && (
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 px-5 py-2 bg-slate-900 text-white text-[10px] font-black uppercase tracking-[0.2em] rounded-full shadow-2xl">
                    Most Popular
                  </div>
                )}

                <div className="mb-10">
                  <h3 className="text-2xl font-black text-slate-900 mb-3">{plan.tier}</h3>
                  <div className="flex items-baseline gap-2 mb-6">
                    <span className="text-5xl font-black text-slate-900">{plan.price}</span>
                    {plan.period && <span className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">/ {plan.period}</span>}
                  </div>
                  <p className="text-sm text-slate-500 font-medium leading-relaxed">{plan.desc}</p>
                </div>

                <div className="flex-1 space-y-5 mb-12">
                  {plan.features.map(f => (
                    <div key={f} className="flex items-start gap-4">
                      <div className="w-6 h-6 rounded-full bg-emerald-50 flex items-center justify-center shrink-0 mt-0.5">
                        <Check size={14} className="text-emerald-500" />
                      </div>
                      <span className="text-sm text-slate-600 font-semibold">{f}</span>
                    </div>
                  ))}
                </div>

                <button
                  className={cn(
                    "w-full py-5 rounded-2xl font-black text-xs uppercase tracking-widest transition-all active:scale-[0.97]",
                    plan.popular ? "bg-emerald-500 text-white shadow-2xl shadow-emerald-500/20 hover:bg-emerald-400" : "bg-slate-900 text-white hover:bg-black"
                  )}
                  onClick={() => {
                    analytics.pricingCtaClick(plan.tier, plan.cta);
                    plan.tier === 'Guest' ? navigate('/cv-builder') : navigate('/register');
                  }}
                >
                  {plan.cta}
                </button>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ═══ STATS ═══ */}
        <section className="px-6 py-24 border-y border-slate-100 bg-white/40 backdrop-blur-xl">
          <div className="max-w-7xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-12">
            {[
              { value: 7, suffix: '', label: 'Intelligent Tools' },
              { value: 100, suffix: '%', label: 'Privacy-First Processing' },
              { value: 12, suffix: '+', label: 'Premium Layouts' },
              { value: 98, suffix: '%+', label: 'Parser Accuracy' },
            ].map((s, i) => (
              <motion.div key={i} {...fadeUp(i * 0.1)} className="text-center group">
                <div className="text-5xl font-black text-slate-900 mb-3 group-hover:scale-110 transition-transform duration-500">
                  <Counter to={s.value} suffix={s.suffix} />
                </div>
                <div className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">
                  {s.label}
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ═══ FAQ ═══ */}
        <div className="px-6 py-32">
          <FAQ
            items={faqs}
            subtitle="Deep dive into the architecture of our professional suite."
          />
        </div>

        {/* ═══ KINETIC CTA ═══ */}
        <section className="px-6 py-32 max-w-7xl mx-auto">
          <motion.div
            {...fadeUp(0)}
            className="relative rounded-[4rem] overflow-hidden text-center px-8 py-24 sm:py-32 bg-slate-900 shadow-3xl group"
          >
            <div className="absolute inset-0 mesh-gradient opacity-20 transition-opacity duration-700 group-hover:opacity-40" />
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-400 to-transparent opacity-50" />

            <div className="relative z-10 max-w-3xl mx-auto">
              <h2 className="text-5xl sm:text-7xl font-black text-white mb-8 tracking-tighter leading-tight">
                Architect Your <br />
                <span className="gradient-text">Future.</span>
              </h2>
              <p className="text-xl text-slate-400 font-medium mb-12 leading-relaxed text-balance">
                Join thousands of forward-thinking professionals using Brain Half to automate
                the mundane and focus on the monumental.
              </p>

              <div className="flex flex-col items-center gap-8">
                <div className="flex flex-wrap items-center justify-center gap-6">
                  <div className="flex flex-col items-center gap-2">
                    <button
                      onClick={() => navigate('/register')}
                      className="flex items-center gap-3 px-12 py-6 bg-emerald-500 text-white font-black rounded-2xl shadow-3xl shadow-emerald-500/30 hover:bg-emerald-400 transition-all active:scale-[0.95]"
                    >
                      Create Your Account <ArrowRight size={22} />
                    </button>
                    <span className="text-[11px] font-semibold text-slate-500">Save drafts & unlock unlimited tools</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <button
                      onClick={() => navigate('/cv-builder')}
                      className="px-12 py-6 bg-white/10 text-white font-black rounded-2xl hover:bg-white/20 backdrop-blur-md transition-all active:scale-[0.95]"
                    >
                      Try Guest Mode
                    </button>
                    <span className="text-[11px] font-semibold text-slate-500">No signup — process 2 files free</span>
                  </div>
                </div>
                <p className="text-sm text-slate-400 font-medium max-w-md text-balance text-center">
                  Your actual document data is never stored on our servers.
                </p>
              </div>
            </div>
          </motion.div>
        </section>
      </div>
    </div>
  );
};

export default Landing;
