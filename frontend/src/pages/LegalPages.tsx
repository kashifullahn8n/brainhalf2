import React from 'react';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { Shield, Lock, FileText, Scale, AlertCircle } from 'lucide-react';

const LegalLayout: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className=\"min-h-screen bg-slate-50 relative overflow-hidden text-slate-700 py-20 px-6\">
    <Helmet>
      <title>{title} | Brain Half</title>
    </Helmet>

    {/* Background Blobs */}
    <div className=\"fixed inset-0 pointer-events-none z-0\">
        <motion.div
            animate={{ y: [0, 20, 0], x: [0, 10, 0] }}
            transition={{ duration: 15, repeat: Infinity, ease: \"linear\" }}
            className=\"absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-emerald-100/30 rounded-full blur-[120px]\"
        />
        <motion.div
            animate={{ y: [0, -20, 0], x: [0, -10, 0] }}
            transition={{ duration: 18, repeat: Infinity, ease: \"linear\" }}
            className=\"absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-100/30 rounded-full blur-[120px]\"
        />
        <div className=\"absolute inset-0\" style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, rgba(15,23,42,0.025) 1px, transparent 0)`,
            backgroundSize: '32px 32px',
        }} />
    </div>

    <div className=\"max-w-3xl mx-auto relative z-10\">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className=\"bg-white/40 backdrop-blur-2xl border border-white/20 rounded-[2.5rem] p-8 sm:p-14 overflow-hidden relative shadow-2xl shadow-emerald-500/5\"
      >
        <div className=\"absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-500\" />
        {children}
      </motion.div>
    </div>
  </div>
);

export const TermsOfService: React.FC = () => (
  <LegalLayout title="Terms of Service">
    <div className="flex items-center gap-4 mb-8">
      <div className="w-12 h-12 bg-emerald-500/10 rounded-2xl flex items-center justify-center text-emerald-600">
        <Scale size={24} />
      </div>
      <div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Terms of Service</h1>
        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Last updated March 17, 2026</p>
      </div>
    </div>
    
    <div className="prose prose-slate prose-emerald max-w-none space-y-6 text-sm leading-relaxed">
      <section>
        <h2 className="text-slate-900 text-lg font-bold mb-3">1. Acceptance of Terms</h2>
        <p>By accessing and using Brain Half, you agree to comply with and be bound by these Terms of Service. If you do not agree, please do not use our services.</p>
      </section>

      <section>
        <h2 className="text-slate-900 text-lg font-bold mb-3">2. Description of Service</h2>
        <p>Brain Half provides AI-powered career tools, including CV building, document extraction, and redaction services. We reserve the right to modify or discontinue any part of the service at any time.</p>
      </section>

      <section>
        <h2 className="text-slate-900 text-lg font-bold mb-3">3. User Responsibility</h2>
        <p>You are responsible for the accuracy of any data you provide and for maintaining the confidentiality of your account credentials.</p>
      </section>

      <section>
        <h2 className="text-slate-900 text-lg font-bold mb-3">4. Intellectual Property</h2>
        <p>All content and software provided by Brain Half are the property of Brain Half and protected by intellectual property laws. Your generated CVs remain your property.</p>
      </section>
    </div>
  </LegalLayout>
);

export const PrivacyPolicy: React.FC = () => (
  <LegalLayout title="Privacy Policy">
    <div className="flex items-center gap-4 mb-8">
      <div className="w-12 h-12 bg-emerald-500/10 rounded-2xl flex items-center justify-center text-emerald-600">
        <Shield size={24} />
      </div>
      <div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Privacy Policy</h1>
        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Last updated March 17, 2026</p>
      </div>
    </div>

    <div className="prose prose-slate prose-emerald max-w-none space-y-6 text-sm leading-relaxed">
      <section>
        <h2 className="text-slate-900 text-lg font-bold mb-3">1. Data Collection</h2>
        <p>We collect minimal data necessary to provide our services. This includes your email for account management and any CV data you choose to save to our database.</p>
      </section>

      <section>
        <h2 className="text-slate-900 text-lg font-bold mb-3">2. How We Use Data</h2>
        <p>Your data is used solely to provide and improve the services you use. We do not sell your personal data to third parties.</p>
      </section>

      <section>
        <h2 className="text-slate-900 text-lg font-bold mb-3">3. Data Retention</h2>
        <p>CV files processed via anonymous tools (Redactor, Extractor) are discarded immediately after processing. Saved CVs are stored until you choose to delete them or your account.</p>
      </section>

      <section>
        <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-6 flex items-start gap-4">
          <Lock className="text-emerald-600 mt-1 shrink-0" size={18} />
          <div>
            <h3 className="text-emerald-900 font-bold mb-1">Zero Data Persistence Mode</h3>
            <p className="text-xs text-emerald-700/70">Our AI Assistant and PDF tools process data in transit. We do not use your private documents to train our AI models.</p>
          </div>
        </div>
      </section>
    </div>
  </LegalLayout>
);

export const Disclaimer: React.FC = () => (
    <LegalLayout title="Disclaimer">
      <div className="flex items-center gap-4 mb-8">
        <div className="w-12 h-12 bg-amber-500/10 rounded-2xl flex items-center justify-center text-amber-600">
          <AlertCircle size={24} />
        </div>
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Disclaimer</h1>
          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Last updated March 17, 2026</p>
        </div>
      </div>
  
      <div className="prose prose-slate prose-amber max-w-none space-y-6 text-sm leading-relaxed">
        <section>
          <h2 className="text-slate-900 text-lg font-bold mb-3">1. Information Accuracy</h2>
          <p>The information provided by Brain Half is for general informational purposes only. While we strive for accuracy, we make no representations or warranties of any kind regarding the completeness, accuracy, or reliability of the information generated by our AI tools.</p>
        </section>
  
        <section>
          <h2 className="text-slate-900 text-lg font-bold mb-3">2. Professional Advice</h2>
          <p>Brain Half is not a substitute for professional career coaching or legal advice. Users should use their own discretion when applying for jobs or using documents generated by our platform.</p>
        </section>
  
        <section>
          <h2 className="text-slate-900 text-lg font-bold mb-3">3. Third-party Links</h2>
          <p>Our service may contain links to external sites that are not operated by us. We have no control over the content and practices of these sites and cannot accept responsibility for their respective privacy policies.</p>
        </section>
  
        <section>
          <div className="bg-amber-50 border border-amber-100 rounded-2xl p-6 flex items-start gap-4">
            <AlertCircle className="text-amber-600 mt-1 shrink-0" size={18} />
            <div>
              <h3 className="text-amber-900 font-bold mb-1">AI-Generated Content</h3>
              <p className="text-xs text-amber-700/70">Please review and verify all content generated by AI. Brain Half is not liable for any consequences arising from the use of AI-generated suggestions.</p>
            </div>
          </div>
        </section>
      </div>
    </LegalLayout>
  );

