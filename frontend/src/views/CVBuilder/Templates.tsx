"use client";
import React, { forwardRef, Suspense, useMemo } from 'react';
import dynamic from 'next/dynamic';
import useCVStore from '../../store/useCVStore';
import { Loader2 } from 'lucide-react';

// Lazy load each template to keep the initial editor bundle lean
const TemplateModern = dynamic(() => import('./TemplateModern'), { ssr: false });
const TemplateProfessional = dynamic(() => import('./TemplateProfessional'), { ssr: false });
const TemplateCreative = dynamic(() => import('./TemplateCreative'), { ssr: false });
const TemplateElegant = dynamic(() => import('./TemplateElegant'), { ssr: false });
const TemplateTwoColumn = dynamic(() => import('./TemplateTwoColumn'), { ssr: false });
const TemplateMinimalist = dynamic(() => import('./TemplateMinimalist'), { ssr: false });
const TemplateHighImpact = dynamic(() => import('./TemplateHighImpact'), { ssr: false });
const TemplateSidebar = dynamic(() => import('./TemplateSidebar'), { ssr: false });
const TemplateExecutive = dynamic(() => import('./TemplateExecutive'), { ssr: false });
const TemplateTwoPage = dynamic(() => import('./TemplateTwoPage'), { ssr: false });

const Templates = forwardRef<HTMLDivElement, {}>((_props, ref) => {
  const selectedTemplate = useCVStore((state) => state.selectedTemplate);
  const cvData = useCVStore((state) => state.cvData);

  const TemplateComponent = useMemo(() => {
    switch (selectedTemplate) {
      case 'professional': return TemplateProfessional;
      case 'creative': return TemplateCreative;
      case 'elegant': return TemplateElegant;
      case 'executive-premium': return TemplateExecutive;
      case 'two-column': return TemplateTwoColumn;
      case 'minimalist-ivory': return TemplateMinimalist;
      case 'high-impact-tech': return TemplateHighImpact;
      case 'sidebar-premium': return TemplateSidebar;
      case 'two-page-executive': return TemplateTwoPage;
      case 'modern':
      default: return TemplateModern;
    }
  }, [selectedTemplate]);

  return (
    <div ref={ref} className="w-full h-auto bg-slate-50 relative overflow-hidden print:overflow-visible print:w-full print:h-auto text-left min-h-[297mm]">
      <Suspense fallback={
        <div className="w-full h-full flex flex-col items-center justify-center bg-slate-50 gap-4 py-40">
           <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
           <p className="text-slate-400 font-bold text-xs uppercase tracking-widest">Rendering Template</p>
        </div>
      }>
        <TemplateComponent data={cvData} />
      </Suspense>
    </div>
  );
});

Templates.displayName = 'Templates';

export default Templates;
