import React, { useEffect, useState } from 'react';
import { Clock, AlertTriangle } from 'lucide-react';

interface CountdownTimerProps {
  deadlineIso: string;
  title?: string;
  badgeLabel?: string;
}

export const CountdownTimer: React.FC<CountdownTimerProps> = ({
  deadlineIso,
  title = '2-Month (6-Week) Project Submission Deadline',
  badgeLabel = '6-Week Project Counter',
}) => {
  const [timeLeft, setTimeLeft] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
    isExpired: boolean;
  }>({ days: 0, hours: 0, minutes: 0, seconds: 0, isExpired: false });

  useEffect(() => {
    const calculateTime = () => {
      const targetTime = new Date(deadlineIso).getTime();
      const now = new Date().getTime();
      const difference = targetTime - now;

      if (difference <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, isExpired: true });
        return;
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);

      setTimeLeft({ days, hours, minutes, seconds, isExpired: false });
    };

    calculateTime();
    const interval = setInterval(calculateTime, 1000);
    return () => clearInterval(interval);
  }, [deadlineIso]);

  if (timeLeft.isExpired) {
    return (
      <div className="flex items-center gap-2 px-4 py-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-500 font-medium text-xs">
        <AlertTriangle className="w-5 h-5 shrink-0" />
        <span>{title} Expired. Contact R&D Admin for an unlock request.</span>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-r from-red-900/40 via-rose-900/40 to-slate-900/80 border border-red-500/30 rounded-2xl p-4 sm:p-5 text-slate-100 shadow-lg">
      <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-red-400 animate-pulse" />
          <span className="text-xs sm:text-sm font-semibold text-red-300 uppercase tracking-wider">
            {title}
          </span>
        </div>
        <span className="text-xs bg-red-500/20 text-red-300 px-2.5 py-1 rounded-md border border-red-500/30 font-mono">
          {badgeLabel}
        </span>
      </div>

      <div className="grid grid-cols-4 gap-2 sm:gap-4 text-center">
        <div className="bg-slate-900/80 rounded-xl p-2.5 border border-slate-700/60">
          <div className="text-2xl sm:text-3xl font-extrabold text-cyan-400 font-mono">
            {String(timeLeft.days).padStart(2, '0')}
          </div>
          <div className="text-[10px] sm:text-xs text-slate-400 uppercase tracking-wider mt-0.5">
            Days
          </div>
        </div>

        <div className="bg-slate-900/80 rounded-xl p-2.5 border border-slate-700/60">
          <div className="text-2xl sm:text-3xl font-extrabold text-blue-400 font-mono">
            {String(timeLeft.hours).padStart(2, '0')}
          </div>
          <div className="text-[10px] sm:text-xs text-slate-400 uppercase tracking-wider mt-0.5">
            Hours
          </div>
        </div>

        <div className="bg-slate-900/80 rounded-xl p-2.5 border border-slate-700/60">
          <div className="text-2xl sm:text-3xl font-extrabold text-indigo-400 font-mono">
            {String(timeLeft.minutes).padStart(2, '0')}
          </div>
          <div className="text-[10px] sm:text-xs text-slate-400 uppercase tracking-wider mt-0.5">
            Mins
          </div>
        </div>

        <div className="bg-slate-900/80 rounded-xl p-2.5 border border-slate-700/60">
          <div className="text-2xl sm:text-3xl font-extrabold text-emerald-400 font-mono">
            {String(timeLeft.seconds).padStart(2, '0')}
          </div>
          <div className="text-[10px] sm:text-xs text-slate-400 uppercase tracking-wider mt-0.5">
            Secs
          </div>
        </div>
      </div>
    </div>
  );
};
