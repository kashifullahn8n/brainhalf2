import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import SEO from '../components/SEO';
import FAQ from '../components/FAQ';
import {
  Bot, FileText, LayoutTemplate, Library,
  Shield, ArrowRight, Lock, Star, Check, Sparkles,
  Users, ChevronRight, Briefcase,
  ShieldCheck, CheckCircle2, ZapOff, Search, Brain,
  User, Menu, X, FileOutput, Zap, Globe
} from 'lucide-react';
import { cn } from '../lib/utils';
import { analytics } from '../lib/analytics';

/* ─────────────────────────────────────────────────────── */
/*  CONSTANTS                                              */
/* ─────────────────────────────────────────────────────── */

const NAV_LINKS = [
  { label: 'Tools',   href: '#tools'    },
  { label: 'Pricing', href: '#pricing'  },
  { label: 'Blog',    href: '/blogs'    },
  { label: 'About',   href: '/contact-us' },
];

const TOOLS = [
  { icon: Bot,           title: 'AI Career Strategist', desc: 'Chat with AI to perfect your CV — bullet rewrites, ATS scoring, and coaching in real time.', path: '/cv-builder/edit',           color: 'emerald', size: 'large'  },
  { icon: FileText,      title: 'CV Builder',           desc: '12+ ATS-optimized templates. Export pixel-perfect PDFs in one click.',                     path: '/cv-builder',                color: 'blue',    size: 'medium' },
  { icon: LayoutTemplate,title: 'Data Extractor',       desc: 'Extract structured data from any PDF or image with 98%+ accuracy, powered by AI OCR.',     path: '/extract-data-from-pdf-ai',  color: 'violet'               },
  { icon: Library,       title: 'PDF Merger',           desc: 'Merge unlimited PDFs in 2 seconds — 100% private, files never stored.',                    path: '/merge-pdf-online-free',     color: 'orange'               },
  { icon: Shield,        title: 'PII Redactor',         desc: 'Permanently erase sensitive data. Pixel-level removal that cannot be reversed.',            path: '/redaction-tool',            color: 'rose'                 },
  { icon: FileOutput,    title: 'Doc to PDF',           desc: 'Convert DOCX, PPTX, or ODT to PDF in seconds without losing any formatting.',              path: '/convert-docx-to-pdf-fast',  color: 'cyan'                 },
  { icon: Brain,         title: 'AI Doc Intelligence',  desc: 'Upload any document — get instant summaries, Q&A, insights, and translations.',            path: '/ai-document-intelligence',  color: 'lime'                 },
];

const COLOR_MAP: Record<string, { text: string; iconBg: string; border: string }> = {
  emerald: { text: 'text-emerald-600', iconBg: 'bg-emerald-500/10', border: 'group-hover:border-emerald-200'  },
  blue:    { text: 'text-blue-600',    iconBg: 'bg-blue-500/10',    border: 'group-hover:border-blue-200'     },
  violet:  { text: 'text-violet-600',  iconBg: 'bg-violet-500/10',  border: 'group-hover:border-violet-200'   },
  orange:  { text: 'text-orange-600',  iconBg: 'bg-orange-500/10',  border: 'group-hover:border-orange-200'   },
  rose:    { text: 'text-rose-600',    iconBg: 'bg-rose-500/10',    border: 'group-hover:border-rose-200'     },
  cyan:    { text: 'text-cyan-600',    iconBg: 'bg-cyan-500/10',    border: 'group-hover:border-cyan-200'     },
  lime:    { text: 'text-lime-600',    iconBg: 'bg-lime-500/10',    border: 'group-hover:border-lime-200'     },
};

/* SSR-safe: final values baked into prerendered HTML */
const STATS = [
  { display: '7+',   label: 'Professional Tools'       },
  { display: '12+',  label: 'CV Templates'             },
  { display: '98%+', label: 'OCR Accuracy'             },
  { display: '100%', label: 'Privacy-First Processing' },
];

const TRUST_BADGES = [
  { icon: ShieldCheck, label: 'Files auto-deleted after 1h'  },
  { icon: Lock,        label: '256-bit AES Encryption'       },
  { icon: Zap,         label: 'Processes in < 3 seconds'     },
  { icon: Globe,       label: 'No data sold — ever'          },
];

