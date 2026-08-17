import React from 'react';
import { Loader2 } from 'lucide-react';

interface LoaderProps {
  message?: string;
}

export const Loader: React.FC<LoaderProps> = ({ message = 'Loading...' }) => {
  return (
    <div className="min-h-[50vh] flex flex-col items-center justify-center p-8 space-y-3">
      <Loader2 className="w-8 h-8 text-cyan-500 animate-spin" />
      <p className="text-xs font-mono text-slate-400 dark:text-slate-500">{message}</p>
    </div>
  );
};

export default Loader;
