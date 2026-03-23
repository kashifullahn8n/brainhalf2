import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, Zap, Github, Twitter, Linkedin } from 'lucide-react';

export const Footer: React.FC = () => {
    const currentYear = new Date().getFullYear();

    return (
        <footer className=\"relative z-20 bg-white/40 backdrop-blur-xl border-t border-white/20 overflow-hidden\">
            {/* Background Decor */}
            <div className=\"absolute inset-0 pointer-events-none -z-10\">
                <div className=\"absolute top-0 left-1/4 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl\" />
                <div className=\"absolute bottom-0 right-1/4 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl\" />
            </div>

            <div className=\"max-w-7xl mx-auto px-6 lg:px-8\">
                {/* Main Grid */}
                <div className=\"grid grid-cols-2 md:grid-cols-4 gap-12 py-16\">
                    {/* Brand */}
                    <div className=\"col-span-2 md:col-span-1 space-y-6\">
                        <div className=\"flex items-center gap-3\">
                            <div className=\"w-10 h-10 rounded-xl bg-white shadow-lg shadow-slate-200/50 flex items-center justify-center p-2 border border-slate-50\">
                                <img src=\"/logo.png\" alt=\"Brain Half\" className=\"w-full h-full object-contain\" />
                            </div>
                            <span className=\"text-xl font-black tracking-tighter text-slate-900\">
                                Brain <span className=\"text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500\">Half</span>
                            </span>
                        </div>
                        <p className=\"text-sm text-slate-500 leading-relaxed max-w-[280px] font-medium\">
                            Premium AI-powered career suite for building professional presence and automating document workflows.
                        </p>
                    </div>

                    {/* Tools */}
                    <div>
                        <h4 className=\"text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-6\">Tools</h4>
                        <ul className=\"space-y-3\">
                            {[
                                { name: 'CV Builder', path: '/cv-builder' },
                                { name: 'AI Assistant', path: '/cv-builder/edit' },
                                { name: 'Data Extractor', path: '/extractor' },
                                { name: 'PDF Merger', path: '/pdf-merger' },
                                { name: 'PII Redactor', path: '/redaction-tool' },
                                { name: 'Doc to PDF', path: '/document-to-pdf' },
                            ].map((tool) => (
                                <li key={tool.name}>
                                    <Link to={tool.path} className=\"text-sm font-semibold text-slate-500 hover:text-emerald-600 transition-colors\">
                                        {tool.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Company */}
                    <div>
                        <h4 className=\"text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-6\">Company</h4>
                        <ul className=\"space-y-3\">
                            <li><Link to=\"/blogs\" className=\"text-sm font-semibold text-slate-500 hover:text-emerald-600 transition-colors\">Insight Blog</Link></li>
                            <li><Link to=\"/contact-us\" className=\"text-sm font-semibold text-slate-500 hover:text-emerald-600 transition-colors\">Contact Us</Link></li>
                            <li><a href=\"mailto:support@brainhalf.com\" className=\"text-sm font-semibold text-slate-500 hover:text-emerald-600 transition-colors\">Priority Support</a></li>
                        </ul>
                    </div>

                    {/* Legal */}
                    <div>
                        <h4 className=\"text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-6\">Legal</h4>
                        <ul className=\"space-y-3\">
                            <li><Link to=\"/terms\" className=\"text-sm font-semibold text-slate-500 hover:text-emerald-600 transition-colors\">Terms of Service</Link></li>
                            <li><Link to=\"/privacy\" className=\"text-sm font-semibold text-slate-500 hover:text-emerald-600 transition-colors\">Privacy Policy</Link></li>
                            <li><Link to=\"/disclaimer\" className=\"text-sm font-semibold text-slate-500 hover:text-emerald-600 transition-colors\">Disclaimer</Link></li>
                        </ul>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className=\"py-8 border-t border-slate-100/50 flex flex-col sm:flex-row justify-between items-center gap-6\">
                    <p className=\"text-xs font-medium text-slate-400\">
                        &copy; {currentYear} Brain Half. Crafted by{' '}
                        <span className=\"font-bold text-slate-900\">Kashif Ullah</span>
                    </p>
                    <div className=\"flex items-center gap-6\">
                        <div className=\"flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-50/50 border border-emerald-100/50 text-[10px] font-black text-emerald-600 uppercase tracking-widest\">
                            <Shield size={12} />
                            <span>Enterprise Secured</span>
                        </div>
                        <div className=\"flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-100 text-[10px] font-black text-slate-400 uppercase tracking-widest\">
                            <Zap size={12} className=\"text-emerald-500\" />
                            <span>v2.1.0-PRO</span>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
}
