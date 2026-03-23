import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import SEO from '../components/SEO';
import FAQ from '../components/FAQ';
import {
  Bot, FileText, LayoutTemplate, Library,
  Shield, ArrowRight, Zap, Lock, Star, Check, Sparkles,
  Users, CreditCard, ChevronRight, MessageSquare, Briefcase,
  ShieldCheck, CheckCircle2, Award
} from 'lucide-react';
import { cn } from '../lib/utils';

/* ─── tool data ─── */
const TOOLS = [
  {
    icon: Bot,
    title: 'AI Assistant',
    desc: 'Chat your way to a perfect CV with real-time AI guidance and suggestions.',
    path: '/cv-builder/edit',
    color: 'emerald',
    gradient: 'from-emerald-500 to-teal-600',
  },
  {
    icon: FileText,
    title: 'CV Builder',
    desc: '8+ ATS-optimized templates. Customize and export to PDF instantly.',
    path: '/cv-builder',
    color: 'blue',
    gradient: 'from-blue-500 to-indigo-600',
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
    desc: 'Permanently destroy sensitive data from PDF internals — not just hidden.',
    path: '/redaction-tool',
    color: 'rose',
    gradient: 'from-rose-500 to-red-600',
  },
  {
    icon: FileText,
    title: 'Doc to PDF',
    desc: 'Convert Word, PowerPoint and other documents to professional PDFs.',
    path: '/document-to-pdf',
    color: 'cyan',
    gradient: 'from-cyan-500 to-blue-600',
  },
];

const COLOR_MAP: Record<string, { bg: string; text: string; border: string; hoverBorder: string }> = {
  emerald: { bg: 'bg-emerald-50', text: 'text-emerald-600', border: 'border-emerald-100', hoverBorder: 'hover:border-emerald-200' },
  blue: { bg: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-100', hoverBorder: 'hover:border-blue-200' },
  violet: { bg: 'bg-violet-50', text: 'text-violet-600', border: 'border-violet-100', hoverBorder: 'hover:border-violet-200' },
  orange: { bg: 'bg-orange-50', text: 'text-orange-600', border: 'border-orange-100', hoverBorder: 'hover:border-orange-200' },
  rose: { bg: 'bg-rose-50', text: 'text-rose-600', border: 'border-rose-100', hoverBorder: 'hover:border-rose-200' },
  cyan: { bg: 'bg-cyan-50', text: 'text-cyan-600', border: 'border-cyan-100', hoverBorder: 'hover:border-cyan-200' },
};

/* ─── animated counter ─── */
const Counter: React.FC<{ to: number; suffix?: string; duration?: number }> = ({
  to, suffix = '', duration = 1800,
}) => {
  const [val, setVal] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !started.current) {
        started.current = true;
        const start = performance.now();
        const tick = (now: number) => {
          const p = Math.min((now - start) / duration, 1);
          const ease = 1 - Math.pow(1 - p, 3);
          setVal(Math.round(ease * to));
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }
    });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [to, duration]);

  return <span ref={ref}>{val}{suffix}</span>;
};

/* ─── animation helpers ─── */
const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] as any },
});

