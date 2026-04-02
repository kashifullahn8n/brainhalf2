"use client";
import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Zap } from 'lucide-react';
import { cn } from '../lib/utils';

export interface CVTemplateCardProps {
  id: string;
  name: string;
  image: string;
  tag: string;
  desc: string;
  isSelected?: boolean;
  onSelect: (id: string) => void;
  index?: number;
}

export const CVTemplateCard: React.FC<CVTemplateCardProps> = ({ 
  id, name, image, tag, desc, isSelected = false, onSelect, index = 0 
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className={cn(
        "group relative flex flex-col bg-white rounded-3xl border transition-all duration-300 overflow-hidden",
        isSelected 
          ? "border-emerald-500 ring-4 ring-emerald-50 z-10" 
          : "border-slate-200 hover:border-emerald-300 hover:shadow-md"
      )}
    >
      {/* Image Section */}
      <div 
        className="relative h-[350px] w-full bg-slate-50 overflow-hidden cursor-pointer isolate border-b border-slate-100"
        onClick={() => onSelect(id)}
      >
        <img 
          src={image} 
          alt={`${name} Template`} 
          loading={index < 4 ? "eager" : "lazy"}
          fetchPriority={index < 2 ? "high" : "auto"}
          decoding="async"
          width={400}
          height={350}
          className="w-full h-full object-cover object-top transition-all duration-1000 group-hover:scale-105" 
        />
        
        {/* Glass Overlay on Hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col justify-end p-6">
          <button className="w-full py-4 bg-white text-slate-900 font-bold rounded-xl shadow-lg flex items-center justify-center gap-2 active:scale-95 transition-transform translate-y-2 group-hover:translate-y-0 duration-300">
            Select Template <ArrowRight size={16} />
          </button>
        </div>

        {/* Badges */}
        <div className="absolute top-6 left-6 flex flex-col gap-2 z-20">
          <span className={cn(
            "px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider backdrop-blur-md shadow-sm border",
            id === 'modern' ? "bg-emerald-500/90 text-white border-emerald-400/50" :
            id === 'professional' ? "bg-slate-900/90 text-white border-slate-700/50" :
            "bg-slate-50/90 text-slate-900 border-white/50"
          )}>
            {tag}
          </span>
          {isSelected && (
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
      <div className="p-6 relative z-10 bg-white">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xl font-bold text-slate-900">{name}</h3>
          {id === 'professional' && <Zap size={16} className="text-emerald-500 fill-emerald-500" />}
        </div>
        <p className="text-sm text-slate-500">{desc}</p>
      </div>
    </motion.div>
  );
};
