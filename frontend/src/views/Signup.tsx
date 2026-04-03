"use client";
import Link from 'next/link';
import React, { useState } from 'react';
import { useRouter, usePathname  } from 'next/navigation';
import { useAuth } from '../context/AuthContext';
import { Loader2, Mail, Lock, User, Phone, MapPin, ArrowRight, Eye, EyeOff } from 'lucide-react';
import SEO from '../components/SEO';
import { motion } from 'framer-motion';
import { analytics } from '../lib/analytics';
import { GoogleLogin } from '@react-oauth/google';

export const Signup: React.FC = () => {
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        confirm_password: '',
        first_name: '',
        last_name: '',
        phone: '',
        gender: 'Prefer not to say',
        address: ''
    });
    const [agreedToTerms, setAgreedToTerms] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { signup, googleLogin } = useAuth();
    const router = useRouter();
    const pathname = usePathname();
    const from = '/cv-builder';

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (!agreedToTerms) {
            setError('Please agree to the Terms & Conditions and Privacy Policy');
            return;
        }

        setIsLoading(true);
        try {
            if (formData.password !== formData.confirm_password) {
                throw new Error("Passwords do not match");
            }
            const { confirm_password, ...dataToSend } = formData;
            await signup(dataToSend);
            analytics.signupComplete('email');
            router.replace(from);
        } catch (err: any) {
            setError(err.response?.data?.detail || err.message || 'Failed to create account. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };
    const handleGoogleSuccess = async (credentialResponse: any) => {
        setError('');
        setIsLoading(true);
        try {
            await googleLogin(credentialResponse.credential);
            analytics.signupComplete('google');
            router.replace(from);
        } catch (err: any) {
            setError('Google signup failed. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const inputClass = "w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 text-sm outline-none transition-all";
    const iconClass = "absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400";

    return (
        <div className="min-h-screen flex items-center justify-center px-4 pt-20 bg-slate-50 relative overflow-hidden font-sans">
            <SEO
                title="Create Account"
                description="Join Brain Half to build your professional CV and access advanced AI-powered career tools."
                canonical="/register"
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
                className="w-full max-w-2xl relative z-10"
            >
                <div className="bg-white/40 backdrop-blur-2xl border border-white/20 p-8 sm:p-12 shadow-2xl shadow-emerald-500/5 rounded-[2.5rem] relative overflow-hidden">
                    {/* Header */}
                    <div className="mb-10">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                            <div className="flex items-center gap-4">
                                <div className="w-16 h-16 rounded-[1.25rem] bg-white shadow-xl shadow-slate-200/50 flex items-center justify-center p-0.5 border border-slate-50 overflow-hidden">
                                    <img
                                        src="/logo-new.jpg"
                                        alt="Brain Half"
                                        className="w-full h-full object-cover cursor-pointer"
                                        onClick={() => router.push('/')}
                                    />
                                </div>
                                <div>
                                    <h1 className="text-3xl font-black tracking-tight text-slate-900">Create Account</h1>
                                    <p className="text-sm text-slate-500 font-medium mt-1">Get started with your professional profile</p>
                                </div>
                            </div>
                        </div>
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
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                            <div className="space-y-1.5">
                                <label className="text-xs font-semibold text-slate-500 ml-0.5">First Name</label>
                                <div className="relative">
                                    <User className={iconClass} />
                                    <input name="first_name" required value={formData.first_name} onChange={handleChange} className={inputClass} placeholder="John" />
                                </div>
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-semibold text-slate-500 ml-0.5">Last Name</label>
                                <div className="relative">
                                    <User className={iconClass} />
                                    <input name="last_name" required value={formData.last_name} onChange={handleChange} className={inputClass} placeholder="Doe" />
                                </div>
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-slate-500 ml-0.5">Email Address</label>
                            <div className="relative">
                                <Mail className={iconClass} />
                                <input type="email" name="email" required value={formData.email} onChange={handleChange} className={inputClass} placeholder="name@company.com" />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                            <div className="space-y-1.5">
                                <label className="text-xs font-semibold text-slate-500 ml-0.5">Phone</label>
                                <div className="relative">
                                    <Phone className={iconClass} />
                                    <input type="tel" name="phone" required value={formData.phone} onChange={handleChange} className={inputClass} placeholder="+1 234 567 890" />
                                </div>
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-semibold text-slate-500 ml-0.5">Gender</label>
                                <select
                                    name="gender"
                                    value={formData.gender}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 text-sm outline-none transition-all cursor-pointer"
                                >
                                    <option>Male</option>
                                    <option>Female</option>
                                    <option>Other</option>
                                    <option>Prefer not to say</option>
                                </select>
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-slate-500 ml-0.5">Address</label>
                            <div className="relative">
                                <MapPin className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
                                <textarea
                                    name="address"
                                    required
                                    rows={2}
                                    value={formData.address}
                                    onChange={handleChange}
                                    className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 text-sm outline-none resize-none transition-all"
                                    placeholder="City, Country"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                            <div className="space-y-1.5">
                                <label className="text-xs font-semibold text-slate-500 ml-0.5">Password</label>
                                <div className="relative">
                                    <Lock className={iconClass} />
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        name="password"
                                        required
                                        value={formData.password}
                                        onChange={handleChange}
                                        className="w-full pl-11 pr-11 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 text-sm outline-none transition-all"
                                        placeholder="••••••••"
                                    />
                                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                    </button>
                                </div>
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-semibold text-slate-500 ml-0.5">Confirm Password</label>
                                <div className="relative">
                                    <Lock className={iconClass} />
                                    <input
                                        type={showConfirmPassword ? 'text' : 'password'}
                                        name="confirm_password"
                                        required
                                        value={formData.confirm_password}
                                        onChange={handleChange}
                                        className="w-full pl-11 pr-11 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 text-sm outline-none transition-all"
                                        placeholder="••••••••"
                                    />
                                    <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                                        {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Terms */}
                        <div className="flex items-start gap-3 pt-1">
                            <label className="relative flex items-center cursor-pointer pt-0.5">
                                <input
                                    type="checkbox"
                                    checked={agreedToTerms}
                                    onChange={(e) => setAgreedToTerms(e.target.checked)}
                                    className="peer h-4.5 w-4.5 cursor-pointer appearance-none rounded-md border border-slate-300 bg-slate-50 transition-all checked:bg-emerald-500 checked:border-emerald-500 hover:border-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                                />
                                <span className="absolute text-white opacity-0 peer-checked:opacity-100 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-2.5 w-2.5" viewBox="0 0 20 20" fill="currentColor" stroke="currentColor" strokeWidth="1">
                                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                    </svg>
                                </span>
                            </label>
                            <span className="text-xs text-slate-500 leading-relaxed">
                                I agree to the <Link href="/terms" className="text-emerald-600 font-semibold hover:underline">Terms & Conditions</Link> and <Link href="/privacy" className="text-emerald-600 font-semibold hover:underline">Privacy Policy</Link>
                            </span>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full py-3.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed shadow-sm active:scale-[0.98] text-sm mt-2"
                        >
                            {isLoading ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                                <>
                                    Create Account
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

                <p className="text-center text-sm text-slate-500 mt-6 pb-8">
                    Already have an account?{' '}
                    <Link href="/login" className="font-semibold text-slate-900 hover:text-emerald-600 transition-colors">
                        Sign in
                    </Link>
                </p>
            </motion.div>
        </div>
    );
}