/* ─────────────────────────────────────────────────────── */
/*  ANIMATION HELPERS                                      */
/* ─────────────────────────────────────────────────────── */
const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] as const },
});

/* ─────────────────────────────────────────────────────── */
/*  SUB-COMPONENTS                                         */
/* ─────────────────────────────────────────────────────── */

/** Sticky top navigation */
const Navbar: React.FC<{ onCtaClick: () => void }> = ({ onCtaClick }) => {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const handleNavClick = (href: string) => {
    setOpen(false);
    if (href.startsWith('#')) {
      document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate(href);
    }
  };

  return (
    <header className="fixed top-0 inset-x-0 z-50 border-b border-slate-200/60 bg-white/80 backdrop-blur-xl">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <button onClick={() => navigate('/')} className="flex items-center gap-2 font-black text-xl text-slate-900 tracking-tight">
          <div className="w-8 h-8 rounded-xl bg-emerald-500 flex items-center justify-center text-white font-black text-sm">B</div>
          Brainhalf
        </button>

        {/* Desktop links */}
        <ul className="hidden md:flex items-center gap-1" role="menubar">
          {NAV_LINKS.map(l => (
            <li key={l.label} role="none">
              <button
                role="menuitem"
                onClick={() => handleNavClick(l.href)}
                className="px-4 py-2 text-sm font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all"
              >
                {l.label}
              </button>
            </li>
          ))}
        </ul>

        {/* Desktop CTAs */}
        <div className="hidden md:flex items-center gap-3">
          <button onClick={() => navigate('/login')} className="px-4 py-2 text-sm font-bold text-slate-600 hover:text-slate-900 transition-colors">
            Login
          </button>
          <button
            onClick={onCtaClick}
            className="min-h-[40px] px-5 py-2 bg-slate-900 text-white text-sm font-black rounded-xl hover:bg-emerald-600 transition-all active:scale-95"
            aria-label="Get started for free"
          >
            Get Started Free
          </button>
        </div>

        {/* Mobile hamburger */}
        <button
          className="md:hidden w-10 h-10 flex items-center justify-center rounded-xl hover:bg-slate-100 transition-colors"
          onClick={() => setOpen(v => !v)}
          aria-label={open ? 'Close menu' : 'Open menu'}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </nav>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden overflow-hidden border-t border-slate-100 bg-white"
          >
            <div className="px-4 py-4 space-y-1">
              {NAV_LINKS.map(l => (
                <button
                  key={l.label}
                  onClick={() => handleNavClick(l.href)}
                  className="w-full text-left px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 rounded-xl transition-all"
                >
                  {l.label}
                </button>
              ))}
              <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
                <button onClick={() => { setOpen(false); navigate('/login'); }} className="w-full py-3 text-sm font-bold text-slate-600 hover:bg-slate-50 rounded-xl">Login</button>
                <button onClick={() => { setOpen(false); onCtaClick(); }} className="w-full min-h-[48px] py-3 bg-slate-900 text-white text-sm font-black rounded-xl hover:bg-emerald-600 transition-all">
                  Get Started Free
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

/** Horizontal trust bar */
const TrustBar: React.FC = () => (
  <div className="border-y border-slate-100 bg-slate-50/80 py-4">
    <div className="max-w-7xl mx-auto px-4 sm:px-6">
      <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
        {TRUST_BADGES.map(({ icon: Icon, label }) => (
          <div key={label} className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <Icon size={14} className="text-emerald-500 shrink-0" />
            <span>{label}</span>
          </div>
        ))}
      </div>
    </div>
  </div>
);

/** Site footer */
const Footer: React.FC = () => {
  const navigate = useNavigate();
  const year = 2026;

  const cols = [
    {
      heading: 'Tools',
      links: [
        { label: 'CV Builder',          href: '/cv-builder'               },
        { label: 'AI Career Strategist', href: '/cv-builder/edit'          },
        { label: 'PDF Merger',          href: '/merge-pdf-online-free'    },
        { label: 'Doc to PDF',          href: '/convert-docx-to-pdf-fast' },
        { label: 'PII Redactor',        href: '/redaction-tool'           },
        { label: 'Data Extractor',      href: '/extract-data-from-pdf-ai' },
        { label: 'AI Doc Intelligence', href: '/ai-document-intelligence' },
      ],
    },
    {
      heading: 'Company',
      links: [
        { label: 'Blog',       href: '/blogs'      },
        { label: 'Contact',    href: '/contact-us' },
        { label: 'Login',      href: '/login'      },
        { label: 'Register',   href: '/register'   },
      ],
    },
    {
      heading: 'Legal',
      links: [
        { label: 'Terms of Service', href: '/terms'      },
        { label: 'Privacy Policy',   href: '/privacy'    },
        { label: 'Disclaimer',       href: '/disclaimer' },
      ],
    },
  ];

  return (
    <footer className="bg-slate-900 text-slate-400" role="contentinfo">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 pb-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10 mb-14">
          {/* Brand column */}
          <div className="col-span-2 md:col-span-1">
            <button onClick={() => navigate('/')} className="flex items-center gap-2 font-black text-xl text-white mb-4">
              <div className="w-8 h-8 rounded-xl bg-emerald-500 flex items-center justify-center text-white text-sm font-black">B</div>
              Brainhalf
            </button>
            <p className="text-sm leading-relaxed text-slate-500 max-w-xs">
              The AI-powered career and document productivity suite — built for professionals who move fast.
            </p>
          </div>

          {/* Link columns */}
          {cols.map(col => (
            <div key={col.heading}>
              <h3 className="text-xs font-black uppercase tracking-widest text-slate-300 mb-4">{col.heading}</h3>
              <ul className="space-y-3">
                {col.links.map(l => (
                  <li key={l.label}>
                    <button
                      onClick={() => navigate(l.href)}
                      className="text-sm text-slate-500 hover:text-white transition-colors"
                    >
                      {l.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-slate-800 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-600">
          <span>© {year} Brainhalf. All rights reserved.</span>
          <span className="flex items-center gap-1">
            <ShieldCheck size={12} className="text-emerald-500" />
            Your documents are processed in ephemeral memory and never stored.
          </span>
        </div>
      </div>
    </footer>
  );
};

/* ─────────────────────────────────────────────────────── */
/*  MAIN PAGE                                              */
/* ─────────────────────────────────────────────────────── */
const Landing: React.FC = () => {
  const navigate = useNavigate();

  const faqs = [
    { q: 'Is Brainhalf really free?',          a: 'Yes. Brainhalf offers a generous free tier for all tools. Guest users can process up to 2 files per tool without any account. Creating a free account unlocks unlimited usage and the ability to save CV drafts.' },
    { q: 'Is my data secure?',                  a: 'Absolutely. All documents are processed in ephemeral server memory. We never store your files — they are permanently deleted within the same request lifecycle. We also use 256-bit AES encryption in transit.' },
    { q: 'How does the AI CV builder work?',    a: 'Our AI Career Strategist analyzes your experience and rewrites your bullet points to be ATS-optimized, metrics-driven, and impactful. It uses the latest large language models to articulate your achievements with precision.' },
    { q: 'What is the benefit of signing up?',  a: 'Registered users unlock unlimited tool usage, CV draft storage, full AI Career Strategist sessions, priority processing, and access to their entire document history.' },
    { q: 'Can I use Brainhalf on mobile?',      a: 'Yes. Brainhalf is fully responsive and touch-optimized. You can build your CV or merge PDFs directly from your phone or tablet.' },
    { q: 'How accurate is the Data Extractor?', a: 'Our AI-powered OCR consistently achieves 98%+ accuracy on standard business documents, invoices, and resumes. You can also define a custom JSON schema to ensure data is structured exactly how you need it.' },
  ];

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        name: 'Brainhalf',
        url: 'https://brainhalf.com',
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web Browser',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        featureList: [
          'AI ATS CV Builder with 12+ Premium Layouts',
          'PDF Merger — merge files in 2 seconds, 100% private',
          'DOCX to PDF Converter — instant, no formatting loss',
          'PII Redactor — permanently erase sensitive data',
          'AI Data Extractor — 98%+ accuracy OCR from any document',
          'AI Document Intelligence — Q&A, summaries, translation',
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: faqs.map(f => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
    ],
  };

  const handlePrimaryCtaClick = () => {
    analytics.ctaClick('hero', 'start-building');
    navigate('/cv-builder/edit');
  };

  return (
    <>
      <SEO
        title="AI Career & Document Suite — Free"
        description="Brainhalf: Build ATS-optimized CVs, merge PDFs, redact sensitive data, and extract document insights instantly. 7 premium AI tools, 100% free."
        structuredData={structuredData}
      />

      <Navbar onCtaClick={handlePrimaryCtaClick} />

      <main className="min-h-screen bg-white text-slate-900 overflow-x-hidden selection:bg-emerald-100 selection:text-emerald-900 pt-16">

        {/* ══════════════════════════════════════════════ */}
        {/* HERO                                          */}
        {/* ══════════════════════════════════════════════ */}
        <section className="relative px-4 sm:px-6 pt-20 pb-12 sm:pt-28 sm:pb-16 overflow-hidden">
          {/* Background glow */}
          <div aria-hidden className="absolute inset-0 pointer-events-none">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[500px] bg-emerald-400/10 rounded-full blur-[120px]" />
          </div>

          <div className="relative max-w-7xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">

              {/* Left — copy */}
              <div className="text-center lg:text-left">
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold mb-6"
                >
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Now in Beta — Completely Free
                </motion.div>

                <motion.h1
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, delay: 0.1 }}
                  className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-black tracking-tighter leading-[1.05] text-slate-900 mb-6"
                >
                  Master Your Career<br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 to-teal-400">with AI Intelligence</span>
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, delay: 0.2 }}
                  className="text-lg sm:text-xl text-slate-500 font-medium leading-relaxed max-w-xl mx-auto lg:mx-0 mb-10"
                >
                  Build ATS-ready CVs, extract document data, merge PDFs,
                  and permanently erase sensitive information — all in one private, secure suite.
                </motion.p>

                {/* CTAs — Fat Finger Rule: min-h-[52px] */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.3 }}
                  className="flex flex-wrap justify-center lg:justify-start gap-4 mb-10"
                >
                  <button
                    onClick={handlePrimaryCtaClick}
                    className="group relative min-h-[52px] px-8 py-3 bg-slate-900 text-white font-black text-sm rounded-2xl shadow-xl hover:bg-black active:scale-95 transition-all overflow-hidden"
                    aria-label="Start building your CV for free"
                  >
                    <span className="relative z-10 flex items-center gap-2.5">
                      Start Building Free
                      <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                    </span>
                    <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 to-teal-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </button>

                  <button
                    onClick={() => { analytics.ctaClick('hero', 'guest-mode'); navigate('/pdf-merger'); }}
                    className="min-h-[52px] px-8 py-3 border-2 border-slate-200 text-slate-700 font-black text-sm rounded-2xl hover:bg-slate-50 hover:border-slate-300 active:scale-95 transition-all"
                    aria-label="Try guest mode — no account needed"
                  >
                    Try Guest Mode
                  </button>
                </motion.div>

                {/* Social proof row */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="flex items-center justify-center lg:justify-start gap-4"
                >
                  <div className="flex -space-x-2.5">
                    {['from-indigo-400 to-blue-500', 'from-rose-400 to-red-500', 'from-amber-400 to-orange-500', 'from-emerald-400 to-teal-500'].map((g, i) => (
                      <div key={i} className={`w-9 h-9 rounded-full border-2 border-white bg-gradient-to-br ${g} flex items-center justify-center text-white shadow-sm`}>
                        <User size={16} strokeWidth={2.5} />
                      </div>
                    ))}
                    <div className="w-9 h-9 rounded-full border-2 border-white bg-emerald-100 flex items-center justify-center text-emerald-700 text-[11px] font-black">
                      5k+
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center gap-0.5 text-amber-400">
                      {[1,2,3,4,5].map(i => <Star key={i} size={13} fill="currentColor" />)}
                    </div>
                    <p className="text-[11px] font-bold text-slate-400 mt-0.5">Trusted by professionals worldwide</p>
                  </div>
                </motion.div>
              </div>

              {/* Right — Before/After card */}
              <motion.div
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, delay: 0.3 }}
                className="hidden lg:flex flex-col gap-5"
              >
                <div className="absolute inset-0 bg-emerald-500/10 blur-[80px] rounded-full pointer-events-none" />

                {/* BEFORE */}
                <div className="relative p-7 bg-slate-50 border border-slate-200 rounded-3xl opacity-80 hover:opacity-100 transition-all duration-500 hover:-rotate-1 hover:-translate-y-1">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-[10px] font-black text-rose-500 uppercase tracking-widest bg-rose-50 px-2.5 py-1 rounded-full border border-rose-100">Original Draft</span>
                    <span className="flex items-center gap-1.5 text-rose-500 text-[10px] font-bold uppercase tracking-widest">
                      <ZapOff size={12} /> 32% ATS Score
                    </span>
                  </div>
                  <p className="text-slate-500 text-base line-through decoration-rose-300 decoration-2 italic font-medium leading-relaxed">
                    "Managed sales team and handled various client accounts for the quarter."
                  </p>
                  <div className="mt-5 flex gap-2">
                    <div className="h-1.5 w-1/3 bg-rose-200 rounded-full" />
                    <div className="h-1.5 w-2/3 bg-slate-100 rounded-full" />
                  </div>
                </div>

                {/* AFTER */}
                <div className="relative p-7 bg-slate-900 border border-emerald-500/30 rounded-3xl shadow-2xl shadow-emerald-500/15 hover:-translate-y-1 transition-transform duration-500">
                  <div className="absolute -top-3 -right-3 w-9 h-9 rounded-full bg-slate-900 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shadow-lg">
                    <Sparkles size={16} />
                  </div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">AI-Enhanced</span>
                    <span className="flex items-center gap-1.5 text-emerald-400 text-[10px] font-bold uppercase tracking-widest">
                      <CheckCircle2 size={12} /> 94% ATS Match
                    </span>
                  </div>
                  <p className="text-white text-base font-medium leading-relaxed">
                    "Led a cross-functional sales squad of 12, driving a{' '}
                    <span className="text-emerald-400 font-bold bg-emerald-500/10 px-1 rounded">34% YoY revenue growth</span>
                    {' '}and exceeding Q4 targets by $2.1M."
                  </p>
                  <div className="mt-5 flex gap-2">
                    <div className="h-1.5 w-[94%] bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full" />
                    <div className="h-1.5 w-[6%] bg-slate-800 rounded-full" />
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* ══════════════════════════════════════════════ */}
        {/* TRUST BAR                                     */}
        {/* ══════════════════════════════════════════════ */}
        <TrustBar />

        {/* ══════════════════════════════════════════════ */}
        {/* STATS                                         */}
        {/* ══════════════════════════════════════════════ */}
        <section className="px-4 sm:px-6 py-16 bg-slate-50">
          <div className="max-w-4xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-8">
            {STATS.map((s, i) => (
              <motion.div key={i} {...fadeUp(i * 0.08)} className="text-center group">
                <div className="text-4xl sm:text-5xl font-black text-slate-900 mb-2 group-hover:text-emerald-600 transition-colors duration-300">
                  {s.display}
                </div>
                <div className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-400">
                  {s.label}
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ══════════════════════════════════════════════ */}
        {/* TOOLS BENTO GRID                              */}
        {/* ══════════════════════════════════════════════ */}
        <section id="tools" className="px-4 sm:px-6 py-24 max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
            <div>
              <motion.div {...fadeUp(0)} className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest mb-5">
                Professional Toolkit
              </motion.div>
              <motion.h2 {...fadeUp(0.08)} className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tighter">
                Every tool you need. <br />
                <span className="text-emerald-600">Zero subscriptions.</span>
              </motion.h2>
            </div>
            <motion.p {...fadeUp(0.15)} className="text-base text-slate-500 font-medium max-w-sm">
              A curated suite of high-performance AI tools — designed to remove the friction from career management and document workflows.
            </motion.p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-5 auto-rows-[260px]">
            {TOOLS.map((tool, i) => {
              const Icon = tool.icon;
              const colors = COLOR_MAP[tool.color];
              const isLarge  = tool.size === 'large';
              const isMedium = tool.size === 'medium';
              return (
                <motion.article
                  key={tool.title}
                  {...fadeUp(i * 0.07)}
                  onClick={() => navigate(tool.path)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={e => e.key === 'Enter' && navigate(tool.path)}
                  aria-label={`Open ${tool.title}`}
                  className={cn(
                    'group relative p-8 cursor-pointer flex flex-col justify-between',
                    'rounded-3xl border border-slate-200 bg-white',
                    'hover:shadow-xl transition-all duration-300',
                    colors.border,
                    isLarge  ? 'sm:col-span-2 sm:row-span-2 lg:col-span-3 lg:row-span-2' : '',
                    isMedium ? 'sm:col-span-2 lg:col-span-3' : 'lg:col-span-2',
                  )}
                >
                  <div>
                    <div className={cn('w-14 h-14 rounded-2xl flex items-center justify-center mb-6 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3', colors.iconBg, colors.text)}>
                      <Icon size={isLarge ? 28 : 24} />
                    </div>
                    <h3 className={cn('font-black text-slate-900 tracking-tight mb-3', isLarge ? 'text-3xl' : 'text-lg')}>
                      {tool.title}
                    </h3>
                    <p className={cn('text-slate-500 font-medium leading-relaxed', isLarge ? 'text-base max-w-xs' : 'text-sm')}>
                      {tool.desc}
                    </p>
                  </div>
                  <div className={cn('mt-6 flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest transition-all', colors.text)}>
                    Open tool <ChevronRight size={13} className="group-hover:translate-x-1 transition-transform" />
                  </div>
                </motion.article>
              );
            })}
          </div>
        </section>

        {/* ══════════════════════════════════════════════ */}
        {/* AI ASSISTANT DEMO                             */}
        {/* ══════════════════════════════════════════════ */}
        <section id="assistant" className="px-4 sm:px-6 py-24 bg-slate-900 relative overflow-hidden">
          <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_60%_50%,_#065f4640,_transparent_60%)]" />
          <div className="max-w-7xl mx-auto relative z-10 grid lg:grid-cols-2 gap-16 items-center">

            {/* Copy */}
            <div>
              <motion.div {...fadeUp(0)} className="w-14 h-14 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 mb-8 border border-emerald-500/20">
                <Bot size={28} />
              </motion.div>
              <motion.h2 {...fadeUp(0.08)} className="text-3xl sm:text-5xl font-black text-white tracking-tighter mb-6">
                Your personal<br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300">Career Strategist</span>
              </motion.h2>
              <motion.p {...fadeUp(0.15)} className="text-lg text-slate-400 font-medium leading-relaxed mb-10">
                Stop wrestling with bland bullet points. Our AI Career Strategist transforms your raw experience into a compelling professional narrative — ATS-proof and interview-ready.
              </motion.p>
              <div className="grid sm:grid-cols-2 gap-6">
                {[
                  { icon: <Briefcase size={18} className="text-emerald-400" />, t: 'ATS-Proofed Output',    d: 'Automatically scored and optimized for modern recruitment software.'    },
                  { icon: <Zap        size={18} className="text-blue-400"    />, t: 'Instant Refinement',   d: 'Turn vague responsibilities into high-impact, metrics-driven achievements.' },
                ].map((f, i) => (
                  <motion.div key={i} {...fadeUp(0.2 + i * 0.08)} className="flex gap-4">
                    <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center shrink-0 mt-0.5">{f.icon}</div>
                    <div>
                      <h4 className="text-white font-black text-sm mb-1">{f.t}</h4>
                      <p className="text-slate-500 text-xs font-medium leading-relaxed">{f.d}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Chat mockup */}
            <motion.div {...fadeUp(0.3)} className="relative">
              <div aria-hidden className="absolute -inset-6 bg-emerald-500/15 blur-[80px] rounded-full" />
              <div className="relative bg-slate-800/50 backdrop-blur-2xl border border-white/10 rounded-3xl overflow-hidden shadow-2xl">
                {/* Window chrome */}
                <div className="px-6 py-4 bg-white/5 border-b border-white/10 flex items-center gap-3">
                  <div className="flex gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-red-500/50" />
                    <div className="w-3 h-3 rounded-full bg-amber-500/50" />
                    <div className="w-3 h-3 rounded-full bg-emerald-500/50" />
                  </div>
                  <div className="flex-1 text-center text-[10px] font-black text-slate-500 uppercase tracking-widest">
                    Brainhalf Career Strategist
                  </div>
                </div>

                {/* Messages */}
                <div className="p-8 space-y-6">
                  <div className="flex justify-end">
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9, x: 16 }}
                      whileInView={{ opacity: 1, scale: 1, x: 0 }}
                      viewport={{ once: true }}
                      className="bg-emerald-500 text-white px-5 py-4 rounded-3xl rounded-tr-none text-sm font-semibold shadow-xl max-w-[80%]"
                    >
                      How do I make my sales manager role sound more impressive?
                    </motion.div>
                  </div>

                  <div className="flex justify-start">
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9, x: -16 }}
                      whileInView={{ opacity: 1, scale: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.6 }}
                      className="bg-white/10 border border-white/5 text-slate-300 px-5 py-4 rounded-3xl rounded-tl-none text-sm font-medium max-w-[90%]"
                    >
                      <div className="flex items-center gap-2 text-emerald-400 font-black text-[10px] uppercase tracking-widest mb-3">
                        <Sparkles size={11} /> AI Suggestion
                      </div>
                      <p className="text-slate-400 mb-3 text-xs">Instead of "Managed sales team", try:</p>
                      <div className="p-3 bg-black/30 rounded-2xl border border-white/5 text-white font-medium text-sm leading-relaxed italic">
                        "Orchestrated a 12-person cross-functional sales squad, delivering{' '}
                        <span className="text-emerald-400 font-bold not-italic bg-emerald-500/10 px-1 rounded">34% YoY revenue growth</span>
                        {' '}and exceeding Q4 targets by $2.1M."
                      </div>
                    </motion.div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* ══════════════════════════════════════════════ */}
        {/* PRICING                                       */}
        {/* ══════════════════════════════════════════════ */}
        <section id="pricing" className="px-4 sm:px-6 py-24 max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <motion.div {...fadeUp(0)} className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100 text-[10px] font-black uppercase tracking-widest mb-5">
              No Hidden Fees
            </motion.div>
            <motion.h2 {...fadeUp(0.08)} className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tighter mb-4">
              Elite Access. <span className="text-emerald-600">Zero Cost.</span>
            </motion.h2>
            <motion.p {...fadeUp(0.15)} className="text-base text-slate-500 font-medium max-w-md mx-auto">
              We're in Beta — experience the full power of Brainhalf before pricing launches.
            </motion.p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 max-w-2xl mx-auto gap-7">
            {([
              {
                tier: 'Guest',
                badge: null as string | null,
                price: '$0',
                period: 'No Account Needed',
                desc: 'Jump in immediately. No email. No commitment.',
                features: ['Process 2 files per tool', 'All 7 tools accessible', 'No account required', 'Files auto-deleted after 1 hour'],
                cta: 'Start Now — No Sign Up',
                popular: false,
              },
              {
                tier: 'Professional',
                badge: '🎉 Beta Early Access' as string | null,
                price: '$0',
                period: 'Free — Limited Time',
                desc: 'Full unlimited access while we are in Beta. Lock in your free account before pricing launches.',
                features: ['Unlimited tool usage', 'Save & manage CV drafts', 'Full AI Career Strategist', 'CV Library storage', 'Priority speed processing'],
                cta: 'Sign Up Free — Claim Your Spot',
                popular: true,
              },
            ] as { tier: string; badge: string | null; price: string; period: string; desc: string; features: string[]; cta: string; popular: boolean }[]).map((plan, i) => (
              <motion.div
                key={plan.tier}
                {...fadeUp(i * 0.1)}
                className={cn(
                  'relative flex flex-col rounded-3xl p-8 border transition-all duration-300',
                  plan.popular
                    ? 'bg-white border-emerald-200 shadow-2xl shadow-emerald-100 md:scale-[1.03] z-10'
                    : 'bg-slate-50 border-slate-200 hover:border-slate-300 hover:shadow-md',
                )}
              >
                {plan.popular && (
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 px-4 py-1.5 bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest rounded-full shadow-lg">
                    Most Popular
                  </div>
                )}

                <div className="mb-8">
                  <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                    <span className="text-xs font-black uppercase tracking-widest text-slate-400">{plan.tier}</span>
                    {plan.badge && (
                      <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-black uppercase tracking-widest">{plan.badge}</span>
                    )}
                  </div>
                  <div className="flex items-baseline gap-2 mb-3">
                    <span className="text-5xl font-black text-slate-900">{plan.price}</span>
                    <span className="text-slate-400 text-xs font-bold uppercase tracking-widest">/ {plan.period}</span>
                  </div>
                  <p className="text-sm text-slate-500 font-medium leading-relaxed">{plan.desc}</p>
                </div>

                <div className="flex-1 space-y-4 mb-8">
                  {plan.features.map(f => (
                    <div key={f} className="flex items-center gap-3">
                      <div className="w-5 h-5 rounded-full bg-emerald-50 flex items-center justify-center shrink-0">
                        <Check size={11} className="text-emerald-500" />
                      </div>
                      <span className="text-sm text-slate-600 font-medium">{f}</span>
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => {
                    analytics.pricingCtaClick(plan.tier, plan.cta);
                    plan.tier === 'Guest' ? navigate('/cv-builder') : navigate('/register');
                  }}
                  className={cn(
                    'w-full min-h-[52px] py-3 rounded-2xl font-black text-sm transition-all active:scale-[0.98]',
                    plan.popular
                      ? 'bg-emerald-500 text-white hover:bg-emerald-400 shadow-xl shadow-emerald-500/20'
                      : 'bg-slate-900 text-white hover:bg-black',
                  )}
                >
                  {plan.cta}
                </button>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ══════════════════════════════════════════════ */}
        {/* FAQ                                           */}
        {/* ══════════════════════════════════════════════ */}
        <section className="bg-slate-50 px-4 sm:px-6 py-24">
          <FAQ items={faqs} subtitle="Everything you need to know before getting started." />
        </section>

        {/* ══════════════════════════════════════════════ */}
        {/* FINAL CTA BANNER                              */}
        {/* ══════════════════════════════════════════════ */}
        <section className="px-4 sm:px-6 py-24 max-w-7xl mx-auto">
          <motion.div
            {...fadeUp(0)}
            className="relative rounded-3xl overflow-hidden text-center px-6 py-20 sm:py-28 bg-slate-900"
          >
            <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_#064e3b80,_transparent_60%)] pointer-events-none" />
            <div aria-hidden className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-emerald-400/50 to-transparent" />

            <div className="relative z-10 max-w-2xl mx-auto">
              <h2 className="text-4xl sm:text-6xl font-black text-white tracking-tighter mb-6 leading-tight">
                Architect Your<br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300">Future.</span>
              </h2>
              <p className="text-lg text-slate-400 font-medium mb-12 leading-relaxed">
                Join thousands of forward-thinking professionals using Brainhalf to automate the mundane and focus on the monumental.
              </p>

              <div className="flex flex-wrap justify-center gap-5">
                <div className="flex flex-col items-center gap-2">
                  <button
                    onClick={() => navigate('/register')}
                    className="min-h-[52px] px-10 py-3 bg-emerald-500 text-white font-black text-sm rounded-2xl shadow-2xl shadow-emerald-500/25 hover:bg-emerald-400 active:scale-95 transition-all flex items-center gap-2.5"
                  >
                    Create Free Account <ArrowRight size={18} />
                  </button>
                  <span className="text-[11px] text-slate-500 font-medium">Unlock unlimited tools & CV storage</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <button
                    onClick={() => navigate('/cv-builder')}
                    className="min-h-[52px] px-10 py-3 bg-white/10 text-white font-black text-sm rounded-2xl hover:bg-white/20 backdrop-blur-md active:scale-95 transition-all"
                  >
                    Try Guest Mode
                  </button>
                  <span className="text-[11px] text-slate-500 font-medium">No signup — files auto-deleted</span>
                </div>
              </div>
            </div>
          </motion.div>
        </section>

      </main>

      <Footer />
    </>
  );
};

export default Landing;
