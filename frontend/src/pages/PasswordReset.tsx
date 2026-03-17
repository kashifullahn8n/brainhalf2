import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { Key, Mail, ArrowLeft, CheckCircle2, RotateCcw } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { API_URL } from '../config';

export const ForgotPassword: React.FC = () => {
  const [email, setEmail] = useState('');
  const [isSent, setIsSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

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
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6">
      <Helmet>
        <title>Forgot Password | Brain Half</title>
      </Helmet>
      
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-emerald-500/10 via-slate-950 to-slate-950 pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-[2.5rem] p-8 sm:p-10 relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 to-teal-400" />
        
        {isSent ? (
          <div className="text-center">
            <div className="w-16 h-16 bg-emerald-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-emerald-500/20">
              <CheckCircle2 className="text-emerald-400" size={32} />
            </div>
            <h2 className="text-2xl font-black text-white mb-4">Check your email</h2>
            <p className="text-slate-400 text-sm leading-relaxed mb-8">
              We've sent password reset instructions to <span className="text-white font-bold">{email}</span>.
            </p>
            <Link to="/login" className="flex items-center justify-center gap-2 text-sm font-bold text-slate-400 hover:text-white transition-colors">
              <ArrowLeft size={16} /> Back to login
            </Link>
          </div>
        ) : (
          <>
            <div className="w-14 h-14 bg-white rounded-2xl p-3 mb-8 shadow-xl">
              <img src="/logo.png" alt="Brain Half" className="w-full h-full object-contain" />
            </div>
            <h1 className="text-2xl font-black text-white mb-2">Reset Password</h1>
            <p className="text-slate-400 text-sm mb-8">Enter your email and we'll send you a recovery link.</p>
            
            <form onSubmit={handleSubmit} className="space-y-6">
               <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email Address"
                    className="w-full bg-slate-800 border-none focus:ring-2 focus:ring-emerald-500 rounded-2xl pl-12 pr-4 py-4 text-white placeholder-slate-500 transition-all font-medium"
                  />
               </div>

               {error && <p className="text-xs font-bold text-red-400 px-1">{error}</p>}

               <button
                 disabled={loading}
                 className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-2xl transition-all shadow-lg shadow-emerald-500/20 active:scale-[0.98] disabled:opacity-50"
               >
                 {loading ? "Sending..." : "Send Reset Link"}
               </button>

               <Link to="/login" className="flex items-center justify-center gap-2 text-sm font-bold text-slate-500 hover:text-white transition-colors pt-2">
                 <ArrowLeft size={16} /> Back to login
               </Link>
            </form>
          </>
        )}
      </motion.div>
    </div>
  );
};

export const ResetPassword: React.FC = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const [newPassword, setNewPassword] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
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
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6">
      <Helmet>
        <title>New Password | Brain Half</title>
      </Helmet>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-[2.5rem] p-8 sm:p-10"
      >
        {isSuccess ? (
          <div className="text-center">
            <div className="w-16 h-16 bg-emerald-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="text-emerald-400" size={32} />
            </div>
            <h2 className="text-2xl font-black text-white mb-4">Password reset!</h2>
            <p className="text-slate-400 text-sm mb-8">Your password has been updated. You can now log in.</p>
            <Link to="/login" className="block w-full py-4 bg-white text-slate-950 font-bold rounded-2xl hover:bg-slate-200 transition-all text-center">
              Log In Now
            </Link>
          </div>
        ) : (
          <>
            <h1 className="text-2xl font-black text-white mb-2">Set New Password</h1>
            <p className="text-slate-400 text-sm mb-8">Choose a strong, unique password for your account.</p>

            <form onSubmit={handleSubmit} className="space-y-6">
               <div className="relative">
                  <Key className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="New Password"
                    className="w-full bg-slate-800 border-none focus:ring-2 focus:ring-emerald-500 rounded-2xl pl-12 pr-4 py-4 text-white placeholder-slate-500 transition-all"
                  />
               </div>

               {error && <p className="text-xs font-bold text-red-400 px-1">{error}</p>}

               <button
                 disabled={loading || !token}
                 className="w-full py-4 bg-white text-slate-950 font-bold rounded-2xl hover:bg-slate-200 transition-all shadow-xl active:scale-[0.98] disabled:opacity-50"
               >
                 {loading ? "Updating..." : "Update Password"}
               </button>
            </form>
          </>
        )}
      </motion.div>
    </div>
  );
};
