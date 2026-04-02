import React, { forwardRef } from 'react';
import useCVStore from '../../store/useCVStore';
import TemplateModern from './TemplateModern';
import TemplateProfessional from './TemplateProfessional';
import TemplateCreative from './TemplateCreative';
import TemplateElegant from './TemplateElegant';
import TemplateTwoColumn from './TemplateTwoColumn';
import TemplateMinimalist from './TemplateMinimalist';
import TemplateHighImpact from './TemplateHighImpact';
import TemplateSidebar from './TemplateSidebar';
import TemplateExecutive from './TemplateExecutive';

const Templates = forwardRef<HTMLDivElement, {}>((_props, ref) => {
  const selectedTemplate = useCVStore((state) => state.selectedTemplate);
  const cvData = useCVStore((state) => state.cvData);

  let TemplateComponent: React.FC<{ data: any }>;

  switch (selectedTemplate) {
    case 'professional':
      TemplateComponent = TemplateProfessional;
      break;
    case 'creative':
      TemplateComponent = TemplateCreative;
      break;
    case 'elegant':
      TemplateComponent = TemplateElegant;
      break;
    case 'executive-premium':
      TemplateComponent = TemplateExecutive;
      break;
    case 'two-column':
      TemplateComponent = TemplateTwoColumn;
      break;
    case 'minimalist-ivory':
      TemplateComponent = TemplateMinimalist;
      break;
    case 'high-impact-tech':
      TemplateComponent = TemplateHighImpact;
      break;
    case 'sidebar-premium':
      TemplateComponent = TemplateSidebar;
      break;
    case 'modern':
    default:
      TemplateComponent = TemplateModern;
      break;
  }

  return (
    <div ref={ref} className="w-full h-auto bg-slate-50 relative overflow-hidden print:overflow-visible print:w-full print:h-auto text-left">
      <TemplateComponent data={cvData} />
    </div>
  );
});

Templates.displayName = 'Templates';

export default Templates;
