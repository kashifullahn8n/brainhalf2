import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, User, ArrowRight } from 'lucide-react';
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
    author?: {
      first_name?: string;
      last_name?: string;
    };
  };
}

export const BlogCard: React.FC<BlogCardProps> = ({ post }) => {
  const authorName = post.author 
    ? `${post.author.first_name || ''} ${post.author.last_name || ''}`.trim() || 'Admin'
    : 'Admin';

  const date = new Date(post.published_at).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  return (
    <motion.div 
      whileHover={{ y: -8 }}
      className="group bg-white rounded-3xl overflow-hidden border border-slate-200/60 shadow-sm hover:shadow-xl hover:shadow-emerald-500/5 transition-all duration-500"
    >
      <Link to={`/blog/${post.slug}`} className="block relative aspect-[16/10] overflow-hidden">
        {post.featured_image ? (
          <img 
            src={post.featured_image} 
            alt={post.title}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full bg-slate-100 flex items-center justify-center">
             <span className="text-slate-300 font-black text-4xl uppercase tracking-tighter">Brain Half</span>
          </div>
        )}
        
        {post.category && (
          <div className="absolute top-4 left-4">
            <span className="px-3 py-1 bg-white/90 backdrop-blur-md rounded-full text-[10px] font-black text-emerald-600 uppercase tracking-widest shadow-sm">
              {post.category}
            </span>
          </div>
        )}
      </Link>

      <div className="p-6">
        <div className="flex items-center gap-4 mb-4 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
          <div className="flex items-center gap-1.5">
            <Calendar size={12} className="text-emerald-500" />
            {date}
          </div>
          <div className="flex items-center gap-1.5">
            <User size={12} className="text-emerald-500" />
            {authorName}
          </div>
        </div>

        <Link to={`/blog/${post.slug}`}>
          <h3 className="text-xl font-black text-slate-900 group-hover:text-emerald-600 transition-colors leading-tight mb-3">
            {post.title}
          </h3>
        </Link>

        <p className="text-slate-500 text-sm line-clamp-2 mb-6 font-medium leading-relaxed">
          {post.meta_description || "Read more about this article on Brain Half."}
        </p>

        <Link 
          to={`/blog/${post.slug}`}
          className="inline-flex items-center gap-2 text-xs font-black text-slate-900 uppercase tracking-widest group/btn"
        >
          Read Article
          <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center group-hover/btn:bg-emerald-500 group-hover/btn:text-white transition-all duration-300">
            <ArrowRight size={14} />
          </div>
        </Link>
      </div>
    </motion.div>
  );
};
