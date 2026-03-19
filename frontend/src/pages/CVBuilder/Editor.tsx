import React, { useCallback, useRef, useState, useEffect } from 'react';
import SidebarForm from './SidebarForm';
import Templates from './Templates';
import { useReactToPrint } from 'react-to-print';
import { Download, ChevronLeft, Eye, X } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import useCVStore from '../../store/useCVStore';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import CVPreview from '../../components/CVPreview';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';
import { API_URL } from '../../config';
import { AuthPromptModal } from '../../components/AuthPromptModal';
import { ModeToggle } from '../../components/CVBuilder/ModeToggle';
import { AIChatSidebar } from '../AIAssistant';

export const CVEditor: React.FC = () => {
  const [editorMode, setEditorMode] = useState<'manual' | 'ai'>('ai');
  const sidebarRef = useRef<HTMLDivElement>(null);

  const handleModeChange = useCallback((mode: 'manual' | 'ai') => {
    setEditorMode(mode);
    // Scroll sidebar container to top when switching modes
    requestAnimationFrame(() => {
      sidebarRef.current?.scrollTo({ top: 0, behavior: 'instant' });
    });
  }, []);
  const navigate = useNavigate();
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

  // Set a smaller default scale on mobile
  useEffect(() => {
    if (window.innerWidth < 768) {
      setCvScale(0.42);
    }
  }, []);

  const saveCVToDB = async () => {
    if (!isAuthenticated) return;
    setIsLoading(true);
    try {
      const res = await axios.post(`${API_URL}/cv/save`, {
        id: cvId,
        content: cvData,
        filename: `${cvData.personalInfo.firstName || 'My'} CV`
      }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      
      if (res.data?.cv_id) {
        setCVId(res.data.cv_id);
      }
    } catch (e) {
      console.error("Save failed", e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearCV = () => {
    useCVStore.getState().clearData();
  };



  return (
    <div className="lg:grid lg:grid-cols-[40%_60%] xl:grid-cols-[35%_65%] min-h-[calc(100vh-80px)] bg-[#F3F4F4]/50 relative overflow-hidden">
      <Helmet>
        <title>Edit Your CV | Brain Half</title>
        <meta name="description" content="Manually edit and fine-tune your AI-generated CV. Update sections, reorder content and export to PDF." />
        <meta property="og:title" content="Edit Your CV | Brain Half" />
        <meta property="og:description" content="Manually edit and fine-tune your AI-generated CV." />
        <meta property="og:url" content="https://brainhalf.com/cv-builder/edit" />
        <link rel="canonical" href="https://brainhalf.com/cv-builder/edit" />
      </Helmet>

      {/* Sidebar Form */}
      <div ref={sidebarRef} className="w-full h-[calc(100vh-80px)] bg-[#F3F4F4] border-r border-slate-200/60 overflow-hidden shadow-[4px_0_24px_rgba(0,0,0,0.02)] z-20 flex flex-col relative">
        <ModeToggle activeMode={editorMode} onModeChange={handleModeChange} />
        {editorMode === 'manual' ? <SidebarForm /> : <AIChatSidebar />}
      </div>

      {/* ── Desktop & Mobile Preview (Shared Component) ── */}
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
      
      <AuthPromptModal 
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
      />
    </div>
  );
};