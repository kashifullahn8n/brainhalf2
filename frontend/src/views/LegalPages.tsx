"use client";
import React from 'react';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { Shield, Lock, Scale, AlertCircle, Globe, HardDrive, Trash2, Mail, Server, Brain } from 'lucide-react';

const LegalLayout: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="min-h-screen bg-slate-50 relative overflow-hidden text-slate-700 pt-28 pb-20 px-6 sm:px-12">
    <Helmet>
      <title>{title} | Brain Half Privacy & Terms</title>
      <meta name="robots" content="noindex" />
    </Helmet>

    {/* Background Blobs */}
    <div className="fixed inset-0 pointer-events-none z-0">
        <motion.div
            animate={{ y: [0, 20, 0], x: [0, 10, 0] }}
            transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
            className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-emerald-100/30 rounded-full blur-[120px]"
        />
        <motion.div
            animate={{ y: [0, -20, 0], x: [0, -10, 0] }}
            transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
            className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-100/30 rounded-full blur-[120px]"
        />
        <div className="absolute inset-0" style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, rgba(15,23,42,0.025) 1px, transparent 0)`,
            backgroundSize: '32px 32px',
        }} />
    </div>

    <div className="max-w-4xl mx-auto relative z-10">
      <motion.div
        initial={{ opacity: 0, scale: 0.98, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="bg-white/60 backdrop-blur-2xl border border-white/40 rounded-[2.5rem] p-8 sm:p-14 overflow-hidden relative shadow-2xl shadow-emerald-900/5"
      >
        <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-500" />
        {children}
      </motion.div>
    </div>
  </div>
);

export const PrivacyPolicy: React.FC = () => (
  <LegalLayout title="Privacy Policy">
    <div className="flex items-center gap-4 mb-10">
      <div className="w-14 h-14 bg-emerald-500/10 rounded-2xl flex items-center justify-center text-emerald-600 shrink-0">
        <Shield size={28} />
      </div>
      <div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">Privacy Policy</h1>
        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-2 flex items-center gap-2">
            <Lock size={12} /> Last updated March 30, 2026
        </p>
      </div>
    </div>

    <div className="prose prose-slate prose-emerald max-w-none space-y-8 text-[15px] leading-relaxed text-slate-600">
      
      {/* ── Highlight Box ── */}
      <div className="bg-emerald-50 border border-emerald-100 rounded-3xl p-6 sm:p-8 grid sm:grid-cols-2 gap-6 not-prose">
        <div>
          <h3 className="text-emerald-900 font-bold mb-2 flex items-center gap-2">
            <Server size={18} className="text-emerald-600" /> Infrastructure Details
          </h3>
          <p className="text-sm text-emerald-700/80 leading-relaxed">
            Brainhalf is hosted securely on Amazon Web Services (AWS) EC2 instances located in the ap-southeast-1 (Singapore) region to ensure strict data compliance and rapid global delivery.
          </p>
        </div>
        <div>
          <h3 className="text-emerald-900 font-bold mb-2 flex items-center gap-2">
            <Brain size={18} className="text-emerald-600" /> AI Training Policy
          </h3>
          <p className="text-sm text-emerald-700/80 leading-relaxed">
            <strong>We do not use your data to train AI models.</strong> Your job descriptions, CVs, and documents are processed in ephemeral memory strictly for your workflow and immediately discarded.
          </p>
        </div>
      </div>

      <section>
        <h2 className="text-slate-900 text-xl font-bold mb-4">1. Information We Collect</h2>
        <p>Brainhalf is designed with privacy-by-default architecture. We collect the absolute minimum amount of data required to provide our services:</p>
        <ul className="list-disc pl-5 space-y-2 marker:text-emerald-500 mt-4">
          <li><strong>Guest Users:</strong> We do not collect personal identifiers from guest users. Documents uploaded for tools like the PDF Merger or OCR are held in memory only for the duration of the web request.</li>
          <li><strong>Registered Users:</strong> We collect your email address, name, and encrypted password Hash (via standard OAuth/JWT). You may voluntarily save your CV drafts to our secure database for future editing.</li>
          <li><strong>Automated Data:</strong> Like most web services, our CDN logs standard telemetry including browser type, generalized IP location, and crash reports.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-slate-900 text-xl font-bold mb-4">2. Data Processing & Security (Encryption)</h2>
        <p>We employ enterprise-grade security protocols at every layer of the Brainhalf infrastructure:</p>
        <ul className="list-disc pl-5 space-y-2 marker:text-emerald-500 mt-4">
          <li><strong>In Transit:</strong> All data moving between your browser and our AWS servers is encrypted using TLS 1.3 / <strong>256-bit AES encryption</strong>.</li>
          <li><strong>At Rest:</strong> Saved CVs in our PostgreSQL database are stored on encrypted AWS EBS volumes.</li>
          <li><strong>Zero-Third-Party Protocol:</strong> We do not share, sell, or rent your data to advertisers, data brokers, or third parties. Data is only accessible by AWS for hosting purposes, governed by AWS's strict compliance certifications.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-slate-900 text-xl font-bold mb-4 flex items-center gap-2"><Trash2 size={20} className="text-emerald-500" /> 3. Strict Data Retention & Deletion</h2>
        <p>We enforce rigorous data lifecycle management across all tools:</p>
        <ul className="list-disc pl-5 space-y-2 marker:text-emerald-500 mt-4">
          <li><strong>Guest Sessions:</strong> Any file uploaded by a guest user is automatically and permanently <strong>deleted within 1 hour</strong> (or immediately after processing concludes).</li>
          <li><strong>Account Data:</strong> Registered users can explicitly delete their accounts from the dashboard. Upon deletion, all associated CVs, metadata, and user records are permanently purged from active databases and 30-day backups.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-slate-900 text-xl font-bold mb-4 flex items-center gap-2"><Globe size={20} className="text-emerald-500" /> 4. International Rights (GDPR, CCPA, PDPA)</h2>
        <p>Brainhalf serves a global audience and complies with international data protection frameworks, including the EU General Data Protection Regulation (GDPR), the California Consumer Privacy Act (CCPA), and Pakistan's Personal Data Protection Bill directives.</p>
        <p className="mt-4">Users worldwide have the right to:</p>
        <ul className="list-disc pl-5 space-y-2 marker:text-emerald-500 mt-4">
          <li><strong>Access:</strong> Request a copy of all personal data we hold about you.</li>
          <li><strong>Erasure ("Right to be Forgotten"):</strong> Request total deletion of your account and files.</li>
          <li><strong>Portability:</strong> Export your saved CVs in machine-readable JSON or PDF formats at any time.</li>
          <li><strong>Opt-Out:</strong> Non-essential analytics can be disabled. We do not engage in targeted advertising.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-slate-900 text-xl font-bold mb-4">5. Cookie Policy</h2>
        <p>Brainhalf uses cookies solely for functional purposes (managing secure login sessions via JWT) and strictly vital security features (CSRF tokens). We do not use third-party tracking cookies or marketing pixels.</p>
      </section>

      <section>
        <h2 className="text-slate-900 text-xl font-bold mb-4">6. Data Breach Notification</h2>
        <p>While our systems are heavily fortified, in the highly unlikely event of a data breach compromising personal information, Brainhalf commits to notifying affected users and relevant data protection authorities within 72 hours of discovering the breach, providing full transparency on the nature of the breach and remediation steps taken.</p>
      </section>

      <section className="bg-slate-900 rounded-3xl p-8 text-white mt-12 not-prose">
        <h2 className="text-xl font-bold mb-2 flex items-center gap-2">
            <Mail size={20} className="text-emerald-400" /> Contact the Privacy Team
        </h2>
        <p className="text-slate-400 mb-6 text-sm leading-relaxed">
            If you have questions, data deletion requests, or concerns about this policy, please reach out to our dedicated privacy officers.
        </p>
        <a href="mailto:support@brainhalf.com" className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-500 text-white font-bold rounded-xl hover:bg-emerald-400 transition-colors">
            support@brainhalf.com
        </a>
      </section>
    </div>
  </LegalLayout>
);

export const TermsOfService: React.FC = () => (
  <LegalLayout title="Terms of Service">
    <div className="flex items-center gap-4 mb-10">
      <div className="w-14 h-14 bg-blue-500/10 rounded-2xl flex items-center justify-center text-blue-600 shrink-0">
        <Scale size={28} />
      </div>
      <div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">Terms of Service</h1>
        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-2 flex items-center gap-2">
            <Lock size={12} /> Last updated March 30, 2026
        </p>
      </div>
    </div>
    
    <div className="prose prose-slate prose-blue max-w-none space-y-8 text-[15px] leading-relaxed text-slate-600">
      <p className="text-lg text-slate-500 font-medium">Welcome to Brainhalf. By accessing our platform, utilizing our AI CV builder, PDF tools, or data extractors, you agree to be bound by these Terms of Service. Please read them carefully.</p>

      <section>
        <h2 className="text-slate-900 text-xl font-bold mb-4">1. Acceptance & Provision of Service</h2>
        <p>Brainhalf provides web-based productivity tools. We reserve the right to modify, suspend, or discontinue any feature, at any time, without liability. While we offer a generous Free tier, certain high-compute AI features may be subject to fair-use rate limiting to protect server integrity.</p>
      </section>

      <section>
        <h2 className="text-slate-900 text-xl font-bold mb-4">2. Permitted Use & Restrictions</h2>
        <p>You agree to use Brainhalf solely for its intended professional and personal purposes. You shall not:</p>
        <ul className="list-disc pl-5 space-y-2 marker:text-blue-500 mt-4">
          <li>Reverse-engineer, scrape, or attempt to extract the source code or AI prompts governing our architecture.</li>
          <li>Upload documents containing malware, illegal material, or documents you do not have the legal right to process.</li>
          <li>Utilize automated scripts to bulk-process documents outside of explicitly provided API endpoints.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-slate-900 text-xl font-bold mb-4">3. Intellectual Property Rights</h2>
        <p><strong>Your Documents:</strong> You retain all intellectual property rights to the resumes, PDFs, and content you process through Brainhalf. We claim no ownership over your career data or uploaded files.</p>
        <p className="mt-4"><strong>Our Platform:</strong> The Brainhalf brand, UI/UX design, custom algorithms, and system architecture are the exclusive intellectual property of Brainhalf and its operators.</p>
      </section>

      <section>
        <h2 className="text-slate-900 text-xl font-bold mb-4">4. Limitation of Liability</h2>
        <p>Brainhalf is provided "AS IS" and "AS AVAILABLE". We utilize state-of-sThe-art AI (LLMs, OCR models) to suggest content, extract data, and format resumes. However, AI can hallucinate or produce inaccuracies. <strong>You are solely responsible for reviewing and verifying the accuracy of any CV, document, or extraction produced by our system before using it professionally or legally.</strong></p>
        <p className="mt-4 border-l-4 border-blue-500 pl-4 italic bg-blue-50/50 py-3 pr-4 rounded-r-xl">
          In no event shall Brainhalf, its founders, or AWS be liable for indirect, incidental, special, or consequential damages (including lost employment opportunities, lost data, or business interruption) arising out of the use or inability to use the service.
        </p>
      </section>

      <section>
        <h2 className="text-slate-900 text-xl font-bold mb-4">5. Governing Law & Dispute Resolution</h2>
        <p>These terms shall be governed by and construed in accordance with standard international SaaS commercial law, with respect to the jurisdiction of the operational headquarters in Pakistan. Any disputes arising from these terms will be handled primarily through binding arbitration or mediation.</p>
      </section>
      
      <section className="bg-slate-50 border border-slate-200 rounded-3xl p-8 mt-12 not-prose">
        <p className="text-slate-600 font-bold mb-4">Questions regarding these terms?</p>
        <a href="mailto:support@brainhalf.com" className="text-blue-600 font-bold hover:text-blue-700 underline underline-offset-4">Contact Legal Support (support@brainhalf.com)</a>
      </section>
    </div>
  </LegalLayout>
);

export const Disclaimer: React.FC = () => (
    <LegalLayout title="Disclaimer">
      <div className="flex items-center gap-4 mb-10">
        <div className="w-14 h-14 bg-amber-500/10 rounded-2xl flex items-center justify-center text-amber-600 shrink-0">
          <AlertCircle size={28} />
        </div>
        <div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">Disclaimer</h1>
          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-2 flex items-center gap-2">
              <Lock size={12} /> Last updated March 30, 2026
          </p>
        </div>
      </div>
  
      <div className="prose prose-slate prose-amber max-w-none space-y-8 text-[15px] leading-relaxed text-slate-600">
        <section>
          <h2 className="text-slate-900 text-xl font-bold mb-4">1. Not Professional Advice</h2>
          <p>The CV building suggestions, ATS scores, and AI-driven career strategies generated by Brainhalf are for informational purposes. They do not constitute formal legal, financial, or career-coaching advice. A high ATS score does not guarantee employment.</p>
        </section>
  
        <section>
          <h2 className="text-slate-900 text-xl font-bold mb-4">2. AI OCR & Data Accuracy</h2>
          <p>While our Data Extractor and AI Document Intelligence tools are optimized for high accuracy, they rely on probabilistic machine learning models. Users must manually verify extracted structured data (JSON, CSV) against the original document before employing it in critical business workflows or legal contexts.</p>
        </section>
      </div>
    </LegalLayout>
);
