import React from 'react';
import { Link } from 'react-router-dom';
import { Bot, Mail, Shield, Zap, Heart } from 'lucide-react';

export const Footer: React.FC = () => {
    const currentYear = new Date().getFullYear();
    
    return (
        <footer className="py-16 relative z-20 border-t transition-colors duration-300 bg-[#F3F4F4]/80 backdrop-blur-sm border-slate-200 text-slate-600 overflow-hidden">
            {/* Subtle Gradient Glow in Background */}
            <div className="absolute top-0 left-1/4 w-64 h-64 bg-emerald-100/30 rounded-full blur-[100px] -z-10" />
            
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
                    {/* Brand Column */}
                    <div className="space-y-6">
                        <div className="flex items-center gap-3 group translate-x-0 cursor-pointer">
                            <div className="w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center border border-slate-100 group-hover:scale-110 transition-transform duration-300">
                                <img src="/logo.webp" alt="Brain Half" className="w-6 h-6 object-contain" />
                            </div>
                            <span className="text-xl font-extrabold tracking-tighter text-slate-900 group-hover:text-emerald-600 transition-colors">Brain Half</span>
                        </div>
                        <p className="text-sm font-medium leading-relaxed text-slate-500 max-w-xs">
                            The ultimate AI-powered productivity suite for modern careers. Build ATS-friendly CVs and automate document workflows with unmatched precision.
                        </p>
                        <div className="flex items-center gap-4">
                            <a href="mailto:contact@brainhalf.com" className="w-10 h-10 bg-white rounded-lg flex items-center justify-center text-slate-400 hover:text-emerald-500 hover:shadow-md transition-all border border-slate-100">
                                <Mail size={18} />
                            </a>
                            <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center text-slate-400 hover:text-emerald-500 hover:shadow-md transition-all border border-slate-100 cursor-pointer">
                                <Zap size={18} />
                            </div>
                        </div>
                    </div>

                    {/* Tools Column */}
                    <div>
                        <h4 className="font-bold text-slate-900 uppercase tracking-widest text-[11px] mb-6">AI Suite</h4>
                        <ul className="space-y-4">
                            {[
                                { name: 'AI Assistant', path: '/cv-builder/edit' },
                                { name: 'CV Builder', path: '/cv-builder' },
                                { name: 'CV Extractor', path: '/extractor' },
                                { name: 'PDF Merger', path: '/pdf-merger' },
                                { name: 'PII Redactor', path: '/redaction-tool' }
                            ].map((tool) => (
                                <li key={tool.name}>
                                    <Link to={tool.path} className="text-[13px] font-semibold text-slate-500 hover:text-emerald-600 transition-colors flex items-center gap-2 group">
                                        <div className="w-1 h-1 bg-slate-300 rounded-full group-hover:bg-emerald-500 transition-colors" />
                                        {tool.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Legal Column */}
                    <div>
                        <h4 className="font-bold text-slate-900 uppercase tracking-widest text-[11px] mb-6">Product</h4>
                        <ul className="space-y-4">
                            {[
                                { name: 'Contact Support', path: '/contact-us' },
                                { name: 'Terms of Service', path: '/terms' },
                                { name: 'Privacy Policy', path: '/privacy' },
                                { name: 'Legal Disclaimer', path: '/disclaimer' }
                            ].map((link) => (
                                <li key={link.name}>
                                    <Link to={link.path} className="text-[13px] font-semibold text-slate-500 hover:text-emerald-600 transition-colors flex items-center gap-2 group">
                                        <div className="w-1 h-1 bg-slate-300 rounded-full group-hover:bg-emerald-500 transition-colors" />
                                        {link.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Newsletter / CTA */}
                    <div className="bg-white/50 backdrop-blur-md p-6 rounded-2xl border border-white/40 shadow-sm relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                             <Bot size={80} />
                        </div>
                        <h4 className="font-bold text-slate-900 text-sm mb-2">Build Better. Faster.</h4>
                        <p className="text-[12px] text-slate-500 leading-relaxed mb-6 font-medium">
                            Join over 2,400+ professionals using Brain Half for career growth.
                        </p>
                        <Link to="/cv-builder" className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[12px] font-bold shadow-lg shadow-emerald-200 transition-all text-center block">
                            Start Building Now
                        </Link>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="pt-8 border-t border-slate-200 flex flex-col md:flex-row justify-between items-center gap-6">
                    <p className="text-[12px] font-bold text-slate-800 flex items-center gap-1.5 leading-none">
                        &copy; {currentYear} Brain Half · Made with <Heart size={14} className="text-red-500 fill-red-500 animate-pulse" /> by 
                        <span className="text-emerald-600 font-extrabold cursor-pointer hover:underline underline-offset-4 decoration-2"> Kashif Ullah</span>
                    </p>
                    <div className="flex items-center gap-6">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500 cursor-help group">
                            <Shield size={14} className="text-emerald-500" />
                            <span className="group-hover:text-slate-900 transition-colors">SSL Secured</span>
                        </div>
                        <div className="w-px h-4 bg-slate-200 mx-1" />
                        <span className="text-xs font-bold text-slate-500">v1.2.4</span>
                    </div>
                </div>
            </div>
        </footer>
    );
}
