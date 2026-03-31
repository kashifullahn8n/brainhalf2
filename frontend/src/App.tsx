import React, { ReactNode, Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LazyMotion, domAnimation, m } from 'framer-motion';
import { HelmetProvider } from 'react-helmet-async';
import { preloadCommonRoutes } from './routes/preload';

// Lazy loaded components
const Landing = lazy(() => import('./pages/Landing'));
const Extractor = lazy(() => import('./pages/Extractor').then(module => ({ default: module.Extractor })));
const PDFMerger = lazy(() => import('./pages/PDFMerger'));
const DocToPDF = lazy(() => import('./pages/DocToPDF'));
const RedactionTool = lazy(() => import('./pages/RedactionTool').then(module => ({ default: module.RedactionTool })));
const Login = lazy(() => import('./pages/Login').then(module => ({ default: module.Login })));
const Signup = lazy(() => import('./pages/Signup').then(module => ({ default: module.Signup })));
const NotFound = lazy(() => import('./pages/NotFound').then(module => ({ default: module.NotFound })));
const CVBuilderRoot = lazy(() => import('./pages/CVBuilder/Root'));
const CVGallery = lazy(() => import('./pages/CVBuilder/Gallery'));
const CVEditor = lazy(() => import('./pages/CVBuilder/Editor').then(module => ({ default: module.CVEditor })));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const ForgotPassword = lazy(() => import('./pages/PasswordReset').then(m => ({ default: m.ForgotPassword })));
const ResetPassword = lazy(() => import('./pages/PasswordReset').then(m => ({ default: m.ResetPassword })));
const TermsOfService = lazy(() => import('./pages/LegalPages').then(m => ({ default: m.TermsOfService })));
const PrivacyPolicy = lazy(() => import('./pages/LegalPages').then(m => ({ default: m.PrivacyPolicy })));
const Disclaimer = lazy(() => import('./pages/LegalPages').then(m => ({ default: m.Disclaimer })));
const Contact = lazy(() => import('./pages/Contact').then(m => ({ default: m.Contact })));
const Profile = lazy(() => import('./pages/Profile'));
const BlogList = lazy(() => import('./pages/Blog/BlogList').then(m => ({ default: m.BlogList })));
const BlogDetail = lazy(() => import('./pages/Blog/BlogDetail').then(m => ({ default: m.BlogDetail })));
const BlogAdmin = lazy(() => import('./pages/Blog/BlogAdmin').then(m => ({ default: m.BlogAdmin })));
const BlogEditor = lazy(() => import('./pages/Blog/BlogEditor').then(m => ({ default: m.BlogEditor })));
const AIDocIntelligence = lazy(() => import('./pages/AIDocIntelligence'));
const About = lazy(() => import('./pages/About'));
const FAQPage = lazy(() => import('./pages/FAQPage'));

const LoadingSpinner = () => (
    <div className="flex flex-col items-center justify-center h-screen bg-slate-950 text-white gap-4">
      <m.div
        animate={{ scale: [1, 1.1, 1] }}
        transition={{ repeat: Infinity, duration: 2 }}
        className="w-20 h-20 bg-slate-50 rounded-3xl p-3 flex items-center justify-center shadow-2xl shadow-emerald-500/20"
      >
        <img src="/logo.webp" alt="Loading..." width={80} height={80} fetchPriority="high" loading="eager" decoding="async" className="w-full h-full object-contain" />
      </m.div>
      <div className="flex flex-col items-center gap-2">
        <div className="w-48 h-1.5 bg-slate-800 rounded-full overflow-hidden">
          <m.div 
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


interface ProtectedRouteProps {
  children: ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return (
    <div className="flex flex-col items-center justify-center h-screen bg-slate-950 text-white gap-4">
      <m.div
        animate={{ scale: [1, 1.1, 1] }}
        transition={{ repeat: Infinity, duration: 2 }}
        className="w-20 h-20 bg-slate-50 rounded-3xl p-3 flex items-center justify-center shadow-2xl shadow-emerald-500/20"
      >
        <img src="/logo.webp" alt="Loading..." width={80} height={80} fetchPriority="high" loading="eager" decoding="async" className="w-full h-full object-contain" />
      </m.div>
      <div className="flex flex-col items-center gap-2">
        <div className="w-48 h-1.5 bg-slate-800 rounded-full overflow-hidden">
          <m.div 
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

const AdminRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { user, loading, isAuthenticated } = useAuth();
  if (loading) return <LoadingSpinner />;
  if (!isAuthenticated) return <Navigate to="/login" />;
  if (!user?.is_admin) return <Navigate to="/dashboard" />;
  return <>{children}</>;
};

import { LanguageProvider } from './i18n/LanguageContext';
import { GoogleOAuthProvider } from '@react-oauth/google';

function App() {
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  // Warm up the most common route chunks to reduce the "first click is slow" feeling.
  useEffect(() => {
    preloadCommonRoutes();
  }, []);

  return (
    <GoogleOAuthProvider clientId={googleClientId}>
    <HelmetProvider>
      <LanguageProvider>
      <LazyMotion features={domAnimation}>
      <BrowserRouter>
        <AuthProvider>
          <Suspense fallback={<LoadingSpinner />}>
            <Routes>
              <Route path="/" element={<Layout />}>
                <Route index element={<Landing />} />
                <Route path="ai-assistant" element={<Navigate to="/cv-builder/edit" replace />} />
                <Route path="login" element={<Login />} />
                <Route path="register" element={<Signup />} />
                <Route path="password-forgot" element={<ForgotPassword />} />
                <Route path="password-reset" element={<ResetPassword />} />
                <Route path="password-reset/:token" element={<ResetPassword />} />
                
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="extractor" element={<Extractor />} />
                <Route path="extract-data-from-pdf-ai" element={<Extractor />} />
                <Route path="cv-builder" element={<CVBuilderRoot />}>
                  <Route index element={<CVGallery />} />
                  <Route path="edit" element={<CVEditor />} />
                </Route>
                <Route path="pdf-merger" element={<PDFMerger />} />
                <Route path="merge-pdf-online-free" element={<PDFMerger />} />
                <Route path="document-to-pdf" element={<DocToPDF />} />
                <Route path="convert-docx-to-pdf-fast" element={<DocToPDF />} />
                <Route path="redaction-tool" element={<RedactionTool />} />
                <Route path="ai-document-intelligence" element={<AIDocIntelligence />} />
                <Route path="ai-doc-intelligence" element={<AIDocIntelligence />} />
                
                <Route path="terms" element={<TermsOfService />} />
                <Route path="privacy" element={<PrivacyPolicy />} />
                <Route path="disclaimer" element={<Disclaimer />} />
                <Route path="contact-us" element={<Contact />} />
                <Route path="about" element={<About />} />
                <Route path="profile" element={<Profile />} />
                <Route path="faq" element={<FAQPage />} />

                {/* Public Blog */}
                <Route path="blogs" element={<BlogList />} />
                <Route path="blog/:slug" element={<BlogDetail />} />

                {/* Admin Blog (Private via URL) */}
                <Route path="admin/blog-editor" element={<AdminRoute><BlogAdmin /></AdminRoute>} />
                <Route path="admin/blog-editor/:id" element={<AdminRoute><BlogEditor /></AdminRoute>} />

                {/* Catch-all 404 Route */}
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </Suspense>
        </AuthProvider>
      </BrowserRouter>
      </LazyMotion>
      </LanguageProvider>
    </HelmetProvider>
    </GoogleOAuthProvider>
  );
}

export default App;
