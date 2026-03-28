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
                <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-10 items-start">
                    
                    {/* ── Editor Side (Distraction-Free) ── */}
                    <div className="space-y-6">
                        <div className="bg-white rounded-[3rem] p-8 md:p-12 border border-slate-200/60 shadow-sm min-h-[700px]">
                            <input 
                                type="text" 
                                placeholder="Article Title..."
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                className="w-full text-4xl md:text-5xl lg:text-6xl font-black text-slate-900 bg-transparent border-0 focus:outline-none focus:ring-0 placeholder:text-slate-200 tracking-tighter mb-8"
                            />
                            
                            <TipTapEditor content={content} onChange={setContent} />
                        </div>
                    </div>

                    {/* ── Settings Sidebar ── */}
                    <div className="space-y-8 sticky top-24">
                        {/* Featured Image */}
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

                        {/* Metadata */}
                        <section className="bg-white rounded-[2.5rem] p-8 border border-slate-200/60 shadow-sm space-y-6">
                            <h4 className="text-[11px] font-black text-slate-900 uppercase tracking-widest border-b border-slate-100 pb-4 mb-2">Publishing Meta</h4>
                            
                            <div className="space-y-3">
                                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                                    <Link2 size={12} className="text-emerald-500" /> URL Slug
                                </label>
                                <input 
                                    type="text" 
                                    value={slug}
                                    onChange={(e) => setSlug(e.target.value)}
                                    className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium focus:outline-none focus:border-emerald-500"
                                    placeholder="e.g. build-a-brand"
                                />
                            </div>

                            <div className="space-y-3">
                                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                                    <Filter size={12} className="text-emerald-500" /> Category
                                </label>
                                <input 
                                    list="category-options"
                                    value={category}
                                    onChange={(e) => setCategory(e.target.value)}
                                    className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium focus:outline-none focus:border-emerald-500"
                                    placeholder="e.g. AI Tools"
                                />
                                <datalist id="category-options">
                                    <option value="AI Tools" />
                                    <option value="Writing Tips" />
                                    <option value="Career Guidance" />
                                    <option value="Optimization" />
                                    <option value="Tech News" />
                                </datalist>
                            </div>

                            <div className="space-y-3">
                                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                                    <Tag size={12} className="text-emerald-500" /> Tags
                                </label>
                                <input 
                                    type="text" 
                                    value={tags}
                                    onChange={(e) => setTags(e.target.value)}
                                    className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium focus:outline-none focus:border-emerald-500"
                                    placeholder="ai, career, tech"
                                />
                            </div>

                            <div className="space-y-3">
                                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                                    <Sparkles size={12} className="text-emerald-500" /> Short Description
                                </label>
                                <textarea 
                                    rows={3}
                                    value={metaDesc}
                                    onChange={(e) => setMetaDesc(e.target.value)}
                                    className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium focus:outline-none focus:border-emerald-500 resize-none"
                                    placeholder="Brief summary for Google..."
                                />
                            </div>
                        </section>
                    </div>
                </div>
            </div>
        </div>
    );
};
