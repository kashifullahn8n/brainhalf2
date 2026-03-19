import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { Key, Mail, ArrowLeft, CheckCircle2, Loader2, ArrowRight, ShieldCheck } from 'lucide-react';
import { Link, useSearchParams, useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { API_URL } from '../config';

const BackgroundSystem = () => (
    <div className="fixed inset-0 pointer-events-none z-0">
        <div style={{
            position: 'absolute', inset: 0,
            backgroundImage: `
                linear-gradient(rgba(15,23,42,0.03) 1px,transparent 1px),
                linear-gradient(90deg,rgba(15,23,42,0.03) 1px,transparent 1px)
            `,
            backgroundSize: '64px 64px',
        }} />
        <div style={{
            position: 'absolute', top: '-10%', left: '50%',
            transform: 'translateX(-50%)',
            width: '1000px', height: '600px',
            background: 'radial-gradient(ellipse,rgba(16,185,129,0.06) 0%,transparent 70%)',
        }} />
    </div>
);

export const ForgotPassword: React.FC = () => {
    const [email, setEmail] = useState('');
    const [isSent, setIsSent] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            await axios.post(`${API_URL}/forgot-password`, { email });
            setIsSent(true);
        } catch (err: any) {
            setError(err.response?.data?.detail || "Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center px-4 bg-[#F3F4F4] relative overflow-hidden font-sans">
            <Helmet>
                <title>Forgot Password | Brain Half</title>
            </Helmet>
            
            <BackgroundSystem />

            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                className="w-full max-w-[480px] relative z-10"
            >
                <div className="bg-white/80 backdrop-blur-3xl rounded-[3rem] border border-slate-200/60 p-10 sm:p-14 shadow-[0_32px_64px_-16px_rgba(31,38,135,0.08)]">
                    {isSent ? (
                        <div className="text-center py-4">
                            <div className="w-20 h-20 bg-emerald-50 rounded-3xl flex items-center justify-center mx-auto mb-8 border border-emerald-100 shadow-xl shadow-emerald-500/10">
                                <CheckCircle2 className="text-emerald-500" size={40} />
                            </div>
                            <h2 className="text-3xl font-black text-slate-900 mb-4 tracking-tight">Check email</h2>
                            <p className="text-slate-500 text-sm font-medium leading-relaxed mb-10">
                                We've sent recovery instructions to <span className="text-slate-900 font-bold underline decoration-emerald-200 underline-offset-4">{email}</span>.
                            </p>
                            <Link to="/login" className="inline-flex items-center justify-center gap-2 text-xs font-black text-slate-400 hover:text-slate-900 transition-all uppercase tracking-widest border border-slate-100 px-6 py-3 rounded-xl hover:bg-white hover:shadow-md">
                                <ArrowLeft size={14} /> Back to Sign In
                            </Link>
                        </div>
                    ) : (
                        <>
                            <div className="mb-12 flex items-center gap-6">
                                <motion.img 
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    src="/logo.webp" 
                                    alt="Brain Half" 
                                    className="w-20 h-20 object-contain cursor-pointer shrink-0" 
                                    onClick={() => navigate('/')}
                                />
                                <div className="flex flex-col">
                                    <h2 className="text-3xl font-black tracking-tight text-slate-900 leading-tight">Recover</h2>
                                    <p className="text-slate-500 text-sm font-medium mt-1">Reset your secure access</p>
                                </div>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-8">
                                <div className="space-y-2">
                                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Work Email</label>
                                    <div className="relative group">
                                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
                                        <input
                                            type="email"
                                            required
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            className="w-full pl-12 pr-6 py-4 bg-slate-50/50 border border-slate-200/80 rounded-2xl text-slate-900 placeholder-slate-400 focus:ring-4 focus:ring-emerald-500/5 focus:border-emerald-500/50 transition-all text-sm font-medium outline-none"
                                            placeholder="you@company.com"
                                        />
                                    </div>
                                </div>

                                {error && (
                                    <motion.div 
                                        initial={{ opacity: 0, scale: 0.98 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        className="p-4 text-xs font-bold text-red-500 bg-red-50 border border-red-100 rounded-2xl flex items-center gap-3 uppercase tracking-wide"
                                    >
                                        <div className="w-1.5 h-1.5 bg-red-500 rounded-full shrink-0" />
                                        {error}
                                    </motion.div>
                                )}

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full py-4.5 bg-slate-900 hover:bg-black active:scale-[0.98] text-white font-black rounded-2xl transition-all flex items-center justify-center gap-3 disabled:opacity-70 disabled:cursor-not-allowed shadow-xl shadow-slate-200 text-sm uppercase tracking-[0.1em]"
                                >
                                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Send Reset Link <ArrowRight size={14} /></>}
                                </button>

                                <div className="text-center">
                                    <Link to="/login" className="text-xs font-black text-slate-400 hover:text-emerald-600 transition-colors uppercase tracking-widest">
                                        Remember password?
                                    </Link>
                                </div>
                            </form>
                        </>
                    )}
                </div>
            </motion.div>
        </div>
    );
};

export const ResetPassword: React.FC = () => {
    const { token: urlToken } = useParams();
    const [searchParams] = useSearchParams();
    const queryToken = searchParams.get('token');
    const token = urlToken || queryToken;
    
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isSuccess, setIsSuccess] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!token) {
            setError("Invalid reset link. Please request a new one.");
            return;
        }
        if (newPassword !== confirmPassword) {
            setError("Passwords do not match. Please try again.");
            return;
        }
        if (newPassword.length < 8) {
            setError("Password must be at least 8 characters.");
            return;
        }
        setLoading(true);
        setError('');
        try {
            await axios.post(`${API_URL}/reset-password`, { token, new_password: newPassword });
            setIsSuccess(true);
        } catch (err: any) {
            setError(err.response?.data?.detail || "Invalid or expired token.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center px-4 bg-[#F3F4F4] relative overflow-hidden font-sans">
            <Helmet>
                <title>Secure Reset | Brain Half</title>
            </Helmet>

            <BackgroundSystem />

            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                className="w-full max-w-[480px] relative z-10"
            >
                <div className="bg-white/80 backdrop-blur-3xl rounded-[3rem] border border-slate-200/60 p-10 sm:p-14 shadow-[0_32px_64px_-16px_rgba(31,38,135,0.08)]">
                    {isSuccess ? (
                        <div className="text-center py-4">
                            <div className="w-20 h-20 bg-emerald-50 rounded-3xl flex items-center justify-center mx-auto mb-8 border border-emerald-100 shadow-xl shadow-emerald-500/10">
                                <ShieldCheck className="text-emerald-500" size={40} />
                            </div>
                            <h2 className="text-3xl font-black text-slate-900 mb-4 tracking-tight">Access Restored</h2>
                            <p className="text-slate-500 text-sm font-medium leading-relaxed mb-10">Your password has been successfully updated. Your account is now secure.</p>
                            <Link to="/login" className="block w-full py-5 bg-slate-900 text-white font-black rounded-2xl hover:bg-black transition-all text-center text-sm uppercase tracking-widest shadow-xl">
                                Sign In Now
                            </Link>
                        </div>
                    ) : (
                        <>
                            <div className="mb-12 flex items-center gap-6">
                                <motion.img 
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    src="/logo.webp" 
                                    alt="Brain Half" 
                                    className="w-20 h-20 object-contain cursor-pointer shrink-0" 
                                    onClick={() => navigate('/')}
                                />
                                <div className="flex flex-col">
                                    <h2 className="text-3xl font-black tracking-tight text-slate-900 leading-tight">New Key</h2>
                                    <p className="text-slate-500 text-sm font-medium mt-1">Must be at least 8 chars</p>
                                </div>
                            </div>

                            {!token ? (
                                <div className="text-center py-6">
                                    <div className="p-4 bg-red-50 border border-red-100 rounded-2xl text-red-500 text-xs font-bold uppercase tracking-wide mb-8">
                                        Invalid or missing session token
                                    </div>
                                    <Link to="/password-forgot" className="text-xs font-black text-slate-900 hover:text-emerald-600 transition-colors uppercase tracking-widest flex items-center justify-center gap-2">
                                        <ArrowLeft size={14} /> Request new link
                                    </Link>
                                </div>
                            ) : (
                                <form onSubmit={handleSubmit} className="space-y-8">
                                    <div className="space-y-2">
                                        <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">New Password</label>
                                        <div className="relative group">
                                            <Key className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
                                            <input
                                                type="password"
                                                required
                                                minLength={8}
                                                value={newPassword}
                                                onChange={(e) => setNewPassword(e.target.value)}
                                                className="w-full pl-12 pr-6 py-4 bg-slate-50/50 border border-slate-200/80 rounded-2xl text-slate-900 placeholder-slate-400 focus:ring-4 focus:ring-emerald-500/5 focus:border-emerald-500/50 transition-all text-sm font-medium outline-none"
                                                placeholder="••••••••"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">Confirm Password</label>
                                        <div className="relative group">
                                            <Key className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
                                            <input
                                                type="password"
                                                required
                                                minLength={8}
                                                value={confirmPassword}
                                                onChange={(e) => setConfirmPassword(e.target.value)}
                                                className={`w-full pl-12 pr-6 py-4 bg-slate-50/50 border rounded-2xl text-slate-900 placeholder-slate-400 focus:ring-4 focus:ring-emerald-500/5 transition-all text-sm font-medium outline-none ${
                                                    confirmPassword && confirmPassword !== newPassword
                                                        ? 'border-red-300 focus:border-red-400'
                                                        : confirmPassword && confirmPassword === newPassword
                                                        ? 'border-emerald-300 focus:border-emerald-400'
                                                        : 'border-slate-200/80 focus:border-emerald-500/50'
                                                }`}
                                                placeholder="••••••••"
                                            />
                                            {confirmPassword && confirmPassword === newPassword && (
                                                <ShieldCheck className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-500" />
                                            )}
                                        </div>
                                        {confirmPassword && confirmPassword !== newPassword && (
                                            <p className="text-[11px] font-bold text-red-400 ml-1 mt-1">Passwords do not match</p>
                                        )}
                                    </div>

                                    {error && (
                                        <div className="p-4 text-xs font-bold text-red-500 bg-red-50 border border-red-100 rounded-2xl flex items-center gap-3 uppercase tracking-wide">
                                            <div className="w-1.5 h-1.5 bg-red-500 rounded-full" />
                                            {error}
                                        </div>
                                    )}

                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="w-full py-4.5 bg-slate-900 hover:bg-black active:scale-[0.98] text-white font-black rounded-2xl transition-all flex items-center justify-center gap-3 disabled:opacity-70 disabled:cursor-not-allowed shadow-xl shadow-slate-200 text-sm uppercase tracking-[0.1em]"
                                    >
                                        {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Update & Secure <ShieldCheck size={14} /></>}
                                    </button>
                                </form>
                            )}
                        </>
                    )}
                </div>
            </motion.div>
        </div>
    );
};
