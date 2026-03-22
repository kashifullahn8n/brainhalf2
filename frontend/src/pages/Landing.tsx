import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import SEO from '../components/SEO';
import FAQ from '../components/FAQ';
import {
  Bot, FileText, LayoutTemplate, Library,
  Shield, ArrowRight, Zap, Lock, Star, Check, Sparkles
} from 'lucide-react';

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
    desc: 'Five ATS-optimized templates. Customize and export to PDF instantly.',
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
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] as any },
});

const inView = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] as any },
});

/* ─── main ─── */
const Landing: React.FC = () => {
  const navigate = useNavigate();

  const faqs = [
    {
      q: "Is Brain Half really free?",
      a: "Yes! All core features including our CV builder, PDF tools, and AI assistant are completely free. We believe professional tools should be accessible to everyone."
    },
    {
      q: "Is my data secure?",
      a: "Absolutely. We use industry-standard encryption and privacy-first practices. Your documents are processed securely and your data is never sold to third parties. Most tools run directly in your browser."
    },
    {
      q: "How does the AI CV builder work?",
      a: "Our AI analyzes your input and professional history to suggest impactful bullet points, optimize for ATS (Applicant Tracking Systems), and ensure professional formatting. Just chat naturally and the AI fills in your CV."
    },
    {
      q: "Can I use Brain Half on mobile?",
      a: "Yes, Brain Half is fully responsive and works perfectly on smartphones, tablets, and desktops. Every tool is optimized for touch interaction."
    },
    {
      q: "What file formats do you support?",
      a: "Our platform supports PDF, DOCX, DOC, PPT, PPTX, PNG, JPG, and WebP. The extractor handles PDFs and images, the converter handles Office documents, and the merger and redactor work with PDFs."
    },
    {
      q: "Do I need to create an account?",
      a: "No account is required for most tools. Creating a free account gives you extra features like saving your CV drafts, chat history, and dashboard analytics."
    },
    {
      q: "How is the PII redaction different from other tools?",
      a: "Unlike simple visual overlays, Brain Half physically removes the sensitive text from the PDF file structure. The underlying data is permanently destroyed, not just hidden behind a black box."
    },
    {
      q: "Can I use Brain Half for my team or company?",
      a: "Brain Half is designed for individual professionals. For team or enterprise needs, contact us at support@brainhalf.com to discuss custom solutions."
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
    <div className="min-h-screen text-slate-900 overflow-x-hidden bg-slate-50">
      <SEO
        title="AI Career Productivity Suite"
        description="Brain Half is an AI-powered platform for career success. Build ATS-ready resumes, redact sensitive PDF data, and extract document insights instantly."
        structuredData={structuredData}
      />

      {/* Background */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, rgba(15,23,42,0.03) 1px, transparent 0)`,
          backgroundSize: '32px 32px',
        }} />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-gradient-to-b from-emerald-100/20 to-transparent rounded-full blur-3xl" />
      </div>

      {/* ═══ HERO ═══ */}
      <section className="relative z-10 flex flex-col items-center justify-center text-center px-5 pt-20 pb-16 sm:pt-28 sm:pb-24">
        {/* Badge */}
        <motion.div
          {...fadeUp(0)}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-50 border border-emerald-100 mb-7"
        >
          <Sparkles size={13} className="text-emerald-600" />
          <span className="text-xs font-semibold text-emerald-700">Free AI-Powered Career Tools</span>
        </motion.div>

        {/* Headline */}
        <motion.h1
          {...fadeUp(0.1)}
          className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold leading-[1.08] tracking-tight mb-5 text-slate-900 max-w-4xl"
        >
          Build Your Career{' '}
          <span className="bg-gradient-to-r from-emerald-600 via-teal-500 to-cyan-600 bg-clip-text text-transparent">
            With AI Precision
          </span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          {...fadeUp(0.2)}
          className="max-w-lg text-base sm:text-lg leading-relaxed mb-9 text-slate-500"
        >
          Six professional tools to create, optimize, extract
          and protect your career documents. Free. Fast. Private.
        </motion.p>

        {/* CTAs */}
        <motion.div {...fadeUp(0.3)} className="flex flex-wrap items-center justify-center gap-3 mb-14">
          <button
            onClick={() => navigate('/cv-builder/edit')}
            className="group flex items-center gap-2 px-7 py-3.5 font-semibold rounded-xl text-sm bg-slate-900 text-white shadow-lg shadow-slate-900/10 hover:bg-slate-800 active:scale-[0.97] transition-all"
          >
            Start for free
            <ArrowRight size={15} className="group-hover:translate-x-0.5 transition-transform" />
          </button>
          <button
            onClick={() => navigate('/cv-builder')}
            className="flex items-center gap-2 px-7 py-3.5 font-semibold rounded-xl text-sm bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300 shadow-sm active:scale-[0.97] transition-all"
          >
            Browse templates
          </button>
        </motion.div>

        {/* Trust signals */}
        <motion.div
          {...fadeUp(0.4)}
          className="flex flex-wrap items-center justify-center gap-6 sm:gap-8"
        >
          {[
            { icon: <Star size={13} className="text-amber-500" fill="currentColor" />, text: '6 Powerful Tools' },
            { icon: <Lock size={13} className="text-emerald-500" />, text: 'Privacy First' },
            { icon: <Zap size={13} className="text-blue-500" fill="currentColor" />, text: '100% Free' },
          ].map((item, i) => (
            <span key={i} className="flex items-center gap-2 text-xs font-medium text-slate-400 uppercase tracking-wider">
              {item.icon}
              {item.text}
            </span>
          ))}
        </motion.div>
      </section>

      {/* ═══ TOOLS GRID ═══ */}
      <section className="relative z-10 px-5 sm:px-8 lg:px-12 pb-20 max-w-7xl mx-auto">
        <motion.div {...inView(0)} className="flex items-center gap-3 mb-8">
          <div className="h-px w-8 bg-slate-200" />
          <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
            The Suite
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {TOOLS.map((tool, i) => {
            const Icon = tool.icon;
            const colors = COLOR_MAP[tool.color];
            return (
              <motion.div
                key={tool.title}
                {...inView(i * 0.06)}
                onClick={() => navigate(tool.path)}
                className={`group relative cursor-pointer rounded-2xl p-5 sm:p-6 transition-all duration-300 bg-white border border-slate-100 ${colors.hoverBorder} hover:shadow-lg hover:shadow-slate-100 hover:-translate-y-1`}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${colors.bg} border ${colors.border}`}>
                  <Icon size={18} className={colors.text} />
                </div>

                <h3 className="font-bold text-base mb-1.5 text-slate-900">
                  {tool.title}
                </h3>
                <p className="text-sm leading-relaxed text-slate-500">
                  {tool.desc}
                </p>

                <div className={`mt-4 flex items-center gap-1.5 text-xs font-semibold ${colors.text} opacity-0 group-hover:opacity-100 transition-all duration-200`}>
                  Open tool <ArrowRight size={12} />
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* ═══ STATS ═══ */}
      <section className="relative z-10 px-5 sm:px-8 lg:px-12 py-14 max-w-7xl mx-auto border-t border-slate-100">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-8">
          {[
            { value: 6, suffix: '', label: 'AI-Powered Tools' },
            { value: 100, suffix: '%', label: 'Free Forever' },
            { value: 0, suffix: '', label: 'Data Stored' },
            { value: 5, suffix: '+', label: 'CV Templates' },
          ].map((s, i) => (
            <motion.div key={i} {...inView(i * 0.08)} className="text-center">
              <div className="text-3xl sm:text-4xl font-extrabold mb-1 gradient-text">
                <Counter to={s.value} suffix={s.suffix} />
              </div>
              <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                {s.label}
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ═══ WHY SECTION ═══ */}
      <section className="relative z-10 px-5 sm:px-8 lg:px-12 py-16 max-w-7xl mx-auto border-t border-slate-100">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left */}
          <motion.div {...inView(0)}>
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-600 mb-3 block">
              Why Brain Half
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight text-slate-900 mb-8 tracking-tight">
              Everything a modern<br />professional needs.
            </h2>

            <div className="space-y-5">
              {[
                {
                  icon: <Check size={14} />,
                  color: 'bg-emerald-50 text-emerald-600 border-emerald-100',
                  label: 'ATS-Optimized Layouts',
                  sub: 'Every template passes modern applicant tracking systems.',
                },
                {
                  icon: <Check size={14} />,
                  color: 'bg-blue-50 text-blue-600 border-blue-100',
                  label: 'Real-Time AI Suggestions',
                  sub: 'AI matches your skills and experience to the target role.',
                },
                {
                  icon: <Check size={14} />,
                  color: 'bg-violet-50 text-violet-600 border-violet-100',
                  label: 'True PII Destruction',
                  sub: 'Data wiped from PDF internals — not just hidden visually.',
                },
                {
                  icon: <Check size={14} />,
                  color: 'bg-orange-50 text-orange-600 border-orange-100',
                  label: 'Zero Data Retention',
                  sub: 'Your files are processed and immediately discarded.',
                },
              ].map((item, i) => (
                <motion.div key={i} {...inView(0.1 + i * 0.06)} className="flex items-start gap-3">
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 border ${item.color}`}>
                    {item.icon}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900 mb-0.5">{item.label}</p>
                    <p className="text-sm text-slate-500">{item.sub}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Right — Terminal Card */}
          <motion.div {...inView(0.2)} className="relative flex justify-center">
            <div className="absolute inset-0 pointer-events-none bg-gradient-to-br from-emerald-50/50 to-transparent rounded-3xl blur-2xl" />
            <div className="relative w-full max-w-sm rounded-2xl overflow-hidden bg-white border border-slate-200 shadow-xl">
              {/* Terminal bar */}
              <div className="flex items-center gap-1.5 px-4 py-3 bg-slate-50 border-b border-slate-100">
                <div className="w-2.5 h-2.5 rounded-full bg-red-400" />
                <div className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
                <div className="w-2.5 h-2.5 rounded-full bg-green-400" />
                <span className="ml-2 text-[10px] font-medium text-slate-400 font-mono">
                  brain-half — engine
                </span>
              </div>

              {/* Content */}
              <div className="p-5 space-y-2.5 font-mono text-xs">
                {[
                  { c: 'text-emerald-600', t: '✓ Analysing job description...' },
                  { c: 'text-emerald-600', t: '✓ Matching skills to ATS keywords...' },
                  { c: 'text-emerald-600', t: '✓ Generating professional summary...' },
                  { c: 'text-emerald-600', t: '✓ Building 2-page layout...' },
                  { c: 'text-blue-600', t: '→ Exporting PDF...' },
                ].map((line, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -6 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.3 + i * 0.12 }}
                    className={line.c}
                  >
                    {line.t}
                  </motion.div>
                ))}
                <motion.div
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: [0, 1, 0] }}
                  viewport={{ once: true }}
                  transition={{ delay: 1.2, duration: 1, repeat: Infinity }}
                  className="text-emerald-600 inline-block"
                >
                  █
                </motion.div>
              </div>

              {/* Success banner */}
              <div className="mx-4 mb-4 rounded-xl px-4 py-3 flex items-center gap-3 bg-emerald-50 border border-emerald-100">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 bg-emerald-100">
                  <FileText size={14} className="text-emerald-600" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">CV Ready</p>
                  <p className="text-[10px] text-slate-500">ATS score: 94% · 2 pages</p>
                </div>
                <span className="ml-auto text-xs font-bold text-emerald-600">Download</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ═══ FAQ ═══ */}
      <FAQ
        items={faqs}
        subtitle="Everything you need to know about Brain Half."
      />

      {/* ═══ CTA ═══ */}
      <section className="relative z-10 px-5 sm:px-8 lg:px-12 py-16 max-w-5xl mx-auto border-t border-slate-100">
        <motion.div
          {...inView(0)}
          className="relative rounded-3xl overflow-hidden text-center px-6 sm:px-10 py-14 sm:py-18 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900"
        >
          {/* Gradient line */}
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-emerald-400 to-transparent" />

          <motion.h2
            {...inView(0.1)}
            className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white mb-4 tracking-tight"
          >
            Ready to level up?
          </motion.h2>

          <motion.p
            {...inView(0.2)}
            className="text-base mb-8 max-w-md mx-auto text-slate-400"
          >
            Join professionals building better careers with Brain Half.
            Free, fast, and completely private.
          </motion.p>

          <motion.div {...inView(0.3)} className="flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={() => navigate('/register')}
              className="flex items-center gap-2 px-8 py-3.5 font-semibold rounded-xl text-sm bg-emerald-500 text-white shadow-lg shadow-emerald-500/20 hover:bg-emerald-400 active:scale-[0.97] transition-all"
            >
              Create free account <ArrowRight size={15} />
            </button>
            <button
              onClick={() => navigate('/cv-builder')}
              className="flex items-center gap-2 px-8 py-3.5 font-semibold rounded-xl text-sm bg-white/10 border border-white/10 text-white hover:bg-white/15 active:scale-[0.97] transition-all"
            >
              Explore tools
            </button>
          </motion.div>
        </motion.div>
      </section>
    </div>
  );
};

export default Landing;
