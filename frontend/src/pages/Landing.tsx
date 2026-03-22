import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import SEO from '../components/SEO';
import {
  Bot, FileText, LayoutTemplate, Library,
  Shield, ArrowRight, Zap, Lock, Star
} from 'lucide-react';

/* ─── tool data ─── */
const TOOLS = [
  {
    icon: Bot,
    title: 'AI Assistant',
    desc: 'Chat your way to a perfect CV with real-time AI guidance.',
    path: '/cv-builder/edit',
    accent: '#10b981',
    glow: 'rgba(16,185,129,0.15)',
  },
  {
    icon: FileText,
    title: 'CV Builder',
    desc: 'Five ATS-ready templates. Export to PDF instantly.',
    path: '/cv-builder',
    accent: '#3b82f6',
    glow: 'rgba(59,130,246,0.15)',
  },
  {
    icon: LayoutTemplate,
    title: 'CV Extractor',
    desc: 'Parse any PDF or image CV into structured editable data.',
    path: '/extractor',
    accent: '#a855f7',
    glow: 'rgba(168,85,247,0.15)',
  },
  {
    icon: Library,
    title: 'PDF Merger',
    desc: 'Combine multiple PDFs into one clean document.',
    path: '/pdf-merger',
    accent: '#f97316',
    glow: 'rgba(249,115,22,0.15)',
  },
  {
    icon: Shield,
    title: 'PII Redactor',
    desc: 'Permanently destroy sensitive data from PDF internals.',
    path: '/redaction-tool',
    accent: '#ef4444',
    glow: 'rgba(239,68,68,0.15)',
  },
];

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

