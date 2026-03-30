import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import SEO from '../components/SEO';
import {
  Shield, Zap, Globe, Heart,
  ArrowRight, MapPin, Sparkles, Lock,
  Users, Code2, Target, Eye,
} from 'lucide-react';

/* ─── animation helper ─── */
const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] as const },
});

/* ─── data ─── */
const VALUES = [
  {
    icon: Lock,
    color: 'emerald',
    title: 'Privacy by Default',
    desc: 'Your files are processed in ephemeral server memory and permanently deleted within the same request. We will never store, sell, or share your data.',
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
    title: 'Speed That Respects Your Time',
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

const TEAM = [
  {
    initials: 'KU',
    name: 'Kashif Ullah',
    role: 'Founder & Lead Engineer',
    location: 'Peshawar, Pakistan',
    bio: 'Full-stack engineer and AI enthusiast who built Brainhalf to solve a real problem he faced: expensive, privacy-invasive tools that made document work harder than it needed to be.',
    gradient: 'from-emerald-400 to-teal-500',
  },
];

/* ─── page ─── */
const About: React.FC = () => {
  const navigate = useNavigate();

  return (
    <>
      <SEO
        title="About Us — Kashif Ullah & the Brainhalf Story"
        description="Learn about Brainhalf's mission to build privacy-first, AI-powered career and document tools for professionals worldwide. Founded in Pakistan, built for the world."
        canonical="/about"
      />

      <main className="min-h-screen bg-white text-slate-900 overflow-x-hidden selection:bg-emerald-100 selection:text-emerald-900">

        {/* ══════════════ HERO ══════════════ */}
        <section className="relative px-4 sm:px-6 pt-28 pb-20 overflow-hidden">
          {/* Glow */}
          <div aria-hidden className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-emerald-400/10 rounded-full blur-[100px] pointer-events-none" />

          <div className="relative max-w-3xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold mb-6"
            >
              <MapPin size={12} /> Made in Pakistan · Built for the World
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.08 }}
              className="text-4xl sm:text-6xl font-black tracking-tighter leading-[1.06] text-slate-900 mb-6"
            >
              Built by someone who<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 to-teal-400">
                was tired of the status quo.
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.15 }}
              className="text-lg sm:text-xl text-slate-500 font-medium leading-relaxed"
            >
              Brainhalf exists because premium AI tools should not require a premium credit card.
              We are on a mission to give every professional on the planet — regardless of where they live —
              access to world-class career and document intelligence.
            </motion.p>
          </div>
        </section>

        {/* ══════════════ FOUNDER STORY ══════════════ */}
        <section className="px-4 sm:px-6 py-20 bg-slate-50">
          <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">

            {/* Decorative card */}
            <motion.div {...fadeUp(0)} className="relative">
              <div aria-hidden className="absolute -inset-4 bg-emerald-500/10 blur-[60px] rounded-full pointer-events-none" />
              <div className="relative bg-slate-900 rounded-3xl p-10 shadow-2xl shadow-emerald-900/20">
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-white font-black text-xl shadow-lg">
                    KU
                  </div>
                  <div>
                    <div className="text-white font-black text-lg">Kashif Ullah</div>
                    <div className="text-slate-400 text-sm font-medium">Founder & Lead Engineer</div>
                    <div className="flex items-center gap-1 text-slate-500 text-xs font-medium mt-1">
                      <MapPin size={11} /> Peshawar, Pakistan
                    </div>
                  </div>
                </div>

                <blockquote className="text-slate-300 text-base leading-relaxed font-medium italic border-l-2 border-emerald-500 pl-5">
                  "I was a student paying for five different SaaS subscriptions just to manage my job applications,
                  convert documents, and protect my personal data. Every tool was over-priced, privacy-invasive,
                  and unnecessarily complex. I built Brainhalf because I believed one intelligent, private, and
                  free suite could replace all of them."
                </blockquote>

                <div className="mt-8 flex flex-wrap gap-3">
                  {['Full-Stack Engineer', 'AI Enthusiast', 'Open Web Believer'].map(tag => (
                    <span key={tag} className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-slate-400 text-xs font-bold uppercase tracking-wider">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Story copy */}
            <div>
              <motion.div {...fadeUp(0)} className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest mb-6">
                Our Story
              </motion.div>

              <motion.h2 {...fadeUp(0.08)} className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tighter mb-6">
                From a student's frustration to a global platform.
              </motion.h2>

              <div className="space-y-5 text-slate-600 font-medium leading-relaxed">
                <motion.p {...fadeUp(0.12)}>
                  Brainhalf was founded in 2025 by Kashif Ullah, a full-stack engineer and AI researcher based
                  in Peshawar, Pakistan. The idea was born out of a personal frustration: the tools professionals
                  relied on for career-building and document management were fragmented, expensive, and collected
                  far more data than they needed.
                </motion.p>
                <motion.p {...fadeUp(0.16)}>
                  Kashif set out to build a single, cohesive platform with a non-negotiable constraint:
                  <strong className="text-slate-900"> complete privacy</strong>. No document storage. No data
                  brokering. No surveillance capitalism. Every file you upload is processed in memory and
                  discarded the moment the operation is complete.
                </motion.p>
                <motion.p {...fadeUp(0.20)}>
                  Today, Brainhalf is used by job seekers, HR professionals, lawyers, academics, and small
                  businesses in over 40 countries. What started as a side project to solve one person's
                  problem has become a trusted platform for professionals worldwide.
                </motion.p>
              </div>
            </div>
          </div>
        </section>

        {/* ══════════════ MISSION & VISION ══════════════ */}
        <section className="px-4 sm:px-6 py-20 max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-8">

            <motion.div
              {...fadeUp(0)}
              className="group p-10 rounded-3xl border border-slate-200 bg-white hover:border-emerald-200 hover:shadow-xl transition-all duration-300"
            >
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600 mb-6">
                <Target size={24} />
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
              className="group p-10 rounded-3xl border border-slate-200 bg-white hover:border-violet-200 hover:shadow-xl transition-all duration-300"
            >
              <div className="w-12 h-12 rounded-2xl bg-violet-50 flex items-center justify-center text-violet-600 mb-6">
                <Eye size={24} />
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

        {/* ══════════════ VALUES ══════════════ */}
        <section className="px-4 sm:px-6 py-20 bg-slate-50">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <motion.div {...fadeUp(0)} className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest mb-5">
                <Heart size={11} /> Core Values
              </motion.div>
              <motion.h2 {...fadeUp(0.08)} className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tighter">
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
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-6 ${c.bg} ${c.text}`}>
                      <Icon size={22} />
                    </div>
                    <h3 className="text-lg font-black text-slate-900 tracking-tight mb-3">{v.title}</h3>
                    <p className="text-sm text-slate-500 font-medium leading-relaxed">{v.desc}</p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ══════════════ WHY PAKISTAN ══════════════ */}
        <section className="px-4 sm:px-6 py-20 max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <motion.div {...fadeUp(0)} className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100 text-[10px] font-black uppercase tracking-widest mb-6">
                <Globe size={11} /> Built in Pakistan
              </motion.div>
              <motion.h2 {...fadeUp(0.08)} className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tighter mb-6">
                Why it matters where we build from.
              </motion.h2>
              <div className="space-y-5 text-slate-600 font-medium leading-relaxed">
                <motion.p {...fadeUp(0.12)}>
                  Pakistan has millions of talented, driven professionals competing in a global economy — but
                  many SaaS products are priced for Western markets. Brainhalf was built with a deep understanding
                  of this disparity: premium tools must be free at the core to truly level the playing field.
                </motion.p>
                <motion.p {...fadeUp(0.16)}>
                  Being headquartered outside the Silicon Valley bubble also shapes our product philosophy.
                  We do not optimize for engagement metrics or data collection. We optimize for
                  <strong className="text-slate-900"> real utility and genuine trust.</strong>
                </motion.p>
                <motion.p {...fadeUp(0.2)}>
                  Our infrastructure — hosted on AWS — is globally distributed to ensure fast response times
                  for every user, from Karachi to Copenhagen, from Nairobi to New York.
                </motion.p>
              </div>
            </div>

            {/* Stats block */}
            <motion.div {...fadeUp(0.1)} className="grid grid-cols-2 gap-5">
              {[
                { stat: '40+',  label: 'Countries Served',           color: 'emerald' },
                { stat: '7+',   label: 'AI-Powered Tools',           color: 'blue'    },
                { stat: '100%', label: 'Privacy-First Architecture',  color: 'violet'  },
                { stat: 'Free', label: 'Forever at the Core',         color: 'amber'   },
              ].map((s, i) => {
                const c = COLOR_MAP[s.color] || COLOR_MAP.emerald;
                return (
                  <motion.div
                    key={s.label}
                    {...fadeUp(i * 0.06)}
                    className={`p-8 rounded-3xl border ${c.border} bg-white`}
                  >
                    <div className={`text-4xl font-black mb-2 ${c.text}`}>{s.stat}</div>
                    <div className="text-xs font-black uppercase tracking-widest text-slate-400">{s.label}</div>
                  </motion.div>
                );
              })}
            </motion.div>
          </div>
        </section>

        {/* ══════════════ TEAM ══════════════ */}
        <section className="px-4 sm:px-6 py-20 bg-slate-50">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <motion.div {...fadeUp(0)} className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest mb-5">
                <Users size={11} /> The Team
              </motion.div>
              <motion.h2 {...fadeUp(0.08)} className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tighter mb-4">
                Small but mighty.
              </motion.h2>
              <motion.p {...fadeUp(0.14)} className="text-base text-slate-500 font-medium max-w-md mx-auto">
                Brainhalf is currently built and maintained by a lean, passionate team. Every feature, every
                design decision, and every line of code reflects our commitment to quality over quantity.
              </motion.p>
            </div>

            <div className="flex justify-center">
              {TEAM.map((member, i) => (
                <motion.div
                  key={member.name}
                  {...fadeUp(i * 0.08)}
                  className="max-w-sm w-full p-8 rounded-3xl border border-slate-200 bg-white hover:shadow-xl hover:border-emerald-200 transition-all duration-300 text-center"
                >
                  <div className={`w-20 h-20 rounded-3xl bg-gradient-to-br ${member.gradient} flex items-center justify-center text-white font-black text-2xl mx-auto mb-5 shadow-lg`}>
                    {member.initials}
                  </div>
                  <h3 className="text-xl font-black text-slate-900 mb-1">{member.name}</h3>
                  <p className="text-sm font-bold text-emerald-600 mb-1">{member.role}</p>
                  <div className="flex items-center justify-center gap-1 text-slate-400 text-xs font-medium mb-5">
                    <MapPin size={11} /> {member.location}
                  </div>
                  <p className="text-sm text-slate-500 font-medium leading-relaxed">{member.bio}</p>
                </motion.div>
              ))}
            </div>

            {/* Hiring CTA */}
            <motion.div {...fadeUp(0.2)} className="mt-12 text-center">
              <p className="text-slate-500 font-medium mb-4">
                Passionate about AI, privacy, and building tools that matter?
              </p>
              <button
                onClick={() => window.location.href = 'mailto:hello@brainhalf.com?subject=Joining the Brainhalf Team'}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-slate-900 text-white font-black text-sm hover:bg-emerald-600 transition-all active:scale-95"
              >
                <Code2 size={16} /> We'd Love to Hear from You
              </button>
            </motion.div>
          </div>
        </section>

        {/* ══════════════ FINAL CTA ══════════════ */}
        <section className="px-4 sm:px-6 py-24 max-w-7xl mx-auto">
          <motion.div
            {...fadeUp(0)}
            className="relative rounded-3xl overflow-hidden text-center px-6 py-20 bg-slate-900"
          >
            <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_#064e3b80,_transparent_60%)] pointer-events-none" />
            <div aria-hidden className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-emerald-400/50 to-transparent" />

            <div className="relative z-10 max-w-xl mx-auto">
              <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tighter mb-5">
                Ready to experience<br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300">
                  Brainhalf?
                </span>
              </h2>
              <p className="text-base text-slate-400 font-medium mb-10 leading-relaxed">
                Start building your career-defining CV, merging PDFs, or extracting document data — completely free, completely private.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <button
                  onClick={() => navigate('/register')}
                  className="min-h-[52px] px-8 py-3 bg-emerald-500 text-white font-black text-sm rounded-2xl hover:bg-emerald-400 active:scale-95 transition-all flex items-center gap-2 shadow-xl shadow-emerald-500/20"
                >
                  Create Free Account <ArrowRight size={17} />
                </button>
                <button
                  onClick={() => navigate('/cv-builder')}
                  className="min-h-[52px] px-8 py-3 bg-white/10 text-white font-black text-sm rounded-2xl hover:bg-white/20 backdrop-blur-md active:scale-95 transition-all"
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
