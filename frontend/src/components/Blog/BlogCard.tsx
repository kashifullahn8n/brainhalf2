import Link from 'next/link';
import React from 'react';
import Image from 'next/image';

import { Calendar, Clock, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

interface BlogCardProps {
  post: {
    id: number;
    title: string;
    slug: string;
    featured_image?: string;
    meta_description?: string;
    category?: string;
    published_at: string;
    read_time?: number;
    author?: {
      first_name?: string;
      last_name?: string;
    };
  };
  variant?: 'featured' | 'standard' | 'compact';
}

const CATEGORY_COLORS: Record<string, string> = {
  'AI Tools':       'bg-violet-50  text-violet-700  border-violet-100',
  'Writing Tips':   'bg-blue-50    text-blue-700    border-blue-100',
  'Career Guidance':'bg-emerald-50 text-emerald-700 border-emerald-100',
  'Optimization':   'bg-amber-50   text-amber-700   border-amber-100',
};

const getCategoryStyle = (cat?: string) =>
  cat && CATEGORY_COLORS[cat] ? CATEGORY_COLORS[cat] : 'bg-slate-50 text-slate-600 border-slate-100';

const getInitials = (author?: { first_name?: string; last_name?: string }) => {
  if (!author) return 'B';
  return `${author.first_name?.[0] || ''}${author.last_name?.[0] || ''}`.toUpperCase() || 'B';
};

const getAuthorName = (author?: { first_name?: string; last_name?: string }) => {
  if (!author) return 'Brainhalf';
  return `${author.first_name || ''} ${author.last_name || ''}`.trim() || 'Brainhalf';
};

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

/* ── Featured Card (hero prominence) ── */
export const FeaturedBlogCard: React.FC<{ post: BlogCardProps['post'] }> = ({ post }) => (
  <div className="group col-span-full">
    <Link href={`/blog/${post.slug}`} className="grid md:grid-cols-2 gap-0 bg-white border border-slate-100 rounded-3xl overflow-hidden hover:shadow-xl hover:border-emerald-100 transition-all duration-500">
      {/* Image */}
      <div className="relative aspect-[4/3] md:aspect-auto overflow-hidden bg-slate-100">
        {post.featured_image ? (
          <Image
            src={post.featured_image}
            alt={post.title}
            fill
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
            priority={true}
          />
        ) : (
          <div className="w-full h-full min-h-[280px] bg-gradient-to-br from-emerald-50 to-teal-100 flex items-center justify-center">
            <span className="text-6xl font-black text-emerald-200 tracking-tighter select-none">BH</span>
          </div>
        )}
        {post.category && (
          <span className={`absolute top-4 left-4 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${getCategoryStyle(post.category)}`}>
            {post.category}
          </span>
        )}
      </div>

      {/* Copy */}
      <div className="flex flex-col justify-center p-8 lg:p-12">
        <div className="flex items-center gap-4 mb-5">
          <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center text-white text-[11px] font-black shrink-0">
            {getInitials(post.author)}
          </div>
          <div>
            <p className="text-xs font-black text-slate-900">{getAuthorName(post.author)}</p>
            <p className="text-[10px] font-medium text-slate-400 flex items-center gap-1.5 mt-0.5">
              <Calendar size={10} /> {formatDate(post.published_at)}
              {post.read_time && <><span>·</span><Clock size={10} /> {post.read_time} min read</>}
            </p>
          </div>
        </div>

        <h2 className="text-2xl lg:text-3xl font-black text-slate-900 tracking-tight leading-tight mb-4 group-hover:text-emerald-700 transition-colors">
          {post.title}
        </h2>
        <p className="text-slate-500 font-medium leading-relaxed text-sm mb-8 line-clamp-3">
          {post.meta_description || 'Read this article on Brainhalf.'}
        </p>
        <div className="flex items-center gap-2 text-[11px] font-black text-slate-900 uppercase tracking-widest group/cta">
          Read Article
          <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center group-hover/cta:bg-emerald-500 group-hover/cta:text-white transition-all duration-300">
            <ArrowRight size={14} />
          </div>
        </div>
      </div>
    </Link>
  </div>
);

/* ── Standard Card ── */
export const BlogCard: React.FC<BlogCardProps> = ({ post, variant = 'standard' }) => {
  if (variant === 'compact') {
    return (
      <div className="group">
        <Link href={`/blog/${post.slug}`} className="flex items-start gap-4 p-4 rounded-2xl hover:bg-slate-50 transition-all">
          <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 bg-slate-100">
            {post.featured_image ? (
              <Image src={post.featured_image} alt={post.title} fill className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-emerald-50 to-teal-100 flex items-center justify-center">
                <span className="text-xs font-black text-emerald-300">BH</span>
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            {post.category && (
              <span className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest border mb-1.5 ${getCategoryStyle(post.category)}`}>{post.category}</span>
            )}
            <h3 className="text-sm font-black text-slate-900 line-clamp-2 leading-snug group-hover:text-emerald-700 transition-colors">{post.title}</h3>
            <p className="text-[11px] text-slate-400 font-medium mt-1">{formatDate(post.published_at)}</p>
          </div>
        </Link>
      </div>
    );
  }

  return (
    <div className="group bg-white border border-slate-100 rounded-3xl overflow-hidden hover:shadow-lg hover:border-emerald-100 transition-all duration-400 flex flex-col">
      <Link href={`/blog/${post.slug}`} className="block relative aspect-[16/10] overflow-hidden bg-slate-100 shrink-0">
        {post.featured_image ? (
          <Image
            src={post.featured_image}
            alt={post.title}
            fill
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-600 ease-out"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
            <span className="text-4xl font-black text-slate-200 tracking-tighter select-none">BH</span>
          </div>
        )}
        {post.category && (
          <span className={`absolute top-3 left-3 px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${getCategoryStyle(post.category)}`}>
            {post.category}
          </span>
        )}
      </Link>

      <div className="p-6 flex flex-col flex-1">
        {/* Meta */}
        <div className="flex items-center gap-3 mb-4">
          <div className="w-7 h-7 rounded-full bg-emerald-500 flex items-center justify-center text-white text-[10px] font-black shrink-0">
            {getInitials(post.author)}
          </div>
          <div className="text-[10px] font-bold text-slate-400 flex items-center gap-1.5">
            <span>{getAuthorName(post.author)}</span>
            <span>·</span>
            <span>{formatDate(post.published_at)}</span>
            {post.read_time && <><span>·</span><Clock size={9} /><span>{post.read_time} min</span></>}
          </div>
        </div>

        <Link href={`/blog/${post.slug}`}>
          <h3 className="text-lg font-black text-slate-900 leading-snug mb-3 group-hover:text-emerald-700 transition-colors line-clamp-2">
            {post.title}
          </h3>
        </Link>

        <p className="text-slate-500 text-sm line-clamp-2 mb-6 font-medium leading-relaxed flex-1">
          {post.meta_description || 'Read this article on Brainhalf.'}
        </p>

        <Link
          href={`/blog/${post.slug}`}
          className="flex items-center gap-2 text-[10px] font-black text-slate-500 hover:text-emerald-600 uppercase tracking-widest transition-colors group/btn mt-auto"
        >
          Read Article
          <ArrowRight size={13} className="group-hover/btn:translate-x-1 transition-transform" />
        </Link>
      </div>
    </div>
  );
};
