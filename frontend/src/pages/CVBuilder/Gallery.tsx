import React from 'react';
import { useNavigate } from 'react-router-dom';
import useCVStore from '../../store/useCVStore';
import { CheckCircle2, Sparkles, Layout, ShieldCheck, ArrowRight, Zap } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../../lib/utils';

interface Template {
  id: string;
  name: string;
  image: string;
  tag: string;
  desc: string;
}

const CVGallery: React.FC = () => {
  const navigate = useNavigate();
  const setTemplate = useCVStore((state) => state.setTemplate);
  const selectedTemplate = useCVStore((state) => state.selectedTemplate);

  const templates: Template[] = [
    { id: 'modern', name: 'Modern UI', image: '/thumbnails/modern.png', tag: 'Most Popular', desc: 'Sleek design with high-impact visuals.' },
    { id: 'professional', name: 'ATS Pro', image: '/thumbnails/professional.png', tag: 'ATS Optimized', desc: 'Built for enterprise hiring systems.' },
    { id: 'creative', name: 'Creative Hub', image: '/thumbnails/creative.png', tag: 'Stand Out', desc: 'Distinctive layout for creative roles.' },
    { id: 'elegant', name: 'Elegant Silk', image: '/thumbnails/elegant.png', tag: 'Minimalist', desc: 'Understated luxury and clean lines.' },
    { id: 'two-column', name: 'Executive', image: '/thumbnails/two-column.png', tag: 'Premium', desc: 'Multi-column layout for experienced pros.' }
  ];

  const handleSelect = (templateId: string) => {
    setTemplate(templateId);
    navigate('/cv-builder/edit');
  };

  return (
    <div className="min-h-screen bg-[#F3F4F4] text-slate-900 selection:bg-emerald-100 selection:text-emerald-900 overflow-x-hidden relative">
      <Helmet>
        <title>Free AI CV Builder | Brain Half</title>
        <meta name="description" content="Create a professional CV in minutes with AI. Choose from 5 templates and export to PDF for free." />
        <link rel="canonical" href="https://brainhalf.com/cv-builder" />
      </Helmet>

      {/* Background Effects */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-100/30 rounded-full blur-[120px] animate-pulse" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-100/30 rounded-full blur-[120px]" />
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] mix-blend-overlay" />
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 pt-24 pb-32">
        {/* Hero Section */}
        <div className="text-center mb-24 max-w-4xl mx-auto">

          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-7xl font-black text-slate-900 tracking-tight mb-8 leading-[1.1]"
          >
            Choose your <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 via-teal-500 to-blue-600">Visual Identity</span>
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-lg md:text-xl text-slate-500 font-medium leading-relaxed max-w-2xl mx-auto"
          >
            Curated, ATS-optimized templates designed for the modern job market. Select a blueprint to begin your career evolution.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          <AnimatePresence>
            {templates.map(({ id, name, image, tag, desc }, index) => (
              <motion.div
                key={id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className={cn(
                  "group relative flex flex-col bg-[#F3F4F4] rounded-[2.5rem] border transition-all duration-500 overflow-hidden",
                  selectedTemplate === id 
                    ? "border-emerald-500 shadow-[0_32px_64px_-24px_rgba(16,185,129,0.2)]" 
                    : "border-slate-100 hover:border-emerald-200 hover:shadow-[0_45px_100px_-32px_rgba(0,0,0,0.06)]"
                )}
              >
                {/* Image Section */}
                <div 
                  className="relative h-[480px] w-full bg-[#F3F4F4] overflow-hidden cursor-pointer isolate"
                  onClick={() => handleSelect(id)}
                >
                  <img 
                    src={image} 
                    alt={`${name} Template`} 
                    className="w-full h-full object-cover object-top transition-all duration-1000 group-hover:scale-105" 
                  />
                  
                  {/* Glass Overlay on Hover */}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-all duration-500 flex flex-col justify-end p-8">
                    <button className="w-full py-5 bg-[#F3F4F4] text-slate-900 font-black rounded-2xl shadow-2xl flex items-center justify-center gap-3 active:scale-95 transition-transform translate-y-4 group-hover:translate-y-0 duration-500 delay-75">
                      Select Template <ArrowRight size={18} />
                    </button>
                  </div>

                  {/* Badges */}
                  <div className="absolute top-6 left-6 flex flex-col gap-2 z-20">
                    <span className={cn(
                      "px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider backdrop-blur-md shadow-sm border",
                      id === 'modern' ? "bg-emerald-500/90 text-white border-emerald-400/50" :
                      id === 'professional' ? "bg-slate-900/90 text-white border-slate-700/50" :
                      "bg-[#F3F4F4]/90 text-slate-900 border-white/50"
                    )}>
                      {tag}
                    </span>
                    {selectedTemplate === id && (
                      <motion.div 
                        initial={{ scale: 0 }} animate={{ scale: 1 }}
                        className="w-8 h-8 bg-emerald-500 text-white rounded-full flex items-center justify-center shadow-lg border border-emerald-400"
                      >
                        <CheckCircle2 size={16} />
                      </motion.div>
                    )}
                  </div>
                </div>

                {/* Info Footer */}
                <div className="p-8 space-y-4 relative z-10 bg-[#F3F4F4]">
                  <div className="flex items-center justify-between">
                    <h3 className="text-2xl font-black text-slate-900 tracking-tight">{name}</h3>
                    {id === 'professional' && <Zap size={18} className="text-amber-500 fill-amber-500" />}
                  </div>
                  <p className="text-sm text-slate-400 font-medium leading-relaxed">{desc}</p>
                  
                  <div className="pt-4 flex items-center gap-4">
                    <div className="flex -space-x-2">
                       {[1,2,3].map(i => (
                         <div key={i} className="w-6 h-6 rounded-full border-2 border-white bg-[#F3F4F4] flex items-center justify-center overflow-hidden">
                            <span className="text-[6px] font-black text-slate-400 uppercase">CV</span>
                         </div>
                       ))}
                    </div>
                    <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">+12k Used</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Action Footbar */}
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mt-24 pt-12 border-t border-slate-100 flex flex-col md:flex-row items-center justify-between gap-12"
        >
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 bg-[#F3F4F4] rounded-3xl flex items-center justify-center text-emerald-600 shadow-xl border border-slate-100">
               <ShieldCheck size={32} strokeWidth={1.5} />
            </div>
            <div>
               <h4 className="font-black text-slate-900">Enterprise Security</h4>
               <p className="text-sm text-slate-400 font-medium">100% Private. Your data stays Yours.</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
             <div className="text-right hidden sm:block">
                <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-1">Current selection</p>
                <p className="text-sm font-black text-slate-900 capitalize">{selectedTemplate || 'None'}</p>
             </div>
             <button 
                onClick={() => navigate('/cv-builder/edit')}
                disabled={!selectedTemplate}
                className="px-12 py-5 bg-slate-900 text-white font-black rounded-3xl hover:bg-black transition-all shadow-2xl shadow-slate-200 disabled:opacity-20 flex items-center gap-3"
              >
               Continue To Editor <ArrowRight size={18} />
             </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default CVGallery;
