"use client";
import React from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import SEO from '../components/SEO';
import {
  Shield, Zap, Globe, Heart,
  ArrowRight, MapPin, Sparkles, Lock,
  Users, Code2, Target, Eye, CheckCircle,
} from 'lucide-react';

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] as const },
});

const VALUES = [
  {
    icon: Lock,
    color: 'emerald',
    title: 'Privacy by Default',
    desc: 'Your files are processed in ephemeral server memory and permanently deleted within the same request. We never store, sell, or share your data.',
  },
  {
    icon: Zap,
    color: 'amber',
    title: 'Radical Simplicity',
    desc: 'Powerful tools should not require a PhD to operate. We obsess over removing friction until the interface feels invisible.',
  },
  {
    icon: Sparkles,
    color: 'violet',
    title: 'Speed That Respects You',
    desc: 'Every tool is engineered to complete in under 3 seconds. Your time is your most valuable asset — we refuse to waste it.',
  },
  {
    icon: Globe,
    color: 'blue',
    title: 'Globally Accessible',
    desc: 'Built for every professional on the planet — regardless of geography, background, or budget. Premium AI tools should not be a luxury.',
  },
];

const COLOR_MAP: Record<string, { bg: string; text: string; border: string }> = {
  emerald: { bg: 'bg-emerald-50', text: 'text-emerald-600', border: 'border-emerald-100' },
  amber:   { bg: 'bg-amber-50',   text: 'text-amber-600',   border: 'border-amber-100'   },
  violet:  { bg: 'bg-violet-50',  text: 'text-violet-600',  border: 'border-violet-100'  },
  blue:    { bg: 'bg-blue-50',    text: 'text-blue-600',    border: 'border-blue-100'    },
};

const MILESTONES = [
  { year: '2023', event: 'Founded with a privacy-first mandate' },
  { year: 'Q1 2024', event: 'Launched AI CV Builder & PDF tools' },
  { year: 'Q3 2024', event: 'Reached 10,000+ global professionals' },
  { year: '2025', event: 'AI Doc Intelligence & data extraction platform' },
];

