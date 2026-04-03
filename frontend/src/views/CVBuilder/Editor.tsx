"use client";
import React, { useCallback, useRef, useState, useEffect, Suspense } from 'react';
import dynamic from 'next/dynamic';
import { useReactToPrint } from 'react-to-print';
import { Download, ChevronLeft, Eye, X, Loader2 } from 'lucide-react';
import SEO from '../../components/SEO';
import useCVStore from '../../store/useCVStore';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import axios from '../../lib/axios';

// Professional Loading Skelton for heavy editor components
const EditorSkeleton = ({ label }: { label: string }) => (
  <div className="w-full h-full flex flex-col items-center justify-center p-20 gap-4 bg-slate-50/50 backdrop-blur-sm">
    <Loader2 className="w-10 h-10 animate-spin text-emerald-600 opacity-50" />
    <span className="text-[10px] uppercase tracking-[0.4em] font-black text-slate-400 animate-pulse">{label}</span>
  </div>
);

// Dynamic imports for heavy editor components
const SidebarForm = dynamic(() => import('./SidebarForm'), { ssr: false, loading: () => <EditorSkeleton label="Loading Sidebar" /> });
const CVPreview = dynamic(() => import('../../components/CVPreview'), { ssr: false, loading: () => <EditorSkeleton label="Waking Engine" /> });
const AuthPromptModal = dynamic(() => import('../../components/AuthPromptModal').then(mod => mod.AuthPromptModal), { ssr: false });
const ModeToggle = dynamic(() => import('../../components/CVBuilder/ModeToggle').then(mod => mod.ModeToggle), { ssr: false });
const AIChatSidebar = dynamic(() => import('../AIAssistant').then(mod => mod.AIChatSidebar), { ssr: false, loading: () => <EditorSkeleton label="Initializing AI" /> });
const AIIntelligenceBar = dynamic(() => import('../../components/CVBuilder/AIIntelligenceBar').then(mod => mod.AIIntelligenceBar), { ssr: false });

export const CVEditor: React.FC = () => {
  const [editorMode, setEditorMode] = useState<'manual' | 'ai'>('ai');
  const sidebarRef = useRef<HTMLDivElement>(null);

  const handleModeChange = useCallback((mode: 'manual' | 'ai') => {
    setEditorMode(mode);
    requestAnimationFrame(() => {
      sidebarRef.current?.scrollTo({ top: 0, behavior: 'instant' });
    });
  }, []);
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const cvData = useCVStore((state) => state.cvData);
  const cvId = useCVStore((state) => state.cvId);
  const selectedTemplate = useCVStore((state) => state.selectedTemplate);
  const setTemplate = useCVStore((state) => state.setTemplate);
  const setCVId = useCVStore((state) => state.setCVId);
  const [cvScale, setCvScale] = useState(0.72);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  useEffect(() => {
    if (window.innerWidth < 768) {
      setCvScale(0.42);
    }
  }, []);

  const saveCVToDB = async () => {
    if (!isAuthenticated) return;
    setIsLoading(true);
    try {
      const res = await axios.post(`cv/save`, {
        id: cvId,
        content: cvData,
        filename: `${cvData.personalInfo.firstName || 'My'} CV`
      });
      if (res.data?.cv_id) setCVId(res.data.cv_id);
    } catch (e) {
      console.error("Save failed", e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearCV = () => useCVStore.getState().clearData();

  return (
    <div className="lg:grid lg:grid-cols-[40%_60%] xl:grid-cols-[35%_65%] min-h-[calc(100vh-80px)] pt-20 bg-slate-50/50 relative overflow-hidden text-slate-800">
      <SEO
        title="Edit Your CV"
        description="Fine-tune your professional CV with our intuitive editor. Update sections, reorder content, and export to PDF instantly."
        canonical="/cv-builder/edit"
      />

      <div ref={sidebarRef} className="w-full h-[calc(100vh-80px)] bg-slate-50 border-r border-slate-200/60 overflow-hidden shadow-[4px_0_24px_rgba(0,0,0,0.02)] z-20 flex flex-col relative">
        <ModeToggle activeMode={editorMode} onModeChange={handleModeChange} />
        <AIIntelligenceBar />
        <Suspense fallback={<EditorSkeleton label="Switching Mode" />}>
           {editorMode === 'manual' ? <SidebarForm /> : <AIChatSidebar />}
        </Suspense>
      </div>

       <Suspense fallback={<EditorSkeleton label="Syncing Preview" />}>
        <CVPreview
            isAuthenticated={isAuthenticated}
            isLoading={isLoading}
            selectedTemplate={selectedTemplate}
            setTemplate={setTemplate}
            handleClearCV={handleClearCV}
            saveCVToDB={saveCVToDB}
            setShowAuthModal={setShowAuthModal}
            cvScale={cvScale}
            setCvScale={setCvScale}
            previewFullscreen={isPreviewOpen}
            setPreviewFullscreen={setIsPreviewOpen}
        />
      </Suspense>
      
      <AuthPromptModal 
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
      />
    </div>
  );
};