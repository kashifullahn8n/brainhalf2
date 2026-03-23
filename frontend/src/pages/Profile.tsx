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
        <div className="min-h-screen bg-slate-50 text-slate-900 pb-20 font-sans selection:bg-emerald-100 selection:text-emerald-900 relative overflow-hidden">
            <Helmet>
                <title>Account Settings | Brain Half</title>
            </Helmet>

            {/* Background Blobs */}
            <div className="fixed inset-0 pointer-events-none z-0">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-100/20 rounded-full blur-[120px]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[35%] h-[35%] bg-blue-100/20 rounded-full blur-[120px]" />
                <div className="absolute inset-0" style={{
                    backgroundImage: `radial-gradient(circle at 1px 1px, rgba(15,23,42,0.025) 1px, transparent 0)`,
                    backgroundSize: '32px 32px',
                }} />
            </div>

            {/* ── Header ── */}
            <div className=\"sticky top-0 z-30 bg-white/40 backdrop-blur-2xl border-b border-white/20 relative overflow-hidden\">
                <div className=\"max-w-6xl mx-auto px-6 h-24 flex items-center justify-between relative z-10\">
                    <button
                        onClick={() => navigate('/dashboard')}
                        className=\"p-3 bg-white border border-slate-200 rounded-2xl hover:bg-slate-50 transition-all active:scale-95 group shadow-sm\"
                    >
                        <ArrowLeft size={20} className=\"text-slate-500 group-hover:text-slate-900 transition-colors\" />
                    </button>
                    <div className=\"flex flex-col items-center\">
                        <div className=\"flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-700 text-[9px] font-black uppercase tracking-widest mb-1.5\">
                            <User size={10} /> Account Workspace
                        </div>
                        <h1 className=\"text-lg font-black tracking-tight text-slate-900 uppercase tracking-[0.2em]\">Profile Settings</h1>
                    </div>
                    <div className=\"w-12\" />
                </div>
            </div>

            <main className=\"relative z-10 max-w-6xl mx-auto px-6 py-12 sm:py-20\">
                <div className=\"grid grid-cols-1 lg:grid-cols-12 gap-12\">

                    {/* ── Sidebar Navigation ── */}
                    <div className=\"lg:col-span-4 space-y-8\">
                        <section className=\"bg-white/40 backdrop-blur-2xl border border-white/20 rounded-[2.5rem] p-10 shadow-2xl shadow-emerald-500/5 relative overflow-hidden\">
                            <div className=\"absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full -mr-16 -mt-16 blur-3xl\" />

                            <div className=\"flex flex-col items-center text-center relative z-10\">
                                <div className=\"relative group mb-8\">
                                    <div className=\"w-36 h-36 rounded-[2.5rem] bg-white border-4 border-white shadow-2xl overflow-hidden flex items-center justify-center transition-all group-hover:scale-[1.02] group-hover:rotate-1\">
                                        {avatarUrl ? (
                                            <img src={avatarUrl} alt=\"Profile\" className=\"w-full h-full object-cover\" />
                                        ) : (
                                            <div className=\"w-full h-full bg-slate-50 flex items-center justify-center\">
                                                <User size={64} className=\"text-slate-200\" />
                                            </div>
                                        )}
                                        {isUploadingPhoto && (
                                            <div className=\"absolute inset-0 bg-black/40 flex items-center justify-center\">
                                                <Loader2 size={32} className=\"text-white animate-spin\" />
                                            </div>
                                        )}
                                    </div>
                                    <button
                                        onClick={() => fileInputRef.current?.click()}
                                        className=\"absolute -bottom-3 -right-3 w-12 h-12 bg-slate-900 text-white rounded-2xl flex items-center justify-center shadow-2xl hover:bg-black transition-all active:scale-90 border-4 border-white group-hover:scale-110\"
                                    >
                                        <Camera size={20} />
                                    </button>
                                    <input
                                        type=\"file\"
                                        ref={fileInputRef}
                                        className=\"hidden\"
                                        accept=\"image/*\"
                                        onChange={handlePhotoUpload}
                                    />
                                </div>
                                <h2 className=\"text-2xl font-black text-slate-900 tracking-tight leading-tight\">
                                    {user?.first_name ? `${user.first_name} ${user.last_name || ''}` : 'Professional Account'}
                                </h2>
                                <p className=\"text-sm text-slate-400 font-bold mt-2 mb-8 truncate max-w-full uppercase tracking-wider\">{user?.email}</p>

                                <div className=\"w-full h-px bg-slate-100/50 mb-8\" />

                                <div className=\"w-full space-y-3\">
                                    <button
                                        onClick={() => setActiveTab('profile')}
                                        className={cn(
                                            \"w-full flex items-center gap-4 px-6 py-4.5 rounded-2xl text-xs font-black uppercase tracking-widest transition-all\",
                                            activeTab === 'profile'
                                                ? \"bg-slate-900 text-white shadow-2xl shadow-slate-300\"
                                                : \"text-slate-500 hover:bg-white/50 hover:backdrop-blur-sm\"
                                        )}
                                    >
                                        <User size={18} /> Profile Details
                                    </button>
                                    <button
                                        onClick={() => setActiveTab('security')}
                                        className={cn(
                                            \"w-full flex items-center gap-4 px-6 py-4.5 rounded-2xl text-xs font-black uppercase tracking-widest transition-all\",
                                            activeTab === 'security'
                                                ? \"bg-slate-900 text-white shadow-2xl shadow-slate-300\"
                                                : \"text-slate-500 hover:bg-white/50 hover:backdrop-blur-sm\"
                                        )}
                                    >
                                        <Shield size={18} /> Security Fortress
                                    </button>
                                </div>
                            </div>
                         </section>
                    </div>

                    {/* ── Content Area ── */}
                    <div className=\"lg:col-span-8\">
                        <AnimatePresence mode=\"wait\">
                            {activeTab === 'profile' ? (
                                <motion.div
                                    key=\"profile\"
                                    initial={{ opacity: 0, scale: 0.98 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.98 }}
                                    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                                    className=\"bg-white/40 backdrop-blur-3xl border border-white/20 rounded-[3rem] p-10 sm:p-16 shadow-2xl shadow-emerald-500/5 min-h-[650px] relative overflow-hidden\"
                                >
                                    <div className=\"absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full -mr-32 -mt-32 blur-3xl\" />

                                    <div className=\"flex items-center gap-5 mb-14 relative z-10\">
                                        <div className=\"w-14 h-14 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center shadow-xl shadow-emerald-500/5 border border-emerald-100/50\">
                                            <Palette size={28} />
                                        </div>
                                        <div>
                                            <h2 className=\"text-4xl font-black text-slate-900 tracking-tighter\">Identity Settings</h2>
                                            <p className=\"text-base text-slate-400 font-medium mt-1\">Customize your digital professional presence.</p>
                                        </div>
                                    </div>

                                    <form onSubmit={handleProfileUpdate} className=\"space-y-10 relative z-10\">
                                        <div className=\"grid grid-cols-1 sm:grid-cols-2 gap-10\">
                                            <div className=\"space-y-3\">
                                                <label className=\"text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1\">First Name</label>
                                                <div className=\"relative group\">
                                                    <User className=\"absolute left-7 top-1/2 -translate-y-1/2 text-slate-300 transition-colors group-focus-within:text-emerald-500\" size={20} />
                                                    <input
                                                        type=\"text\"
                                                        value={firstName}
                                                        onChange={(e) => setFirstName(e.target.value)}
                                                        className=\"w-full pl-16 pr-8 py-5 bg-slate-50/50 border border-slate-100 rounded-[1.75rem] text-sm font-bold focus:ring-4 focus:ring-emerald-500/5 focus:border-emerald-500 focus:bg-white transition-all outline-none\"
                                                        placeholder=\"e.g. Alex\"
                                                    />
                                                </div>
                                            </div>

                                            <div className=\"space-y-3\">
                                                <label className=\"text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1\">Last Name</label>
                                                <div className=\"relative group\">
                                                    <User className=\"absolute left-7 top-1/2 -translate-y-1/2 text-slate-300 transition-colors group-focus-within:text-emerald-500\" size={20} />
                                                    <input
                                                        type=\"text\"
                                                        value={lastName}
                                                        onChange={(e) => setLastName(e.target.value)}
                                                        className=\"w-full pl-16 pr-8 py-5 bg-slate-50/50 border border-slate-100 rounded-[1.75rem] text-sm font-bold focus:ring-4 focus:ring-emerald-500/5 focus:border-emerald-500 focus:bg-white transition-all outline-none\"
                                                        placeholder=\"e.g. Morgan\"
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        <div className=\"space-y-3\">
                                            <label className=\"text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1\">Work Email</label>
                                            <div className=\"relative group\">
                                                <Mail className=\"absolute left-7 top-1/2 -translate-y-1/2 text-slate-300 transition-colors group-focus-within:text-emerald-500\" size={20} />
                                                <input
                                                    type=\"email\"
                                                    value={email}
                                                    onChange={(e) => setEmail(e.target.value)}
                                                    className=\"w-full pl-16 pr-8 py-5 bg-slate-50/50 border border-slate-100 rounded-[1.75rem] text-sm font-bold focus:ring-4 focus:ring-emerald-500/5 focus:border-emerald-500 focus:bg-white transition-all outline-none\"
                                                    placeholder=\"alex@company.com\"
                                                />
                                            </div>
                                        </div>

                                        <div className=\"pt-10 flex items-center justify-between gap-6 border-t border-slate-100/50\">
                                            <div className=\"flex-1\">
                                                {profileStatus === 'success' && (
                                                    <motion.span initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className=\"text-emerald-600 text-[11px] font-black uppercase tracking-widest flex items-center gap-2\">
                                                        <Check size={16} /> Data Synchronized Successfully
                                                    </motion.span>
                                                )}
                                                {profileStatus === 'error' && (
                                                    <motion.span initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className=\"text-red-500 text-[11px] font-black uppercase tracking-widest flex items-center gap-2\">
                                                        <AlertCircle size={16} /> {errorMessage}
                                                    </motion.span>
                                                )}
                                            </div>
                                            <button
                                                type=\"submit\"
                                                disabled={isUpdatingProfile}
                                                className=\"flex items-center gap-4 px-12 py-5.5 bg-slate-900 text-white text-[11px] font-black uppercase tracking-[0.25em] rounded-2xl hover:bg-black transition-all shadow-2xl shadow-slate-200 disabled:opacity-50 active:scale-95\"
                                            >
                                                {isUpdatingProfile ? <Loader2 size={20} className=\"animate-spin\" /> : <Save size={20} />}
                                                Save Changes
                                            </button>
                                        </div>
                                    </form>
                                </motion.div>
                            ) : (
                                <motion.div
                                    key=\"security\"
                                    initial={{ opacity: 0, scale: 0.98 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.98 }}
                                    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                                    className=\"bg-white/40 backdrop-blur-3xl border border-white/20 rounded-[3rem] p-10 sm:p-16 shadow-2xl shadow-emerald-500/5 min-h-[650px] relative overflow-hidden\"
                                >
                                    <div className=\"absolute top-0 right-0 w-64 h-64 bg-blue-500/5 rounded-full -mr-32 -mt-32 blur-3xl\" />

                                    <div className=\"flex items-center gap-5 mb-14 relative z-10\">
                                        <div className=\"w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center shadow-xl shadow-blue-500/5 border border-blue-100/50\">
                                            <Fingerprint size={28} />
                                        </div>
                                        <div>
                                            <h2 className=\"text-4xl font-black text-slate-900 tracking-tighter\">Security Fortress</h2>
                                            <p className=\"text-base text-slate-400 font-medium mt-1\">Manage your access protocols and secrets.</p>
                                        </div>
                                    </div>

                                    <form onSubmit={handlePasswordUpdate} className=\"space-y-10 relative z-10\">
                                        <div className=\"space-y-3\">
                                            <label className=\"text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1\">Current Protocol</label>
                                            <div className=\"relative group\">
                                                <Lock className=\"absolute left-7 top-1/2 -translate-y-1/2 text-slate-300 transition-colors group-focus-within:text-blue-500\" size={20} />
                                                <input
                                                    type=\"password\"
                                                    value={oldPassword}
                                                    onChange={(e) => setOldPassword(e.target.value)}
                                                    className=\"w-full pl-16 pr-8 py-5 bg-slate-50/50 border border-slate-100 rounded-[1.75rem] text-sm font-bold focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 focus:bg-white transition-all outline-none\"
                                                    placeholder=\"••••••••\"
                                                    required
                                                />
                                            </div>
                                        </div>

                                        <div className=\"grid grid-cols-1 sm:grid-cols-2 gap-10\">
                                            <div className=\"space-y-3\">
                                                <label className=\"text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1\">New Access Key</label>
                                                <div className=\"relative group\">
                                                    <Lock className=\"absolute left-7 top-1/2 -translate-y-1/2 text-slate-300 transition-colors group-focus-within:text-blue-500\" size={20} />
                                                    <input
                                                        type=\"password\"
                                                        value={newPassword}
                                                        onChange={(e) => setNewPassword(e.target.value)}
                                                        className=\"w-full pl-16 pr-8 py-5 bg-slate-50/50 border border-slate-100 rounded-[1.75rem] text-sm font-bold focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 focus:bg-white transition-all outline-none\"
                                                        placeholder=\"Min. 8 characters\"
                                                        required
                                                    />
                                                </div>
                                            </div>

                                            <div className=\"space-y-3\">
                                                <label className=\"text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1\">Confirm Secret</label>
                                                <div className=\"relative group\">
                                                    <Lock className=\"absolute left-7 top-1/2 -translate-y-1/2 text-slate-300 transition-colors group-focus-within:text-blue-500\" size={20} />
                                                    <input
                                                        type=\"password\"
                                                        value={confirmPassword}
                                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                                        className=\"w-full pl-16 pr-8 py-5 bg-slate-50/50 border border-slate-100 rounded-[1.75rem] text-sm font-bold focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 focus:bg-white transition-all outline-none\"
                                                        placeholder=\"Re-type password\"
                                                        required
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        <div className=\"pt-10 flex items-center justify-between gap-6 border-t border-slate-100/50\">
                                            <div className=\"flex-1\">
                                                {passwordStatus === 'success' && (
                                                    <motion.span initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className=\"text-emerald-600 text-[11px] font-black uppercase tracking-widest flex items-center gap-2\">
                                                        <Check size={16} /> Security Keys Rotated Successfully
                                                    </motion.span>
                                                )}
                                                {passwordStatus === 'error' && (
                                                    <motion.span initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className=\"text-red-500 text-[11px] font-black uppercase tracking-widest flex items-center gap-2\">
                                                        <AlertCircle size={16} /> {errorMessage}
                                                    </motion.span>
                                                )}
                                            </div>
                                            <button
                                                type=\"submit\"
                                                disabled={isUpdatingPassword}
                                                className=\"flex items-center gap-4 px-12 py-5.5 bg-slate-900 text-white text-[11px] font-black uppercase tracking-[0.25em] rounded-2xl hover:bg-black transition-all shadow-2xl shadow-slate-200 disabled:opacity-50 active:scale-95\"
                                            >
                                                {isUpdatingPassword ? <Loader2 size={20} className=\"animate-spin\" /> : <Shield size={20} />}
                                                Update Security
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
