"use client";
import React, { useState, useEffect, useTransition } from 'react';
import { Search, PenLine, TrendingUp, Rss, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { BlogCard, FeaturedBlogCard } from '../../components/Blog/BlogCard';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';

const CATEGORIES = ['AI Tools', 'Writing Tips', 'Career Guidance', 'Optimization'];

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] as const },
});

interface BlogListProps {
  initialBlogs: any[];
}

export const BlogList: React.FC<BlogListProps> = ({ initialBlogs }) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  const [searchTerm, setSearchTerm] = useState(searchParams.get('q') || '');
  const [activeCategory, setActiveCategory] = useState(searchParams.get('category') || '');

  // Sync state if URL changes externally (back/forward)
  useEffect(() => {
    setSearchTerm(searchParams.get('q') || '');
    setActiveCategory(searchParams.get('category') || '');
  }, [searchParams]);

  const updateURL = (query: string, category: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', '0');
    if (query) params.set('q', query); else params.delete('q');
    if (category) params.set('category', category); else params.delete('category');
    
    startTransition(() => {
       router.push(`${pathname}?${params.toString()}`, { scroll: false });
    });
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchTerm(val);
    const timeout = setTimeout(() => updateURL(val, activeCategory), 400);
    return () => clearTimeout(timeout);
  };

  const handleCategory = (category: string) => {
    const newVal = activeCategory === category ? '' : category;
    setActiveCategory(newVal);
    updateURL(searchTerm, newVal);
  };

  const featured = initialBlogs[0];
  const trending = initialBlogs.slice(1, 4);
  const remaining = initialBlogs.slice(4);
  const isFiltered = !!searchTerm || !!activeCategory;

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* ══ Page Header ══ */}
      <div className="bg-slate-50 border-b border-slate-100 pt-28 pb-16 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-3xl">
            <motion.div {...fadeUp(0)} className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-700 text-[10px] font-black uppercase tracking-widest mb-6">
              <Rss size={11} /> Brainhalf Editorial
            </motion.div>
            <motion.h1 {...fadeUp(0.08)} className="text-5xl sm:text-6xl font-black tracking-tighter text-slate-900 mb-5 leading-tight">
              Insights to <span className="text-emerald-600">accelerate</span><br />your career.
            </motion.h1>
            <motion.p {...fadeUp(0.15)} className="text-lg text-slate-500 font-medium leading-relaxed max-w-xl">
              Expert articles on AI productivity, CV writing, ATS optimization, and career strategy — written for modern professionals.
            </motion.p>
          </div>

          {/* Search + Categories */}
          <div className="mt-10 flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <div className="relative w-full sm:w-80">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                {isPending ? <Loader2 size={16} className="animate-spin text-emerald-500" /> : <Search size={16} />}
              </div>
              <input
                type="text"
                placeholder="Search articles..."
                value={searchTerm}
                onChange={handleSearch}
                className="w-full pl-11 pr-5 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-300 focus:ring-2 focus:ring-emerald-100 transition-all font-sans"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => handleCategory('')}
                className={`px-4 py-2 rounded-xl text-[11px] font-black uppercase tracking-wider transition-all h-10 ${!activeCategory ? 'bg-slate-900 text-white' : 'bg-white border border-slate-200 text-slate-500 hover:border-slate-300'}`}
              >
                All
              </button>
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  onClick={() => handleCategory(cat)}
                  className={`px-4 py-2 rounded-xl text-[11px] font-black uppercase tracking-wider transition-all h-10 ${activeCategory === cat ? 'bg-emerald-500 text-white shadow-sm shadow-emerald-500/20 shadow-emerald-300' : 'bg-white border border-slate-200 text-slate-500 hover:border-emerald-200 hover:text-emerald-600'}`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ══ Content ══ */}
      <div className="max-w-7xl mx-auto px-4 py-16">
        
        {/* Empty state handles no results after server update */}
        {initialBlogs.length === 0 && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="text-center py-32">
            <div className="w-16 h-16 bg-slate-50 border border-slate-100 rounded-3xl flex items-center justify-center mx-auto mb-6">
              <Search size={24} className="text-slate-300" />
            </div>
            <h2 className="text-2xl font-black text-slate-900 mb-2 tracking-tight">No articles found</h2>
            <p className="text-slate-400 font-medium mb-6">Try a different keyword or browse all categories.</p>
            <button
               onClick={() => updateURL('', '')}
               className="px-6 py-3 bg-slate-900 text-white rounded-2xl text-sm font-black hover:bg-emerald-600 transition-all"
            >
              Clear filters
            </button>
          </motion.div>
        )}

        {initialBlogs.length > 0 && (
          <div key="blog-content" className={isPending ? 'opacity-50 grayscale transition-opacity' : 'transition-opacity'}>
            {isFiltered ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {initialBlogs.map((post) => (
                  <BlogCard key={post.id} post={post} />
                ))}
              </div>
            ) : (
              <div className="space-y-12">
                {featured && <FeaturedBlogCard post={featured} />}
                {(trending.length > 0 || remaining.length > 0) && (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {remaining.length > 0 && (
                      <div className="lg:col-span-2 space-y-6">
                        <div className="flex items-center gap-3">
                          <PenLine size={14} className="text-slate-400" />
                          <h2 className="text-[10px] font-black uppercase tracking-widest text-slate-400">More Articles</h2>
                          <div className="flex-1 h-px bg-slate-100" />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                          {remaining.map((post) => (
                            <BlogCard key={post.id} post={post} />
                          ))}
                        </div>
                      </div>
                    )}
                    {trending.length > 0 && (
                      <div className="space-y-4 lg:border-l lg:border-slate-100 lg:pl-8">
                        <div className="flex items-center gap-2 mb-5">
                          <TrendingUp size={14} className="text-emerald-500" />
                          <h2 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Recent Posts</h2>
                        </div>
                        <div className="space-y-1">
                          {trending.map((post) => (
                            <BlogCard key={post.id} post={post} variant="compact" />
                          ))}
                        </div>
                        <div className="mt-8 p-5 bg-slate-900 rounded-2xl text-center">
                          <p className="text-white font-black text-sm mb-1">Get articles in your inbox</p>
                          <p className="text-slate-400 text-xs font-medium mb-4 leading-relaxed">Career tips, AI tools, and optimization guides — weekly.</p>
                          <button onClick={() => router.push('/contact')} className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 text-white text-[11px] font-black rounded-xl transition-all uppercase tracking-wider">Contact Us</button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
