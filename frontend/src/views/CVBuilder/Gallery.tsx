"use client";
import React, { Suspense } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import useCVStore from '../../store/useCVStore';
import { ShieldCheck, ArrowRight, Loader2 } from 'lucide-react';
import SEO from '../../components/SEO';
import { motion, AnimatePresence } from 'framer-motion';
import { CVTemplateCard } from '../../components/CVTemplateCard';

// Lazy load FAQ as it's below the fold
const FAQ = dynamic(() => import('../../components/FAQ'), { 
  ssr: false, 
  loading: () => <div className="py-20 flex justify-center"><Loader2 className="animate-spin text-slate-300" /></div> 
});

interface Template {
  id: string;
  name: string;
  image: string;
  tag: string;
  desc: string;
}

const CVGallery: React.FC = () => {
  const router = useRouter();
  const setTemplate = useCVStore((state) => state.setTemplate);
  const selectedTemplate = useCVStore((state) => state.selectedTemplate);

  const templates: Template[] = [
    { id: 'modern', name: 'Modern UI', image: '/thumbnails/modern.png', tag: 'Most Popular', desc: 'Sleek design with high-impact visuals.' },
    { id: 'professional', name: 'ATS Pro', image: '/thumbnails/professional.png', tag: 'ATS Optimized', desc: 'Built for enterprise hiring systems.' },
    { id: 'creative', name: 'Creative Hub', image: '/thumbnails/creative.png', tag: 'Stand Out', desc: 'Distinctive layout for creative roles.' },
    { id: 'elegant', name: 'Elegant Silk', image: '/thumbnails/elegant.png', tag: 'Minimalist', desc: 'Understated luxury and clean lines.' },
    { id: 'two-column', name: 'Executive', image: '/thumbnails/two-column.png', tag: 'Premium', desc: 'Multi-column layout for experienced pros.' },
    { id: 'minimalist-ivory', name: 'Minimalist Ivory', image: '/thumbnails/minimalist-ivory.png', tag: 'Clean & Simple', desc: 'A timeless, sans-serif design for clarity.' },
    { id: 'high-impact-tech', name: 'Tech Impact', image: '/thumbnails/high-impact-tech.png', tag: 'Visual Tech', desc: 'High-contrast design for engineering roles.' },
    { id: 'sidebar-premium', name: 'Sidebar Premium', image: '/thumbnails/sidebar-premium.png', tag: 'Data Rich', desc: 'Two-column layout with performance metrics.' },
    { id: 'two-page-executive', name: 'Two-Page Executive', image: '/thumbnails/two-column.png', tag: 'New - 2 Pages', desc: 'Comprehensive two-page layout for senior professionals.' }
  ];

  const faqs = [
    { q: "Are these templates ATS-friendly?", a: "Yes! All our templates, especially the 'ATS Pro' variant, are designed following standard parsing rules." },
    { q: "Can I switch templates later?", a: "Absolutely. Your data is saved independently of the template." },
    { q: "Is the AI assistant free to use?", a: "Brainhalf offers free AI-powered CV optimization." }
  ];

  const handleSelect = (templateId: string) => {
    setTemplate(templateId);
    router.push('/cv-builder/edit');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 selection:bg-emerald-100 selection:text-emerald-900 overflow-x-hidden relative">
      <SEO
        title="Free AI CV Builder"
        description="Create a professional, ATS-optimized CV in minutes with our AI builder. Choose from modern templates and export to PDF for free."
        canonical="/cv-builder"
        preloads={[
          { href: '/thumbnails/modern.png', as: 'image', fetchPriority: 'high' },
          { href: '/thumbnails/professional.png', as: 'image', fetchPriority: 'high' }
        ]}
      />

      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none opacity-40">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-100/30 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-100/30 rounded-full blur-[120px]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pt-24 sm:pt-32 pb-24">
        <div className="text-center mb-16 max-w-3xl mx-auto">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-extrabold text-slate-800 tracking-tight mb-6"
          >
            Choose your <span className="text-emerald-600">Template</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-lg text-slate-500 font-medium"
          >
            Curated, ATS-optimized blueprints for the modern job market.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {templates.map((template, index) => (
            <CVTemplateCard key={template.id} {...template} isSelected={selectedTemplate === template.id} onSelect={handleSelect} index={index} />
          ))}
        </div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="mt-16 pt-8 border-t border-slate-200 flex items-center justify-between">
           <div className="flex items-center gap-4">
              <ShieldCheck className="text-emerald-600" size={24} />
              <p className="font-bold text-slate-900 text-sm">Private & Secure</p>
           </div>
        </motion.div>

        <Suspense fallback={null}>
          <FAQ items={faqs} />
        </Suspense>
      </div>
    </div>
  );
};

export default CVGallery;
