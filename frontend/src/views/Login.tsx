"use client";
import Link from 'next/link';
import React, { useState } from 'react';
import { useRouter, usePathname  } from 'next/navigation';
import { useAuth } from '../context/AuthContext';
import { Loader2, Mail, Lock, ArrowRight, Eye, EyeOff } from 'lucide-react';
import SEO from '../components/SEO';
import { motion } from 'framer-motion';
import { GoogleLogin } from '@react-oauth/google';

export const Login: React.FC = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { login, googleLogin } = useAuth();
    const router = useRouter();
    const pathname = usePathname();
    const from = '/cv-builder';

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);
        try {
            await login(email, password);
            router.replace(from);
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Invalid email or password. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleGoogleSuccess = async (credentialResponse: any) => {
        setError('');
        setIsLoading(true);
        try {
            await googleLogin(credentialResponse.credential);
            router.replace(from);
        } catch (err: any) {
            setError('Google login failed. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center px-4 pt-20 bg-slate-50 relative overflow-hidden">
            <SEO
                title="Sign In"
                description="Sign in to your Brain Half account to access your saved CVs and AI-powered career tools."
                canonical="/login"
            />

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

            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="w-full max-w-[440px] relative z-10"
            >
                <div className="bg-white/40 backdrop-blur-2xl border border-white/20 p-8 sm:p-12 shadow-2xl shadow-emerald-500/5 rounded-[2.5rem] relative overflow-hidden">
                    {/* Header */}
                    <div className="mb-10 text-center">
                        <div className="flex flex-col items-center gap-4 mb-6">
                            <div className="w-16 h-16 rounded-[1.25rem] bg-white shadow-xl shadow-slate-200/50 flex items-center justify-center p-0.5 border border-slate-50 overflow-hidden">
                                <img
                                    src="/logo-new.jpg"
                                    alt="Brain Half"
                                    className="w-full h-full object-cover"
                                />
                            </div>
                            <h1 className="text-3xl font-black tracking-tight text-slate-900">Welcome Back</h1>
                        </div>
                        <p className="text-base text-slate-500 font-medium leading-relaxed">Enter your credentials to access your professional workspace.</p>
                    </div>

                    {/* Error */}
                    {error && (
                        <motion.div
                            initial={{ opacity: 0, y: -4 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="mb-6 p-3 text-sm font-medium text-red-600 bg-red-50 border border-red-100 rounded-xl flex items-center gap-2"
                        >
                            <div className="w-1.5 h-1.5 bg-red-500 rounded-full shrink-0" />
                            {error}
                        </motion.div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-slate-500 ml-0.5">Email</label>
                            <div className="relative">
                                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 text-sm outline-none transition-all"
                                    placeholder="name@company.com"
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <div className="flex justify-between items-center ml-0.5">
                                <label className="text-xs font-semibold text-slate-500">Password</label>
                                <Link href="/password-forgot" className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 transition-colors">
                                    Forgot?
                                </Link>
                            </div>
                            <div className="relative">
                                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full pl-11 pr-11 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 text-sm outline-none transition-all"
                                    placeholder="••••••••"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                >
                                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed shadow-sm active:scale-[0.98] text-sm mt-2"
                        >
                            {isLoading ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                                <>
                                    Sign In
                                    <ArrowRight className="w-4 h-4" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="relative my-8">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-slate-200"></div>
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-white/40 px-2 text-slate-500 font-bold tracking-wider">Or continue with</span>
                        </div>
                    </div>

                    <div className="flex justify-center flex-col items-center gap-4">
                        <div className="w-full flex justify-center [&>div]:w-full [&>div>iframe]:!w-full">
                            <GoogleLogin
                                onSuccess={handleGoogleSuccess}
                                onError={() => setError('Google login failed.')}
                                useOneTap
                                theme="outline"
                                shape="pill"
                                width="400"
                            />
                        </div>
                    </div>
                </div>

                <p className="text-center text-sm text-slate-500 mt-6">
                    Don't have an account?{' '}
                    <Link href="/register" className="font-semibold text-slate-900 hover:text-emerald-600 transition-colors">
                        Create one free
                    </Link>
                </p>
            </motion.div>
        </div>
    );
}
