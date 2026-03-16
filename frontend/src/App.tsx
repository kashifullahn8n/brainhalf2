import React, { ReactNode } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Extractor } from './pages/Extractor';
import CVBuilderRoot from './pages/CVBuilder/Root';
import CVGallery from './pages/CVBuilder/Gallery';
import { CVEditor } from './pages/CVBuilder/Editor';
import { Login } from './pages/Login';
import { Signup } from './pages/Signup';
import PDFMerger from './pages/PDFMerger';
import AIAssistant from './pages/AIAssistant';
import Landing from './pages/Landing';
import { RedactionTool } from './pages/RedactionTool';

import { AuthProvider, useAuth } from './context/AuthContext';
import { motion } from 'framer-motion';
import { HelmetProvider } from 'react-helmet-async';
import { NotFound } from './pages/NotFound';


interface ProtectedRouteProps {
  children: ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return (
    <div className="flex flex-col items-center justify-center h-screen bg-slate-950 text-white gap-4">
      <motion.div
        animate={{ scale: [1, 1.1, 1] }}
        transition={{ repeat: Infinity, duration: 2 }}
        className="w-20 h-20 bg-white rounded-3xl p-3 flex items-center justify-center shadow-2xl shadow-emerald-500/20"
      >
        <img src="/logo.png" alt="Loading..." className="w-full h-full object-contain" />
      </motion.div>
      <div className="flex flex-col items-center gap-2">
        <div className="w-48 h-1.5 bg-slate-800 rounded-full overflow-hidden">
          <motion.div 
            initial={{ x: '-100%' }}
            animate={{ x: '100%' }}
            transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
            className="w-1/2 h-full bg-emerald-500"
          />
        </div>
        <span className="text-[10px] uppercase font-black tracking-[0.3em] text-slate-500">Initializing Intelligence</span>
      </div>
    </div>
  );

  return isAuthenticated ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <HelmetProvider>
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<Landing />} />
              <Route path="ai-assistant" element={<AIAssistant />} />


              <Route path="extractor" element={<Extractor />} />
              <Route path="cv-builder" element={<CVBuilderRoot />}>
                <Route index element={<CVGallery />} />
                <Route path="edit" element={<CVEditor />} />
              </Route>
              <Route path="pdf-merger" element={<PDFMerger />} />
              <Route path="redaction-tool" element={<RedactionTool />} />

              <Route path="login" element={<Login />} />
              <Route path="signup" element={<Signup />} />

              {/* Catch-all 404 Route */}
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </HelmetProvider>
  );
}

export default App;