/* ─── main ─── */
const Landing: React.FC = () => {
  const navigate = useNavigate();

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
    <div className="min-h-screen text-slate-900 bg-slate-50 selection:bg-emerald-100 selection:text-emerald-900">
      <SEO
        title="AI Career Productivity Suite"
        description="Brain Half is an AI-powered platform for career success. Build ATS-ready resumes, redact sensitive PDF data, and extract document insights instantly. Premium tools, free."
        structuredData={structuredData}
      />

      {/* Background Blobs */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <motion.div
          animate={{
            y: [0, 40, 0],
            x: [0, 20, 0],
            scale: [1, 1.1, 1]
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-emerald-100/30 rounded-full blur-[120px]"
        />
        <motion.div
          animate={{
            y: [0, -40, 0],
            x: [0, -30, 0],
            scale: [1, 1.05, 1]
          }}
          transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-100/30 rounded-full blur-[120px]"
        />
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, rgba(15,23,42,0.02) 1px, transparent 0)`,
          backgroundSize: '32px 32px',
        }} />
      </div>

      <div className="relative z-10">
        {/* ═══ HERO ═══ */}
        <section className="px-6 pt-24 pb-20 sm:pt-32 sm:pb-32 max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-16">
          <div className="flex-1 text-center lg:text-left">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/60 backdrop-blur-md border border-emerald-100 mb-8"
            >
              <Sparkles size={14} className="text-emerald-500" />
              <span className="text-xs font-bold text-emerald-700 tracking-tight">The Ultimate AI Career Toolkit</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-5xl sm:text-6xl md:text-7xl font-black leading-[0.95] tracking-tight mb-8 text-slate-900"
            >
              Master Your <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 via-teal-500 to-blue-600">
                Career Path
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-lg sm:text-xl text-slate-500 font-medium max-w-xl mx-auto lg:mx-0 leading-relaxed mb-10"
            >
              Unlock the power of AI to build high-impact CVs, extract data,
              and protect your privacy. Professional tools, simplified.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex flex-wrap items-center justify-center lg:justify-start gap-4"
            >
              <button
                onClick={() => navigate('/cv-builder/edit')}
                className="group relative px-8 py-4 bg-slate-900 text-white font-black rounded-2xl shadow-xl shadow-slate-200 hover:bg-slate-800 transition-all active:scale-[0.98]"
              >
                <div className="flex items-center gap-2">
                  Get Started for Free
                  <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </div>
              </button>
              <button
                onClick={() => navigate('/cv-builder')}
                className="px-8 py-4 bg-white/60 backdrop-blur-md border border-slate-200 text-slate-600 font-black rounded-2xl hover:bg-white hover:border-slate-300 transition-all"
              >
                View Templates
              </button>
            </motion.div>
          </div>

          {/* Hero Visual - Glass Stack */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, duration: 0.8 }}
            className="flex-1 relative hidden lg:block"
          >
            <div className="relative w-full aspect-[4/3]">
              {/* Card 1 */}
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                className="absolute top-0 right-0 w-[80%] h-[80%] bg-white/40 backdrop-blur-3xl rounded-[2.5rem] border border-white/40 shadow-2xl p-8"
              >
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-600">
                    <CheckCircle2 size={24} />
                  </div>
                  <div>
                    <div className="h-3 w-32 bg-slate-200 rounded-full mb-2" />
                    <div className="h-2 w-20 bg-slate-100 rounded-full" />
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="h-4 w-full bg-slate-100 rounded-lg" />
                  <div className="h-4 w-[90%] bg-slate-100 rounded-lg" />
                  <div className="h-4 w-[95%] bg-slate-100 rounded-lg" />
                  <div className="pt-4 flex gap-2">
                    <div className="px-3 py-1.5 rounded-full bg-emerald-50 text-[10px] font-black text-emerald-600 uppercase">AI Optimized</div>
                    <div className="px-3 py-1.5 rounded-full bg-blue-50 text-[10px] font-black text-blue-600 uppercase">ATS Ready</div>
                  </div>
                </div>
              </motion.div>

              {/* Card 2 */}
              <motion.div
                animate={{ y: [0, 15, 0] }}
                transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
                className="absolute bottom-0 left-0 w-[60%] h-[50%] bg-white/60 backdrop-blur-3xl rounded-[2.5rem] border border-white/60 shadow-2xl p-6"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="text-xs font-black text-slate-400 uppercase tracking-widest">Processing</div>
                  <Loader2 size={16} className="text-emerald-500 animate-spin" />
                </div>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400">
                      <Shield size={16} />
                    </div>
                    <div className="h-2 w-24 bg-slate-100 rounded-full" />
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <motion.div
                      animate={{ width: ['0%', '100%'] }}
                      transition={{ duration: 3, repeat: Infinity }}
                      className="h-full bg-emerald-500"
                    />
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </section>

        {/* ═══ TOOLS GRID ═══ */}
        <section className="px-6 py-20 sm:py-32 max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <motion.h2 {...fadeUp(0)} className="text-3xl sm:text-5xl font-black text-slate-900 mb-4 tracking-tight">
              One Platform. <span className="text-emerald-600">Six Powerful Tools.</span>
            </motion.h2>
            <motion.p {...fadeUp(0.1)} className="text-lg text-slate-500 font-medium max-w-2xl mx-auto">
              Everything you need to handle professional documents with speed and precision.
            </motion.p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {TOOLS.map((tool, i) => {
              const Icon = tool.icon;
              const colors = COLOR_MAP[tool.color];
              return (
                <motion.div
                  key={tool.title}
                  {...fadeUp(i * 0.05)}
                  onClick={() => navigate(tool.path)}
                  className="group relative cursor-pointer p-8 bg-white/40 backdrop-blur-2xl border border-white/20 rounded-[2.5rem] shadow-2xl shadow-emerald-500/5 hover:shadow-emerald-500/10 transition-all duration-300 hover:-translate-y-2 overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full -mr-16 -mt-16 blur-3xl group-hover:bg-emerald-500/10 transition-all" />

                  <div className={cn(
                    "w-16 h-16 rounded-3xl flex items-center justify-center mb-6 transition-all duration-300 group-hover:scale-110 shadow-inner",
                    colors.bg,
                    "border border-white/50"
                  )}>
                    <Icon size={30} className={colors.text} />
                  </div>

                  <h3 className="text-xl font-black text-slate-900 mb-3 tracking-tight">
                    {tool.title}
                  </h3>
                  <p className="text-base font-medium text-slate-500 leading-relaxed mb-6">
                    {tool.desc}
                  </p>

                  <div className={cn(
                    "flex items-center gap-2 text-sm font-black uppercase tracking-widest transition-all",
                    colors.text
                  )}>
                    Try now <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* ═══ INTERACTIVE PREVIEW ═══ */}
        <section className="px-6 py-20 sm:py-32 bg-slate-900 relative overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full">
            <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-emerald-500/10 rounded-full blur-[120px]" />
            <div className="absolute bottom-[-20%] right-[-10%] w-[40%] h-[40%] bg-blue-500/10 rounded-full blur-[120px]" />
          </div>

          <div className="max-w-7xl mx-auto relative z-10 flex flex-col lg:flex-row items-center gap-16">
            <div className="flex-1">
              <h2 className="text-3xl sm:text-5xl font-black text-white mb-6 tracking-tight">
                AI Assistant <br />
                <span className="text-emerald-400">Built for Success</span>
              </h2>
              <p className="text-lg text-slate-400 font-medium leading-relaxed mb-10">
                Don't just write a CV. Craft a career story. Our AI assistant guides you through every step,
                from bullet point refinement to complete document extraction.
              </p>

              <div className="space-y-6">
                {[
                  { icon: <MessageSquare className="text-emerald-400" />, t: "Natural Language Interaction", d: "Talk to your CV like a personal career coach." },
                  { icon: <Briefcase className="text-blue-400" />, t: "Industry-Specific Insights", d: "Tailored suggestions for tech, finance, creative, and more." },
                  { icon: <Award className="text-purple-400" />, t: "Achievement Quantification", d: "AI helps you turn tasks into measurable results." }
                ].map((f, i) => (
                  <motion.div key={i} {...fadeUp(i * 0.1)} className="flex gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center shrink-0">
                      {f.icon}
                    </div>
                    <div>
                      <h4 className="text-white font-bold mb-1">{f.t}</h4>
                      <p className="text-sm text-slate-500 font-medium">{f.d}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            <div className="flex-1 w-full max-w-xl">
              <motion.div
                {...fadeUp(0.2)}
                className="bg-slate-800/50 backdrop-blur-xl border border-white/10 rounded-[2.5rem] shadow-3xl overflow-hidden"
              >
                <div className="px-6 py-4 bg-white/5 border-b border-white/10 flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-400/50" />
                  <div className="w-2.5 h-2.5 rounded-full bg-yellow-400/50" />
                  <div className="w-2.5 h-2.5 rounded-full bg-green-400/50" />
                  <span className="ml-2 text-[10px] font-black text-slate-500 uppercase tracking-widest font-mono">brain-half ai</span>
                </div>
                <div className="p-8 space-y-6">
                  <div className="flex justify-end">
                    <div className="bg-emerald-500 text-white px-5 py-3 rounded-2xl rounded-tr-none text-sm font-bold shadow-lg shadow-emerald-500/20 max-w-[80%]">
                      Help me improve this bullet point: "Responsible for team management."
                    </div>
                  </div>
                  <div className="flex justify-start">
                    <div className="bg-white/10 text-slate-300 px-5 py-3 rounded-2xl rounded-tl-none text-sm font-medium border border-white/5 max-w-[85%]">
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.5, delay: 1 }}
                      >
                        <p className="text-emerald-400 font-bold mb-2">Pro Suggestion:</p>
                        "Led a high-performing team of 8 engineers, increasing delivery velocity by 25% and mentoring 3 junior members to senior roles."
                      </motion.div>
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <div className="bg-emerald-500 text-white px-5 py-3 rounded-2xl rounded-tr-none text-sm font-bold shadow-lg shadow-emerald-500/20">
                      Perfect! Add it to my CV.
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* ═══ FREEMIUM PLANS ═══ */}
        <section className="px-6 py-20 sm:py-32 max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-5xl font-black text-slate-900 mb-4 tracking-tight">
              Choose Your <span className="text-emerald-600">Growth Plan</span>
            </h2>
            <p className="text-lg text-slate-500 font-medium">Simple, transparent, and built for your career journey.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                tier: 'Guest',
                price: '$0',
                desc: 'Quick tools for quick needs.',
                features: ['Process 2 files per tool', 'Access all 8 templates', 'No account required', 'Secure browser processing'],
                cta: 'Start Now',
                popular: false
              },
              {
                tier: 'Professional',
                price: '$0',
                desc: 'Full access for job seekers.',
                features: ['Unlimited tool usage', 'Save & edit CV drafts', 'Full AI Assistant access', 'CV Library storage', 'Priority processing'],
                cta: 'Sign Up Free',
                popular: true
              },
              {
                tier: 'Enterprise',
                price: 'Custom',
                desc: 'Scale your document workflow.',
                features: ['Bulk data extraction', 'Custom schema building', 'Team collaboration', 'API Access', 'Dedicated support'],
                cta: 'Contact Sales',
                popular: false
              }
            ].map((plan, i) => (
              <motion.div
                key={plan.tier}
                {...fadeUp(i * 0.1)}
                className={cn(
                  "p-8 bg-white/40 backdrop-blur-2xl border rounded-[2.5rem] shadow-2xl relative flex flex-col transition-all duration-300",
                  plan.popular ? "border-emerald-200 shadow-emerald-500/5 scale-105 z-10" : "border-white/20 shadow-slate-200/20"
                )}
              >
                {plan.popular && (
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 px-4 py-1.5 bg-emerald-500 text-white text-[10px] font-black uppercase tracking-widest rounded-full shadow-lg shadow-emerald-500/30">
                    Most Popular
                  </div>
                )}
                <div className="mb-8">
                  <h3 className="text-xl font-black text-slate-900 mb-2">{plan.tier}</h3>
                  <div className="flex items-baseline gap-1 mb-4">
                    <span className="text-4xl font-black text-slate-900">{plan.price}</span>
                    <span className="text-slate-400 font-medium">/ forever</span>
                  </div>
                  <p className="text-sm text-slate-500 font-medium">{plan.desc}</p>
                </div>
                <div className="flex-1 space-y-4 mb-8">
                  {plan.features.map(f => (
                    <div key={f} className="flex items-start gap-3">
                      <div className="w-5 h-5 rounded-full bg-emerald-50 flex items-center justify-center shrink-0 mt-0.5">
                        <Check size={12} className="text-emerald-500" />
                      </div>
                      <span className="text-sm text-slate-600 font-medium">{f}</span>
                    </div>
                  ))}
                </div>
                <button
                  className={cn(
                    "w-full py-4 rounded-2xl font-black text-sm transition-all active:scale-[0.98]",
                    plan.popular ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/20 hover:bg-emerald-400" : "bg-slate-900 text-white hover:bg-slate-800"
                  )}
                  onClick={() => plan.tier === 'Guest' ? navigate('/cv-builder') : navigate('/register')}
                >
                  {plan.cta}
                </button>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ═══ STATS ═══ */}
        <section className="px-6 py-20 max-w-7xl mx-auto border-t border-slate-100">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-12">
            {[
              { value: 6, suffix: '', label: 'AI-Powered Tools' },
              { value: 100, suffix: '%', label: 'Privacy First' },
              { value: 8, suffix: '+', label: 'Premium Templates' },
              { value: 95, suffix: '%+', label: 'OCR Accuracy' },
            ].map((s, i) => (
              <motion.div key={i} {...fadeUp(i * 0.1)} className="text-center">
                <div className="text-4xl sm:text-5xl font-black text-slate-900 mb-2">
                  <Counter to={s.value} suffix={s.suffix} />
                </div>
                <div className="text-[11px] font-black uppercase tracking-widest text-slate-400">
                  {s.label}
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ═══ FAQ ═══ */}
        <div className="px-6 py-20 bg-white/30 backdrop-blur-md">
          <FAQ
            items={faqs}
            subtitle="Everything you need to know about our professional suite."
          />
        </div>

        {/* ═══ CTA ═══ */}
        <section className="px-6 py-20 sm:py-32 max-w-7xl mx-auto">
          <motion.div
            {...fadeUp(0)}
            className="relative rounded-[3rem] overflow-hidden text-center px-8 py-16 sm:py-24 bg-slate-900 shadow-3xl"
          >
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-emerald-400 to-transparent opacity-50" />

            <h2 className="text-4xl sm:text-5xl md:text-6xl font-black text-white mb-6 tracking-tight">
              Ready to <span className="text-emerald-400">Upgrade</span> Your Career?
            </h2>
            <p className="text-lg text-slate-400 font-medium mb-10 max-w-2xl mx-auto leading-relaxed">
              Join thousands of professionals building better resumes and protecting
              their data with Brain Half. Start your journey today.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-4">
              <button
                onClick={() => navigate('/register')}
                className="flex items-center gap-2 px-10 py-5 bg-emerald-500 text-white font-black rounded-2xl shadow-2xl shadow-emerald-500/20 hover:bg-emerald-400 transition-all active:scale-[0.98]"
              >
                Join Brain Half <ArrowRight size={20} />
              </button>
              <button
                onClick={() => navigate('/cv-builder')}
                className="px-10 py-5 bg-white/10 text-white font-black rounded-2xl hover:bg-white/20 transition-all"
              >
                Explore Templates
              </button>
            </div>
          </motion.div>
        </section>
      </div>
    </div>
  );
};

const Loader2: React.FC<{ size?: number; className?: string }> = ({ size = 24, className }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={cn("animate-spin", className)}
  >
    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
  </svg>
);

export default Landing;
