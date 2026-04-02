"use client";
import Link from 'next/link';
import React, { useState, useEffect } from 'react';
import { useParams, useRouter  } from 'next/navigation';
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
    const router = useRouter();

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
            if (error.response?.status === 404) router.push('/not-found');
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

    const authorName = `${post.author?.first_name || ''} ${post.author?.last_name || ''}`.trim() || 'Brainhalf Team';

    // SEO Calculations
    const wordCount = post.content ? post.content.replace(/<[^>]*>/g, '').split(/\s+/).length : 0;
    const readTime = Math.ceil(wordCount / 225) || 5;

    const structuredData = {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        "mainEntityOfPage": {
            "@type": "WebPage",
            "@id": `https://brainhalf.com/blog/${post.slug}`
        },
        "headline": post.title,
        "description": post.meta_description,
        "image": post.featured_image || "https://brainhalf.com/og-image.png",
        "author": {
            "@type": "Person",
            "name": authorName,
            "url": "https://brainhalf.com"
        },
        "publisher": {
            "@id": "https://brainhalf.com/#organization"
        },
        "datePublished": post.published_at,
        "dateModified": post.updated_at || post.published_at,
        "wordCount": wordCount,
        "timeRequired": `PT${readTime}M`
    };

    return (
        <article className="min-h-screen bg-white pt-24 pb-32">
            <SEO
                title={post.title}
                description={post.meta_description}
                ogImage={post.featured_image}
                ogType="article"
                canonical={`/blog/${post.slug}`}
                structuredData={structuredData}
            />

            {/* ── Progress Bar ── */}
            <motion.div 
                className="fixed top-0 left-0 right-0 h-1 bg-emerald-500 z-[100] origin-left"
                initial={{ scaleX: 0 }}
                style={{ scaleX: 0 }} // In a real app we'd use useScroll()
            />

            {/* ── Hero Section ── */}
            <header className="max-w-4xl mx-auto px-6 mb-16">
                <Link href="/blogs" className="inline-flex items-center gap-2 group mb-12 text-[10px] font-black text-slate-400 hover:text-emerald-600 transition-colors uppercase tracking-widest">
                    <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" />
                    Back to Insights
                </Link>

                <motion.div 
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                >
                    <div className="flex items-center gap-4 mb-8">
                        <span className="px-3 py-1 bg-emerald-50 border border-emerald-100 text-emerald-700 text-[10px] font-black uppercase tracking-widest rounded-full">
                           {post.category || 'Insights'}
                        </span>
                        <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest border-l border-slate-200 pl-4">
                            <Clock size={12} className="text-emerald-500" />
                            {readTime} min read
                        </div>
                    </div>

                    <h1 className="text-4xl md:text-6xl font-black text-slate-900 leading-[1.1] tracking-tighter mb-12">
                        {post.title}
                    </h1>

                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 pb-12 border-b border-slate-100">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-full bg-emerald-500 flex items-center justify-center overflow-hidden border-2 border-white shadow-sm text-white font-black text-lg shrink-0">
                                {post.author?.avatar_url ? <img src={post.author?.avatar_url} className="w-full h-full object-cover" /> : authorName[0]}
                            </div>
                            <div>
                                <div className="text-sm font-black text-slate-900 mb-0.5 tracking-tight">{authorName}</div>
                                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                                    <Calendar size={12} className="text-emerald-500" />
                                    {new Date(post.published_at).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })}
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest mr-2">Share</span>
                            {[
                                { Icon: Twitter, color: 'hover:bg-sky-500 hover:text-white', label: 'Twitter' },
                                { Icon: Linkedin, color: 'hover:bg-blue-600 hover:text-white', label: 'LinkedIn' },
                                { Icon: Share2, color: 'hover:bg-slate-900 hover:text-white', label: 'Copy' }
                            ].map((btn, i) => (
                                <button 
                                    key={i}
                                    onClick={btn.label === 'Copy' ? handleCopy : undefined}
                                    className={`w-10 h-10 rounded-full bg-white flex items-center justify-center text-slate-400 border border-slate-100 transition-all shadow-sm ${btn.color}`}
                                >
                                    <btn.Icon size={16} />
                                </button>
                            ))}
                        </div>
                    </div>
                </motion.div>
            </header>

            {/* ── Featured Image ── */}
            {post.featured_image && (
                <div className="max-w-7xl mx-auto px-4 mb-20">
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
                        className="rounded-[2.5rem] overflow-hidden shadow-2xl shadow-slate-200 aspect-[21/9] bg-slate-50 border border-slate-100"
                    >
                        <img src={post.featured_image} alt={post.title} className="w-full h-full object-cover" />
                    </motion.div>
                </div>
            )}

            {/* ── Content ── */}
            <main className="max-w-3xl mx-auto px-6">
                <div 
                    className="prose prose-emerald prose-lg md:prose-xl max-w-none 
                        prose-headings:font-black prose-headings:tracking-tighter prose-headings:text-slate-900 
                        prose-p:text-slate-600 prose-p:leading-[1.8] prose-p:font-medium 
                        prose-strong:text-slate-900 prose-strong:font-black
                        prose-a:text-emerald-600 prose-a:font-black prose-a:no-underline hover:prose-a:underline
                        prose-img:rounded-3xl prose-img:shadow-xl prose-img:shadow-slate-200/50"
                    dangerouslySetInnerHTML={{ __html: post.content }}
                />
                
                {/* ── Tags ── */}
                {post.tags && (
                    <div className="mt-20 pt-10 border-t border-slate-100 flex flex-wrap gap-2">
                        {post.tags.split(',').map((tag: string) => (
                            <span key={tag} className="px-4 py-2 bg-slate-50 text-[10px] font-black text-slate-400 uppercase tracking-widest rounded-xl hover:bg-emerald-50 hover:text-emerald-600 transition-all cursor-default border border-transparent hover:border-emerald-100">
                                # {tag.trim()}
                            </span>
                        ))}
                    </div>
                )}
            </main>

            {/* ── Related Section ── */}
            {related.length > 0 && (
                <section className="bg-slate-50 mt-32 py-32 px-4 border-t border-slate-100 overflow-hidden relative">
                    <div className="max-w-7xl mx-auto relative z-10">
                        <div className="flex items-end justify-between mb-16">
                            <div>
                                <span className="text-[10px] font-black text-emerald-600 uppercase tracking-[0.3em] block mb-4">You might also like</span>
                                <h2 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tighter">Related <span className="text-emerald-500">Insights</span></h2>
                            </div>
                            <Link href="/blogs" className="hidden md:flex items-center gap-3 group text-[11px] font-black text-slate-900 uppercase tracking-widest hover:text-emerald-600 transition-colors">
                                View Archive
                                <div className="w-10 h-10 rounded-full bg-slate-900 text-white flex items-center justify-center group-hover:bg-emerald-500 transition-all shadow-lg shadow-slate-900/10">
                                    <ChevronRight size={18} />
                                </div>
                            </Link>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            {related.map(p => <BlogCard key={p.id} post={p} />)}
                        </div>
                    </div>
                </section>
            )}
        </article>
    );
};
