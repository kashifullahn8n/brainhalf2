import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Search, Grid, List, Sparkles, Filter, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { BlogCard } from '../../components/Blog/BlogCard';
import { blogService } from '../../services/blogService';

export const BlogList: React.FC = () => {
    const [blogs, setBlogs] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [activeCategory, setActiveCategory] = useState('');
    const [page, setPage] = useState(0);

    const categories = ['AI Tools', 'Writing Tips', 'Career Guidance', 'Optimization'];

    useEffect(() => {
        fetchBlogs();
    }, [page, activeCategory, searchTerm]);

    const fetchBlogs = async () => {
        setIsLoading(true);
        try {
            const res = await blogService.getBlogs(page, 10, searchTerm, activeCategory);
            setBlogs(res.data);
        } catch (error) {
            console.error("Failed to fetch blogs:", error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#F8FAFB] pt-32 pb-20 px-4 font-sans">
            <Helmet>
                <title>Blog | Brain Half - AI Insights & Career Tips</title>
                <meta name="description" content="Explore expert articles on AI productivity, CV writing, and career optimization from the Brain Half team." />
            </Helmet>

            {/* ── Header Section ── */}
            <div className="max-w-[1240px] mx-auto mb-16 text-center">
                <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="inline-flex items-center gap-3 px-4 py-1.5 bg-emerald-500/10 rounded-full text-emerald-600 text-[10px] uppercase font-black tracking-[0.2em] mb-6"
                >
                    <Sparkles size={12} className="animate-pulse" />
                    Latest Insights & Updates
                </motion.div>
                
                <motion.h1 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="text-5xl md:text-7xl font-black tracking-tighter text-slate-900 mb-8"
                >
                    The Brain <span className="text-emerald-500">Half</span> Blog
                </motion.h1>

                {/* ── Search & Filters ── */}
                <div className="max-w-2xl mx-auto flex flex-col md:flex-row items-center gap-4 bg-white/80 p-2 border border-slate-200/60 rounded-3xl shadow-xl shadow-slate-200/50 backdrop-blur-xl">
                    <div className="relative w-full">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input 
                            type="text" 
                            placeholder="Find an article..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-12 pr-6 py-4 bg-transparent text-sm font-medium focus:outline-none placeholder:text-slate-400"
                        />
                    </div>
                </div>

                {/* ── Category Tags ── */}
                <div className="flex flex-wrap justify-center gap-3 mt-10">
                    <button 
                        onClick={() => setActiveCategory('')}
                        className={`px-6 py-2.5 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all ${!activeCategory ? 'bg-slate-900 text-white shadow-lg' : 'bg-white text-slate-500 border border-slate-200 hover:border-emerald-500 hover:text-emerald-500'}`}
                    >
                        All Articles
                    </button>
                    {categories.map(cat => (
                        <button 
                            key={cat}
                            onClick={() => setActiveCategory(cat)}
                            className={`px-6 py-2.5 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all ${activeCategory === cat ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' : 'bg-white text-slate-500 border border-slate-200 hover:border-emerald-500 hover:text-emerald-500'}`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
            </div>

            {/* ── Blog Grid ── */}
            <div className="max-w-[1240px] mx-auto">
                {isLoading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {[1, 2, 3, 4, 5, 6].map(i => (
                            <div key={i} className="h-[450px] bg-white rounded-3xl animate-pulse border border-slate-100" />
                        ))}
                    </div>
                ) : blogs.length > 0 ? (
                    <motion.div 
                        layout
                        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
                    >
                        <AnimatePresence>
                            {blogs.map(post => (
                                <BlogCard key={post.id} post={post} />
                            ))}
                        </AnimatePresence>
                    </motion.div>
                ) : (
                    <div className="text-center py-40 border-2 border-dashed border-slate-200 rounded-[3rem] bg-slate-50/50">
                        <div className="text-slate-300 mb-6 flex justify-center">
                            <Search size={64} />
                        </div>
                        <h2 className="text-2xl font-black text-slate-900 mb-2 tracking-tight">No articles found</h2>
                        <p className="text-slate-500 font-medium text-sm">Maybe try a different search or category?</p>
                    </div>
                )}
            </div>
        </div>
    );
};
