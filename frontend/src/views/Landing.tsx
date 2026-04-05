import Link from 'next/link';
import React from 'react';
import SEO from '../components/SEO';
import FAQ from '../components/FAQ';
import {
  ArrowRight, Shield, Zap, FileText, CheckCircle2, ChevronRight,
  Star, ArrowUpRight, LayoutTemplate, Bot, Library, Lock,
  Check, Sparkles, Briefcase, ShieldCheck, ZapOff,
  Brain, FileOutput, Globe, Clock, Award, Users
} from 'lucide-react';
import { cn } from '../lib/utils';
import Image from 'next/image';

const TOOLS = [
  { icon: Bot,            title: 'AI CV Builder',         desc: 'Build an ATS-optimized CV with templates plus AI rewrites, ATS scoring, and coaching.',            path: '/cv-builder',               color: 'emerald', size: 'large'  },
  { icon: LayoutTemplate, title: 'Data Extractor',       desc: 'Extract structured data from any PDF or image with 98%+ accuracy, powered by AI OCR.',             path: '/extractor', color: 'violet'               },
  { icon: Library,        title: 'PDF Merger',           desc: 'Merge unlimited PDFs in 2 seconds — 100% private, files never stored.',                            path: '/pdf-merger',    color: 'orange'               },
  { icon: Shield,         title: 'PII Redactor',         desc: 'Permanently erase sensitive data. Pixel-level removal that cannot be reversed.',                    path: '/redaction-tool',           color: 'rose'                 },
  { icon: FileOutput,     title: 'Doc to PDF',           desc: 'Convert DOCX, PPTX, or ODT to PDF in seconds without losing any formatting.',                      path: '/document-to-pdf', color: 'cyan'                 },
  { icon: Brain,          title: 'AI Doc Intelligence',  desc: 'Upload any document — get instant summaries, Q&A, insights, and translations.',                    path: '/ai-doc-intelligence', color: 'lime'                 },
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
  { display: '6+',   label: 'AI-Powered Tools'         },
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

const FAQS = [
  { q: 'Is Brainhalf really free to use?',              a: 'Yes. Our core tools—including the CV Builder, PDF Merger, and Data Extractor—are free during our global beta phase. No credit card required.' },
  { q: 'Is my uploaded data secure and private?',       a: 'Absolute privacy is our core principle. Documents are processed in ephemeral memory and permanently purged within 1 hour or immediately after processing.' },
  { q: 'Are my files used to train AI models?',         a: 'No. Brainhalf enforces a strict "Zero Data Training" policy. Your documents are never used to train any machine learning or LLM model.' },
  { q: 'How does the AI CV Builder work?',              a: 'Our engine analyzes your experience against target job descriptions to rewrite bullet points for maximum ATS impact and metrics-driven clarity.' },
  { q: 'Is the ATS scoring accurate?',                  a: 'Our algorithm is modeled on leading HR platforms like Workday and Taleo to ensure your CV hits critical keyword and density thresholds.' },
  { q: 'Do you add watermarks to free output?',         a: 'Never. All users receive clean, unbranded, professional PDFs with no Brainhalf watermarks — regardless of account status.' },
  { q: 'What is the limit for Guest vs Registered?',    a: 'Guest mode allows rapid anonymous usage. Registered free accounts unlock unlimited CV storage, saved history, and priority AI processing.' },
  { q: 'Does Brainhalf support international languages?', a: 'Our AI engine supports 40+ languages. You can generate, optimize, and export CVs in almost any language.' },
];

export default function Landing() {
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
      { '@type': 'FAQPage', mainEntity: FAQS.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
    ],
  };

  return (
    <>
      {/* SEO Handled by Metadata API in app/page.tsx */}

      <main className="min-h-screen bg-white text-slate-900 overflow-x-hidden selection:bg-emerald-100 selection:text-emerald-900 font-sans">
        
        {/* ══ HERO ══ */}
        <section className="relative px-4 sm:px-6 pt-24 pb-16 sm:pt-32 sm:pb-20 overflow-hidden">
          <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,rgba(16,185,129,0.1),transparent)] pointer-events-none" />

          <div className="relative max-w-7xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-14 lg:gap-20 items-center">
              
              <div className="text-center lg:text-left">
                <div className="animate-in fade-in slide-in-from-top-1 duration-700 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-black mb-7">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Free & Professional — No Credit Card
                </div>

                <h1 className="animate-in fade-in slide-in-from-bottom-3 duration-1000 text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-black tracking-tighter leading-[1.04] text-slate-900 mb-6">
                  Architect your<br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 to-teal-400">career with AI.</span>
                </h1>

                <p className="animate-in fade-in slide-in-from-bottom-5 duration-1000 delay-100 text-lg sm:text-xl text-slate-500 font-medium leading-relaxed max-w-xl mx-auto lg:mx-0 mb-8">
                  The all-in-one suite to build ATS-proof CVs, merge documents, and extract intelligence. 100% Private. 100% Free.
                </p>

                <div className="animate-in fade-in duration-700 delay-300 flex flex-wrap justify-center lg:justify-start gap-4 mb-10">
                  <Link
                    href="/cv-builder"
                    className="group relative min-h-[56px] px-10 py-4 bg-gradient-to-r from-emerald-600 to-teal-500 text-white font-black text-sm rounded-2xl shadow-2xl shadow-emerald-500/30 hover:shadow-emerald-500/50 hover:scale-[1.02] active:scale-95 transition-all duration-300 flex items-center justify-center gap-3 overflow-hidden"
                  >
                    <span className="relative z-10 flex items-center gap-3">
                      Open AI CV Builder
                      <ArrowRight size={20} className="group-hover:translate-x-2 transition-transform duration-300" />
                    </span>
                    <div className="absolute inset-0 bg-gradient-to-r from-emerald-700 to-teal-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  </Link>
                  <Link
                    href="/pdf-merger"
                    className="group relative min-h-[56px] px-10 py-4 border-2 border-slate-300 text-slate-700 font-black text-sm rounded-2xl hover:bg-white hover:border-emerald-300 hover:text-emerald-700 active:scale-95 transition-all duration-300 flex items-center justify-center overflow-hidden"
                  >
                    <span className="relative z-10">Quick Tools</span>
                    <div className="absolute inset-0 bg-gradient-to-r from-emerald-50 to-teal-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  </Link>
                </div>

                <div className="animate-in fade-in delay-500 flex flex-wrap items-center justify-center lg:justify-start gap-2">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mr-1">Global Usage</span>
                  {REGIONS.map(r => (
                    <span key={r.country} title={r.country} className="flex items-center gap-1 px-2 py-1 bg-slate-50 rounded-lg text-[11px] font-bold text-slate-500 border border-slate-100">
                      <span>{r.flag}</span> {r.country}
                    </span>
                  ))}
                </div>
              </div>

              {/* Static visual for LCP optimization (No JS needed) */}
              <div className="hidden lg:flex flex-col gap-5 animate-in fade-in slide-in-from-right-4 duration-1500 delay-200">
                 {/* Visual cards replicate the Look/Feel using standard HTML/CSS */}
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
                 </div>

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
                 </div>
              </div>
            </div>
          </div>
        </section>

        {/* ══ TRUST BAR — Pure Server ══ */}
        <div className="border-y border-slate-100 bg-slate-50/80 py-4">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
              {TRUST_BADGES.map(({ icon: Icon, label }) => (
                <div key={label} className="flex items-center gap-2 text-xs font-black text-slate-400">
                  <Icon size={14} className="text-emerald-500 shrink-0" />
                  <span className="uppercase tracking-widest">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ══ STATS ══ */}
        <section className="px-4 sm:px-6 py-12 sm:py-16 bg-slate-50">
          <div className="max-w-4xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-8">
            {STATS.map((s, i) => (
              <div key={i} className="text-center group">
                <div className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 mb-2 group-hover:text-emerald-600 transition-colors duration-300">
                  {s.display}
                </div>
                <div className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-400">{s.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* ══ TOOLS GRID ══ */}
        <section id="tools" className="px-4 sm:px-6 py-16 sm:py-24 bg-white">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest mb-5">
                  Your Productivity Toolkit
                </div>
                <h2 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tighter">
                  Every tool you need.<br />
                  <span className="text-emerald-600">No subscriptions.</span>
                </h2>
              </div>
              <p className="text-base text-slate-500 font-medium max-w-sm">
                From CV building to document intelligence — replaced five separate tools with one suite.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-5 auto-rows-[220px] sm:auto-rows-[260px]">
              {TOOLS.map((tool, i) => {
                const Icon = tool.icon;
                const colors = COLOR_MAP[tool.color] || COLOR_MAP.emerald;
                const isLarge  = tool.size === 'large';
                return (
                  <Link
                    key={tool.title}
                    href={tool.path}
                    style={{ animationDelay: `${i * 100}ms` }}
                    className={cn(
                      'group relative p-8 cursor-pointer flex flex-col justify-between rounded-3xl border border-slate-200 bg-white hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 overflow-hidden animate-in fade-in slide-in-from-bottom-4',
                      colors.border,
                      isLarge  ? 'sm:col-span-2 sm:row-span-2 lg:col-span-3 lg:row-span-2' : 'lg:col-span-2',
                    )}
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-white to-slate-50 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    <div className="relative z-10">
                      <div className={cn('w-14 h-14 rounded-2xl flex items-center justify-center mb-6 transition-all duration-500 group-hover:scale-110 group-hover:rotate-3 group-hover:shadow-lg', colors.iconBg, colors.text)}>
                        <Icon size={isLarge ? 28 : 24} />
                      </div>
                      <h3 className={cn('font-black text-slate-900 tracking-tight mb-3', isLarge ? 'text-3xl' : 'text-lg')}>{tool.title}</h3>
                      <p className={cn('text-slate-500 font-medium leading-relaxed', isLarge ? 'text-base max-w-xs' : 'text-sm')}>{tool.desc}</p>
                    </div>
                    <div className={cn('relative z-10 mt-6 flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest transition-all', colors.text)}>
                      Open tool <ChevronRight size={13} className="group-hover:translate-x-2 transition-transform duration-300" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* ══ FAQ — Pure Server ══ */}
        <section className="px-4 sm:px-6 py-24 bg-white border-t border-slate-50">
           <FAQ
             items={FAQS}
             subtitle="Everything you need to know about Brainhalf."
             grid={true}
             footerLink={
              <Link href="/faq" className="inline-flex items-center gap-2 text-emerald-600 font-bold hover:text-emerald-700 transition-colors">
                View all FAQs <ChevronRight size={16} />
              </Link>
             }
           />
        </section>

        {/* ══ FINAL CTA ══ */}
        <section className="px-4 sm:px-6 py-24 max-w-7xl mx-auto">
          <div className="relative rounded-3xl overflow-hidden text-center px-6 py-24 sm:py-32 bg-slate-900 border border-emerald-500/10">
            <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_#064e3b80,_transparent_60%)] pointer-events-none" />
            <div className="relative z-10 max-w-2xl mx-auto">
              <h2 className="text-4xl sm:text-6xl font-black text-white tracking-tighter mb-6 leading-tight">
                Architect Your Future.<br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300">Join the Suite.</span>
              </h2>
              <p className="text-lg text-slate-400 font-medium mb-12">
                Join professionals worldwide who use Brainhalf to build careers worth celebrating.
              </p>
              <div className="flex flex-wrap justify-center gap-5">
                <Link
                  href="/register"
                  className="min-h-[52px] px-10 py-3 bg-emerald-500 text-white font-black text-sm rounded-2xl shadow-2xl shadow-emerald-500/25 hover:bg-emerald-400 active:scale-95 transition-all flex items-center gap-2.5"
                >
                  Create Free Account <ArrowRight size={18} />
                </Link>
                <Link
                   href="/cv-builder"
                   className="min-h-[52px] px-10 py-3 bg-white/10 text-white font-black text-sm rounded-2xl hover:bg-white/20 backdrop-blur-md active:scale-95 transition-all flex items-center justify-center"
                >
                  Try Guest Mode
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
