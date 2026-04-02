"use client";
  import React from "react";
  import useCVStore from "../../store/useCVStore";
  import {
    Palette, Layout as LayoutIcon, Type, AlignLeft,
    PanelLeft as SidebarIcon, Columns, Maximize, MousePointer2, Sparkles, ChevronRight, Loader2
  } from "lucide-react";

  /**
   * DesignPanel: The Pro-exclusive customization suite.
   * Allows users to manually drag/drop sections and tune professional aesthetics.
   */
  const DesignPanel: React.FC = () => {
    const { selectedTemplate, setTemplate, cvData, setLayout } = (useCVStore as any)();
    const activeLayout = (cvData as any).layout;

    if (!activeLayout) return null;

    const handleTemplateChange = (val: string) => {
      setTemplate(val);
    };

    const updateStyle = (stylePart: any) => {
      setLayout({ style: { ...activeLayout.style, ...stylePart } });
    };

    const updateSidebar = (sidebarPart: any) => {
      setLayout({ sidebar: { ...activeLayout.sidebar, ...sidebarPart } });
    };

    const [isAIRedesignLoading, setIsAIRedesignLoading] = React.useState(false);

    const handleAIRedesign = async () => {
      setIsAIRedesignLoading(true);
      try {
        const res = await fetch("/api/ai-redesign", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ cvData })
        });
        const data = await res.json();
        if (data?.layout) {
          setLayout(data.layout);
        }
      } catch (err) {
        console.error("AI Redesign Failed", err);
      } finally {
        setIsAIRedesignLoading(false);
      }
    };

    const colors = [
      { name: 'Emerald', value: '#10b981' },
      { name: 'Sky', value: '#0ea5e9' },
      { name: 'Indigo', value: '#6366f1' },
      { name: 'Rose', value: '#f43f5e' },
      { name: 'Slate', value: '#475569' },
      { name: 'Gold', value: '#d97706' },
      { name: 'Purple', value: '#8b5cf6' },
      { name: 'Pink', value: '#ec4899' },
      { name: 'Cyan', value: '#06b6d4' },
      { name: 'Orange', value: '#f97316' },
    ];

    const fonts = [
      { name: 'Inter (Modern)', value: 'Inter' },
      { name: 'Playfair (Elegant)', value: 'Serif' },
      { name: 'Space Grotesk (High-Tech)', value: 'Mono' },
    ];

    const spacings = [
      { name: 'Compact', value: 'compact' },
      { name: 'Balanced', value: 'normal' },
      { name: 'Premium', value: 'relaxed' },
    ];

    return (
      <div className="flex flex-col h-full bg-white overflow-y-auto">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-100 bg-slate-50/30">
          <div className="flex items-center gap-3 mb-1">
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
              <Palette size={20} />
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-900 tracking-tight">Pro Design Suite</h2>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Premium Customization</p>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-10">

          {/* 1. Template Strategy */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-slate-800 flex items-center gap-2">
                <LayoutIcon size={16} className="text-slate-400" /> Layout Engine
              </h3>
              <span className="px-2 py-0.5 bg-yellow-400 text-[9px] font-black uppercase rounded text-white shadow-sm shadow-yellow-400/20">Pro</span>
            </div>
            
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'modern', name: 'Classic Static' },
                { id: 'custom-pro', name: 'Dynamic Pro' }
              ].map(t => (
                <button
                  key={t.id}
                  onClick={() => handleTemplateChange(t.id)}
                  className={`p-3 rounded-xl border-2 text-[11px] font-black uppercase tracking-wider transition-all ${
                    selectedTemplate === t.id 
                      ? 'border-slate-900 bg-slate-900 text-white shadow-lg shadow-slate-900/10' 
                      : 'border-slate-100 bg-slate-50 text-slate-400 hover:border-slate-200'
                  }`}
                >
                  {t.name}
                </button>
              ))}
            </div>
          </section>

          {selectedTemplate === 'custom-pro' && (
            <>
              {/* 2. Structural Configuration */}
              <section className="space-y-4">
                <h3 className="text-sm font-black text-slate-800 flex items-center gap-2">
                  <Columns size={16} className="text-slate-400" /> Structure
                </h3>
                
                <div className="space-y-3">
                  {/* Sidebar Toggle */}
                  <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <div className="flex items-center gap-3">
                      <SidebarIcon size={16} className="text-slate-400" />
                      <div>
                        <div className="text-[11px] font-black text-slate-700 uppercase tracking-wider">Lateral Sidebar</div>
                        <div className="text-[10px] font-bold text-slate-400">Two-column layout</div>
                      </div>
                    </div>
                    <button 
                      onClick={() => updateSidebar({ enabled: !activeLayout.sidebar.enabled })}
                      className={`w-10 h-5 rounded-full transition-all relative ${activeLayout.sidebar.enabled ? 'bg-emerald-500' : 'bg-slate-200'}`}
                    >
                      <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${activeLayout.sidebar.enabled ? 'left-6' : 'left-1'}`} />
                    </button>
                  </div>

                  {activeLayout.sidebar.enabled && (
                    <div className="flex gap-2">
                      {['left', 'right'].map(pos => (
                        <button
                          key={pos}
                          onClick={() => updateSidebar({ position: pos })}
                          className={`flex-1 p-2.5 rounded-lg border-2 text-[10px] font-black uppercase transition-all ${
                            activeLayout.sidebar.position === pos 
                              ? 'border-slate-900 bg-slate-50 text-slate-900' 
                              : 'border-slate-100 text-slate-400'
                          }`}
                        >
                          {pos} Sidebar
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </section>

              {/* 3. Aesthetic Toning */}
              <section className="space-y-4">
                <h3 className="text-sm font-black text-slate-800 flex items-center gap-2">
                  <MousePointer2 size={16} className="text-slate-400" /> Accent Color
                </h3>
                <div className="grid grid-cols-6 gap-2">
                  {colors.map(c => (
                    <button
                      key={c.name}
                      onClick={() => updateStyle({ primaryColor: c.value })}
                      className={`w-full aspect-square rounded-full transition-all flex items-center justify-center hover:scale-110 active:scale-95 ${
                        activeLayout.style.primaryColor === c.value ? 'ring-2 ring-offset-2 ring-slate-900' : ''
                      }`}
                      style={{ backgroundColor: c.value }}
                      title={c.name}
                    />
                  ))}
                </div>
              </section>

              {/* 4. Typography System */}
              <section className="space-y-4">
                <h3 className="text-sm font-black text-slate-800 flex items-center gap-2">
                  <Type size={16} className="text-slate-400" /> Typeface
                </h3>
                <div className="flex flex-col gap-2">
                  {fonts.map(f => (
                    <button
                      key={f.value}
                      onClick={() => updateStyle({ fontFamily: f.value })}
                      className={`flex items-center justify-between p-3 rounded-xl border-2 transition-all ${
                        activeLayout.style.fontFamily === f.value 
                          ? 'border-slate-900 bg-slate-50 text-slate-900' 
                          : 'border-slate-100 text-slate-400'
                      }`}
                    >
                      <span className="text-[11px] font-black uppercase tracking-wider">{f.name}</span>
                      <ChevronRight size={14} className={activeLayout.style.fontFamily === f.value ? 'opacity-100' : 'opacity-0'} />
                    </button>
                  ))}
                </div>
              </section>

              {/* 5. Density Control */}
              <section className="space-y-4">
                <h3 className="text-sm font-black text-slate-800 flex items-center gap-2">
                  <AlignLeft size={16} className="text-slate-400" /> Layout Density
                </h3>
                <div className="flex gap-2 bg-slate-50 p-1 rounded-xl border border-slate-100">
                  {spacings.map(s => (
                    <button
                      key={s.value}
                      onClick={() => updateStyle({ sectionSpacing: s.value })}
                      className={`flex-1 py-2 rounded-lg text-[10px] font-black uppercase transition-all ${
                        activeLayout.style.sectionSpacing === s.value 
                          ? 'bg-white text-slate-900 shadow-sm' 
                          : 'text-slate-400 hover:text-slate-600'
                      }`}
                    >
                      {s.name}
                    </button>
                  ))}
                </div>
              </section>
            </>
          )}

          {/* AI Agent Redesign */}
          <div className="pt-6">
            <button
              onClick={handleAIRedesign}
              disabled={isAIRedesignLoading}
              className="w-full group relative overflow-hidden p-4 rounded-2xl bg-gradient-to-br from-emerald-600 to-emerald-700 text-white shadow-xl shadow-emerald-500/20 active:scale-95 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
            >
              <div className="relative z-10 flex flex-col items-center gap-1">
                <div className="flex items-center gap-2 text-[14px] font-black tracking-tight">
                  {isAIRedesignLoading ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    <Sparkles size={18} className="group-hover:rotate-12 transition-transform" />
                  )}
                  {isAIRedesignLoading ? 'OPTIMIZING...' : 'AI PRO REDESIGN'}
                </div>
                <div className="text-[10px] font-bold opacity-80 uppercase tracking-widest">
                  {isAIRedesignLoading ? 'AI agent working...' : 'Agent optimization'}
                </div>
              </div>
              <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
          </div>

        </div>

        {/* Footer Branding */}
        <div className="mt-auto p-8 border-t border-slate-50 flex flex-col items-center text-center">
          <div className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em] mb-1">Powered by</div>
          <div className="text-sm font-black text-slate-400 tracking-tighter">BRAINHALF PRO ENGINE</div>
        </div>

      </div>
    );
  };

  export default DesignPanel;
