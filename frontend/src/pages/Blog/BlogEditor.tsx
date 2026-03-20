import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { 
  ArrowLeft, Save, Globe, Eye, Image as ImageIcon, 
  Trash2, X, AlertCircle, Loader2, Link2, Filter, 
  Tag, Settings, Sparkles, BookOpen
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { TipTapEditor } from '../../components/Blog/TipTapEditor';
import { blogService } from '../../services/blogService';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';

export const BlogEditor: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { user } = useAuth();
    
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [slug, setSlug] = useState('');
    const [metaDesc, setMetaDesc] = useState('');
    const [category, setCategory] = useState('');
    const [tags, setTags] = useState('');
    const [status, setStatus] = useState('draft');
    const [featuredImage, setFeaturedImage] = useState<string | null>(null);
    
    const [isLoading, setIsLoading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [activeTab, setActiveTab] = useState<'content' | 'settings'>('content');

    useEffect(() => {
        if (id !== 'new') fetchPost();
    }, [id]);

    const fetchPost = async () => {
        setIsLoading(true);
        try {
            const res = await blogService.adminList(); // Admin needs all
            const post = res.data.find((p: any) => p.id === parseInt(id!));
            if (post) {
                setTitle(post.title);
                setContent(post.content);
                setSlug(post.slug);
                setMetaDesc(post.meta_description || '');
                setCategory(post.category || '');
                setTags(post.tags || '');
                setStatus(post.status);
                setFeaturedImage(post.featured_image);
            }
        } catch (error) {
            toast.error("Failed to load post");
        } finally {
            setIsLoading(false);
        }
    };

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        
        const loadingToast = toast.loading("Optimizing for WebP...");
        try {
            const res = await blogService.uploadMedia(file);
            setFeaturedImage(res.data.url);
            toast.dismiss(loadingToast);
            toast.success("Image optimized successfully!");
        } catch (error) {
            toast.dismiss(loadingToast);
            toast.error("Upload failed");
        }
    };

    const handleSave = async (publish: boolean = false) => {
        if (!title || !content) {
            toast.error("Title and Content are required");
            return;
        }

        setIsSaving(true);
        const data = {
            title, content, slug, 
            meta_description: metaDesc, 
            category, tags,
            featured_image: featuredImage,
            status: publish ? 'published' : status
        };

        try {
            if (id === 'new') {
                await blogService.createBlog(data);
                toast.success("Blog created!");
            } else {
                await blogService.updateBlog(parseInt(id!), data);
                toast.success("Blog updated!");
            }
            navigate('/admin/blog-editor');
        } catch (error: any) {
            toast.error(error.response?.data?.detail || "Save failed");
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) return <div className="min-h-screen pt-40 text-center font-black animate-pulse">PREPARING CANVAS...</div>;

    return (
        <div className="min-h-screen bg-[#F8FAFB] pt-24 pb-40 px-4 font-sans">
            <Helmet>
                <title>{id === 'new' ? 'New Story' : 'Edit Story'} | Admin</title>
            </Helmet>

            <div className="max-w-[1240px] mx-auto">
                {/* ── Top Bar ── */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                    <div className="flex items-center gap-6">
                        <Link to="/admin/blog-editor" className="w-12 h-12 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-900 hover:border-emerald-500 hover:text-emerald-500 transition-all shadow-sm">
                            <ArrowLeft size={20} />
                        </Link>
                        <div>
                            <h1 className="text-3xl font-black text-slate-900 tracking-tighter">Drafting <span className="text-emerald-500">Insights</span></h1>
                            <div className="flex items-center gap-2 mt-1">
                                <div className={`w-2 h-2 rounded-full ${status === 'published' ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`} />
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{status} Mode</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <button 
                            onClick={() => handleSave(false)}
                            disabled={isSaving}
                            className="px-6 py-3.5 bg-white border border-slate-200 text-slate-900 rounded-2xl text-[11px] font-black uppercase tracking-widest hover:border-emerald-500 hover:bg-emerald-50 transition-all flex items-center gap-2 shadow-sm"
                        >
                            {isSaving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                            Save Draft
                        </button>
                        <button 
                            onClick={() => handleSave(true)}
                            disabled={isSaving}
                            className="px-8 py-3.5 bg-slate-900 border border-slate-900 text-white rounded-2xl text-[11px] font-black uppercase tracking-widest hover:bg-black active:scale-[0.98] transition-all flex items-center gap-2 shadow-xl shadow-slate-200"
                        >
                            <Globe size={14} className="text-emerald-500" />
                            {id === 'new' ? 'Publish Now' : 'Update Live'}
                        </button>
                    </div>
                </div>

                {/* ── Main Layout ── */}
                <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-8 items-start">
                    
                    {/* ── Editor Side ── */}
                    <div className="space-y-8">
                        <div className="bg-white rounded-[3rem] p-10 border border-slate-200/60 shadow-sm">
                            <input 
                                type="text" 
                                placeholder="Article Title..."
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                className="w-full text-4xl md:text-5xl font-black text-slate-900 bg-transparent border-0 focus:outline-none focus:ring-0 placeholder:text-slate-200 tracking-tighter mb-10"
                            />
                            
                            <div className="flex gap-4 mb-10 pb-6 border-b border-slate-100">
                                <button 
                                    onClick={() => setActiveTab('content')}
                                    className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'content' ? 'bg-emerald-500 text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'}`}
                                >
                                    <div className="flex items-center gap-2 italic font-serif capitalize lowercase">
                                        <BookOpen size={14} /> Story
                                    </div>
                                </button>
                                <button 
                                    onClick={() => setActiveTab('settings')}
                                    className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'settings' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'}`}
                                >
                                     <div className="flex items-center gap-2 italic font-serif capitalize lowercase">
                                        <Settings size={14} /> Metadata
                                    </div>
                                </button>
                            </div>

                            <AnimatePresence mode="wait">
                                {activeTab === 'content' ? (
                                    <motion.div 
                                        key="editor"
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: 10 }}
                                    >
                                        <TipTapEditor content={content} onChange={setContent} />
                                    </motion.div>
                                ) : (
                                    <motion.div 
                                        key="settings"
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: 10 }}
                                        className="space-y-10 py-4"
                                    >
                                        <div className="space-y-3">
                                            <label className="text-[11px] font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                                                <Link2 size={12} className="text-emerald-500" /> 
                                                URL Slug
                                            </label>
                                            <input 
                                                type="text" 
                                                value={slug}
                                                onChange={(e) => setSlug(e.target.value)}
                                                className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium focus:outline-none focus:border-emerald-500"
                                                placeholder="e.g. build-a-brand"
                                            />
                                            <p className="text-[10px] text-slate-400 font-medium ml-1">SEO-friendly URL path.</p>
                                        </div>

                                        <div className="space-y-3">
                                            <label className="text-[11px] font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                                                <Sparkles size={12} className="text-emerald-500" /> 
                                                Meta Description
                                            </label>
                                            <textarea 
                                                rows={4}
                                                value={metaDesc}
                                                onChange={(e) => setMetaDesc(e.target.value)}
                                                className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium focus:outline-none focus:border-emerald-500 resize-none"
                                                placeholder="Brief summary for Google (max 160 characters)..."
                                            />
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                            <div className="space-y-3">
                                                <label className="text-[11px] font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                                                    <Filter size={12} className="text-emerald-500" /> 
                                                    Category
                                                </label>
                                                <select 
                                                    value={category}
                                                    onChange={(e) => setCategory(e.target.value)}
                                                    className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium focus:outline-none focus:border-emerald-500 appearance-none bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGZpbGw9Im5vbmUiIHZpZXdCb3g9IjAgMCAyNCAyNCIgc3Ryb2tlPSJjdXJyZW50Q29sb3IiIHN0cm9rZS13aWR0aD0iMiI+PHBhdGggc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBkPSJNMTkgOWwtNyA3LTctNyIvPjwvc3ZnPg==')] bg-[length:16px] bg-[right_16px_center] bg-no-repeat"
                                                >
                                                    <option value="">Select Category</option>
                                                    <option value="AI Tools">AI Tools</option>
                                                    <option value="Writing Tips">Writing Tips</option>
                                                    <option value="Career Guidance">Career Guidance</option>
                                                    <option value="Optimization">Optimization</option>
                                                </select>
                                            </div>
                                            <div className="space-y-3">
                                                <label className="text-[11px] font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                                                    <Tag size={12} className="text-emerald-500" /> 
                                                    Tags
                                                </label>
                                                <input 
                                                    type="text" 
                                                    value={tags}
                                                    onChange={(e) => setTags(e.target.value)}
                                                    className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium focus:outline-none focus:border-emerald-500"
                                                    placeholder="ai, career, tech"
                                                />
                                            </div>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>

                    {/* ── Sidebar ── */}
                    <div className="space-y-8 sticky top-24">
                        <section className="bg-white rounded-[2.5rem] p-8 border border-slate-200/60 shadow-sm">
                            <label className="text-[11px] font-black text-slate-900 uppercase tracking-widest block mb-4">Featured Illustration</label>
                            
                            <div className="relative group aspect-video rounded-3xl overflow-hidden bg-slate-50 border-2 border-dashed border-slate-200 hover:border-emerald-500/50 transition-all cursor-pointer">
                                {featuredImage ? (
                                    <>
                                        <img src={featuredImage} className="w-full h-full object-cover" />
                                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                            <button 
                                                onClick={() => setFeaturedImage(null)}
                                                className="w-10 h-10 rounded-full bg-white text-red-500 flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </>
                                ) : (
                                    <label className="flex flex-col items-center justify-center w-full h-full cursor-pointer p-6 text-center">
                                        <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-500 flex items-center justify-center mb-3">
                                            <ImageIcon size={24} />
                                        </div>
                                        <span className="text-xs font-black text-slate-900 uppercase tracking-widest mb-1">Upload Card</span>
                                        <span className="text-[10px] font-medium text-slate-400 uppercase tracking-widest">WebP, PNG or JPG</span>
                                        <input type="file" onChange={handleImageUpload} className="hidden" accept="image/*" />
                                    </label>
                                )}
                            </div>
                        </section>

                        <section className="bg-emerald-900 text-white rounded-[2.5rem] p-8 shadow-2xl shadow-emerald-900/40 relative overflow-hidden">
                            <div className="relative z-10">
                                <h4 className="text-lg font-black tracking-tight mb-2">Publishing Power</h4>
                                <p className="text-emerald-300 text-xs font-medium leading-relaxed mb-6">Your content will be optimized for speed, SEO, and aesthetics automatically.</p>
                                <ul className="space-y-4">
                                    <li className="flex items-center gap-3 text-xs font-bold uppercase tracking-widest">
                                        <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full" /> WebP Conversion (Active)
                                    </li>
                                    <li className="flex items-center gap-3 text-xs font-bold uppercase tracking-widest">
                                        <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full" /> SEO Compression (Active)
                                    </li>
                                    <li className="flex items-center gap-3 text-xs font-bold uppercase tracking-widest">
                                        <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full" /> SSR Ready (Active)
                                    </li>
                                </ul>
                            </div>
                            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full translate-x-10 -translate-y-10" />
                        </section>
                    </div>
                </div>
            </div>
        </div>
    );
};
