import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LogIn, X } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

interface AuthPromptModalProps {
    isOpen: boolean;
    onClose: () => void;
    title?: string;
    description?: string;
}

export const AuthPromptModal: React.FC<AuthPromptModalProps> = ({ 
    isOpen, 
    onClose, 
    title = "Sign In Required", 
    description = "Please sign in or create an account to save, export, or download your CV." 
}) => {
    const navigate = useNavigate();
    const location = useLocation();

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
                    />
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="relative w-full max-w-sm bg-slate-900 border border-slate-800 rounded-[2rem] p-8 shadow-2xl text-center"
                    >
                        <button 
                            onClick={onClose}
                            className="absolute top-6 right-6 p-2 text-slate-500 hover:text-white transition-colors"
                        >
                            <X size={20} />
                        </button>

                        <div className="w-16 h-16 bg-emerald-500/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
                            <LogIn className="w-8 h-8 text-emerald-400" />
                        </div>
                        <h3 className="text-2xl font-bold text-white mb-2">{title}</h3>
                        <p className="text-slate-400 mb-8 font-medium">
                            {description}
                        </p>
                        
                        <div className="space-y-3">
                            <button
                                onClick={() => navigate('/login', { state: { from: location.pathname } })}
                                className="w-full py-4 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-2xl transition-all shadow-lg shadow-emerald-500/20 active:scale-[0.98]"
                            >
                                Sign In
                            </button>
                            <button
                                onClick={() => navigate('/register', { state: { from: location.pathname } })}
                                className="w-full py-4 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-2xl transition-all active:scale-[0.98]"
                            >
                                Create Free Account
                            </button>
                            <button
                                onClick={onClose}
                                className="w-full py-3 text-slate-500 hover:text-slate-300 font-bold transition-all text-sm"
                            >
                                Maybe Later
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};
