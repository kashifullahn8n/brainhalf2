import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '../lib/utils';

export const Footer: React.FC = () => {
    return (
        <footer className="py-8 relative z-20 border-t transition-colors duration-300 bg-[#F3F4F4] border-slate-200 text-slate-600">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="flex items-center gap-2">
                        <img src="/logo.webp" alt="Brain Half" className="w-6 h-6 object-contain" />
                        <span className="font-bold tracking-tight text-slate-900">Brain Half</span>
                    </div>
                    <div className="flex items-center gap-6 md:gap-8">
                        <Link to="/contact-us" className="text-xs font-semibold text-slate-600 hover:text-emerald-500 transition-colors uppercase tracking-widest">Contact</Link>
                        <Link to="/terms" className="text-xs font-semibold text-slate-600 hover:text-emerald-500 transition-colors uppercase tracking-widest">Terms</Link>
                        <Link to="/privacy" className="text-xs font-semibold text-slate-600 hover:text-emerald-500 transition-colors uppercase tracking-widest">Privacy</Link>
                        <Link to="/disclaimer" className="text-xs font-semibold text-slate-600 hover:text-emerald-500 transition-colors uppercase tracking-widest">Disclaimer</Link>
                    </div>

                    <p className="text-xs font-bold text-slate-700">
                        &copy; {new Date().getFullYear()} Brain Half · Developed by <span className="hover:text-emerald-500 cursor-pointer transition-colors font-bold text-slate-800">Kashif Ullah</span>
                    </p>
                </div>
            </div>
        </footer>
    );
}