/* ─── main ─── */
const Landing: React.FC = () => {
  const navigate = useNavigate();

  const fadeUp = (delay = 0) => ({
    initial: { opacity: 0, y: 28 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] as any },
  });

  const inView = (delay = 0) => ({
    initial: { opacity: 0, y: 28 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: '-60px' },
    transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] as any },
  });

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "Is Brainhalf really free?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes! Core features like our CV builder and basic PDF tools are completely free to use. We believe professional tools should be accessible to everyone."
        }
      },
      {
        "@type": "Question",
        "name": "Is my data secure?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Absolutely. We use industry-standard encryption and privacy-first practices. Your documents are processed securely and your data is never sold to third parties."
        }
      },
      {
        "@type": "Question",
        "name": "How does the AI CV builder work?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Our AI analyzes your input and professional history to suggest impactful bullet points, optimize for ATS (Applicant Tracking Systems), and ensure professional formatting."
        }
      },
      {
        "@type": "Question",
        "name": "Can I use Brainhalf on mobile?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes, Brainhalf is fully responsive and works perfectly on smartphones, tablets, and desktops."
        }
      }
    ]
  };

  return (
    <div
      className="min-h-screen text-slate-900 overflow-x-hidden bg-slate-50"
    >
      <SEO
        title="AI Career Productivity Suite"
        description="Brainhalf is an AI-powered platform for career success. Build ATS-ready resumes, redact sensitive PDF data, and extract document insights instantly."
        structuredData={structuredData}
      />

      {/* ── background noise + grid ── */}
      <div className="fixed inset-0 pointer-events-none z-0">
        {/* Grid */}
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: `
            linear-gradient(rgba(15,23,42,0.02) 1px,transparent 1px),
            linear-gradient(90deg,rgba(15,23,42,0.02) 1px,transparent 1px)
          `,
          backgroundSize: '60px 60px',
        }} />
        {/* Radial glow top */}
        <div style={{
          position: 'absolute', top: '-20%', left: '50%',
          transform: 'translateX(-50%)',
          width: '800px', height: '500px',
          background: 'radial-gradient(ellipse,rgba(16,185,129,0.05) 0%,transparent 70%)',
        }} />
        {/* Radial glow bottom right */}
        <div style={{
          position: 'absolute', bottom: '10%', right: '-10%',
          width: '500px', height: '500px',
          background: 'radial-gradient(ellipse,rgba(59,130,246,0.05) 0%,transparent 70%)',
        }} />
      </div>

      {/* ════════════════════════════════
          HERO
      ════════════════════════════════ */}
      <section className="relative z-10 flex flex-col items-center justify-center text-center px-5 pt-28 pb-24 sm:pt-36 sm:pb-32">

        {/* Badge */}

        {/* Headline */}
        <motion.h1
          {...fadeUp(0.1)}
          className="hero-title font-black leading-[1.1] tracking-tight mb-6 text-slate-900"
          style={{
            fontSize: 'clamp(2.5rem,8vw,6.5rem)',
            fontFamily: 'system-ui, -apple-system, sans-serif',
            letterSpacing: '-0.04em',
          }}
        >
          Build Your Career
          <br />
          <span className="bg-gradient-to-r from-emerald-600 via-teal-500 to-blue-600 bg-clip-text text-transparent">
            With AI Precision.
          </span>
        </motion.h1>

        {/* Sub */}
        <motion.p
          {...fadeUp(0.2)}
          className="max-w-xl text-lg leading-relaxed mb-10 text-slate-500 font-medium"
          style={{
            fontFamily: 'system-ui,sans-serif',
          }}
        >
          Five professional tools to create, optimize, extract
          and protect your career documents. Free. Fast. Private.
        </motion.p>

        {/* CTAs */}
        <motion.div {...fadeUp(0.3)} className="flex flex-wrap items-center justify-center gap-4 mb-20 relative">
          <button
            onClick={() => navigate('/cv-builder/edit')}
            className="group relative flex items-center gap-2.5 px-8 py-4 font-bold rounded-2xl text-sm overflow-hidden transition-all active:scale-[0.97] bg-slate-900 text-white shadow-xl shadow-slate-200 hover:bg-black"
          >
            <span>Start for free</span>
            <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </button>
          <button
            onClick={() => navigate('/cv-builder')}
            className="flex items-center gap-2 px-8 py-4 font-bold rounded-2xl text-sm transition-all active:scale-[0.97] bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-50 shadow-sm"
          >
            Browse templates
          </button>
        </motion.div>

        {/* Social proof strip */}
        <motion.div
          {...fadeUp(0.45)}
          className="flex flex-wrap items-center justify-center gap-8"
          style={{ fontFamily: 'system-ui,sans-serif' }}
        >
          {[
            { icon: <Star size={13} fill="#f59e0b" color="#f59e0b" />, text: '5 powerful tools' },
            { icon: <Lock size={13} color="#10b981" />, text: 'Zero data stored' },
            { icon: <Zap size={13} color="#3b82f6" fill="#3b82f6" />, text: '100% free to use' },
          ].map((item, i) => (
            <span key={i} className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-slate-500">
              {item.icon}
              {item.text}
            </span>
          ))}
        </motion.div>
      </section>

      {/* ════════════════════════════════
          TOOLS GRID
      ════════════════════════════════ */}
      <section className="relative z-10 px-5 sm:px-8 lg:px-16 pb-32 max-w-7xl mx-auto">

        {/* Section label */}
        <motion.div {...inView(0)} className="flex items-center gap-4 mb-10">
          <div style={{ height: 1, width: 32, background: 'rgba(15,23,42,0.1)' }} />
          <h2
            className="text-xs font-black uppercase"
            style={{
              color: 'rgba(15,23,42,0.55)',
              letterSpacing: '0.25em',
              fontFamily: 'system-ui,sans-serif',
            }}
          >
            The Suite
          </h2>
        </motion.div>

        {/* Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {TOOLS.map((tool, i) => {
            const Icon = tool.icon;
            return (
              <motion.div
                key={tool.title}
                {...inView(i * 0.07)}
                onClick={() => navigate(tool.path)}
                className="group relative cursor-pointer rounded-3xl p-6 transition-all duration-500 overflow-hidden bg-slate-50 border border-slate-200/60 shadow-sm"
                whileHover={{
                  borderColor: `${tool.accent}30`,
                  y: -6,
                  boxShadow: '0 20px 40px -12px rgba(0,0,0,0.08)'
                }}
              >
                {/* Glow on hover */}
                <div
                  className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                  style={{
                    background: `radial-gradient(ellipse at top left, ${tool.glow}, transparent 70%)`,
                  }}
                />

                {/* Icon */}
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center mb-5 transition-transform duration-300 group-hover:scale-110"
                  style={{
                    background: `${tool.accent}18`,
                    border: `1px solid ${tool.accent}30`,
                  }}
                >
                  <Icon size={20} style={{ color: tool.accent }} />
                </div>

                {/* Text */}
                <h3
                  className="font-bold text-lg mb-2 text-slate-900"
                  style={{ fontFamily: 'system-ui,sans-serif' }}
                >
                  {tool.title}
                </h3>
                <p
                  className="text-sm leading-relaxed text-slate-500 font-medium"
                  style={{
                    fontFamily: 'system-ui,sans-serif',
                  }}
                >
                  {tool.desc}
                </p>

                {/* Arrow */}
                <div
                  className="mt-5 flex items-center gap-1.5 text-xs font-semibold opacity-0 group-hover:opacity-100 transition-all translate-x-0 group-hover:translate-x-1 duration-300"
                  style={{ color: tool.accent, fontFamily: 'system-ui,sans-serif' }}
                >
                  Open tool <ArrowRight size={13} />
                </div>
              </motion.div>
            );
          })}

          {/* CTA card */}
          <motion.div
            {...inView(TOOLS.length * 0.07)}
            onClick={() => navigate('/register')}
            className="group cursor-pointer rounded-3xl p-6 flex flex-col justify-between transition-all duration-500 sm:col-span-2 lg:col-span-1 bg-gradient-to-br from-emerald-600 to-teal-700 border border-emerald-500/20 shadow-xl shadow-emerald-500/10"
            whileHover={{ y: -6, scale: 1.01 }}
          >
            <div>
              <div
                className="w-11 h-11 rounded-xl flex items-center justify-center mb-5 bg-slate-50/20 border border-white/30"
              >
                <Zap size={20} fill="#fff" color="#fff" />
              </div>
              <h3
                className="font-black text-lg mb-2 text-white"
                style={{ fontFamily: 'system-ui,sans-serif' }}
              >
                Get started free
              </h3>
              <p
                className="text-sm leading-relaxed text-emerald-50/80 font-medium"
                style={{ fontFamily: 'system-ui,sans-serif' }}
              >
                Create your account and access all five tools instantly.
              </p>
            </div>
            <div
              className="mt-6 flex items-center gap-3 text-sm font-black text-white group-hover:gap-4 transition-all"
              style={{ fontFamily: 'system-ui,sans-serif' }}
            >
              Sign up now <ArrowRight size={16} />
            </div>
          </motion.div>
        </div>
      </section>

      {/* ════════════════════════════════
          STATS BAR
      ════════════════════════════════ */}
      <section
        className="relative z-10 px-5 sm:px-8 lg:px-16 py-16 max-w-7xl mx-auto"
        style={{ borderTop: '1px solid rgba(15,23,42,0.06)' }}
      >
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-8">
          {[
            { value: 5, suffix: '', label: 'Tools in one place' },
            { value: 100, suffix: '%', label: 'Free to use' },
            { value: 0, suffix: '', label: 'Data ever stored' },
            { value: 5, suffix: '+', label: 'CV templates' },
          ].map((s, i) => (
            <motion.div key={i} {...inView(i * 0.08)} className="text-center">
              <div
                className="text-4xl font-black mb-1"
                style={{
                  fontFamily: 'system-ui,sans-serif',
                  background: 'linear-gradient(135deg,#10b981,#3b82f6)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                <Counter to={s.value} suffix={s.suffix} />
              </div>
              <div
                className="text-[10px] font-black uppercase tracking-widest text-slate-500"
                style={{ fontFamily: 'system-ui,sans-serif' }}
              >
                {s.label}
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ════════════════════════════════
          FEATURES SPLIT
      ════════════════════════════════ */}
      <section
        className="relative z-10 px-5 sm:px-8 lg:px-16 py-24 max-w-7xl mx-auto"
        style={{ borderTop: '1px solid rgba(15,23,42,0.06)' }}
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

          {/* Left */}
          <motion.div {...inView(0)}>
            <span
              className="text-xs font-semibold uppercase tracking-widest mb-4 block"
              style={{ color: '#10b981', fontFamily: 'system-ui,sans-serif' }}
            >
              Why Brain Half
            </span>
            <h2
              className="text-4xl sm:text-6xl font-black leading-tight text-slate-900 mb-10"
              style={{ fontFamily: 'system-ui,sans-serif', letterSpacing: '-0.04em' }}
            >
              Everything a modern<br />professional needs.
            </h2>

            <div className="space-y-5">
              {[
                {
                  icon: <Zap size={15} color="#10b981" />,
                  bg: 'rgba(16,185,129,0.1)',
                  label: 'ATS-Optimised layouts',
                  sub: 'Every template passes modern applicant tracking systems.',
                },
                {
                  icon: <Bot size={15} color="#3b82f6" />,
                  bg: 'rgba(59,130,246,0.1)',
                  label: 'Real-time AI suggestions',
                  sub: 'AI matches your skills and experience to the target role.',
                },
                {
                  icon: <Shield size={15} color="#a855f7" />,
                  bg: 'rgba(168,85,247,0.1)',
                  label: 'True PII destruction',
                  sub: 'Data wiped from PDF internals — not just hidden visually.',
                },
                {
                  icon: <Lock size={15} color="#f97316" />,
                  bg: 'rgba(249,115,22,0.1)',
                  label: 'Zero data retention',
                  sub: 'Your files are processed and immediately discarded.',
                },
              ].map((item, i) => (
                <motion.div
                  key={i}
                  {...inView(0.1 + i * 0.08)}
                  className="flex items-start gap-4"
                >
                  <div
                    className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
                    style={{ background: item.bg }}
                  >
                    {item.icon}
                  </div>
                   <div>
                    <p
                      className="text-sm font-black text-slate-900 mb-0.5"
                      style={{ fontFamily: 'system-ui,sans-serif' }}
                    >
                      {item.label}
                    </p>
                    <p
                      className="text-xs leading-relaxed text-slate-500 font-medium"
                      style={{ fontFamily: 'system-ui,sans-serif' }}
                    >
                      {item.sub}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Right — terminal-style card */}
          <motion.div {...inView(0.2)} className="relative flex justify-center">
            <div className="absolute inset-0 pointer-events-none"
              style={{ background: 'radial-gradient(ellipse,rgba(16,185,129,0.12),transparent 70%)' }}
            />
            <div
              className="relative w-full max-w-sm rounded-[2rem] overflow-hidden shadow-2xl shadow-slate-200"
              style={{
                background: '#F3F4F4',
                border: '1px solid rgba(15,23,42,0.08)',
              }}
            >
              {/* Terminal bar */}
              <div
                className="flex items-center gap-2 px-4 py-4"
                style={{ borderBottom: '1px solid rgba(15,23,42,0.05)', background: 'rgba(15,23,42,0.02)' }}
              >
                <div className="w-2.5 h-2.5 rounded-full bg-red-400" />
                <div className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
                <div className="w-2.5 h-2.5 rounded-full bg-green-400" />
                <span
                  className="ml-2 text-[10px] font-black uppercase tracking-tighter"
                  style={{ color: 'rgba(15,23,42,0.5)', fontFamily: 'monospace' }}
                >
                  brain-half — engine.v1
                </span>
              </div>

              {/* Content */}
              <div className="p-5 space-y-3" style={{ fontFamily: 'monospace', fontSize: 12 }}>
                {[
                  { c: '#10b981', t: '✓ Analysing job description...' },
                  { c: '#10b981', t: '✓ Matching skills to ATS keywords...' },
                  { c: '#10b981', t: '✓ Generating professional summary...' },
                  { c: '#10b981', t: '✓ Building 2-page layout...' },
                  { c: '#3b82f6', t: '→ Exporting PDF...' },
                ].map((line, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -8 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.3 + i * 0.15 }}
                    style={{ color: line.c }}
                  >
                    {line.t}
                  </motion.div>
                ))}
                <motion.div
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: [0, 1, 0] }}
                  viewport={{ once: true }}
                  transition={{ delay: 1.2, duration: 1, repeat: Infinity }}
                  style={{ color: '#10b981', display: 'inline-block' }}
                >
                  █
                </motion.div>
              </div>

              {/* Success banner */}
              <div
                className="mx-4 mb-4 rounded-xl px-4 py-3 flex items-center gap-3"
                style={{ background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.25)' }}
              >
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                  style={{ background: 'rgba(16,185,129,0.2)' }}
                >
                  <FileText size={15} color="#10b981" />
                </div>
                <div>
                  <p className="text-xs font-black text-slate-900" style={{ fontFamily: 'system-ui' }}>CV Ready</p>
                  <p className="text-[10px] text-slate-500 font-medium" style={{ fontFamily: 'system-ui' }}>
                    ATS score: 94% · 2 pages
                  </p>
                </div>
                <div
                  className="ml-auto text-xs font-black"
                  style={{ color: '#059669', fontFamily: 'system-ui' }}
                >
                  Download
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ════════════════════════════════
          FAQ SECTION
      ════════════════════════════════ */}
      <section className="relative z-10 px-5 sm:px-8 lg:px-16 py-24 max-w-4xl mx-auto">
        <motion.div {...inView(0)} className="text-center mb-16">
          <h2 className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tight mb-4">
            Frequently Asked <span className="text-emerald-500">Questions</span>
          </h2>
          <p className="text-slate-500 font-medium">Everything you need to know about Brainhalf.</p>
        </motion.div>

        <div className="space-y-4">
          {[
            {
              q: "Is Brainhalf really free?",
              a: "Yes! Core features like our CV builder and basic PDF tools are completely free to use. We believe professional tools should be accessible to everyone."
            },
            {
              q: "Is my data secure?",
              a: "Absolutely. We use industry-standard encryption and privacy-first practices. Your documents are processed securely and your data is never sold to third parties."
            },
            {
              q: "How does the AI CV builder work?",
              a: "Our AI analyzes your input and professional history to suggest impactful bullet points, optimize for ATS (Applicant Tracking Systems), and ensure professional formatting."
            },
            {
              q: "Can I use Brainhalf on mobile?",
              a: "Yes, Brainhalf is fully responsive and works perfectly on smartphones, tablets, and desktops."
            }
          ].map((faq, i) => (
            <motion.div
              key={i}
              {...inView(0.1 * i)}
              className="bg-white border border-slate-100 p-8 rounded-[2rem] shadow-sm hover:shadow-md transition-all"
            >
              <h3 className="text-lg font-black text-slate-900 mb-2">{faq.q}</h3>
              <p className="text-slate-500 font-medium leading-relaxed">{faq.a}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ════════════════════════════════
          CTA SECTION
      ════════════════════════════════ */}
      <section
        className="relative z-10 px-5 sm:px-8 lg:px-16 py-24 max-w-5xl mx-auto"
        style={{ borderTop: '1px solid rgba(15,23,42,0.06)' }}
      >
        <motion.div
          {...inView(0)}
          className="relative rounded-[3rem] overflow-hidden text-center px-8 py-16 sm:py-20"
          style={{
            background: 'linear-gradient(135deg,rgba(16,185,129,0.08) 0%,rgba(59,130,246,0.05) 50%,rgba(168,85,247,0.05) 100%)',
            border: '1px solid rgba(16,185,129,0.15)',
          }}
        >
          {/* Top glow */}
          <div
            className="absolute top-0 left-0 right-0 h-px"
            style={{ background: 'linear-gradient(90deg,transparent,#10b981,#3b82f6,#a855f7,transparent)' }}
          />

          <motion.h2
            {...inView(0.1)}
            className="text-4xl sm:text-6xl font-black text-slate-900 mb-4"
            style={{ fontFamily: 'system-ui,sans-serif', letterSpacing: '-0.04em' }}
          >
            Ready to level up?
          </motion.h2>

          <motion.p
            {...inView(0.2)}
            className="text-base mb-10 max-w-md mx-auto text-slate-500 font-medium"
            style={{ fontFamily: 'system-ui,sans-serif' }}
          >
            Join professionals building better careers with Brain Half.
            Free, fast and completely private.
          </motion.p>

          <motion.div {...inView(0.3)} className="flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={() => navigate('/register')}
              className="flex items-center gap-2.5 px-10 py-4 font-black rounded-2xl text-sm transition-all active:scale-[0.97] bg-slate-900 text-white shadow-xl shadow-slate-200 hover:bg-black"
            >
              Create free account <ArrowRight size={16} />
            </button>
            <button
              onClick={() => navigate('/cv-builder')}
              className="flex items-center gap-2 px-10 py-4 font-black rounded-2xl text-sm transition-all active:scale-[0.97] bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-50"
            >
              Explore CV Builder
            </button>
          </motion.div>
        </motion.div>
      </section>
    </div>
  );
};


export default Landing;
