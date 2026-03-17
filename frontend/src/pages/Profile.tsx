import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    User, Mail, Lock, Camera, Save, 
    ArrowLeft, Check, Loader2, AlertCircle,
    Shield, Palette, Fingerprint
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { API_URL } from '../config';
import { cn } from '../lib/utils';

const Profile: React.FC = () => {
    const { user, updateProfile, updatePassword, updatePhoto } = useAuth();
    const navigate = useNavigate();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [firstName, setFirstName] = useState(user?.first_name || '');
    const [lastName, setLastName] = useState(user?.last_name || '');
    const [email, setEmail] = useState(user?.email || '');
    
    const [oldPassword, setOldPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const [activeTab, setActiveTab] = useState<'profile' | 'security'>('profile');
    const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);
    const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
    const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
    
    const [profileStatus, setProfileStatus] = useState<'idle' | 'success' | 'error'>('idle');
    const [passwordStatus, setPasswordStatus] = useState<'idle' | 'success' | 'error'>('idle');
    const [errorMessage, setErrorMessage] = useState('');

    const handleProfileUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsUpdatingProfile(true);
        setProfileStatus('idle');
        try {
            await updateProfile({ first_name: firstName, last_name: lastName, email });
            setProfileStatus('success');
            setTimeout(() => setProfileStatus('idle'), 3000);
        } catch (err: any) {
            setProfileStatus('error');
            setErrorMessage(err.response?.data?.detail || 'Update failed');
        } finally {
            setIsUpdatingProfile(false);
        }
    };

    const handlePasswordUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (newPassword !== confirmPassword) {
            setPasswordStatus('error');
            setErrorMessage('Passwords do not match');
            return;
        }
        setIsUpdatingPassword(true);
        setPasswordStatus('idle');
        try {
            await updatePassword({ old_password: oldPassword, new_password: newPassword });
            setPasswordStatus('success');
            setOldPassword('');
            setNewPassword('');
            setConfirmPassword('');
            setTimeout(() => setPasswordStatus('idle'), 3000);
        } catch (err: any) {
            setPasswordStatus('error');
            setErrorMessage(err.response?.data?.detail || 'Password update failed');
        } finally {
            setIsUpdatingPassword(false);
        }
    };

    const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsUploadingPhoto(true);
        try {
            await updatePhoto(file);
        } catch (err) {
            console.error("Photo upload failed", err);
        } finally {
            setIsUploadingPhoto(false);
        }
    };

    const avatarUrl = user?.avatar_url 
        ? (user.avatar_url.startsWith('http') ? user.avatar_url : `${API_URL}${user.avatar_url}`)
        : null;

    const fadeUp = {
        initial: { opacity: 0, y: 20 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -20 }
    };

    return (
        <div className="min-h-screen bg-[#F3F4F4] text-slate-900 pb-20 font-sans selection:bg-emerald-100 selection:text-emerald-900">
            <Helmet>
                <title>Account Settings | Brain Half</title>
            </Helmet>

            {/* ── Modern Header ── */}
            <div className="sticky top-0 z-30 bg-[#F3F4F4]/80 backdrop-blur-2xl border-b border-slate-200/60">
                <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
                    <button 
                        onClick={() => navigate('/dashboard')}
                        className="p-2.5 bg-white border border-slate-200 rounded-2xl hover:bg-slate-50 transition-all active:scale-95 group shadow-sm"
                    >
                        <ArrowLeft size={18} className="text-slate-500 group-hover:text-slate-900 transition-colors" />
                    </button>
                    <div className="flex flex-col items-center">
                        <h1 className="text-base font-black tracking-tight text-slate-900 uppercase tracking-[0.2em]">Settings</h1>
                    </div>
                    <div className="w-10" />
                </div>
            </div>

            <main className="max-w-6xl mx-auto px-6 py-12">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                    
                    {/* ── Sidebar Navigation ── */}
                    <div className="lg:col-span-4 space-y-6">
                        <section className="bg-white border border-slate-200/60 rounded-[2.5rem] p-8 shadow-sm">
                            <div className="flex flex-col items-center text-center">
                                <div className="relative group mb-6">
                                    <div className="w-32 h-32 rounded-[2.5rem] bg-slate-100 border-4 border-white shadow-2xl overflow-hidden flex items-center justify-center transition-transform group-hover:scale-[1.02]">
                                        {avatarUrl ? (
                                            <img src={avatarUrl} alt="Profile" className="w-full h-full object-cover" />
                                        ) : (
                                            <User size={48} className="text-slate-300" />
                                        )}
                                        {isUploadingPhoto && (
                                            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                                                <Loader2 size={24} className="text-white animate-spin" />
                                            </div>
                                        )}
                                    </div>
                                    <button 
                                        onClick={() => fileInputRef.current?.click()}
                                        className="absolute -bottom-2 -right-2 w-11 h-11 bg-slate-900 text-white rounded-2xl flex items-center justify-center shadow-xl hover:bg-black transition-all active:scale-90 border-4 border-white"
                                    >
                                        <Camera size={18} />
                                    </button>
                                    <input 
                                        type="file" 
                                        ref={fileInputRef} 
                                        className="hidden" 
                                        accept="image/*" 
                                        onChange={handlePhotoUpload}
                                    />
                                </div>
                                <h2 className="text-xl font-black text-slate-900 tracking-tight">
                                    {user?.first_name ? `${user.first_name} ${user.last_name || ''}` : 'User Account'}
                                </h2>
                                <p className="text-sm text-slate-400 font-bold mt-1 mb-6 truncate max-w-full">{user?.email}</p>
                                
                                <div className="w-full h-px bg-slate-100 mb-6" />
                                
                                <div className="w-full space-y-2">
                                    <button 
                                        onClick={() => setActiveTab('profile')}
                                        className={cn(
                                            "w-full flex items-center gap-3 px-6 py-4 rounded-2xl text-sm font-black transition-all",
                                            activeTab === 'profile' 
                                                ? "bg-slate-900 text-white shadow-xl shadow-slate-200" 
                                                : "text-slate-500 hover:bg-slate-50"
                                        )}
                                    >
                                        <User size={18} /> Profile Overview
                                    </button>
                                    <button 
                                        onClick={() => setActiveTab('security')}
                                        className={cn(
                                            "w-full flex items-center gap-3 px-6 py-4 rounded-2xl text-sm font-black transition-all",
                                            activeTab === 'security' 
                                                ? "bg-slate-900 text-white shadow-xl shadow-slate-200" 
                                                : "text-slate-500 hover:bg-slate-50"
                                        )}
                                    >
                                        <Shield size={18} /> Security & Privacy
                                    </button>
                                </div>
                            </div>
                         </section>
                    </div>

                    {/* ── Content Area ── */}
                    <div className="lg:col-span-8">
                        <AnimatePresence mode="wait">
                            {activeTab === 'profile' ? (
                                <motion.div
                                    key="profile"
                                    {...fadeUp}
                                    className="bg-white border border-slate-200/60 rounded-[3rem] p-10 sm:p-14 shadow-sm min-h-[600px]"
                                >
                                    <div className="flex items-center gap-4 mb-12">
                                        <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center shadow-sm">
                                            <Palette size={24} />
                                        </div>
                                        <div>
                                            <h2 className="text-2xl font-black text-slate-900 tracking-tight">Personal Identity</h2>
                                            <p className="text-sm text-slate-400 font-bold">Customize how your presence appears across Brain Half.</p>
                                        </div>
                                    </div>
                                    
                                    <form onSubmit={handleProfileUpdate} className="space-y-8">
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                                            <div className="space-y-3">
                                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">First Name</label>
                                                <div className="relative group">
                                                    <User className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300 transition-colors group-focus-within:text-slate-900" size={18} />
                                                    <input 
                                                        type="text"
                                                        value={firstName}
                                                        onChange={(e) => setFirstName(e.target.value)}
                                                        className="w-full pl-14 pr-6 py-4 bg-slate-50/50 border border-slate-100 rounded-[1.5rem] text-sm font-bold focus:ring-4 focus:ring-slate-900/5 focus:border-slate-900 focus:bg-white transition-all outline-none"
                                                        placeholder="e.g. Alex"
                                                    />
                                                </div>
                                            </div>
                                            
                                            <div className="space-y-3">
                                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Last Name</label>
                                                <div className="relative group">
                                                    <User className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300 transition-colors group-focus-within:text-slate-900" size={18} />
                                                    <input 
                                                        type="text"
                                                        value={lastName}
                                                        onChange={(e) => setLastName(e.target.value)}
                                                        className="w-full pl-14 pr-6 py-4 bg-slate-50/50 border border-slate-100 rounded-[1.5rem] text-sm font-bold focus:ring-4 focus:ring-slate-900/5 focus:border-slate-900 focus:bg-white transition-all outline-none"
                                                        placeholder="e.g. Morgan"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                        
                                        <div className="space-y-3">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Work Email</label>
                                            <div className="relative group">
                                                <Mail className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300 transition-colors group-focus-within:text-slate-900" size={18} />
                                                <input 
                                                    type="email"
                                                    value={email}
                                                    onChange={(e) => setEmail(e.target.value)}
                                                    className="w-full pl-14 pr-6 py-4 bg-slate-50/50 border border-slate-100 rounded-[1.5rem] text-sm font-bold focus:ring-4 focus:ring-slate-900/5 focus:border-slate-900 focus:bg-white transition-all outline-none"
                                                    placeholder="alex@company.com"
                                                />
                                            </div>
                                        </div>
                                        
                                        <div className="pt-6 flex items-center justify-between gap-4 border-t border-slate-50">
                                            <div className="flex-1">
                                                {profileStatus === 'success' && (
                                                    <motion.span initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="text-emerald-600 text-[11px] font-black uppercase tracking-widest flex items-center gap-2">
                                                        <Check size={14} /> Profile Synchronized
                                                    </motion.span>
                                                )}
                                                {profileStatus === 'error' && (
                                                    <motion.span initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="text-red-500 text-[11px] font-black uppercase tracking-widest flex items-center gap-2">
                                                        <AlertCircle size={14} /> {errorMessage}
                                                    </motion.span>
                                                )}
                                            </div>
                                            <button 
                                                type="submit"
                                                disabled={isUpdatingProfile}
                                                className="flex items-center gap-3 px-10 py-5 bg-slate-900 text-white text-[11px] font-black uppercase tracking-[0.2em] rounded-2xl hover:bg-black transition-all shadow-xl shadow-slate-200 disabled:opacity-50 active:scale-95"
                                            >
                                                {isUpdatingProfile ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} 
                                                Update Profile
                                            </button>
                                        </div>
                                    </form>
                                </motion.div>
                            ) : (
                                <motion.div
                                    key="security"
                                    {...fadeUp}
                                    className="bg-white border border-slate-200/60 rounded-[3rem] p-10 sm:p-14 shadow-sm min-h-[600px]"
                                >
                                    <div className="flex items-center gap-4 mb-12">
                                        <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center shadow-sm">
                                            <Fingerprint size={24} />
                                        </div>
                                        <div>
                                            <h2 className="text-2xl font-black text-slate-900 tracking-tight">Security Fortress</h2>
                                            <p className="text-sm text-slate-400 font-bold">Manage your access keys and protection layers.</p>
                                        </div>
                                    </div>
                                    
                                    <form onSubmit={handlePasswordUpdate} className="space-y-8">
                                        <div className="space-y-3">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Current Password</label>
                                            <div className="relative group">
                                                <Lock className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300 transition-colors group-focus-within:text-slate-900" size={18} />
                                                <input 
                                                    type="password"
                                                    value={oldPassword}
                                                    onChange={(e) => setOldPassword(e.target.value)}
                                                    className="w-full pl-14 pr-6 py-4 bg-slate-50/50 border border-slate-100 rounded-[1.5rem] text-sm font-bold focus:ring-4 focus:ring-slate-900/5 focus:border-slate-900 focus:bg-white transition-all outline-none"
                                                    placeholder="••••••••"
                                                    required
                                                />
                                            </div>
                                        </div>
                                        
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                                            <div className="space-y-3">
                                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">New Access Key</label>
                                                <div className="relative group">
                                                    <Lock className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300 transition-colors group-focus-within:text-slate-900" size={18} />
                                                    <input 
                                                        type="password"
                                                        value={newPassword}
                                                        onChange={(e) => setNewPassword(e.target.value)}
                                                        className="w-full pl-14 pr-6 py-4 bg-slate-50/50 border border-slate-100 rounded-[1.5rem] text-sm font-bold focus:ring-4 focus:ring-slate-900/5 focus:border-slate-900 focus:bg-white transition-all outline-none"
                                                        placeholder="Min. 8 characters"
                                                        required
                                                    />
                                                </div>
                                            </div>
                                            
                                            <div className="space-y-3">
                                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Confirm Secret</label>
                                                <div className="relative group">
                                                    <Lock className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300 transition-colors group-focus-within:text-slate-900" size={18} />
                                                    <input 
                                                        type="password"
                                                        value={confirmPassword}
                                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                                        className="w-full pl-14 pr-6 py-4 bg-slate-50/50 border border-slate-100 rounded-[1.5rem] text-sm font-bold focus:ring-4 focus:ring-slate-900/5 focus:border-slate-900 focus:bg-white transition-all outline-none"
                                                        placeholder="Re-type password"
                                                        required
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                        
                                        <div className="pt-6 flex items-center justify-between gap-4 border-t border-slate-50">
                                            <div className="flex-1">
                                                {passwordStatus === 'success' && (
                                                    <motion.span initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="text-emerald-600 text-[11px] font-black uppercase tracking-widest flex items-center gap-2">
                                                        <Check size={14} /> Password Rotated
                                                    </motion.span>
                                                )}
                                                {passwordStatus === 'error' && (
                                                    <motion.span initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="text-red-500 text-[11px] font-black uppercase tracking-widest flex items-center gap-2">
                                                        <AlertCircle size={14} /> {errorMessage}
                                                    </motion.span>
                                                )}
                                            </div>
                                            <button 
                                                type="submit"
                                                disabled={isUpdatingPassword}
                                                className="flex items-center gap-3 px-10 py-5 bg-slate-900 text-white text-[11px] font-black uppercase tracking-[0.2em] rounded-2xl hover:bg-black transition-all shadow-xl shadow-slate-200 disabled:opacity-50 active:scale-95"
                                            >
                                                {isUpdatingPassword ? <Loader2 size={16} className="animate-spin" /> : <Shield size={16} />} 
                                                Lock Security
                                            </button>
                                        </div>
                                    </form>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Profile;
