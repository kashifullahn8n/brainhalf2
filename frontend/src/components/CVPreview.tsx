"use client";
import React, { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Download, Trash2, RefreshCw, Save,
  Minimize2, Maximize2, ZoomOut, ZoomIn, Pencil, X, ChevronDown, EyeOff, Eye,
  Check, Loader2, Keyboard
} from 'lucide-react';
import { useReactToPrint } from 'react-to-print';
import Templates from '../views/CVBuilder/Templates';

/* ─────────────────────────────────────────────
   IMPORTANT: Keep these in sync with your
   template files (TemplateProfessional.tsx,
   TemplateElegant.tsx, etc.)

   Templates use:
     width:  210mm  (A4 width)
     height: 279mm  (US Letter height — fits both)
───────────────────────────────────────────── */
const CV_WIDTH = '210mm';
const CV_HEIGHT = '279mm';

interface CVPreviewProps {
  isAuthenticated: boolean;
  isLoading?: boolean;
  selectedTemplate: string;
  setTemplate: (template: string) => void;
  handleClearCV: () => void;
  handleUpdateCVContent?: () => void;
  saveCVToDB: () => Promise<void>;
  setShowAuthModal: (show: boolean) => void;
  navigate?: (path: string) => void;
  cvScale: number;
  setCvScale: React.Dispatch<React.SetStateAction<number>>;
  previewFullscreen: boolean;
  setPreviewFullscreen: React.Dispatch<React.SetStateAction<boolean>>;
}

const templateOptions = [
  { name: 'Modern', value: 'modern' },
  { name: 'Professional', value: 'professional' },
  { name: 'Creative', value: 'creative' },
  { name: 'Elegant', value: 'elegant' },
  { name: 'Executive', value: 'executive-premium' },
  { name: 'Minimalist', value: 'minimalist-ivory' },
  { name: 'Tech', value: 'high-impact-tech' },
  { name: 'Sidebar', value: 'sidebar-premium' },
];