const About: React.FC = () => {
  const router = useRouter();

  return (
    <>
      <SEO
        title="About Brainhalf — Built for the Modern Professional"
        description="Learn about Brainhalf's mission to build privacy-first, AI-powered career and document tools for professionals worldwide."
        canonical="/about"
      />

      <main className="min-h-screen bg-white text-slate-900 overflow-x-hidden selection:bg-emerald-100 selection:text-emerald-900">

        {/* ══ HERO ══ */}
        <section className="relative px-4 sm:px-6 pt-32 pb-24 overflow-hidden">
          <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(16,185,129,0.08),transparent)]" />
          <div aria-hidden className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiMwZjE3MmEiIGZpbGwtb3BhY2l0eT0iMC4wMiI+PGNpcmNsZSBjeD0iMSIgY3k9IjEiIHI9IjEiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-40 pointer-events-none" />
          
          <div className="relative max-w-4xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold mb-8"
            >
              <MapPin size={12} /> UAE · Global Reach
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.08 }}
              className="text-5xl sm:text-7xl font-black tracking-tight leading-[1.05] text-slate-900 mb-8"
            >
              Built by someone who was tired
              <br className="hidden sm:block" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 to-teal-400">
                {' '}of the status quo.
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.18 }}
              className="text-xl text-slate-500 font-medium leading-relaxed max-w-2xl mx-auto mb-10"
            >
              Brainhalf exists because premium AI tools should not require a premium credit card.
              One intelligent, private, and free suite — for every professional on the planet.
            </motion.p>

            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              transition={{ delay: 0.35 }}
              className="flex flex-wrap items-center justify-center gap-4"
            >
              <button
                onClick={() => router.push('/register')}
                className="inline-flex items-center gap-2 px-7 py-3.5 bg-slate-900 hover:bg-emerald-600 text-white font-black text-sm rounded-2xl transition-all active:scale-95 shadow-lg"
              >
                Get Started Free <ArrowRight size={16} />
              </button>
              <button
                onClick={() => router.push('/cv-builder')}
                className="inline-flex items-center gap-2 px-7 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-900 font-black text-sm rounded-2xl transition-all active:scale-95"
              >
                Explore Tools
              </button>
            </motion.div>
          </div>
        </section>

        {/* ══ STORY + TIMELINE ══ */}
        <section className="px-4 sm:px-6 py-24 bg-slate-50">
          <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-20 items-center">

            {/* Dark story card */}
            <motion.div {...fadeUp(0)} className="relative">
              <div aria-hidden className="absolute -inset-6 bg-emerald-500/8 blur-[80px] rounded-full pointer-events-none" />
              <div className="relative bg-slate-900 rounded-[2.5rem] p-10 shadow-2xl shadow-slate-900/20">
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-white font-black text-xl shadow-lg">
                    BH
                  </div>
                  <div>
                    <div className="text-white font-black text-lg">Brainhalf</div>
                    <div className="text-slate-400 text-sm font-medium flex items-center gap-1.5">
                      <Globe size={12} /> Global Career Platform
                    </div>
                  </div>
                </div>

                <blockquote className="text-slate-300 text-base leading-[1.8] font-medium italic border-l-2 border-emerald-500 pl-5 mb-8">
                  "Professionals are paying for multiple SaaS subscriptions just to manage job applications,
                  convert documents, and protect personal data. Brainhalf was built because one intelligent,
                  private suite can replace all of them."
                </blockquote>

                <div className="space-y-3">
                  {MILESTONES.map(m => (
                    <div key={m.year} className="flex items-start gap-3">
                      <div className="w-2 h-2 rounded-full bg-emerald-500 mt-2 shrink-0" />
                      <div>
                        <span className="text-[11px] font-black text-emerald-400 uppercase tracking-widest">{m.year}</span>
                        <p className="text-sm text-slate-400 font-medium">{m.event}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Story copy */}
            <div className="space-y-8">
              <motion.div {...fadeUp(0)}>
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest mb-5">
                  Our Story
                </span>
                <h2 className="text-4xl font-black text-slate-900 tracking-tight mb-6">
                  From an industry frustration<br />to a global platform.
                </h2>
              </motion.div>

              <div className="space-y-5 text-slate-600 font-medium leading-[1.8]">
                <motion.p {...fadeUp(0.08)}>
                  Brainhalf was founded with a singular focus: the tools professionals rely on for career-building and
                  document management are fragmented, expensive, and collect far more data than they need.
                </motion.p>
                <motion.p {...fadeUp(0.14)}>
                  We set out to build a cohesive platform with a non-negotiable constraint: <strong className="text-slate-900">complete privacy</strong>.
                  No document storage. No data brokering. No surveillance capitalism. Every file you upload is
                  processed in memory and discarded the moment the operation is complete.
                </motion.p>
                <motion.p {...fadeUp(0.20)}>
                  Today, Brainhalf is trusted by job seekers, HR professionals, lawyers, academics, and small businesses
                  globally — a platform built to give everyone, everywhere, the same advantages.
                </motion.p>
              </div>

              <motion.div {...fadeUp(0.26)} className="flex flex-col gap-3">
                {['No file storage — ever', 'Zero data brokering', 'Free for every professional'].map(item => (
                  <div key={item} className="flex items-center gap-3 text-sm font-bold text-slate-700">
                    <CheckCircle size={18} className="text-emerald-500 shrink-0" />
                    {item}
                  </div>
                ))}
              </motion.div>
            </div>
          </div>
        </section>

        {/* ══ MISSION & VISION ══ */}
        <section className="px-4 sm:px-6 py-20 max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <motion.div {...fadeUp(0)} className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest mb-5">
              <Target size={11} /> Purpose
            </motion.div>
            <motion.h2 {...fadeUp(0.08)} className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tight">
              Vision & Mission
            </motion.h2>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <motion.div
              {...fadeUp(0)}
              className="group p-10 rounded-3xl border border-slate-200 bg-white hover:border-emerald-300 hover:shadow-xl transition-all duration-300"
            >
              <div className="w-14 h-14 rounded-2xl bg-emerald-50 ring-1 ring-emerald-100 flex items-center justify-center text-emerald-600 mb-6">
                <Target size={26} />
              </div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight mb-4">Our Mission</h2>
              <p className="text-slate-500 font-medium leading-relaxed">
                To democratize access to world-class AI-powered career and document tools — making them
                universally free, radically private, and accessible to every professional regardless of
                geography or economic background.
              </p>
            </motion.div>

            <motion.div
              {...fadeUp(0.08)}
              className="group p-10 rounded-3xl border border-slate-200 bg-white hover:border-violet-300 hover:shadow-xl transition-all duration-300"
            >
              <div className="w-14 h-14 rounded-2xl bg-violet-50 ring-1 ring-violet-100 flex items-center justify-center text-violet-600 mb-6">
                <Eye size={26} />
              </div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight mb-4">Our Vision</h2>
              <p className="text-slate-500 font-medium leading-relaxed">
                A world where a talented engineer in Lahore, a nurse in Lagos, and a designer in Lima all
                have identical access to the same career-accelerating tools as a professional in San Francisco —
                with zero compromise on privacy or quality.
              </p>
            </motion.div>
          </div>
        </section>

        {/* ══ VALUES ══ */}
        <section className="px-4 sm:px-6 py-20 bg-slate-50">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-14">
              <motion.div {...fadeUp(0)} className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest mb-5">
                <Heart size={11} /> Core Values
              </motion.div>
              <motion.h2 {...fadeUp(0.08)} className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tight">
                What we believe in.
              </motion.h2>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {VALUES.map((v, i) => {
                const Icon = v.icon;
                const c = COLOR_MAP[v.color];
                return (
                  <motion.div
                    key={v.title}
                    {...fadeUp(i * 0.07)}
                    className={`group p-8 rounded-3xl border bg-white hover:shadow-lg transition-all duration-300 ${c.border}`}
                  >
                    <div className={`w-13 h-13 rounded-2xl flex items-center justify-center mb-6 p-3 w-fit ${c.bg} ${c.text}`}>
                      <Icon size={24} />
                    </div>
                    <h3 className="text-lg font-black text-slate-900 tracking-tight mb-3">{v.title}</h3>
                    <p className="text-sm text-slate-500 font-medium leading-relaxed">{v.desc}</p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ══ TEAM ══ */}
        <section className="px-4 sm:px-6 py-20 max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <motion.div {...fadeUp(0)} className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest mb-5">
              <Users size={11} /> The Team
            </motion.div>
            <motion.h2 {...fadeUp(0.08)} className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tight mb-4">
              Small but mighty.
            </motion.h2>
            <motion.p {...fadeUp(0.14)} className="text-base text-slate-500 font-medium max-w-md mx-auto">
              A lean, passionate team shipping quality over quantity. Every feature and line of code reflects our commitment to the user.
            </motion.p>
          </div>

          <div className="flex justify-center">
            <motion.div
              {...fadeUp(0)}
              className="max-w-sm w-full p-10 rounded-3xl border border-slate-200 bg-white hover:shadow-xl hover:border-emerald-200 transition-all duration-300 text-center"
            >
              <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-white font-black text-3xl mx-auto mb-6 shadow-xl shadow-emerald-500/20">
                BH
              </div>
              <h3 className="text-xl font-black text-slate-900 mb-1">Brainhalf Engineering</h3>
              <p className="text-sm font-bold text-emerald-600 mb-6">Core Engineering Team</p>
              <p className="text-sm text-slate-500 font-medium leading-relaxed">
                A collective of engineers and AI researchers dedicated to building high-performance, privacy-focused productivity tools for the modern workforce.
              </p>
            </motion.div>
          </div>

          <motion.div {...fadeUp(0.2)} className="mt-12 text-center">
            <p className="text-slate-500 font-medium mb-5">Passionate about AI, privacy, and building tools that matter?</p>
            <button
              onClick={() => window.location.href = 'mailto:hello@brainhalf.com?subject=Joining the Brainhalf Team'}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-slate-900 hover:bg-emerald-600 text-white font-black text-sm transition-all active:scale-95 shadow-lg"
            >
              <Code2 size={16} /> We'd Love to Hear from You
            </button>
          </motion.div>
        </section>

        {/* ══ FINAL CTA ══ */}
        <section className="px-4 sm:px-6 pb-24 max-w-7xl mx-auto">
          <motion.div
            {...fadeUp(0)}
            className="relative rounded-[2.5rem] overflow-hidden text-center px-8 py-24 bg-slate-900"
          >
            <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(16,185,129,0.15),_transparent_60%)] pointer-events-none" />
            <div aria-hidden className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-emerald-400/40 to-transparent" />

            <div className="relative z-10 max-w-xl mx-auto">
              <h2 className="text-4xl sm:text-6xl font-black text-white tracking-tight mb-6">
                Ready to experience{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300">
                  Brainhalf?
                </span>
              </h2>
              <p className="text-lg text-slate-400 font-medium mb-12 leading-relaxed">
                Start building your career-defining CV, merging PDFs, or extracting document data — completely free, completely private.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <button
                  onClick={() => router.push('/register')}
                  className="min-h-[56px] px-10 py-3.5 bg-emerald-500 hover:bg-emerald-400 text-white font-black text-sm rounded-2xl transition-all active:scale-95 flex items-center gap-2 shadow-xl shadow-emerald-500/25"
                >
                  Create Free Account <ArrowRight size={18} />
                </button>
                <button
                  onClick={() => router.push('/cv-builder')}
                  className="min-h-[56px] px-10 py-3.5 bg-white/10 hover:bg-white/20 text-white font-black text-sm rounded-2xl backdrop-blur-md active:scale-95 transition-all"
                >
                  Explore Tools
                </button>
              </div>
            </div>
          </motion.div>
        </section>

      </main>
    </>
  );
};

export default About;
