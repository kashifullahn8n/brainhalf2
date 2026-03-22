import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Calendar, User, ArrowLeft, Share2, Twitter, 
  Linkedin, Facebook, Copy, Check, Clock, ChevronRight 
} from 'lucide-react';
import { motion } from 'framer-motion';
import SEO from '../../components/SEO';
import { blogService } from '../../services/blogService';
import { BlogCard } from '../../components/Blog/BlogCard';
import { toast } from 'react-hot-toast';

export const BlogDetail: React.FC = () => {
    const { slug } = useParams<{ slug: string }>();
    const [post, setPost] = useState<any>(null);
    const [related, setRelated] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [copied, setCopied] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        window.scrollTo(0, 0);
        if (slug) fetchPost();
    }, [slug]);

    const fetchPost = async () => {
        setIsLoading(true);
        try {
            const res = await blogService.getBlogBySlug(slug!);
            setPost(res.data);
            fetchRelated(res.data.id);
        } catch (error: any) {
            console.error("Failed to fetch blog post:", error);
            if (error.response?.status === 404) navigate('/not-found');
        } finally {
            setIsLoading(false);
        }
    };

    const fetchRelated = async (id: number) => {
        try {
            const res = await blogService.getRelated(id);
            setRelated(res.data);
        } catch (error) {
            console.error("Failed to fetch related posts:", error);
        }
    };

    const handleCopy = () => {
        navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        toast.success("Link copied to clipboard!");
        setTimeout(() => setCopied(false), 2000);
    };

    if (isLoading) return <div className="min-h-screen pt-40 text-center text-slate-400 font-black animate-pulse">LOADING BRAIN...</div>;
    if (!post) return <div className="min-h-screen pt-40 text-center text-slate-400">Post not found</div>;

    const authorName = `${post.author?.first_name || ''} ${post.author?.last_name || ''}`.trim() || 'Admin';

    const structuredData = {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        "headline": post.title,
        "description": post.meta_description,
        "image": post.featured_image,
        "author": {
            "@type": "Person",
            "name": authorName
        },
        "publisher": {
            "@type": "Organization",
            "name": "Brainhalf",
            "logo": {
                "@type": "ImageObject",
                "url": "https://brainhalf.com/logo.png"
            }
        },
        "datePublished": post.published_at,
        "dateModified": post.updated_at || post.published_at
    };

    return (
        <article className="min-h-screen bg-white pt-24 pb-32">
            <SEO
                title={post.title}
                description={post.meta_description}
                ogImage={post.featured_image}
                ogType="article"
                canonical={`/blogs/${post.slug}`}
                structuredData={structuredData}
            />

            {/* ── Progress Bar ── */}
            <motion.div 
                className="fixed top-0 left-0 right-0 h-1.5 bg-emerald-500 z-50 origin-left"
                style={{ scaleX: 0 }} // Logic for scroll progress can be added
            />

            {/* ── Hero Section ── */}
            <header className="max-w-[1000px] mx-auto px-6 mb-16">
                <Link to="/blogs" className="inline-flex items-center gap-2 group mb-10 text-xs font-black text-slate-400 hover:text-emerald-500 transition-colors uppercase tracking-widest">
                    <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" />
                    Archive
                </Link>

                <motion.div 
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                >
                    <div className="flex items-center gap-3 mb-6">
                        <span className="px-3 py-1 bg-emerald-500/10 text-emerald-600 text-[10px] font-black uppercase tracking-widest rounded-full">
                           {post.category || 'Insights'}
                        </span>
                        <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                            <Clock size={12} className="text-emerald-500" />
                            5 min read
                        </div>
                    </div>

                    <h1 className="text-4xl md:text-6xl lg:text-7xl font-black text-slate-900 leading-[1.1] tracking-tighter mb-10">
                        {post.title}
                    </h1>

                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 pb-12 border-b border-slate-100">
                        <div className="flex items-center gap-4">
                            <div className="w-14 h-14 rounded-full bg-slate-900 flex items-center justify-center overflow-hidden border-2 border-slate-100 text-white font-black text-lg">
                                {post.author?.avatar_url ? <img src={post.author?.avatar_url} className="w-full h-full object-cover" /> : authorName[0]}
                            </div>
                            <div>
                                <div className="text-sm font-black text-slate-900 mb-0.5 tracking-tight">{authorName}</div>
                                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                                    <Calendar size={12} className="text-emerald-500" />
                                    {new Date(post.published_at).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })}
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <button className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-900 border border-slate-200 hover:border-emerald-500 hover:text-emerald-500 transition-all">
                                <Twitter size={16} />
                            </button>
                            <button className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-900 border border-slate-200 hover:border-emerald-500 hover:text-emerald-500 transition-all">
                                <Linkedin size={16} />
                            </button>
                            <button 
                                onClick={handleCopy}
                                className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-900 border border-slate-200 hover:border-emerald-500 hover:text-emerald-500 transition-all"
                            >
                                {copied ? <Check size={16} /> : <Share2 size={16} />}
                            </button>
                        </div>
                    </div>
                </motion.div>
            </header>

            {/* ── Featured Image ── */}
            {post.featured_image && (
                <div className="max-w-[1240px] mx-auto px-4 mb-20">
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
                        className="rounded-[3rem] overflow-hidden shadow-2xl shadow-slate-200 aspect-[21/9]"
                    >
                        <img src={post.featured_image} alt={post.title} className="w-full h-full object-cover" />
                    </motion.div>
                </div>
            )}

            {/* ── Content ── */}
            <main className="max-w-[760px] mx-auto px-6">
                <div 
                    className="prose prose-slate prose-xl max-w-none prose-headings:font-black prose-headings:tracking-tighter prose-headings:text-slate-900 prose-p:text-slate-600 prose-p:leading-[1.8] prose-p:font-medium prose-a:text-emerald-600 prose-img:rounded-3xl shadow-emerald-500/10"
                    dangerouslySetInnerHTML={{ __html: post.content }}
                />
                
                {/* ── Tags ── */}
                {post.tags && (
                    <div className="mt-20 pt-10 border-t border-slate-100 flex flex-wrap gap-2">
                        {post.tags.split(',').map((tag: string) => (
                            <span key={tag} className="px-4 py-2 bg-slate-50 text-[11px] font-black text-slate-500 uppercase tracking-widest rounded-xl hover:bg-emerald-50 transition-colors cursor-default">
                                #{tag.trim()}
                            </span>
                        ))}
                    </div>
                )}
            </main>

            {/* ── Related Section ── */}
            {related.length > 0 && (
                <section className="bg-[#F8FAFB] mt-32 py-32 px-4 overflow-hidden relative">
                     {/* Decorative background circle */}
                    <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-emerald-50 rounded-full translate-x-1/2 -translate-y-1/2 blur-3xl opacity-50 pointer-events-none" />

                    <div className="max-w-[1240px] mx-auto relative z-10">
                        <div className="flex items-end justify-between mb-16">
                            <div>
                                <span className="text-[10px] font-black text-emerald-600 uppercase tracking-[0.3em] block mb-4">You might also like</span>
                                <h2 className="text-4xl md:text-6xl font-black text-slate-900 tracking-tighter">Related <span className="text-emerald-500">Insights</span></h2>
                            </div>
                            <Link to="/blogs" className="hidden md:flex items-center gap-2 group text-xs font-black text-slate-900 uppercase tracking-widest">
                                View House
                                <div className="w-10 h-10 rounded-full bg-slate-900 text-white flex items-center justify-center group-hover:bg-emerald-500 transition-all">
                                    <ChevronRight size={18} />
                                </div>
                            </Link>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {related.map(p => <BlogCard key={p.id} post={p} />)}
                        </div>
                    </div>
                </section>
            )}
        </article>
    );
};
