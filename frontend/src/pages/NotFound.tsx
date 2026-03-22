import React from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ArrowLeft, Home } from 'lucide-react';

export const NotFound: React.FC = () => {
  return (
    <>
      <Helmet>
        <title>404 - Page Not Found | Brain Half</title>
      </Helmet>

      <div className="flex flex-col items-center justify-center min-h-[70vh] px-4 w-full">
        <div className="text-center max-w-md">
          <h1 className="text-[120px] sm:text-[160px] font-extrabold text-slate-100 leading-none tracking-tighter mb-2 select-none">
            404
          </h1>

          <h2 className="text-lg font-semibold text-slate-900 mb-3">
            Page not found
          </h2>

          <p className="text-sm text-slate-500 mb-8 leading-relaxed">
            The page you're looking for doesn't exist or has been moved.
          </p>

          <div className="flex items-center justify-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-6 py-3 bg-slate-900 text-white text-sm font-semibold rounded-xl hover:bg-slate-800 transition-colors shadow-sm active:scale-[0.97]"
            >
              <Home size={15} />
              Go home
            </Link>
            <button
              onClick={() => window.history.back()}
              className="inline-flex items-center gap-2 px-6 py-3 bg-white text-slate-600 text-sm font-semibold rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors"
            >
              <ArrowLeft size={15} />
              Go back
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
