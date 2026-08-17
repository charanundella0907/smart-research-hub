import React from 'react';
import { TitleStatus } from '../types.ts';
import { CheckCircle2, Clock, XCircle, AlertCircle } from 'lucide-react';

interface BadgeProps {
  status: TitleStatus;
  size?: 'sm' | 'md' | 'lg';
}

export const Badge: React.FC<BadgeProps> = ({ status, size = 'md' }) => {
  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs gap-1',
    md: 'px-3 py-1 text-xs sm:text-sm gap-1.5',
    lg: 'px-4 py-1.5 text-sm sm:text-base gap-2 font-semibold',
  };

  switch (status) {
    case 'APPROVED':
      return (
        <span
          className={`inline-flex items-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 ${sizeClasses[size]}`}
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
          Verified & Approved
        </span>
      );
    case 'PENDING':
      return (
        <span
          className={`inline-flex items-center rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30 ${sizeClasses[size]}`}
        >
          <Clock className="w-4 h-4 text-amber-500 shrink-0 animate-pulse" />
          Pending Admin Review
        </span>
      );
    case 'REJECTED':
      return (
        <span
          className={`inline-flex items-center rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/30 ${sizeClasses[size]}`}
        >
          <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
          Revision Required
        </span>
      );
    default:
      return (
        <span
          className={`inline-flex items-center rounded-full bg-slate-500/10 text-slate-600 dark:text-slate-400 border border-slate-500/30 ${sizeClasses[size]}`}
        >
          <AlertCircle className="w-4 h-4 text-slate-400 shrink-0" />
          Not Submitted
        </span>
      );
  }
};
