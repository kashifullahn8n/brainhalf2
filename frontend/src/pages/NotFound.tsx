import React from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';

export const NotFound: React.FC = () => {
  return (
    <>
      <Helmet>
        <title>404 - Not Found | Brain Half</title>
      </Helmet>
      
      {/* Black/Dark Grey background is inherited from the App wrapper, but we reinforce it here */}
      <div className="flex flex-col items-center justify-center min-h-[70vh] px-4 w-full bg-transparent">
        <h1 className="text-8xl md:text-[12rem] font-black text-slate-200 mb-2 leading-none tracking-tighter">
          404
        </h1>
        
        <h2 className="text-xl md:text-2xl font-medium text-green-500 mb-8 tracking-wide uppercase">
          Page Not Found
        </h2>
        
        <Link
          to="/"
          className="text-slate-400 hover:text-white transition-colors border-b border-slate-700 hover:border-green-500 pb-1"
        >
          Return to homepage
        </Link>
      </div>
    </>
  );
};


