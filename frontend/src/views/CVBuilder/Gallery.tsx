"use client";
import React from 'react';
import { useRouter } from 'next/navigation';
import useCVStore from '../../store/useCVStore';
import { ShieldCheck, ArrowRight } from 'lucide-react';
import SEO from '../../components/SEO';
import FAQ from '../../components/FAQ';
import { motion, AnimatePresence } from 'framer-motion';
import { CVTemplateCard } from '../../components/CVTemplateCard';
import { cn } from '../../lib/utils';

import TemplateModern from './TemplateModern';
import TemplateProfessional from './TemplateProfessional';
import TemplateCreative from './TemplateCreative';
import TemplateElegant from './TemplateElegant';
import TemplateTwoColumn from './TemplateTwoColumn';
import TemplateMinimalist from './TemplateMinimalist';
import TemplateHighImpact from './TemplateHighImpact';
import TemplateSidebar from './TemplateSidebar';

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
    { id: 'sidebar-premium', name: 'Sidebar Premium', image: '/thumbnails/sidebar-premium.png', tag: 'Data Rich', desc: 'Two-column layout with performance metrics.' }
  ];

  const faqs = [
    {
      q: "Are these templates ATS-friendly?",
      a: "Yes! All our templates, especially the 'ATS Pro' variant, are designed following standard parsing rules to ensure your CV passes through Applicant Tracking Systems without issues."
    },
    {
      q: "Can I switch templates later?",
      a: "Absolutely. Your data is saved independently of the template. You can switch between 'Modern', 'Executive', or any other style at any time in the editor without losing your progress."
    },
    {
      q: "Is the AI assistant free to use?",
      a: "Brainhalf offers free AI-powered CV optimization. Our AI helps you refine bullet points, summarize your profile, and match your skills to job descriptions automatically."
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
        structuredData={structuredData}
        preloads={[
          { href: '/thumbnails/modern.png', as: 'image', fetchPriority: 'high' },
          { href: '/thumbnails/professional.png', as: 'image', fetchPriority: 'high' }
        ]}
      />

      {/* PDF-Merger Style Layered Background */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-100/30 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-100/30 rounded-full blur-[120px]" />
        <div className="absolute inset-0 bg-[url('/noise.svg')] opacity-[0.03] mix-blend-overlay" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 pt-16 pb-16">
        {/* Hero Section */}
        <div className="text-center mb-16 max-w-3xl mx-auto">

          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-5xl font-extrabold text-slate-800 tracking-tight mb-6 leading-tight"
          >
            Choose your <span className="text-emerald-600">Template</span>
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
            {templates.map((template, index) => (
              <CVTemplateCard
                key={template.id}
                {...template}
                isSelected={selectedTemplate === template.id}
                onSelect={handleSelect}
                index={index}
              />
            ))}
          </AnimatePresence>
        </div>

        {/* Action Footbar */}
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mt-16 pt-8 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-8"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600">
               <ShieldCheck size={24} />
            </div>
            <div>
               <h4 className="font-bold text-slate-900">Private & Secure</h4>
               <p className="text-sm text-slate-500">Your data stays completely local.</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
             <button 
                onClick={() => router.push('/cv-builder/edit')}
                disabled={!selectedTemplate}
                className="w-full sm:w-auto px-8 py-3 bg-slate-900 text-white font-semibold rounded-2xl hover:bg-slate-800 transition-colors disabled:opacity-30 disabled:cursor-not-allowed flex justify-center items-center gap-2"
              >
               Edit Template <ArrowRight size={16} />
             </button>
          </div>
        </motion.div>

        <FAQ
          items={faqs}
          subtitle="Everything you need to know about our AI CV builder."
        />
      </div>
    </div>
  );
};

export default CVGallery;
