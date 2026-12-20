import React from 'react';
import { Link } from 'react-router-dom';
import { Building2, ArrowLeft, Home, Search } from 'lucide-react';

export const NotFoundPage = () => {
  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="w-16 h-16 rounded-3xl bg-slate-100 text-teal-600 flex items-center justify-center mx-auto shadow-2xs">
          <Building2 className="w-8 h-8" />
        </div>

        <div>
          <span className="font-mono text-3xl font-black text-teal-600 block mb-1">
            404
          </span>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Campus Page Not Found
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-2 leading-relaxed">
            The page or resource you are looking for might have been moved, renamed, or is currently unavailable.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs sm:text-sm shadow-xs transition-colors"
          >
            <Home className="w-4 h-4" /> Return to Home
          </Link>
          <Link
            to="/lost-found"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 font-bold text-xs sm:text-sm shadow-2xs transition-colors"
          >
            <Search className="w-4 h-4 text-teal-600" /> Browse Lost & Found
          </Link>
        </div>
      </div>
    </div>
  );
};
