import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Shield, Zap } from 'lucide-react';

export const Footer: React.FC = () => {
    const currentYear = new Date().getFullYear();
    
    return (
        <footer className="py-14 relative z-20 border-t transition-colors duration-300 bg-[#F3F4F4] border-slate-200 text-slate-600">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
                    {/* Brand Column */}
                    <div className="space-y-4">
                        <div className="flex items-center gap-2 cursor-pointer">
                            <img src="/logo.webp" alt="Brain Half" className="w-7 h-7 object-contain" />
                            <span className="text-xl font-bold tracking-tight text-slate-900">Brain Half</span>
                        </div>
                        <p className="text-sm font-medium leading-relaxed text-slate-500 max-w-xs">
                            The ultimate AI-powered productivity suite. Build ATS-friendly CVs and automate document workflows with professional precision.
                        </p>
                    </div>

                    {/* AI Tools Column */}
                    <div>
                        <h4 className="font-bold text-slate-900 uppercase tracking-widest text-[11px] mb-6">Tools</h4>
                        <ul className="space-y-3">
                            {[
                                { name: 'AI CV Builder', path: '/cv-builder' },
                                { name: 'Chat Assistant', path: '/cv-builder/edit' },
                                { name: 'CV Extractor', path: '/extractor' },
                                { name: 'PDF Merger', path: '/pdf-merger' },
                                { name: 'PII Redactor', path: '/redaction-tool' }
                            ].map((tool) => (
                                <li key={tool.name}>
                                    <Link to={tool.path} className="text-[13px] font-semibold text-slate-500 hover:text-emerald-600 transition-colors">
                                        {tool.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Support Column */}
                    <div>
                        <h4 className="font-bold text-slate-900 uppercase tracking-widest text-[11px] mb-6">Support</h4>
                        <ul className="space-y-3">
                            <li><Link to="/contact-us" className="text-[13px] font-semibold text-slate-500 hover:text-emerald-600 transition-colors">Contact Us</Link></li>
                            <li><a href="mailto:support@brainhalf.com" className="text-[13px] font-semibold text-slate-500 hover:text-emerald-600 transition-colors">Email Support</a></li>
                            <li><Link to="/contact-us" className="text-[13px] font-semibold text-slate-500 hover:text-emerald-600 transition-colors">Report a Bug</Link></li>
                        </ul>
                    </div>

                    {/* Legal Column */}
                    <div>
                        <h4 className="font-bold text-slate-900 uppercase tracking-widest text-[11px] mb-6">Legal</h4>
                        <ul className="space-y-3">
                            <li><Link to="/terms" className="text-[13px] font-semibold text-slate-500 hover:text-emerald-600 transition-colors">Terms of Service</Link></li>
                            <li><Link to="/privacy" className="text-[13px] font-semibold text-slate-500 hover:text-emerald-600 transition-colors">Privacy Policy</Link></li>
                            <li><Link to="/disclaimer" className="text-[13px] font-semibold text-slate-500 hover:text-emerald-600 transition-colors">Legal Disclaimer</Link></li>
                        </ul>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="pt-8 border-t border-slate-200 flex flex-col md:flex-row justify-between items-center gap-6">
                    <p className="text-[12px] font-bold text-slate-700">
                        &copy; {currentYear} Brain Half · Developed by 
                        <span className="text-slate-900 font-extrabold ml-1">Kashif Ullah</span>
                    </p>
                    <div className="flex items-center gap-6">
                        <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                            <Shield size={12} className="text-emerald-500" />
                            <span>SSL Secured</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                            <Zap size={12} className="text-emerald-500" />
                            <span>V1.2.4</span>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
}
