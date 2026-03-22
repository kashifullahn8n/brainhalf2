import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, Zap, Github, Twitter, Linkedin } from 'lucide-react';

export const Footer: React.FC = () => {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="relative z-20 border-t border-slate-100 bg-white">
            <div className="max-w-7xl mx-auto px-6 lg:px-8">
                {/* Main Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-8 py-12">
                    {/* Brand */}
                    <div className="col-span-2 md:col-span-1 space-y-4">
                        <div className="flex items-center gap-2">
                            <img src="/logo.webp" alt="Brain Half" className="w-8 h-8 object-contain" />
                            <span className="text-lg font-bold tracking-tight text-slate-900">Brain Half</span>
                        </div>
                        <p className="text-sm text-slate-500 leading-relaxed max-w-[280px]">
                            AI-powered productivity suite for building professional CVs and automating document workflows.
                        </p>
                    </div>

                    {/* Tools */}
                    <div>
                        <h4 className="text-xs font-semibold text-slate-900 uppercase tracking-wider mb-4">Tools</h4>
                        <ul className="space-y-2.5">
                            {[
                                { name: 'CV Builder', path: '/cv-builder' },
                                { name: 'AI Assistant', path: '/cv-builder/edit' },
                                { name: 'Data Extractor', path: '/extractor' },
                                { name: 'PDF Merger', path: '/pdf-merger' },
                                { name: 'PII Redactor', path: '/redaction-tool' },
                                { name: 'Doc to PDF', path: '/document-to-pdf' },
                            ].map((tool) => (
                                <li key={tool.name}>
                                    <Link to={tool.path} className="text-sm text-slate-500 hover:text-emerald-600 transition-colors">
                                        {tool.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Company */}
                    <div>
                        <h4 className="text-xs font-semibold text-slate-900 uppercase tracking-wider mb-4">Company</h4>
                        <ul className="space-y-2.5">
                            <li><Link to="/blogs" className="text-sm text-slate-500 hover:text-emerald-600 transition-colors">Blog</Link></li>
                            <li><Link to="/contact-us" className="text-sm text-slate-500 hover:text-emerald-600 transition-colors">Contact</Link></li>
                            <li><a href="mailto:support@brainhalf.com" className="text-sm text-slate-500 hover:text-emerald-600 transition-colors">Support</a></li>
                        </ul>
                    </div>

                    {/* Legal */}
                    <div>
                        <h4 className="text-xs font-semibold text-slate-900 uppercase tracking-wider mb-4">Legal</h4>
                        <ul className="space-y-2.5">
                            <li><Link to="/terms" className="text-sm text-slate-500 hover:text-emerald-600 transition-colors">Terms of Service</Link></li>
                            <li><Link to="/privacy" className="text-sm text-slate-500 hover:text-emerald-600 transition-colors">Privacy Policy</Link></li>
                            <li><Link to="/disclaimer" className="text-sm text-slate-500 hover:text-emerald-600 transition-colors">Disclaimer</Link></li>
                        </ul>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="py-6 border-t border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4">
                    <p className="text-xs text-slate-500">
                        &copy; {currentYear} Brain Half. Built by{' '}
                        <span className="font-semibold text-slate-700">Kashif Ullah</span>
                    </p>
                    <div className="flex items-center gap-5">
                        <div className="flex items-center gap-1.5 text-[10px] font-medium text-slate-400 uppercase tracking-wider">
                            <Shield size={11} className="text-emerald-500" />
                            <span>Secured</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[10px] font-medium text-slate-400 uppercase tracking-wider">
                            <Zap size={11} className="text-emerald-500" />
                            <span>v2.0.0</span>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
}
