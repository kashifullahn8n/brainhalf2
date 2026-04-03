import React from "react";
import Image from "next/image";
import { Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <div className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-white/60 backdrop-blur-3xl">
      <div className="relative group">
        {/* Massive Glow */}
        <div className="absolute -inset-10 bg-emerald-500/25 blur-[60px] rounded-full scale-150 animate-pulse pointer-events-none" />
        
        {/* Logo Container */}
        <div className="relative w-32 h-32 rounded-[2.5rem] bg-white border border-slate-200 overflow-hidden shadow-2xl flex items-center justify-center group-hover:scale-105 transition-transform duration-700">
           <Image 
             src="/logo-new.jpg" 
             alt="Brainhalf Loading" 
             width={128} 
             height={128} 
             priority
             className="w-full h-full object-cover animate-in fade-in zoom-in duration-1000" 
           />
           <div className="absolute inset-0 bg-gradient-to-tr from-emerald-500/10 via-transparent to-transparent pointer-events-none" />
        </div>
        
        {/* Rotating Rings */}
        <div className="absolute -inset-6 border-4 border-slate-100 rounded-[3rem] animate-[spin_4s_linear_infinite]" />
        <div className="absolute -inset-6 border-t-4 border-emerald-500 rounded-[3rem] animate-[spin_2s_linear_infinite]" />
        
        {/* Corner Accents */}
        <div className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full blur-[2px] animate-ping" />
      </div>

      <div className="mt-20 flex flex-col items-center gap-4 text-center">
        <h2 className="text-3xl font-black text-slate-900 tracking-tighter animate-in fade-in slide-in-from-bottom-2 duration-1000">
          Brainhalf
        </h2>
        <div className="flex items-center gap-3 px-5 py-2 rounded-2xl bg-slate-900/5 border border-slate-200 backdrop-blur-md">
           <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
           <p className="text-[11px] text-slate-500 font-bold uppercase tracking-[0.4em] animate-pulse">
             Authenticating Performance
           </p>
        </div>
      </div>

      {/* Modern scan line — using utility from globals.css */}
      <div className="scan-line h-full w-full opacity-30 shadow-[0_0_15px_rgba(16,185,129,0.5)]" />
    </div>
  );
}
