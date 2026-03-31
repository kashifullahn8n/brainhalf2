import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import SEO from '../components/SEO';
import FAQ from '../components/FAQ';
import {
  ArrowRight, Shield, Zap, FileText, CheckCircle2, ChevronRight,
  Star, ArrowUpRight, LayoutTemplate, Bot, Library, Lock,
  Check, Sparkles, Briefcase, ShieldCheck, ZapOff,
  Brain, FileOutput, Globe, Clock, Award, Users
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { cn } from '../lib/utils';

/* ─── TOOLS ─── */
const TOOLS = [
  { icon: Bot,            title: 'AI Career Strategist', desc: 'Chat with AI to transform your CV — live ATS scoring, bullet rewrites, and career coaching.',    path: '/cv-builder/edit',          color: 'emerald', size: 'large'  },
  { icon: FileText,       title: 'CV Builder',           desc: '12+ ATS-optimized templates. Export pixel-perfect PDFs in one click.',                            path: '/cv-builder',               color: 'blue',    size: 'medium' },
  { icon: LayoutTemplate, title: 'Data Extractor',       desc: 'Extract structured data from any PDF or image with 98%+ accuracy, powered by AI OCR.',             path: '/extract-data-from-pdf-ai', color: 'violet'               },
  { icon: Library,        title: 'PDF Merger',           desc: 'Merge unlimited PDFs in 2 seconds — 100% private, files never stored.',                            path: '/merge-pdf-online-free',    color: 'orange'               },
  { icon: Shield,         title: 'PII Redactor',         desc: 'Permanently erase sensitive data. Pixel-level removal that cannot be reversed.',                    path: '/redaction-tool',           color: 'rose'                 },
  { icon: FileOutput,     title: 'Doc to PDF',           desc: 'Convert DOCX, PPTX, or ODT to PDF in seconds without losing any formatting.',                      path: '/convert-docx-to-pdf-fast', color: 'cyan'                 },
  { icon: Brain,          title: 'AI Doc Intelligence',  desc: 'Upload any document — get instant summaries, Q&A, insights, and translations.',                    path: '/ai-document-intelligence', color: 'lime'                 },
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

const STATS = [
  { display: '7+',   label: 'AI-Powered Tools'         },
  { display: '12+',  label: 'CV Templates'             },
  { display: '98%+', label: 'Data Extraction Accuracy' },
  { display: '100%', label: 'Privacy-First Processing' },
];

const TRUST_BADGES = [
  { icon: ShieldCheck, label: 'Files deleted after processing' },
  { icon: Lock,        label: '256-bit AES Encryption'        },
  { icon: Zap,         label: 'Under 3 seconds to complete'   },
  { icon: Globe,       label: 'Zero data sold — ever'         },
];

/* ─── Global regions ─── */
const REGIONS = [
  { flag: '🇦🇪', country: 'UAE'         },
  { flag: '🇵🇰', country: 'Pakistan'    },
  { flag: '🇸🇦', country: 'Saudi Arabia'},
  { flag: '🇬🇧', country: 'UK'          },
  { flag: '🇺🇸', country: 'USA'         },
  { flag: '🇮🇳', country: 'India'       },
  { flag: '🇳🇬', country: 'Nigeria'     },
  { flag: '🇨🇦', country: 'Canada'      },
];

/* ─── Testimonials ─── */
const TESTIMONIALS = [
  {
    name: 'Sara Al-Mansouri',
    role: 'Product Manager · Dubai, UAE',
    initials: 'SA',
    gradient: 'from-emerald-400 to-teal-500',
    text: 'I rebuilt my entire CV in under 20 minutes. The AI rewrote my bullet points to include measurable outcomes I hadn\'t even thought to mention. Landed two interviews the same week.',
    rating: 5,
  },
  {
    name: 'James Okoye',
    role: 'Data Analyst · London, UK',
    initials: 'JO',
    gradient: 'from-blue-400 to-indigo-500',
    text: 'As a non-native English speaker, the AI Career Strategist was a game-changer. It rewrote my experience in professional British English that landed me a role at a top consulting firm.',
    rating: 5,
  },
  {
    name: 'Priya Mehta',
    role: 'HR Specialist · Bangalore, India',
    initials: 'PM',
    gradient: 'from-violet-400 to-purple-500',
    text: 'I use the PDF Merger and PII Redactor daily for candidate documents. The privacy guarantees are exactly what our data compliance team requires. Genuinely irreplaceable.',
    rating: 5,
  },
];

/* ─── ANIMATIONS ─── */
const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] as const },
});

