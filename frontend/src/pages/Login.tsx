import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Bot, Loader2, Mail, Lock, ArrowRight, Eye, EyeOff } from 'lucide-react';

import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';

export const Login: React.FC = () => {
    const [email, setEmail] = useState<string>('');
    const [password, setPassword] = useState<string>('');
    const [showPassword, setShowPassword] = useState<boolean>(false);
    const [error, setError] = useState<string>('');

    const [isLoading, setIsLoading] = useState<boolean>(false);
    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const from = (location.state as any)?.from || '/cv-builder';

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);
        try {
            await login(email, password);
            navigate(from, { replace: true });
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Failed to login. Please check your credentials.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center px-4 bg-[#F3F4F4] relative overflow-hidden font-sans">
            <Helmet>
                <title>Login | Brain Half</title>
                <meta name="description" content="Sign in to your Brain Half account to access your saved CVs and AI tools." />
            </Helmet>

            {/* ── background noise + grid ── */}
            <div className="fixed inset-0 pointer-events-none z-0">
                {/* Grid */}
                <div style={{
                    position: 'absolute', inset: 0,
                    backgroundImage: `
                        linear-gradient(rgba(15,23,42,0.03) 1px,transparent 1px),
                        linear-gradient(90deg,rgba(15,23,42,0.03) 1px,transparent 1px)
                    `,
                    backgroundSize: '64px 64px',
                }} />
                
                {/* Radial glow top */}
                <div style={{
                    position: 'absolute', top: '-20%', left: '50%',
                    transform: 'translateX(-50%)',
                    width: '800px', height: '500px',
                    background: 'radial-gradient(ellipse,rgba(16,185,129,0.08) 0%,transparent 70%)',
                }} />

                {/* Radial glow bottom right */}
                <div style={{
                    position: 'absolute', bottom: '10%', right: '-10%',
                    width: '500px', height: '500px',
                    background: 'radial-gradient(ellipse,rgba(59,130,246,0.08) 0%,transparent 70%)',
                }} />
            </div>

            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="w-full max-w-[440px] relative z-10"
            >
                {/* Main Card */}
                <div className="bg-white/80 backdrop-blur-xl rounded-[2.5rem] border border-slate-200/60 p-10 shadow-[0_32px_64px_-16px_rgba(31,38,135,0.08)]">
                    <div className="mb-10 flex items-center gap-6">
                        <motion.img 
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            src="/logo.webp" 
                            alt="Brain Half" 
                            className="w-20 h-20 object-contain cursor-pointer shrink-0" 
                            onClick={() => navigate('/')}
                        />
                        <div className="flex flex-col">
                            <h2 className="text-3xl font-black tracking-tight text-slate-900 leading-tight">Welcome back</h2>
                            <p className="text-slate-500 text-sm font-medium mt-1">Sign in to your account</p>
                        </div>
                    </div>

                    {error && (
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.98 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="mb-8 p-4 text-xs font-bold text-red-500 bg-red-50 border border-red-100 rounded-2xl flex items-center gap-3 uppercase tracking-wide"
                        >
                            <div className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse shrink-0" />
                            {error}
                        </motion.div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Email</label>
                            <div className="relative group">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full pl-12 pr-6 py-4 bg-slate-50/50 border border-slate-200/80 rounded-2xl text-slate-900 placeholder-slate-400 focus:ring-4 focus:ring-emerald-500/5 focus:border-emerald-500/50 transition-all text-sm font-medium outline-none"
                                    placeholder="name@company.com"
                                />
                            </div>
                        </div>
                        
                        <div className="space-y-2">
                            <div className="flex justify-between items-center ml-1">
                                <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Password</label>
                            </div>
                            <div className="relative group">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full pl-12 pr-12 py-4 bg-slate-50/50 border border-slate-200/80 rounded-2xl text-slate-900 placeholder-slate-400 focus:ring-4 focus:ring-emerald-500/5 focus:border-emerald-500/50 transition-all text-sm font-medium outline-none"
                                    placeholder="••••••••"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                            <div className="flex justify-end pt-1">
                                <Link to="/password-forgot" title="Reset password" className="text-[11px] font-black text-emerald-600 hover:text-emerald-700 transition-colors uppercase tracking-widest">Forgot?</Link>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full py-4.5 bg-slate-900 hover:bg-black active:scale-[0.98] text-white font-black rounded-2xl transition-all flex items-center justify-center gap-3 disabled:opacity-70 disabled:cursor-not-allowed shadow-xl shadow-slate-200 text-sm mt-4 uppercase tracking-[0.1em]"
                        >
                            {isLoading ? (
                                <Loader2 className="w-5 h-5 animate-spin" />
                            ) : (
                                <>
                                    Sign In
                                    <ArrowRight className="w-4 h-4" />
                                </>
                            )}
                        </button>
                    </form>
                </div>

                {/* Bottom Link */}
                <div className="text-center text-slate-500 mt-10 font-medium text-sm">
                    Don't have an account?{' '}
                    <Link to="/register" className="text-slate-900 font-black hover:text-emerald-600 transition-colors">
                        Create one free
                    </Link>
                </div>
            </motion.div>
        </div>
    );
}
