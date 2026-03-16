import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  Bot, 
  FileText, 
  LayoutTemplate, 
  Library, 
  ChevronRight, 
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Shield
} from 'lucide-react';
import { Helmet } from 'react-helmet-async';

const Landing: React.FC = () => {

  const navigate = useNavigate();

  const features = [
    {
      title: 'AI Assistant',
      description: 'Interactive AI-powered CV building with real-time suggestions and guidance.',
      icon: <Bot className="w-6 h-6 text-emerald-400" />,
      path: '/ai-assistant',
      color: 'emerald'
    },
    {
      title: 'CV Builder',
      description: 'Professional templates and intuitive editor to build ATS-ready resumes.',
      icon: <FileText className="w-6 h-6 text-blue-400" />,
      path: '/cv-builder',
      color: 'blue'
    },
    {
      title: 'CV Extractor',
      description: 'Extract data from any PDF or Image CV into structured editable fields.',
      icon: <LayoutTemplate className="w-6 h-6 text-purple-400" />,
      path: '/extractor',
      color: 'purple'
    },
    {
      title: 'PDF Merger',
      description: 'Combine multiple PDF files into a single, well-organized document.',
      icon: <Library className="w-6 h-6 text-orange-400" />,
      path: '/pdf-merger',
      color: 'orange'
    },
    {
      title: 'PII Redactor',
      description: 'Securely discover and permanently destroy sensitive PII in PDF documents.',
      icon: <Shield className="w-6 h-6 text-red-400" />,
      path: '/redaction-tool',
      color: 'red'
    }
  ];

  return (
    <div className="bg-slate-950 min-h-screen text-slate-100 selection:bg-emerald-500/30 selection:text-emerald-200">
      <Helmet>
        <title>Brain Half | AI CV Builder & Professional Career Suite</title>
        <meta name="description" content="Elevate your career with Brain Half's AI-powered CV builder, professional templates, and intelligent document extraction tools. ATS-friendly and 100% secure." />
        <meta name="keywords" content="AI CV builder, professional resume maker, online document extractor, AI OCR, PDF merger, ATS friendly resume" />
      </Helmet>

      {/* Hero Section */}

      <section className="relative overflow-hidden pt-20 pb-16 sm:pt-32 sm:pb-24">
        {/* Background Gradients */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[600px] bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-emerald-500/10 via-slate-950 to-slate-950 opacity-50 blur-3xl pointer-events-none" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold uppercase tracking-wider mb-8"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Next-Gen Career Tools</span>
            </motion.div>
            
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-5xl sm:text-7xl font-extrabold tracking-tight text-white mb-8 leading-[1.1]"
            >
              Your Career, <br />
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-teal-400">Perfectly Engineered.</span>
            </motion.h1>
            
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="mt-6 text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed font-medium"
            >
              Brain Half provides a suite of intelligent tools designed to help you build, optimize, and manage your professional presence with ease.
            </motion.p>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <button
                onClick={() => navigate('/ai-assistant')}
                className="group relative px-8 py-4 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-2xl transition-all shadow-xl shadow-emerald-500/20 active:scale-[0.98] w-full sm:w-auto overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 pointer-events-none" />
                <span className="flex items-center justify-center gap-2">
                  Get Started for Free <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </span>
              </button>
              <button
                onClick={() => navigate('/cv-builder')}
                className="px-8 py-4 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-2xl transition-all border border-slate-700 active:scale-[0.98] w-full sm:w-auto"
              >
                Explore Templates
              </button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24 sm:py-32 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, idx) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 * idx }}
                onClick={() => navigate(feature.path)}
                className="group relative p-8 rounded-[2rem] bg-slate-900 border border-slate-800 hover:border-emerald-500/40 hover:bg-slate-900/80 transition-all cursor-pointer shadow-sm hover:shadow-emerald-500/5"
              >
                <div className={`w-14 h-14 rounded-2xl bg-slate-800 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-slate-700 transition-all`}>
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-white mb-3 group-hover:text-emerald-400 transition-colors">{feature.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed mb-6 font-medium">
                  {feature.description}
                </p>
                <div className="flex items-center text-xs font-bold text-emerald-400 uppercase tracking-widest gap-2 opacity-0 group-hover:opacity-100 transition-all">
                  Launch Tool <ChevronRight className="w-4 h-4" />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Minimal Proof Section */}
      <section className="py-24 border-t border-slate-900 bg-slate-900/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6 leading-tight">
                Designed for the <br /> 
                <span className="text-emerald-400">Modern Professional.</span>
              </h2>
              <div className="space-y-6">
                {[
                  'ATS-Optimized layouts for maximum visibility.',
                  'Real-time AI suggestions for skill matching.',
                  'Seamless export to multiple formats.',
                  'Encrypted and secure data storage.'
                ].map((item, i) => (
                  <motion.div 
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    key={i} 
                    className="flex items-center gap-3"
                  >
                    <div className="flex-shrink-0 w-6 h-6 rounded-full bg-emerald-500/10 flex items-center justify-center">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    </div>
                    <span className="text-slate-300 font-medium">{item}</span>
                  </motion.div>
                ))}
              </div>
            </div>
            
            <div className="relative">
              <div className="absolute inset-0 bg-emerald-500/20 blur-[100px] rounded-full pointer-events-none" />
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                className="relative bg-slate-800/40 backdrop-blur-sm border border-slate-700/50 rounded-[2.5rem] p-4 shadow-2xl overflow-hidden aspect-video flex items-center justify-center group"
              >
                <div className="w-16 h-16 bg-white rounded-3xl p-3 shadow-lg group-hover:scale-110 transition-transform duration-500">
                  <img src="/logo.png" alt="Brain Half" className="w-full h-full object-contain" />
                </div>
                {/* Floating Elements */}
                <div className="absolute top-10 right-10 bg-emerald-500/20 border border-emerald-500/30 p-4 rounded-2xl backdrop-blur-md animate-bounce" style={{ animationDuration: '4s' }}>
                  <Sparkles className="text-emerald-400 w-6 h-6" />
                </div>
                <div className="absolute bottom-10 left-10 bg-slate-700/50 border border-slate-600 p-4 rounded-2xl backdrop-blur-md animate-bounce" style={{ animationDuration: '3s' }}>
                  <Bot className="text-white w-6 h-6" />
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 sm:py-32">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            className="text-center bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-800 rounded-[3rem] p-12 sm:p-20 relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-500" />
            <h2 className="text-4xl font-bold text-white mb-6">Ready to elevate your career?</h2>
            <p className="text-slate-400 text-lg mb-10 font-medium">
              Join thousands of professionals building better careers with Brain Half tools.
            </p>
            <button
              onClick={() => navigate('/signup')}
              className="px-10 py-5 bg-white text-slate-950 font-black rounded-2xl hover:bg-emerald-50 text-xl transition-all shadow-xl active:scale-[0.98]"
            >
              Sign Up for Free
            </button>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Landing;
