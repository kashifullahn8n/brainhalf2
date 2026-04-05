"use client";
import Link from 'next/link';
import React, { useState, useEffect } from 'react';
import { useRouter  } from 'next/navigation';
import { usePageTitle } from '../../hooks/usePageTitle';
import { 
  Plus, Search, Edit3, Trash2, Globe, Eye, 
  Calendar, User, MoreVertical, Filter, Loader2, Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { blogService } from '../../services/blogService';
import { toast } from 'react-hot-toast';
import { User as UserType } from '../../context/AuthContext';

export const BlogAdmin: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'blogs' | 'users'>('blogs');
    const [blogs, setBlogs] = useState<any[]>([]);
    const [users, setUsers] = useState<UserType[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [page, setPage] = useState(0);
    const [hasMore, setHasMore] = useState(true);
    const router = useRouter();

    useEffect(() => {
        setPage(0);
        setSearchTerm('');
        if (activeTab === 'blogs') {
            fetchBlogs();
        } else {
            fetchUsers(0, true);
        }
    }, [activeTab]);

    const fetchBlogs = async () => {
        setIsLoading(true);
        try {
            const res = await blogService.adminList();
            setBlogs(res.data);
        } catch (error) {
            toast.error("Failed to fetch admin list");
        } finally {
            setIsLoading(false);
        }
    };

    const fetchUsers = async (pageNum: number, reset = false) => {
        setIsLoading(true);
        try {
            const res = await blogService.getUsers(pageNum, 20, searchTerm);
            if (reset) {
                setUsers(res.data);
            } else {
                setUsers(prev => [...prev, ...res.data]);
            }
            setHasMore(res.data.length === 20);
        } catch (error) {
            toast.error("Failed to fetch users");
        } finally {
            setIsLoading(false);
        }
    };

    const handleSearch = (val: string) => {
        setSearchTerm(val);
        if (activeTab === 'users') {
            // Debounce or immediate for users? Let's do immediate for now
            const timer = setTimeout(() => {
                fetchUsers(0, true);
            }, 300);
            return () => clearTimeout(timer);
        }
    };

    const handleDelete = async (id: number) => {
        if (!window.confirm("DELETE PERMANENTLY? This cannot be undone.")) return;
        try {
            await blogService.deleteBlog(id);
            toast.success("Article deleted");
            setBlogs(blogs.filter(b => b.id !== id));
        } catch (error) {
            toast.error("Delete failed");
        }
    };

    const filteredBlogs = blogs.filter(b => 
        b.title.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="min-h-screen bg-slate-50 pt-24 pb-40 px-4 font-sans text-slate-900">
            {/* Page title set via usePageTitle */}

            <div className="max-w-[1240px] mx-auto">
                <header className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
                    <div>
                        <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/10 text-emerald-600 text-[10px] font-black uppercase tracking-widest rounded-full mb-4">
                            <Sparkles size={12} /> Console
                        </div>
                        <h1 className="text-5xl font-black tracking-tighter">
                            Control <span className="text-emerald-500">Center</span>
                        </h1>
                        <p className="text-slate-500 text-sm font-medium mt-2 max-w-lg leading-relaxed">
                            Maintain your ecosystem, monitor growth, and manage your community.
                        </p>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center gap-4">
                        {/* Tab Switcher */}
                        <div className="bg-slate-200/50 p-1.5 rounded-[2rem] flex items-center shrink-0 border border-slate-200">
                            <button 
                                onClick={() => setActiveTab('blogs')}
                                className={`px-8 py-3 rounded-[1.5rem] text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'blogs' ? 'bg-white text-slate-900 shadow-xl shadow-slate-200' : 'text-slate-500 hover:text-slate-900'}`}
                            >
                                Articles
                            </button>
                            <button 
                                onClick={() => setActiveTab('users')}
                                className={`px-8 py-3 rounded-[1.5rem] text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'users' ? 'bg-white text-slate-900 shadow-xl shadow-slate-200' : 'text-slate-500 hover:text-slate-900'}`}
                            >
                                Community
                            </button>
                        </div>

                        {activeTab === 'blogs' && (
                            <Link 
                                href="/admin/blog-editor/new"
                                className="px-8 py-4 bg-slate-900 border border-slate-900 text-white rounded-[2rem] text-xs font-black uppercase tracking-widest hover:bg-black transition-all flex items-center justify-center gap-3 shadow-2xl shadow-slate-200 group"
                            >
                                New Story
                                <div className="w-8 h-8 rounded-full bg-white/10 group-hover:bg-emerald-500 transition-all flex items-center justify-center">
                                    <Plus size={16} />
                                </div>
                            </Link>
                        )}
                    </div>
                </header>

                {/* ── Search Bar ── */}
                <div className="bg-white/80 backdrop-blur-xl border border-slate-200 rounded-[2.5rem] p-4 flex flex-col md:flex-row items-center gap-4 mb-8 shadow-sm">
                    <div className="relative w-full">
                        <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input 
                            type="text" 
                            placeholder={activeTab === 'blogs' ? "Search articles by title..." : "Search users by name or email..."}
                            value={searchTerm}
                            onChange={(e) => activeTab === 'blogs' ? setSearchTerm(e.target.value) : handleSearch(e.target.value)}
                            className="w-full pl-14 pr-8 py-4 bg-transparent border-0 focus:outline-none focus:ring-0 text-sm font-medium placeholder:text-slate-400"
                        />
                    </div>
                </div>

                {/* ── Table Container ── */}
                <div className="bg-white rounded-[3rem] border border-slate-200/60 overflow-hidden shadow-sm min-h-[400px]">
                    {isLoading && activeTab === 'blogs' ? (
                        <div className="text-center py-40">
                             <Loader2 size={32} className="animate-spin text-emerald-500 mx-auto" />
                             <p className="mt-4 text-[11px] font-black text-slate-400 uppercase tracking-widest">Retrieving archives...</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            {activeTab === 'blogs' ? (
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="border-b border-slate-100/60 bg-slate-50/30">
                                            <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Story Title</th>
                                            <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Audience Status</th>
                                            <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Publication Date</th>
                                            <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100/60">
                                        <AnimatePresence>
                                            {filteredBlogs.map((post, idx) => (
                                                <motion.tr 
                                                    key={post.id} 
                                                    initial={{ opacity: 0, y: 10 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    transition={{ delay: idx * 0.05 }}
                                                    className="hover:bg-slate-50/50 transition-colors group"
                                                >
                                                    <td className="px-10 py-8">
                                                        <div className="flex items-center gap-6">
                                                            <div className="w-16 h-12 rounded-2xl bg-slate-100 overflow-hidden border border-slate-200 shadow-sm shrink-0">
                                                                {post.featured_image ? <img src={post.featured_image} className="w-full h-full object-cover" /> : <div className="w-full h-full bg-slate-900" />}
                                                            </div>
                                                            <div className="flex flex-col">
                                                                <Link href={`/admin/blog-editor/${post.id}`} className="text-sm font-black text-slate-900 hover:text-emerald-600 transition-colors tracking-tight line-clamp-1">{post.title}</Link>
                                                                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">/blog/{post.slug}</div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-10 py-8">
                                                        <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest ${post.status === 'published' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-500'}`}>
                                                            <div className={`w-1.5 h-1.5 rounded-full ${post.status === 'published' ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
                                                            {post.status}
                                                        </div>
                                                    </td>
                                                    <td className="px-10 py-8 text-sm font-medium text-slate-500 italic">
                                                        {post.published_at ? new Date(post.published_at).toLocaleDateString() : '—'}
                                                    </td>
                                                    <td className="px-10 py-8">
                                                        <div className="flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                                                            <button 
                                                                onClick={() => router.push(`/blog/${post.slug}`)}
                                                                className="w-10 h-10 rounded-full bg-white border border-slate-200 text-slate-400 hover:text-emerald-500 hover:border-emerald-500 transition-all flex items-center justify-center shadow-sm"
                                                                title="View Live"
                                                            >
                                                                <Eye size={16} />
                                                            </button>
                                                            <button 
                                                                onClick={() => router.push(`/admin/blog-editor/${post.id}`)}
                                                                className="w-10 h-10 rounded-full bg-white border border-slate-200 text-slate-400 hover:text-emerald-500 hover:border-emerald-500 transition-all flex items-center justify-center shadow-sm"
                                                                title="Edit"
                                                            >
                                                                <Edit3 size={16} />
                                                            </button>
                                                            <button 
                                                                onClick={() => handleDelete(post.id)}
                                                                className="w-10 h-10 rounded-full bg-white border border-slate-200 text-slate-400 hover:text-red-500 hover:border-red-500 transition-all flex items-center justify-center shadow-sm"
                                                                title="Delete"
                                                            >
                                                                <Trash2 size={16} />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </motion.tr>
                                            ))}
                                        </AnimatePresence>
                                    </tbody>
                                </table>
                            ) : (
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="border-b border-slate-100/60 bg-slate-50/30">
                                            <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">User Profile</th>
                                            <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Connect</th>
                                            <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Joined On</th>
                                            <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Access</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100/60">
                                        <AnimatePresence mode="popLayout">
                                            {users.map((user, idx) => (
                                                <motion.tr 
                                                    key={user.id} 
                                                    initial={{ opacity: 0, x: -10 }}
                                                    animate={{ opacity: 1, x: 0 }}
                                                    transition={{ delay: idx * 0.03 }}
                                                    className="hover:bg-indigo-50/20 transition-colors"
                                                >
                                                    <td className="px-10 py-8">
                                                        <div className="flex items-center gap-5">
                                                            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-white font-black shadow-lg shadow-emerald-500/10">
                                                                {user.first_name?.[0]}{user.last_name?.[0]}
                                                            </div>
                                                            <div className="flex flex-col">
                                                                <div className="text-sm font-black text-slate-900 tracking-tight">{user.first_name} {user.last_name}</div>
                                                                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">ID: #{user.id.toString().padStart(4, '0')}</div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-10 py-8">
                                                        <div className="flex flex-col gap-1">
                                                            <div className="text-sm font-medium text-slate-600 lowercase">{user.email}</div>
                                                            <div className="text-[10px] font-bold text-slate-400">{user.phone || 'No phone'}</div>
                                                        </div>
                                                    </td>
                                                    <td className="px-10 py-8">
                                                        <div className="text-sm font-medium text-slate-500 italic">
                                                            {user.created_at ? new Date(user.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : 'Recently'}
                                                        </div>
                                                    </td>
                                                    <td className="px-10 py-8">
                                                        <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest ${user.is_admin ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-100 text-slate-500'}`}>
                                                            {user.is_admin ? 'Admin Access' : 'Full Access'}
                                                        </div>
                                                    </td>
                                                </motion.tr>
                                            ))}
                                        </AnimatePresence>
                                    </tbody>
                                </table>
                            )}

                            {((activeTab === 'blogs' && filteredBlogs.length === 0) || (activeTab === 'users' && users.length === 0)) && !isLoading && (
                                <div className="text-center py-40 border-t border-slate-100">
                                     <h3 className="text-xl font-black text-slate-900 mb-2">No results found</h3>
                                     <p className="text-sm text-slate-500 font-medium">Try adjusting your search parameters.</p>
                                </div>
                            )}

                            {activeTab === 'users' && hasMore && !isLoading && (
                                <div className="p-10 text-center border-t border-slate-50">
                                    <button 
                                        onClick={() => {
                                            const next = page + 1;
                                            setPage(next);
                                            fetchUsers(next);
                                        }}
                                        className="text-[10px] font-black uppercase tracking-widest text-emerald-600 hover:text-emerald-700 transition-colors"
                                    >
                                        Load More Users
                                    </button>
                                </div>
                            )}
                            
                            {isLoading && activeTab === 'users' && (
                                <div className="p-10 text-center">
                                    <Loader2 size={24} className="animate-spin text-emerald-500 mx-auto" />
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
