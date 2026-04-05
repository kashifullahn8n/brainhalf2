"use client";
import React from 'react';
import { User, Bot, Trash2, Wand2 } from 'lucide-react';
import { cn } from '../../lib/utils';
import useCVStore from '../../store/useCVStore';

interface ModeToggleProps {
  activeMode: 'manual' | 'ai';
  onModeChange: (mode: 'manual' | 'ai') => void;
}

export const ModeToggle: React.FC<ModeToggleProps> = ({ activeMode, onModeChange }) => {
  const clearData = useCVStore(s => s.clearData);
  const loadDummyData = useCVStore(s => s.loadDummyData);

  return (
    <div className="w-full px-2 sm:px-4 py-3 bg-slate-50 border-b border-slate-200/80 flex items-center justify-between shrink-0 gap-2 overflow-x-auto scrollbar-none">
      <div className="bg-slate-200/50 p-1 rounded-xl flex shadow-inner border border-slate-200/60 w-fit shrink-0">
        <button 
          onClick={() => onModeChange('ai')}
          className={cn(
            "px-5 sm:px-4 py-3 sm:py-2 rounded-lg font-bold text-[13px] sm:text-[13px] flex items-center justify-center gap-2 transition-all",
            activeMode === 'ai' 
              ? "bg-white shadow-[0_2px_8px_-2px_rgba(0,0,0,0.05)] text-emerald-700 border border-emerald-100" 
              : "text-slate-500 hover:text-emerald-700 hover:bg-white/50"
          )}
        >
          <Bot size={14} /> <span>AI Assistant</span>
        </button>
        <button 
          onClick={() => onModeChange('manual')}
          className={cn(
            "px-5 sm:px-4 py-3 sm:py-2 rounded-lg font-bold text-[13px] sm:text-[13px] flex items-center justify-center gap-2 transition-all",
            activeMode === 'manual' 
              ? "bg-white shadow-[0_2px_8px_-2px_rgba(0,0,0,0.05)] text-slate-800 border border-slate-200/50" 
              : "text-slate-500 hover:text-slate-800 hover:bg-white/50"
          )}
        >
          <User size={14} /> <span>Manual Edit</span>
        </button>
      </div>

      <div className="flex items-center gap-1.5 shrink-0 pr-1">
         <button 
            onClick={clearData}
            className="p-2 sm:px-3 sm:py-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all text-xs font-semibold flex items-center gap-1.5"
            title="Clear Form"
         >
            <Trash2 size={14} /> <span className="hidden sm:inline">Clear</span>
         </button>
         <button 
            onClick={loadDummyData}
            className="p-2 sm:px-3 sm:py-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-all text-[11px] sm:text-xs font-semibold flex items-center gap-1.5 border border-slate-200 bg-white shadow-sm"
            title="Load Example"
         >
            <Wand2 size={14} /> <span className="hidden sm:inline">Load Example</span>
         </button>
      </div>
    </div>
  );
};