const CVPreview: React.FC<CVPreviewProps> = ({
  isAuthenticated,
  isLoading,
  selectedTemplate,
  setTemplate,
  handleClearCV,
  handleUpdateCVContent,
  saveCVToDB,
  setShowAuthModal,
  navigate,
  cvScale,
  setCvScale,
  previewFullscreen,
  setPreviewFullscreen,
}) => {
  const componentRef = useRef<HTMLDivElement>(null);

  // Keyboard Shortcuts (Alt + 1-8 for templates, Alt + Arrows to cycle)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.altKey) {
        // Numbers 1-8
        if (e.key >= '1' && e.key <= '8') {
          const index = parseInt(e.key) - 1;
          if (templateOptions[index]) {
            setTemplate(templateOptions[index].value);
          }
        }
        // Arrow Cycling
        const currentIndex = templateOptions.findIndex(opt => opt.value === selectedTemplate);
        if (e.key === 'ArrowRight') {
          const nextIndex = (currentIndex + 1) % templateOptions.length;
          setTemplate(templateOptions[nextIndex].value);
        }
        if (e.key === 'ArrowLeft') {
          const prevIndex = (currentIndex - 1 + templateOptions.length) % templateOptions.length;
          setTemplate(templateOptions[prevIndex].value);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedTemplate, setTemplate]);

  const handlePrint = useReactToPrint({
    contentRef: componentRef,
    documentTitle: 'My_CV',
  });

  const handleExport = () => {
    if (!isAuthenticated) {
      setShowAuthModal(true);
      return;
    }
    handlePrint();
  };

  const [isSaving, setIsSaving] = useState(false);
  const [showSaved, setShowSaved] = useState(false);

  const handleSave = async () => {
    if (!isAuthenticated) {
      setShowAuthModal(true);
      return;
    }
    
    setIsSaving(true);
    try {
      await saveCVToDB();
      setShowSaved(true);
      setTimeout(() => setShowSaved(false), 2000);
    } catch {
      /* could add error toast here */
    } finally {
      setIsSaving(false);
    }
  };

  /* ── CV page wrapper (same in desktop + mobile) ── */
  const CVPage = (
    <div
      style={{
        width: CV_WIDTH,
        height: CV_HEIGHT,
        transform: `scale(${cvScale})`,
        transformOrigin: 'top center',
        /* Pull up the empty space below when zoomed out */
        marginBottom: cvScale < 1
          ? `calc((${cvScale} - 1) * ${CV_HEIGHT})`
          : '0',
        flexShrink: 0,
      }}
      className="bg-slate-50 shadow-2xl shadow-slate-900/15 border border-slate-200/60"
    >
      <Templates ref={componentRef} />
    </div>
  );

  /* ── Dotted background pattern ── */
  const patternBg = 'bg-[repeating-conic-gradient(#e2e8f0_0%_25%,transparent_0%_50%)] bg-[length:20px_20px] bg-slate-50';

  /* ──────────────────────────────────────────────────
     DESKTOP TOOLBAR
  ────────────────────────────────────────────────── */
  const DesktopToolbar = (
    <div className="hidden lg:flex items-center justify-between px-5 py-3 border-b border-slate-200 bg-slate-50 shrink-0 gap-3">

      {/* Template switcher */}
      <div className="flex items-center gap-0.5 bg-slate-50 rounded-xl p-1">
        {templateOptions.map(opt => (
          <button
            key={opt.value}
            onClick={() => setTemplate(opt.value)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${selectedTemplate === opt.value
                ? 'bg-slate-50 text-slate-900 shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
              }`}
          >
            {opt.name}
          </button>
        ))}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1.5">

        {/* Clear */}
        <button
          onClick={handleClearCV}
          className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-all"
          title="Clear CV"
        >
          <Trash2 size={16} />
        </button>

        {/* AI Update */}
        {handleUpdateCVContent && (
          <button
            onClick={handleUpdateCVContent}
            disabled={isLoading}
            className="p-2 rounded-lg text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 transition-all disabled:opacity-50"
            title="Update via AI"
          >
            <RefreshCw size={16} className={isLoading ? 'animate-spin' : ''} />
          </button>
        )}

        {/* Save */}
        <button
          onClick={handleSave}
          disabled={isSaving}
          className={`p-2 rounded-lg transition-all ${
            showSaved 
              ? 'text-emerald-500 bg-emerald-50' 
              : 'text-slate-400 hover:text-blue-500 hover:bg-blue-50'
          }`}
          title="Save to Profile"
        >
          {isSaving ? <Loader2 size={16} className="animate-spin" /> : showSaved ? <Check size={16} /> : <Save size={16} />}
        </button>

        {/* Edit */}
        {navigate && (
          <button
            onClick={() => navigate('/cv-builder/edit')}
            className="flex items-center gap-1.5 px-3 py-2 text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg text-xs font-semibold hover:bg-emerald-100 transition-all"
            title="Edit CV manually"
          >
            <Pencil size={13} /> Edit
          </button>
        )}

        {/* Fullscreen toggle */}
        <button
          onClick={() => setPreviewFullscreen(!previewFullscreen)}
          className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-50 transition-all"
          title={previewFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
        >
          {previewFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
        </button>

        {/* Zoom controls */}
        <div className="flex items-center gap-0.5 bg-slate-50 rounded-lg p-0.5">
          <button
            onClick={() => setCvScale(prev => Math.max(0.3, parseFloat((prev - 0.1).toFixed(1))))}
            className="p-1.5 rounded-md hover:bg-slate-50 hover:text-slate-900 transition-all text-slate-500"
            title="Zoom Out"
          >
            <ZoomOut size={14} />
          </button>
          <button
            onClick={() => setCvScale(0.6)}
            className="text-[11px] font-bold text-slate-600 px-1.5 hover:text-slate-900 min-w-[36px] text-center"
            title="Reset Zoom"
          >
            {Math.round(cvScale * 100)}%
          </button>
          <button
            onClick={() => setCvScale(prev => Math.min(1.5, parseFloat((prev + 0.1).toFixed(1))))}
            className="p-1.5 rounded-md hover:bg-slate-50 hover:text-slate-900 transition-all text-slate-500"
            title="Zoom In"
          >
            <ZoomIn size={14} />
          </button>
        </div>

        {/* Export PDF */}
        <button
          onClick={handleExport}
          className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-semibold hover:bg-slate-700 transition-all shadow-sm"
        >
          <Download size={14} /> Export PDF
        </button>
      </div>
    </div>
  );

  /* ──────────────────────────────────────────────────
     MOBILE TOOLBAR (shown inside fullscreen modal)
  ────────────────────────────────────────────────── */
  const MobileToolbar = (
    <div className="border-b border-slate-200 bg-slate-50 shrink-0">

      {/* Row 1: Close + title + export */}
      <div className="flex items-center justify-between px-3 py-2.5">
        <button
          onClick={() => setPreviewFullscreen(false)}
          className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-50 transition-all"
        >
          <X size={20} />
        </button>
        <h3 className="text-sm font-bold text-slate-800 tracking-tight">CV Preview</h3>
        <button
          onClick={handleExport}
          className="flex items-center gap-1.5 px-3 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-700 transition-all shadow-sm"
        >
          <Download size={13} /> Export
        </button>
      </div>

      {/* Row 2: Template select + action icons */}
      <div className="flex flex-col gap-2.5 px-3 pb-3">
        <div className="flex items-center gap-2">

        {/* Template dropdown */}
        <div className="relative flex-1">
          <select
            value={selectedTemplate}
            onChange={(e) => setTemplate(e.target.value)}
            className="w-full appearance-none bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 pr-8 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-400/30 focus:border-slate-400 transition-all cursor-pointer"
          >
            {templateOptions.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.name}</option>
            ))}
          </select>
          <ChevronDown size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
        </div>
      </div>
        
        {/* Row 3 (Mobile only): Sub-toolbar for actions */}
        <div className="flex items-center justify-between gap-1 bg-slate-200/40 p-1 rounded-xl">
          <button
            onClick={handleClearCV}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-red-50 transition-all"
            title="Clear CV"
          >
            <Trash2 size={15} />
          </button>

          {handleUpdateCVContent && (
            <button
              onClick={handleUpdateCVContent}
              disabled={isLoading}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 transition-all disabled:opacity-50"
              title="Update via AI"
            >
              <RefreshCw size={15} className={isLoading ? 'animate-spin' : ''} />
            </button>
          )}

          {navigate && (
            <button
              onClick={() => navigate('/cv-builder/edit')}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-emerald-600 hover:bg-emerald-50 transition-all"
              title="Edit CV"
            >
              <Pencil size={15} />
            </button>
          )}

          {/* Save */}
          <button
            onClick={handleSave}
            disabled={isSaving}
            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${
              showSaved 
                ? 'text-emerald-500 bg-emerald-50' 
                : 'text-slate-400 hover:text-blue-500 hover:bg-blue-50'
            }`}
            title="Save to Profile"
          >
            {isSaving ? <Loader2 size={15} className="animate-spin" /> : showSaved ? <Check size={15} /> : <Save size={15} />}
          </button>

          {/* Zoom */}
          <div className="flex items-center bg-white/60 rounded-lg p-0.5 ml-0.5 shadow-sm border border-slate-200/50">
            <button
              onClick={() => setCvScale(prev => Math.max(0.2, parseFloat((prev - 0.1).toFixed(1))))}
              className="w-7 h-7 rounded-md flex items-center justify-center hover:bg-white text-slate-500 transition-all font-bold"
            >
              <ZoomOut size={13} />
            </button>
            <span className="text-[10px] font-bold text-slate-500 min-w-[32px] text-center">{Math.round(cvScale * 100)}%</span>
            <button
              onClick={() => setCvScale(prev => Math.min(1.5, parseFloat((prev + 0.1).toFixed(1))))}
              className="w-7 h-7 rounded-md flex items-center justify-center hover:bg-white text-slate-500 transition-all font-bold"
            >
              <ZoomIn size={13} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  /* ──────────────────────────────────────────────────
     RENDER
  ────────────────────────────────────────────────── */
  return (
    <>
      {/* ── DESKTOP PANEL ── */}
      <div className={`
        hidden lg:flex flex-col bg-slate-50 flex-1 overflow-hidden
        ${previewFullscreen ? 'fixed inset-0 z-[100] bg-slate-50' : ''}
      `}>
        {DesktopToolbar}
        <div className={`flex-1 overflow-auto flex justify-center items-start p-6 ${patternBg}`}>
          {CVPage}
        </div>
      </div>

      {/* ── MOBILE FAB (floating action button) ── */}
      <motion.button
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.3, type: 'spring', stiffness: 260, damping: 20 }}
        onClick={() => setPreviewFullscreen(!previewFullscreen)}
        className="lg:hidden fixed bottom-6 right-6 z-40 w-14 h-14 bg-slate-900 hover:bg-slate-700 active:scale-95 text-white rounded-2xl flex items-center justify-center shadow-xl shadow-slate-900/25 transition-all"
        title={previewFullscreen ? 'Hide Preview' : 'Show Preview'}
      >
        {previewFullscreen ? <EyeOff size={22} /> : <Eye size={22} />}
      </motion.button>

      {/* ── MOBILE FULLSCREEN MODAL ── */}
      <AnimatePresence>
        {previewFullscreen && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="lg:hidden fixed inset-0 z-[100] bg-slate-50 flex flex-col"
          >
            {MobileToolbar}
            <div className={`flex-1 overflow-auto flex justify-center items-start p-4 ${patternBg}`}>
              {CVPage}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default CVPreview;