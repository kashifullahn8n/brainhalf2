"use client";
import React from 'react';
import { 
  Sparkles, 
  Target, 
  PenTool, 
  ShieldCheck, 
  Zap, 
  FileText,
  MousePointer2
} from 'lucide-react';
import { cn } from '../../lib/utils';
import useCVStore from '../../store/useCVStore';

interface AIAction {
  id: string;
  label: string;
  icon: React.ElementType;
  color: string;
  prompt: string;
}

const AI_ACTIONS: AIAction[] = [
  { id: 'optimize', label: 'Optimize Summary', icon: Sparkles, color: 'text-emerald-700 bg-emerald-50 border-emerald-100/60', prompt: 'Please rewrite my personal summary to be more professional, ATS-optimized, and impactful while maintaining my core personal brand.' },
  { id: 'experience', label: 'Improve Experience', icon: Target, color: 'text-blue-700 bg-blue-50 border-blue-100/60', prompt: 'How can I make my work experience bullet points sound more achievement-oriented and data-driven? Provide specific suggestions.' },
  { id: 'ats', label: 'ATS Analysis', icon: ShieldCheck, color: 'text-violet-700 bg-violet-50 border-violet-100/60', prompt: 'Scan my CV against modern ATS algorithms. Tell me what keywords I should add and identify any structural issues.' },
  { id: 'grammar', label: 'Grammar Polish', icon: PenTool, color: 'text-amber-700 bg-amber-50 border-amber-100/60', prompt: 'Review my CV for any grammatical, spelling, or punctuation errors. Suggest more sophisticated phrasing where appropriate.' },
  { id: 'skills', label: 'Skills Boost', icon: Zap, color: 'text-rose-700 bg-rose-50 border-rose-100/60', prompt: 'Based on my experience, what are the top 5 most relevant technical and soft skills I should add to my Skills section?' },
  { id: 'cover', label: 'Cover Letter', icon: FileText, color: 'text-indigo-700 bg-indigo-50 border-indigo-100/60', prompt: 'Generate a high-impact cover letter introduction that connects my experience to a modern tech role.' }
];

export const AIIntelligenceBar: React.FC = () => {
  const setAIPrompt = useCVStore(s => s.setAIPrompt);

  return (
    <div className="w-full px-4 py-2.5 bg-white/60 backdrop-blur-md border-b border-slate-200/60 overflow-hidden shrink-0 z-10 shadow-sm">
      <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-0.5 scroll-smooth">
        <div className="flex items-center gap-2 pr-4 border-r border-slate-200 mr-2 shrink-0">
           <div className="w-8 h-8 rounded-xl bg-slate-900 flex items-center justify-center shadow-lg shadow-slate-100">
              <Sparkles size={14} className="text-emerald-400 animate-pulse" />
           </div>
           <div>
              <span className="block text-[10px] font-black uppercase tracking-[0.25em] text-slate-800 leading-none">Intelligence</span>
              <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">CV ENGINE V1.2</span>
           </div>
        </div>
        
        {AI_ACTIONS.map((action) => (
          <button
            key={action.id}
            onClick={() => setAIPrompt(action.prompt)}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-2xl border-2 transition-all duration-300 hover:scale-[1.05] active:scale-95 group shrink-0 shadow-sm hover:shadow-md",
              action.color
            )}
          >
            <action.icon size={13} className="group-hover:rotate-[20deg] transition-transform" />
            <span className="text-[12px] font-black whitespace-nowrap">{action.label}</span>
          </button>
        ))}
        
        <div className="ml-auto flex items-center gap-3 px-6 border-l border-slate-100 shrink-0">
           <div className="flex flex-col items-end">
              <span className="text-[9px] font-black text-slate-900 uppercase tracking-widest leading-none">Select Action</span>
              <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mt-1">AI WILL OPTIMIZE INSTANTLY</span>
           </div>
           <div className="w-8 h-8 rounded-full border-2 border-slate-100 flex items-center justify-center bg-white shadow-sm">
              <MousePointer2 size={12} className="text-slate-900 animate-bounce" />
           </div>
        </div>
      </div>
    </div>
  );
};