/* ─── Trust Bar ─── */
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

/* ─── MAIN ─── */
const Landing: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const faqs = [
    { q: 'Is Brainhalf really free to use?',              a: 'Yes. Our core tools—including the CV Builder, PDF Merger, and Data Extractor—are free during our global beta phase. No credit card required.' },
    { q: 'Is my uploaded data secure and private?',       a: 'Absolute privacy is our core principle. Documents are processed in ephemeral memory and permanently purged within 1 hour or immediately after processing.' },
    { q: 'Are my files used to train AI models?',         a: 'No. Brainhalf enforces a strict "Zero Data Training" policy. Your documents are never used to train any machine learning or LLM model.' },
    { q: 'How does the AI CV Builder work?',              a: 'Our engine analyzes your experience against target job descriptions to rewrite bullet points for maximum ATS impact and metrics-driven clarity.' },
    { q: 'Is the ATS scoring accurate?',                  a: 'Our algorithm is modeled on leading HR platforms like Workday and Taleo to ensure your CV hits critical keyword and density thresholds.' },
    { q: 'Do you add watermarks to free output?',         a: 'Never. All users receive clean, unbranded, professional PDFs with no Brainhalf watermarks — regardless of account status.' },
    { q: 'What is the limit for Guest vs Registered?',    a: 'Guest mode allows rapid anonymous usage. Registered free accounts unlock unlimited CV storage, saved history, and priority AI processing.' },
    { q: 'Does Brainhalf support international languages?', a: 'Our AI engine supports 40+ languages. You can generate, optimize, and export CVs in almost any language.' },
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
      { '@type': 'FAQPage', mainEntity: faqs.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
    ],
  };

  return (
    <>
      <SEO
        title="AI Career & Document Suite — Free | Brainhalf"
        description="Brainhalf: Build ATS-optimized CVs, merge PDFs, redact sensitive data, and extract document insights. 7 professional AI tools, 100% free, 100% private."
        structuredData={structuredData}
      />

      <main className="min-h-screen bg-white text-slate-900 overflow-x-hidden selection:bg-emerald-100 selection:text-emerald-900">

        {/* ══ HERO ══ */}
        <section className="relative px-4 sm:px-6 pt-24 pb-16 sm:pt-32 sm:pb-20 overflow-hidden">
          <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,rgba(16,185,129,0.08),transparent)] pointer-events-none" />

          <div className="relative max-w-7xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-14 lg:gap-20 items-center">

              {/* Copy */}
              <div className="text-center lg:text-left">
                <motion.div
                  initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold mb-7"
                >
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  {t('hero.badge')}
                </motion.div>

                <motion.h1
                  id="hero-headline"
                  initial={{ opacity: 0.1, y: 20 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, delay: 0.1 }}
                  className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-black tracking-tighter leading-[1.04] text-slate-900 mb-6"
                  style={{ willChange: 'opacity, transform' }}
                >
                  {t('hero.headline')}<br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 to-teal-400">{t('hero.headlineHighlight')}</span>
                </motion.h1>

                <script dangerouslySetInnerHTML={{ __html: `requestAnimationFrame(function(){var h=document.getElementById('hero-headline');if(h){h.style.opacity='1';h.style.transform='translateY(0)'}})` }} />

                <motion.p
                  initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, delay: 0.2 }}
                  className="text-lg sm:text-xl text-slate-500 font-medium leading-relaxed max-w-xl mx-auto lg:mx-0 mb-8"
                >
                  {t('hero.subhead')}
                </motion.p>

                {/* Benefits */}
                <motion.ul
                  initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, delay: 0.25 }}
                  className="flex flex-col gap-3 mb-10 text-left mx-auto lg:mx-0 max-w-xl w-max sm:w-auto"
                >
                  {[t('hero.benefit1'), t('hero.benefit2'), t('hero.benefit3')].map((benefit, i) => (
                    <li key={i} className="flex items-start gap-3 text-slate-700 font-medium">
                      <div className="mt-0.5 bg-emerald-100 text-emerald-600 rounded-full p-0.5 shrink-0">
                        <Check size={14} strokeWidth={3} />
                      </div>
                      <span className="text-[15px] sm:text-base">{benefit}</span>
                    </li>
                  ))}
                </motion.ul>

                {/* CTAs */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.3 }}
                  className="flex flex-wrap justify-center lg:justify-start gap-4 mb-10"
                >
                  <button
                    onClick={() => navigate('/cv-builder/edit')}
                    className="group relative min-h-[52px] px-8 py-3 bg-slate-900 text-white font-black text-sm rounded-2xl shadow-xl hover:bg-black active:scale-95 transition-all overflow-hidden"
                    aria-label="Start building your CV for free"
                  >
                    <span className="relative z-10 flex items-center gap-2.5">
                      {t('hero.primaryCTA')}
                      <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                    </span>
                    <div className="absolute inset-0 bg-gradient-to-r from-emerald-600 to-teal-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </button>
                  <button
                    onClick={() => navigate('/pdf-merger')}
                    className="min-h-[52px] px-8 py-3 border-2 border-slate-200 text-slate-700 font-black text-sm rounded-2xl hover:bg-slate-50 hover:border-slate-300 active:scale-95 transition-all"
                  >
                    {t('hero.secondaryCTA')}
                  </button>
                </motion.div>

                {/* Region strip */}
                <motion.div
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="flex flex-wrap items-center justify-center lg:justify-start gap-2"
                >
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mr-1">Used in</span>
                  {REGIONS.map(r => (
                    <span key={r.country} title={r.country} className="flex items-center gap-1 px-2 py-1 bg-slate-50 rounded-lg text-[11px] font-bold text-slate-500 border border-slate-100">
                      <span>{r.flag}</span> {r.country}
                    </span>
                  ))}
                </motion.div>
              </div>

              {/* Before / After card */}
              <motion.div
                initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, delay: 0.3 }}
                className="hidden lg:flex flex-col gap-5"
              >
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

        {/* ══ TRUST BAR ══ */}
        <TrustBar />

        {/* ══ STATS ══ */}
        <section className="px-4 sm:px-6 py-16 bg-slate-50">
          <div className="max-w-4xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-8">
            {STATS.map((s, i) => (
              <motion.div key={i} {...fadeUp(i * 0.08)} className="text-center group">
                <div className="text-4xl sm:text-5xl font-black text-slate-900 mb-2 group-hover:text-emerald-600 transition-colors duration-300">
                  {s.display}
                </div>
                <div className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-400">{s.label}</div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ══ SOCIAL PROOF — GLOBAL PROFESSIONALS ══ */}
        <section className="px-4 sm:px-6 py-20 max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <motion.div {...fadeUp(0)} className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest mb-5">
              <Users size={11} /> Real Professionals. Real Results.
            </motion.div>
            <motion.h2 {...fadeUp(0.08)} className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tighter mb-4">
              Trusted across <span className="text-emerald-600">6 continents.</span>
            </motion.h2>
            <motion.p {...fadeUp(0.15)} className="text-base text-slate-500 font-medium max-w-lg mx-auto">
              From Lahore to Lagos, from Dubai to Dallas — Brainhalf gives every professional access to the same world-class tools.
            </motion.p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t, i) => (
              <motion.div
                key={t.name}
                {...fadeUp(i * 0.1)}
                className="bg-white border border-slate-100 rounded-3xl p-8 shadow-sm hover:shadow-lg hover:border-slate-200 transition-all duration-300 flex flex-col gap-6"
              >
                <div className="flex items-center gap-0.5">
                  {[1,2,3,4,5].map(s => <Star key={s} size={14} className="text-amber-400 fill-amber-400" />)}
                </div>
                <p className="text-slate-600 font-medium leading-relaxed text-sm flex-1">"{t.text}"</p>
                <div className="flex items-center gap-3 pt-4 border-t border-slate-50">
                  <div className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${t.gradient} flex items-center justify-center text-white font-black text-sm shrink-0`}>
                    {t.initials}
                  </div>
                  <div>
                    <p className="text-sm font-black text-slate-900">{t.name}</p>
                    <p className="text-xs font-medium text-slate-400">{t.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ══ TOOLS GRID ══ */}
        <section id="tools" className="px-4 sm:px-6 py-24 bg-slate-50">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
              <div>
                <motion.div {...fadeUp(0)} className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest mb-5">
                  Your Professional Toolkit
                </motion.div>
                <motion.h2 {...fadeUp(0.08)} className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tighter">
                  Every tool you need.<br />
                  <span className="text-emerald-600">Zero subscriptions.</span>
                </motion.h2>
              </div>
              <motion.p {...fadeUp(0.15)} className="text-base text-slate-500 font-medium max-w-sm">
                From CV building to document intelligence — one suite that replaces five separate tools.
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
                    role="button" tabIndex={0}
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
                      <h3 className={cn('font-black text-slate-900 tracking-tight mb-3', isLarge ? 'text-3xl' : 'text-lg')}>{tool.title}</h3>
                      <p className={cn('text-slate-500 font-medium leading-relaxed', isLarge ? 'text-base max-w-xs' : 'text-sm')}>{tool.desc}</p>
                    </div>
                    <div className={cn('mt-6 flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest transition-all', colors.text)}>
                      Open tool <ChevronRight size={13} className="group-hover:translate-x-1 transition-transform" />
                    </div>
                  </motion.article>
                );
              })}
            </div>
          </div>
        </section>

        {/* ══ AI STRATEGIST DEMO ══ */}
        <section id="assistant" className="px-4 sm:px-6 py-24 bg-slate-900 relative overflow-hidden">
          <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_60%_50%,_#065f4640,_transparent_60%)]" />
          <div className="max-w-7xl mx-auto relative z-10 grid lg:grid-cols-2 gap-16 items-center">

            <div>
              <motion.div {...fadeUp(0)} className="w-14 h-14 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 mb-8 border border-emerald-500/20">
                <Bot size={28} />
              </motion.div>
              <motion.h2 {...fadeUp(0.08)} className="text-3xl sm:text-5xl font-black text-white tracking-tighter mb-6">
                Your personal<br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300">Career Strategist</span>
              </motion.h2>
              <motion.p {...fadeUp(0.15)} className="text-lg text-slate-400 font-medium leading-relaxed mb-10">
                Stop wrestling with bland bullet points. Our AI transforms raw experience into a compelling professional narrative — ATS-proof and interview-ready.
              </motion.p>
              <div className="grid sm:grid-cols-2 gap-6">
                {[
                  { icon: <Briefcase size={18} className="text-emerald-400" />, t: 'ATS-Proofed Output',  d: 'Scored and optimized for Workday, Taleo, and Greenhouse — the world\'s top ATS platforms.'  },
                  { icon: <Award      size={18} className="text-amber-400"   />, t: 'Metrics-Driven Copy', d: 'AI identifies where to insert numbers and outcomes for maximum recruiter impact.'             },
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
                <div className="px-6 py-4 bg-white/5 border-b border-white/10 flex items-center gap-3">
                  <div className="flex gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-red-500/50" />
                    <div className="w-3 h-3 rounded-full bg-amber-500/50" />
                    <div className="w-3 h-3 rounded-full bg-emerald-500/50" />
                  </div>
                  <div className="flex-1 text-center text-[10px] font-black text-slate-500 uppercase tracking-widest">Brainhalf Career Strategist</div>
                </div>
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

        {/* ══ WHY BRAINHALF — VALUE PILLARS ══ */}
        <section className="px-4 sm:px-6 py-24 max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <motion.div {...fadeUp(0)} className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100 text-[10px] font-black uppercase tracking-widest mb-5">
              <Award size={11} /> Why Professionals Choose Brainhalf
            </motion.div>
            <motion.h2 {...fadeUp(0.08)} className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tighter mb-4">
              The only suite that's <span className="text-emerald-600">free, private,</span><br className="hidden sm:block" /> and actually powerful.
            </motion.h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: Globe,
                color: 'emerald',
                title: 'Built for Global Professionals',
                desc: 'Whether you\'re in Dubai, Delhi, or Detroit — Brainhalf works in 40+ languages and meets international privacy standards (GDPR-aligned).',
              },
              {
                icon: Clock,
                color: 'blue',
                title: 'Results in Minutes, Not Days',
                desc: 'From blank page to interview-ready CV in under 20 minutes. Our AI does the heavy lifting so you can focus on what matters.',
              },
              {
                icon: ShieldCheck,
                color: 'violet',
                title: 'Privacy You Can Actually Trust',
                desc: 'Zero file storage. Zero data brokering. Your documents are processed in memory and permanently deleted — no exceptions, no asterisks.',
              },
            ].map((p, i) => {
              const Icon = p.icon;
              return (
                <motion.div
                  key={p.title}
                  {...fadeUp(i * 0.1)}
                  className="p-8 rounded-3xl border border-slate-200 bg-white hover:shadow-lg hover:border-slate-300 transition-all duration-300"
                >
                  <div className={cn(
                    'w-14 h-14 rounded-2xl flex items-center justify-center mb-6',
                    p.color === 'emerald' ? 'bg-emerald-50 text-emerald-600' :
                    p.color === 'blue'    ? 'bg-blue-50 text-blue-600' :
                                           'bg-violet-50 text-violet-600'
                  )}>
                    <Icon size={26} />
                  </div>
                  <h3 className="text-xl font-black text-slate-900 tracking-tight mb-4">{p.title}</h3>
                  <p className="text-slate-500 font-medium leading-relaxed">{p.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* ══ PRICING ══ */}
        <section id="pricing" className="px-4 sm:px-6 py-24 bg-slate-50">
          <div className="max-w-7xl mx-auto">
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

            <div className="max-w-3xl mx-auto">
              <motion.div
                {...fadeUp(0.1)}
                className="relative rounded-3xl p-8 sm:p-12 border bg-white border-emerald-200 shadow-2xl shadow-emerald-100 overflow-hidden"
              >
                <div className="absolute top-0 right-0 p-6 opacity-5 pointer-events-none"><Sparkles size={120} /></div>
                <div className="flex flex-col md:flex-row gap-10 items-center">
                  <div className="flex-1 text-center md:text-left">
                    <span className="inline-flex px-3 py-1 bg-emerald-500 text-white text-[10px] font-black uppercase tracking-widest rounded-full mb-6">Professional Beta</span>
                    <div className="flex items-baseline justify-center md:justify-start gap-2 mb-4">
                      <span className="text-6xl font-black text-slate-900">$0</span>
                      <span className="text-slate-400 text-xs font-bold uppercase tracking-widest">/ for a limited time</span>
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-6">Unlock the full power of Brainhalf.</h3>
                    <button
                      onClick={() => navigate('/register')}
                      className="w-full bg-emerald-500 text-white min-h-[56px] py-3 rounded-2xl font-black text-sm hover:bg-emerald-400 shadow-xl shadow-emerald-500/20 transition-all active:scale-[0.98]"
                    >
                      Claim Your Free Account
                    </button>
                  </div>

                  <div className="flex-1 w-full space-y-4 py-4 md:border-l border-slate-100 md:pl-10">
                    {[
                      'Unlimited AI CV Builder usage',
                      'Save & manage 50+ CV drafts',
                      'Full AI Career Strategist access',
                      'Priority speed processing',
                      'Early access to all future tools',
                    ].map(f => (
                      <div key={f} className="flex items-center gap-3">
                        <div className="w-6 h-6 rounded-full bg-emerald-50 flex items-center justify-center shrink-0">
                          <Check size={14} className="text-emerald-500" />
                        </div>
                        <span className="text-sm text-slate-600 font-bold">{f}</span>
                      </div>
                    ))}
                    <p className="text-xs text-slate-400 mt-4 text-center md:text-left">
                      Prefer anonymity? <button onClick={() => navigate('/cv-builder')} className="text-slate-500 underline font-bold">Try Guest Mode</button>
                    </p>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* ══ FAQ ══ */}
        <section className="px-4 sm:px-6 py-24 bg-white">
          <FAQ
            items={faqs}
            subtitle="Essential answers for your professional growth."
            grid={true}
            footerLink={
              <button onClick={() => navigate('/faq')} className="inline-flex items-center gap-2 text-emerald-600 font-bold hover:text-emerald-700 transition-colors">
                View all FAQs <ChevronRight size={16} />
              </button>
            }
          />
        </section>

        {/* ══ FINAL CTA ══ */}
        <section className="px-4 sm:px-6 py-24 max-w-7xl mx-auto">
          <motion.div
            {...fadeUp(0)}
            className="relative rounded-3xl overflow-hidden text-center px-6 py-24 sm:py-32 bg-slate-900"
          >
            <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_#064e3b80,_transparent_60%)] pointer-events-none" />
            <div aria-hidden className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-emerald-400/50 to-transparent" />

            <div className="relative z-10 max-w-2xl mx-auto">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-slate-400 text-xs font-bold mb-8">
                <Globe size={12} className="text-emerald-400" /> Professional-Grade · Privacy-First · Globally Trusted
              </div>
              <h2 className="text-4xl sm:text-6xl font-black text-white tracking-tighter mb-6 leading-tight">
                Architect Your<br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300">Future.</span>
              </h2>
              <p className="text-lg text-slate-400 font-medium mb-12 leading-relaxed">
                Join professionals across 6 continents who use Brainhalf to build careers worth celebrating.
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
                    Try Without Signing Up
                  </button>
                  <span className="text-[11px] text-slate-500 font-medium">No account — files auto-deleted</span>
                </div>
              </div>
            </div>
          </motion.div>
        </section>

      </main>
    </>
  );
};

export default Landing;
