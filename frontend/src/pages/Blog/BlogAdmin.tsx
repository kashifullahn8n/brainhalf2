import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { 
  Plus, Search, Edit3, Trash2, Globe, Eye, 
  Calendar, User, MoreVertical, Filter, Loader2, Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { blogService } from '../../services/blogService';
import { toast } from 'react-hot-toast';

export const BlogAdmin: React.FC = () => {
    const [blogs, setBlogs] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        fetchBlogs();
    }, []);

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
        <div className="min-h-screen bg-[#F3F4F4] pt-24 pb-40 px-4 font-sans">
            <Helmet>
                <title>Blog Dashboard | Admin</title>
            </Helmet>

            <div className="max-w-[1240px] mx-auto">
                <header className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
                    <div>
                        <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/10 text-emerald-600 text-[10px] font-black uppercase tracking-widest rounded-full mb-4">
                            <Sparkles size={12} /> CMS Management
                        </div>
                        <h1 className="text-5xl font-black text-slate-900 tracking-tighter">Your <span className="text-emerald-500">Insights</span> Hub</h1>
                        <p className="text-slate-500 text-sm font-medium mt-2 max-w-lg leading-relaxed">Manage your publications, optimize content for search engines, and track your creative impact.</p>
                    </div>

                    <Link 
                        to="/admin/blog-editor/new"
                        className="px-8 py-4 bg-slate-900 border border-slate-900 text-white rounded-[2rem] text-xs font-black uppercase tracking-widest hover:bg-black transition-all flex items-center justify-center gap-3 shadow-2xl shadow-slate-200 group"
                    >
                        Create Story
                        <div className="w-8 h-8 rounded-full bg-white/10 group-hover:bg-emerald-500 transition-all flex items-center justify-center">
                            <Plus size={16} />
                        </div>
                    </Link>
                </header>

                {/* ── Search & Filter ── */}
                <div className="bg-white/80 backdrop-blur-xl border border-slate-200 rounded-[2.5rem] p-4 flex flex-col md:flex-row items-center gap-4 mb-8 shadow-sm">
                    <div className="relative w-full">
                        <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input 
                            type="text" 
                            placeholder="Full text search..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-14 pr-8 py-4 bg-transparent border-0 focus:outline-none focus:ring-0 text-sm font-medium placeholder:text-slate-400"
                        />
                    </div>
                </div>

                {/* ── Admin Table/Listing ── */}
                <div className="bg-white rounded-[3rem] border border-slate-200/60 overflow-hidden shadow-sm">
                    {isLoading ? (
                        <div className="text-center py-40">
                             <Loader2 size={32} className="animate-spin text-emerald-500 mx-auto" />
                             <p className="mt-4 text-[11px] font-black text-slate-400 uppercase tracking-widest">Waking up the server...</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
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
                                                            <Link to={`/admin/blog-editor/${post.id}`} className="text-sm font-black text-slate-900 hover:text-emerald-600 transition-colors tracking-tight line-clamp-1">{post.title}</Link>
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
                                                            onClick={() => navigate(`/blog/${post.slug}`)}
                                                            className="w-10 h-10 rounded-full bg-white border border-slate-200 text-slate-400 hover:text-emerald-500 hover:border-emerald-500 transition-all flex items-center justify-center shadow-sm"
                                                            title="View Live"
                                                        >
                                                            <Eye size={16} />
                                                        </button>
                                                        <button 
                                                            onClick={() => navigate(`/admin/blog-editor/${post.id}`)}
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
                            {filteredBlogs.length === 0 && (
                                <div className="text-center py-40 border-t border-slate-100">
                                     <h3 className="text-xl font-black text-slate-900 mb-2">Workspace Empty</h3>
                                     <p className="text-sm text-slate-500 font-medium">Start your first publication now!</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
