import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Download, Trash2, RefreshCw, Save,
  Minimize2, Maximize2, ZoomOut, ZoomIn, Pencil, X, ChevronDown, EyeOff, Eye
} from 'lucide-react';
import { useReactToPrint } from 'react-to-print';
import Templates from '../pages/CVBuilder/Templates';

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
  setPreviewFullscreen
}) => {
  const componentRef = useRef<HTMLDivElement>(null);

  const handlePrint = useReactToPrint({
    contentRef: componentRef,
    documentTitle: 'My_AI_CV',
  });

  const templateOptions = [
    { name: 'Modern', value: 'modern' },
    { name: 'Professional', value: 'professional' },
    { name: 'Creative', value: 'creative' },
    { name: 'Elegant', value: 'elegant' },
    { name: 'Executive', value: 'two-column' },
  ];

  const renderToolbar = (isMobile: boolean) => (
    <div className={`${isMobile ? 'border-b border-slate-200 bg-white shrink-0' : 'px-5 py-3 border-b border-slate-200 bg-white flex items-center justify-between shrink-0'}`}>
      {isMobile ? (
        <>
          {/* Row 1: Close + Title + Export */}
          <div className="px-3 py-2.5 flex items-center justify-between">
            <button
              onClick={() => setPreviewFullscreen(false)}
              className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-100 transition-all"
            >
              <X size={20} />
            </button>
            <h3 className="text-sm font-bold text-slate-800 tracking-tight">CV Preview</h3>
            <button
              onClick={() => {
                if (!isAuthenticated) {
                  setShowAuthModal(true);
                  return;
                }
                handlePrint();
              }}
              className="flex items-center gap-1.5 px-3 py-2 bg-emerald-500 text-white rounded-xl text-xs font-bold hover:bg-emerald-600 transition-all shadow-sm"
            >
              <Download size={14} /> Export
            </button>
          </div>

          {/* Row 2: Templates + Actions */}
          <div className="px-3 pb-2.5 flex items-center gap-2">
            <div className="relative flex-1">
              <select
                value={selectedTemplate}
                onChange={(e) => setTemplate(e.target.value)}
                className="w-full appearance-none bg-slate-100 border border-slate-200 rounded-xl px-3 py-2 pr-8 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-400 transition-all cursor-pointer"
              >
                {templateOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.name}</option>
                ))}
              </select>
              <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>
            <div className="flex items-center gap-0.5 shrink-0">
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
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 transition-all"
                  title="Update CV"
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
              <div className="flex items-center bg-slate-100 rounded-lg p-0.5 ml-0.5">
                <button
                  onClick={() => setCvScale(prev => Math.max(0.2, prev - 0.1))}
                  className="w-7 h-7 rounded-md flex items-center justify-center hover:bg-white text-slate-500 transition-all"
                >
                    <ZoomOut size={14} />
                </button>
                <button
                  onClick={() => setCvScale(prev => Math.min(1.5, prev + 0.1))}
                  className="w-7 h-7 rounded-md flex items-center justify-center hover:bg-white text-slate-500 transition-all"
                >
                    <ZoomIn size={14} />
                </button>
              </div>
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-0.5">
            {templateOptions.map(opt => (
              <button
                key={opt.value}
                onClick={() => setTemplate(opt.value)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${selectedTemplate === opt.value
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
                  }`}
              >
                {opt.name}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleClearCV}
              className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-all"
              title="Clear CV Content"
            >
              <Trash2 size={16} />
            </button>
            {handleUpdateCVContent && (
              <button
                onClick={handleUpdateCVContent}
                disabled={isLoading}
                className="p-2 rounded-lg text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 transition-all"
                title="Update CV Content via AI"
              >
                <RefreshCw size={16} className={isLoading ? 'animate-spin' : ''} />
              </button>
            )}
            <button
              onClick={async () => {
                if (!isAuthenticated) {
                  setShowAuthModal(true);
                  return;
                }
                await saveCVToDB();
              }}
              className="p-2 rounded-lg text-slate-400 hover:text-blue-500 hover:bg-blue-50 transition-all"
              title="Save to Profile"
            >
              <Save size={16} />
            </button>
            {navigate && (
              <button
                onClick={() => navigate('/cv-builder/edit')}
                className="flex items-center gap-1.5 px-3 py-2 text-emerald-600 bg-emerald-50 rounded-lg text-xs font-semibold hover:bg-emerald-100 transition-all border border-emerald-200"
                title="Edit CV Manually"
              >
                <Pencil size={14} /> Edit CV
              </button>
            )}
            <button
              onClick={() => setPreviewFullscreen(!previewFullscreen)}
              className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all"
              title={previewFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
            >
              {previewFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            </button>

            <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-0.5 ml-1">
              <button
                onClick={() => setCvScale(prev => Math.max(0.3, prev - 0.1))}
                className="p-1.5 rounded-md hover:bg-white hover:text-slate-900 transition-all text-slate-500"
                title="Zoom Out"
              >
                <ZoomOut size={14} />
              </button>
              <button
                onClick={() => setCvScale(0.6)}
                className="text-[10px] font-bold text-slate-600 px-1 hover:text-slate-900"
                title="Reset Zoom"
              >
                {Math.round(cvScale * 100)}%
              </button>
              <button
                onClick={() => setCvScale(prev => Math.min(1.5, prev + 0.1))}
                className="p-1.5 rounded-md hover:bg-white hover:text-slate-900 transition-all text-slate-500"
                title="Zoom In"
              >
                <ZoomIn size={14} />
              </button>
            </div>
            <button
              onClick={() => {
                if (!isAuthenticated) {
                  setShowAuthModal(true);
                  return;
                }
                handlePrint();
              }}
              className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-semibold hover:bg-slate-800 transition-all shadow-sm"
            >
              <Download size={14} /> Export PDF
            </button>
          </div>
        </>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop Preview Panel */}
      <div className={`hidden lg:flex flex-col bg-slate-50 flex-1 overflow-hidden ${previewFullscreen ? 'fixed inset-0 z-50' : ''}`}>
        {renderToolbar(false)}
        <div className="flex-1 overflow-auto p-6 flex justify-center items-start bg-[repeating-conic-gradient(#f1f5f9_0%_25%,transparent_0%_50%)] bg-[length:20px_20px]">
          <div
            className="bg-white shadow-2xl shadow-slate-900/10 origin-top transition-transform duration-500 rounded border border-slate-200"
            style={{
              width: '210mm',
              height: '297mm',
              transform: `scale(${cvScale})`,
              marginBottom: cvScale < 1 ? `calc((1 - ${cvScale}) * -297mm)` : '0'
            }}
          >
            <Templates ref={componentRef} />
          </div>
        </div>
      </div>

      {/* Mobile Preview FAB */}
      <motion.button
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.3, type: 'spring', stiffness: 260, damping: 20 }}
        onClick={() => setPreviewFullscreen(!previewFullscreen)}
        className="lg:hidden fixed bottom-6 right-6 z-40 w-14 h-14 bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-white rounded-2xl flex items-center justify-center shadow-xl shadow-emerald-500/30 transition-all"
        title={previewFullscreen ? 'Hide CV Preview' : 'Show CV Preview'}
      >
        {previewFullscreen ? <EyeOff size={22} /> : <Eye size={22} />}
      </motion.button>

      {/* Fullscreen Preview Modal (Mobile) */}
      <AnimatePresence>
        {previewFullscreen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="lg:hidden fixed inset-0 z-50 bg-slate-50 flex flex-col"
          >
            {renderToolbar(true)}
            <div className="flex-1 overflow-auto p-4 flex justify-center items-start bg-[repeating-conic-gradient(#f1f5f9_0%_25%,transparent_0%_50%)] bg-[length:20px_20px]">
              <div
                className="bg-white shadow-2xl shadow-slate-900/10 origin-top transition-transform duration-500 rounded border border-slate-200"
                style={{
                  width: '210mm',
                  height: '297mm',
                  transform: `scale(${cvScale})`,
                  marginBottom: cvScale < 1 ? `calc((1 - ${cvScale}) * -297mm)` : '0'
                }}
              >
                <Templates ref={componentRef} />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default CVPreview;
