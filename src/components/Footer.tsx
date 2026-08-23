import React from 'react';
import { ShieldCheck, Sparkles } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="mt-auto border-t border-slate-200 dark:border-slate-800/80 bg-white/50 dark:bg-slate-900/40 backdrop-blur-md py-6 px-4 text-xs text-slate-500 dark:text-slate-400 z-10 relative">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-cyan-500" />
          <span className="font-bold text-slate-700 dark:text-slate-300">Smart Research Hub</span>
          <span className="text-slate-400 hidden sm:inline">| Academic R&D Portal</span>
        </div>

        <div className="flex items-center gap-4 text-[11px]">
          <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
            <ShieldCheck className="w-3.5 h-3.5" /> Plagiarism & Progress Verified
          </span>
          <span>© {new Date().getFullYear()} Smart Research Hub</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
